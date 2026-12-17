(function () {
  "use strict";
  const RC = globalThis.RC;
  const { AUDIO_LIBRARY, ALT_MUSIC_TRACK_IDS, MUSIC_FADES, SFX_PITCH_VARIANCE, SFX_SPATIAL } = RC.data.audio;
  const { SOUNDS, DEATH_SOUND, OVERHEAD_RULES } = RC.data.v3;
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
  // settings: the player's levels (js/core/settings.js): master, music, sounds.
  function createAudio(sim, settings) {
    // v1's sounds and V3's are kept in separate tables and separate generated files.
    const library = { ...AUDIO_LIBRARY.sfx, ...SOUNDS };
    const sfxData = { ...RC.audio.sfxData, ...RC.audio.sfxDataV3 };
    const pitchSpread = { ...SFX_PITCH_VARIANCE };
    for (const [soundId, definition] of Object.entries(SOUNDS)) {
      pitchSpread[soundId] = definition.pitch;
    }
    const soundIds = Object.keys(library);
    for (const soundId of soundIds) {
      if (!sfxData[soundId] || typeof pitchSpread[soundId] !== "number") {
        throw new Error(`Sound "${soundId}" has no embedded data or no pitch spread. Run node tools/build-sfx.js.`);
      }
    }

    const buffers = new Map();
    const voices = new Map(soundIds.map((soundId) => [soundId, []]));
    const lastPlayedAt = new Map();
    const music = new Audio();
    music.preload = "auto";
    // Slowed music should sink in pitch as a tape does, not keep its key. Older Safari and
    // Firefox spell the switch their own way.
    music.preservesPitch = false;
    music.webkitPreservesPitch = false;
    music.mozPreservesPitch = false;
    let context = null;
    let master = null;
    let unlocked = false;
    let currentMusicId = null;
    let musicPaused = false;
    let fade = null;
    // The frame's death: { elapsed, from } while the music winds down.
    let windDown = null;
    let musicLevel = 0;
    // The music's level is set on a WebAudio gain, which every browser honours. An iPhone
    // ignores a music element's own volume, and asking it is no way to find out: it once read a
    // volume back as 1 whatever was set, and now reads back what was set and still plays at
    // full, which left an iPhone's music untouched by the Music and Master bars. The one page
    // that cannot do this is one opened from a file, whose media WebAudio will not carry: there,
    // and only there, the element's own volume is set.
    const LEVEL_ON_ELEMENT = location.protocol === "file:";
    let musicGain = null;

    // What is heard of a bar set part way is that share squared: half the bar is about half as
    // loud. A straight line would put nearly all of the change in the bar's bottom fifth.
    function heard(id) {
      return settings.value(id) ** 2;
    }

    // level: where the game has the music (its fades, its wind-down), before the player's levels.
    function setMusicLevel(level) {
      musicLevel = level;
      const out = level * heard("music") * heard("master");
      if (musicGain) {
        musicGain.gain.value = out;
      } else {
        music.volume = out;
      }
    }

    function setSoundLevel() {
      master.gain.value = heard("sounds") * heard("master");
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
      // Left and right are the player's own, or seen from overhead the picture's: there a hostile
      // on the picture's left belongs in the left ear whichever way the frame is aiming, and
      // nothing is behind.
      const facing = sim.overhead ? OVERHEAD_RULES.yaw : player.angle;
      const forwardX = Math.cos(facing);
      const forwardY = Math.sin(facing);
      const side = dy * forwardX - dx * forwardY;
      const behind = distance > 0 && !sim.overhead ? clamp(-(dx * forwardX + dy * forwardY) / distance, 0, 1) : 0;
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
      const definition = library[soundId];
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
        (options.playbackRate || 1) * (1 + (Math.random() * 2 - 1) * pitchSpread[soundId]);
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
      node.start(context.currentTime + (options.delay || 0));
    }

    // The one place the music is set playing: with Music at zero it is never started, and
    // everything else here carries on as if it were playing unheard.
    function playElement() {
      if (settings.position("music") > 0) {
        music.play().catch(() => {});
      }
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
        playElement();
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
      playElement();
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

    function endWindDown() {
      windDown = null;
      music.playbackRate = 1;
    }

    // In place of the fade the sim has just asked for: the track slows and sinks, then stops.
    function windMusicDown() {
      if (!unlocked || !currentMusicId || music.paused) {
        return;
      }
      fade = null;
      windDown = { elapsed: 0, from: AUDIO_LIBRARY.music[currentMusicId].volume };
      setMusicLevel(windDown.from);
    }

    function startOrResume() {
      endWindDown();
      if (!currentMusicId) {
        playMusicTrack("main");
      } else if (musicPaused) {
        resumeMusic();
      }
    }

    sim.on("sfx", ({ soundId, options, source }) => playSfx(soundId, options, source));
    sim.on("runEnded", () => {
      playSfx("frameDeath");
      playSfx("frameDerez", { delay: DEATH_SOUND.derezDelay });
      windMusicDown();
    });
    settings.onChange((id) => {
      if (!unlocked) {
        return;
      }
      if (id === "sounds" || id === "master") {
        setSoundLevel();
      }
      if (id === "music" || id === "master") {
        setMusicLevel(musicLevel);
      }
      if (id === "music") {
        if (settings.position("music") === 0) {
          music.pause();
        } else if (music.paused && currentMusicId && !musicPaused && !windDown) {
          playElement();
        }
      }
    });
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
            playElement();
          }
          return;
        }
        unlocked = true;
        context = new AudioContext();
        master = context.createGain();
        master.connect(context.destination);
        setSoundLevel();
        if (!LEVEL_ON_ELEMENT) {
          musicGain = context.createGain();
          context.createMediaElementSource(music).connect(musicGain).connect(context.destination);
        }
        settleReady(decoded.then(() => ({ context, master, musicGain, decoded: buffers.size })));
        playMusicTrack("main");
      },
      // What the levels have come to: for the readout, and for the checks that a level reaches
      // what is heard. `route` is how the music is levelled: "gain" or "element".
      describe() {
        return {
          context: context ? context.state : "none",
          route: musicGain ? "gain" : "element",
          music: musicGain ? musicGain.gain.value : music.volume,
          level: musicLevel,
          effects: master ? master.gain.value : 0,
        };
      },
      update(dt) {
        if (windDown) {
          windDown.elapsed += dt;
          const k = clamp(windDown.elapsed / DEATH_SOUND.windDown, 0, 1);
          music.playbackRate = lerp(1, DEATH_SOUND.windDownRate, k);
          setMusicLevel(windDown.from * (1 - k * k));
          if (k >= 1) {
            music.pause();
            endWindDown();
          }
          return;
        }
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
