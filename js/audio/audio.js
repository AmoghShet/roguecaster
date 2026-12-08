(function () {
  "use strict";
  const RC = globalThis.RC;
  const { AUDIO_LIBRARY, ALT_MUSIC_TRACK_IDS, MUSIC_FADES, SFX_PITCH_VARIANCE, SFX_SPATIAL } = RC.data.audio;
  const { clamp, lerp } = RC.core.math;

  const STEAL_FADE = 0.012;

  function bytesFromDataUrl(dataUrl) {
    const binary = atob(dataUrl.slice(dataUrl.indexOf(",") + 1));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  // Sound effects: decoded once from sfx-data.js and played through WebAudio, placed around the
  // player when the sim gives them a source. Music: one streaming element, exactly as v1.
  function createAudio(sim) {
    const sfxData = RC.audio.sfxData;
    const soundIds = Object.keys(AUDIO_LIBRARY.sfx);
    for (const soundId of soundIds) {
      if (!sfxData[soundId] || !(soundId in SFX_PITCH_VARIANCE)) {
        throw new Error(`Sound "${soundId}" is missing from sfx-data.js or SFX_PITCH_VARIANCE. Run node v2/tools/build-sfx.js.`);
      }
    }

    const buffers = new Map();
    const voices = new Map(soundIds.map((soundId) => [soundId, []]));
    const lastPlayedAt = new Map();
    const music = new Audio();
    music.preload = "auto";
    let context = null;
    let master = null;
    let unlocked = false;
    let currentMusicId = null;
    let musicPaused = false;
    let fade = null;
    let musicLevel = 0;
    // Set on iOS only, where an element's own volume cannot be changed: the music is levelled
    // through WebAudio there. Elsewhere it is not, because a page opened from file:// may not
    // route its media through WebAudio at all.
    let musicGain = null;

    function setMusicLevel(level) {
      musicLevel = level;
      if (musicGain) {
        musicGain.gain.value = level;
      } else {
        music.volume = level;
      }
    }

    // Decoding needs a context but no gesture: an offline one does it at load, so the very first
    // click already has its sound.
    const decoder = new OfflineAudioContext(2, 1, 44100);
    const decoded = Promise.all(
      soundIds.map(async (soundId) => {
        try {
          buffers.set(soundId, await decoder.decodeAudioData(bytesFromDataUrl(sfxData[soundId]).buffer));
        } catch (cause) {
          throw new Error(`Sound "${soundId}" could not be decoded: ${cause?.message || cause}`);
        }
      }),
    );
    decoded.catch((error) => reportError(error));
    let settleReady;
    const ready = new Promise((resolve) => {
      settleReady = resolve;
    });

    function placement(source) {
      const player = sim.state.player;
      const dx = source.x - player.x;
      const dy = source.y - player.y;
      const distance = Math.hypot(dx, dy);
      const forwardX = Math.cos(player.angle);
      const forwardY = Math.sin(player.angle);
      const side = dy * forwardX - dx * forwardY;
      const behind = distance > 0 ? clamp(-(dx * forwardX + dy * forwardY) / distance, 0, 1) : 0;
      const span = clamp(
        (distance - SFX_SPATIAL.fullDistance) / (SFX_SPATIAL.farDistance - SFX_SPATIAL.fullDistance),
        0,
        1,
      );
      const far = 1 - (1 - span) * (1 - span);
      return {
        gain: lerp(1, SFX_SPATIAL.farGain, far),
        pan: (SFX_SPATIAL.panWidth * side) / Math.max(distance, SFX_SPATIAL.panFullDistance),
        cutoff:
          SFX_SPATIAL.nearCutoffHz *
          Math.pow(SFX_SPATIAL.farCutoffHz / SFX_SPATIAL.nearCutoffHz, far) *
          lerp(1, SFX_SPATIAL.rearCutoffScale, behind),
      };
    }

    function playSfx(soundId, options = {}, source = null) {
      const definition = AUDIO_LIBRARY.sfx[soundId];
      if (!definition) {
        throw new Error(`Unknown sound "${soundId}".`);
      }
      const buffer = buffers.get(soundId);
      if (!buffer || !context) {
        return;
      }
      const now = performance.now();
      if (now - (lastPlayedAt.get(soundId) || 0) < (definition.cooldownMs || 0)) {
        return;
      }
      lastPlayedAt.set(soundId, now);

      const active = voices.get(soundId);
      if (active.length >= definition.poolSize) {
        const oldest = active.shift();
        oldest.gain.gain.setTargetAtTime(0, context.currentTime, STEAL_FADE);
        oldest.node.stop(context.currentTime + STEAL_FADE * 5);
      }

      const node = context.createBufferSource();
      node.buffer = buffer;
      node.playbackRate.value =
        (options.playbackRate || 1) * (1 + (Math.random() * 2 - 1) * SFX_PITCH_VARIANCE[soundId]);
      const gain = context.createGain();
      const panner = context.createStereoPanner();
      const volume = clamp(definition.volume * (options.volumeScale ?? 1), 0, 1);

      if (source) {
        const place = placement(source);
        const filter = context.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = place.cutoff;
        gain.gain.value = volume * place.gain;
        panner.pan.value = place.pan;
        node.connect(filter).connect(gain);
      } else {
        gain.gain.value = volume;
        node.connect(gain);
      }
      gain.connect(panner).connect(master);

      const voice = { node, gain };
      active.push(voice);
      node.onended = () => {
        panner.disconnect();
        const index = active.indexOf(voice);
        if (index >= 0) {
          active.splice(index, 1);
        }
      };
      node.start();
    }

    function fadeMusicTo(targetVolume, duration, onComplete = null) {
      fade = { from: musicLevel, to: clamp(targetVolume, 0, 1), duration, elapsed: 0, onComplete };
    }

    function playMusicTrack(trackId) {
      if (!unlocked) {
        return;
      }
      const track = AUDIO_LIBRARY.music[trackId];
      const startTrack = () => {
        music.pause();
        music.src = track.src;
        music.currentTime = 0;
        setMusicLevel(0);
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

    sim.on("sfx", ({ soundId, options, source }) => playSfx(soundId, options, source));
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
      // Dev tools: settles once unlock() has run and every sound is decoded.
      ready,
      // Called on every pointer or key press: browsers only allow sound after a gesture, and
      // can suspend the context again later (Safari does when the page loses the audio device).
      // A finger going down is not yet a gesture, so the first call from one is refused its music;
      // the call as it lifts starts it.
      unlock() {
        if (unlocked) {
          if (context.state !== "running") {
            context.resume();
          }
          if (currentMusicId && !musicPaused && music.paused) {
            music.play().catch(() => {});
          }
          return;
        }
        unlocked = true;
        context = new AudioContext();
        master = context.createGain();
        master.connect(context.destination);
        music.volume = 0;
        if (music.volume !== 0) {
          musicGain = context.createGain();
          context.createMediaElementSource(music).connect(musicGain).connect(context.destination);
        }
        settleReady(decoded.then(() => ({ context, master, decoded: buffers.size })));
        playMusicTrack("main");
      },
      update(dt) {
        if (!fade) {
          return;
        }
        fade.elapsed += dt;
        const progress = clamp(fade.elapsed / fade.duration, 0, 1);
        setMusicLevel(lerp(fade.from, fade.to, 1 - (1 - progress) * (1 - progress)));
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
