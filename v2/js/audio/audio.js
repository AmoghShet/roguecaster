(function () {
  "use strict";
  const RC = globalThis.RC;
  const { AUDIO_LIBRARY, ALT_MUSIC_TRACK_IDS, MUSIC_FADES } = RC.data.audio;
  const { clamp, lerp } = RC.core.math;

  // The audio files stay where v1 keeps them; v2 runs from v2/ until it is promoted (M8).
  const ASSET_ROOT = "../";

  // M2: v1's audio as it was (pooled elements, no positioning). M7 replaces the SFX half.
  function createAudio(sim) {
    const sfxPools = new Map();
    const lastPlayedAt = new Map();
    const music = new Audio();
    music.preload = "auto";
    let unlocked = false;
    let currentMusicId = null;
    let musicPaused = false;
    let fade = null;

    for (const [soundId, definition] of Object.entries(AUDIO_LIBRARY.sfx)) {
      const pool = Array.from({ length: definition.poolSize }, () => {
        const audio = new Audio(ASSET_ROOT + definition.src);
        audio.preload = "auto";
        audio.volume = definition.volume;
        return audio;
      });
      sfxPools.set(soundId, { pool, nextIndex: 0 });
    }

    function getSfxChannel(soundId) {
      const entry = sfxPools.get(soundId);
      const available = entry.pool.find((audio) => audio.paused || audio.ended);
      if (available) {
        return available;
      }
      const channel = entry.pool[entry.nextIndex % entry.pool.length];
      entry.nextIndex = (entry.nextIndex + 1) % entry.pool.length;
      channel.pause();
      return channel;
    }

    function playSfx(soundId, options = {}) {
      if (!unlocked) {
        return;
      }
      const definition = AUDIO_LIBRARY.sfx[soundId];
      if (!definition) {
        throw new Error(`Unknown sound "${soundId}".`);
      }
      const now = performance.now();
      if (now - (lastPlayedAt.get(soundId) || 0) < (definition.cooldownMs || 0)) {
        return;
      }
      lastPlayedAt.set(soundId, now);

      const channel = getSfxChannel(soundId);
      channel.currentTime = 0;
      channel.volume = clamp(definition.volume * (options.volumeScale ?? 1), 0, 1);
      channel.playbackRate = options.playbackRate || 1;
      channel.play().catch(() => {});
    }

    function fadeMusicTo(targetVolume, duration, onComplete = null) {
      fade = { from: music.volume, to: clamp(targetVolume, 0, 1), duration, elapsed: 0, onComplete };
    }

    function playMusicTrack(trackId) {
      if (!unlocked) {
        return;
      }
      const track = AUDIO_LIBRARY.music[trackId];
      const startTrack = () => {
        music.pause();
        music.src = ASSET_ROOT + track.src;
        music.currentTime = 0;
        music.volume = 0;
        currentMusicId = trackId;
        musicPaused = false;
        music.play().catch(() => {});
        fadeMusicTo(track.volume, MUSIC_FADES.trackIn);
      };
      if (currentMusicId && !music.paused) {
        fadeMusicTo(0, MUSIC_FADES.trackSwapOut, startTrack);
        return;
      }
      startTrack();
    }

    function pauseMusic() {
      if (musicPaused || !currentMusicId) {
        return;
      }
      musicPaused = true;
      fadeMusicTo(0, MUSIC_FADES.pauseOut, () => music.pause());
    }

    function resumeMusic() {
      if (!unlocked || !currentMusicId) {
        return;
      }
      musicPaused = false;
      music.play().catch(() => {});
      fadeMusicTo(AUDIO_LIBRARY.music[currentMusicId].volume, MUSIC_FADES.resumeIn);
    }

    // v1: a track only ever changes when one ends, and the menu theme never comes back.
    music.addEventListener("ended", () => {
      if (!unlocked || !currentMusicId || musicPaused) {
        return;
      }
      const pool = ALT_MUSIC_TRACK_IDS.filter((trackId) => trackId !== currentMusicId);
      playMusicTrack(pool[Math.floor(Math.random() * pool.length)]);
    });

    function startOrResume() {
      if (!currentMusicId) {
        playMusicTrack("main");
      } else if (musicPaused) {
        resumeMusic();
      }
    }

    sim.on("sfx", ({ soundId, options }) => playSfx(soundId, options));
    sim.on("music", ({ action }) => {
      if (action === "pause") {
        pauseMusic();
      } else if (action === "resume") {
        resumeMusic();
      } else if (action === "runStart" || action === "menu") {
        startOrResume();
      } else {
        throw new Error(`Unknown music action "${action}".`);
      }
    });

    return {
      // First pointer or key press anywhere: browsers only allow sound after a gesture.
      unlock() {
        if (unlocked) {
          return;
        }
        unlocked = true;
        playMusicTrack("main");
      },
      update(dt) {
        if (!fade) {
          return;
        }
        fade.elapsed += dt;
        const progress = clamp(fade.elapsed / fade.duration, 0, 1);
        music.volume = lerp(fade.from, fade.to, 1 - (1 - progress) * (1 - progress));
        if (progress >= 1) {
          const { onComplete } = fade;
          fade = null;
          onComplete?.();
        }
      },
    };
  }

  RC.audio.createAudio = createAudio;
})();
