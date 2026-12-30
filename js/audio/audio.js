(function () {
  "use strict";
  const RC = globalThis.RC;
  const { AUDIO_LIBRARY, ALT_MUSIC_TRACK_IDS, MUSIC_FADES, SFX_PITCH_VARIANCE, SFX_SPATIAL } = RC.data.audio;
  const { SOUNDS, DEATH_SOUND, OVERHEAD_RULES, SHADE_RULES } = RC.data.v3;
  const { clamp, lerp } = RC.core.math;

  const STEAL_FADE = 0.012;
  // How long after the page comes back the context's clock is given to move before it is taken
  // to have stopped, in milliseconds.
  const RETURN_WAIT = 100;

  // The mix. Every sound is in one of four groups, each with a level of its own; the four and
  // the music meet at one limiter, and there is no other way out.
  //   groups   each group's level, in dB
  //   of       the group of each sound; one not named here is in "world"
  //   trim     dB on top of a sound's own volume. v1's volumes are v1's and tests hold them to
  //            it, so the rifle, the quietest gun there, is brought up here.
  //   tells    the warnings of an attack on its way. However far off, a tell keeps `floor` of
  //            its level and is dulled no lower than `cutoff` Hz; each copy of it already
  //            sounding takes `crowd` dB off the next.
  //   duck     dB taken off a group, or the music, while something that matters more is heard:
  //            `warning` for as long as a tell sounds, `hurt` for `seconds` from `sound`. A
  //            Shade stirs over and over for as long as it goes unseen, so its duck is the
  //            music's alone and is held from one stir to the next: the music sinks and stays
  //            down, where ducking by each stir would pump it. `film`: the music's, for as
  //            long as a boss's film plays (audio/boss-audio.js). `fall` and `rise`: how fast
  //            a level goes down and comes back, in seconds.
  //   limiter  the compressor everything ends in, with a hard knee. A browser's compressor adds
  //            a fixed lift worked out from the threshold and the ratio (MAKE_UP is that lift,
  //            taken off before it), so what is under the threshold comes out as it went in.
  //   windUps  the hostiles whose wind-up is heard, by chassis: the sound, and the `seconds`
  //            into it at which its blow falls. It is played faster or slower, within `rate`,
  //            so that the blow falls as the hostile strikes. At most `voices` sound at once,
  //            the nearest ones, none from further than `reach` cells; one whose attack is
  //            broken more than `slack` seconds before the blow is cut off.
  const MIX = {
    groups: { guns: 0, body: 0, threats: 0, world: 0 },
    of: {
      rifleShot: "guns", shotgunShot: "guns", meleeSwing: "guns", swapWeapon: "guns", lanceCharge: "guns", lanceShot: "guns",
      mortarShot: "guns", mortarLand: "guns", grenadeThrow: "guns", fragBurst: "guns", shockBurst: "guns", katanaBreak: "guns",
      playerHurt: "body", footstep: "body", frameDeath: "body", frameDerez: "body", frameCast: "body", frameCastShort: "body", frameStrain1: "body", frameStrain2: "body", frameStrain3: "body",
      sighterAim: "threats", sighterShot: "threats", ramPlant: "threats", ramRun: "threats", ringThrow: "threats", ringClose: "threats",
      ringPress: "threats", shadeStir: "threats", hunterAlert: "threats",
      windUpBrute: "threats", windUpBulwark: "threats", windUpSkulker: "threats", windUpShade: "threats",
      callScout: "threats", callBrute: "threats", callSpitter: "threats", callSkulker: "threats", callRelay: "threats",
      callBulwark: "threats", callSeeder: "threats", callRam: "threats", callSighter: "threats", callArrestor: "threats",
    },
    trim: { rifleShot: 5.6, sighterAim: 2, ramPlant: 1, ringThrow: 2, shadeStir: 7 },
    // A blow of `from` of the frame's full health or more, short of the one that breaks it, is
    // heard in the frame's own body: one of `takes`, never the same one twice running, and no
    // more often than every `gap` seconds.
    strain: { from: 0.15, gap: 3, takes: ["frameStrain1", "frameStrain2", "frameStrain3"] },
    tells: { sounds: ["sighterAim", "ramPlant", "ringThrow", "shadeStir"], floor: 0.7, cutoff: 5000, crowd: -2 },
    duck: {
      warning: { guns: -3, music: -4 },
      stir: { sound: "shadeStir", seconds: SHADE_RULES.stir + 0.15, by: { music: -4 } },
      hurt: { sound: "playerHurt", seconds: 0.25, by: { guns: -4, world: -4, music: -4 } },
      film: { music: -6 },
      fall: 0.02,
      rise: 0.12,
    },
    limiter: { threshold: -6, ratio: 20, attack: 0.003, release: 0.1 },
    windUps: {
      of: {
        brute: { sound: "windUpBrute", seconds: 0.62 },
        bulwark: { sound: "windUpBulwark", seconds: 0.68 },
        skulker: { sound: "windUpSkulker", seconds: 0.42 },
        shade: { sound: "windUpShade", seconds: 0.45 },
      },
      voices: 3,
      reach: 6,
      rate: [0.6, 1.6],
      slack: 0.06,
    },
  };
  const BUSES = [...Object.keys(MIX.groups), "music"];

  function gainOf(decibels) {
    return 10 ** (decibels / 20);
  }

  const MAKE_UP = gainOf(0.6 * MIX.limiter.threshold * (1 - 1 / MIX.limiter.ratio));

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
    const mixed = [
      ...Object.keys(MIX.of), ...Object.keys(MIX.trim), ...MIX.tells.sounds, MIX.duck.stir.sound, MIX.duck.hurt.sound,
      ...Object.values(MIX.windUps.of).map((windUp) => windUp.sound), ...MIX.strain.takes,
    ];
    for (const soundId of mixed) {
      if (!library[soundId]) {
        throw new Error(`The mix names a sound, "${soundId}", that the game does not have.`);
      }
    }
    for (const [soundId, group] of Object.entries(MIX.of)) {
      if (!(group in MIX.groups)) {
        throw new Error(`The mix puts "${soundId}" in a group, "${group}", that it does not have.`);
      }
    }
    const tells = new Set(MIX.tells.sounds);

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
    // The way out: `master` carries the Sounds and Master bars for the four groups, `out` takes
    // them and the music to the limiter.
    let master = null;
    let out = null;
    let limiter = null;
    const groups = {};
    // The music's own duck, after its level: the level is set afresh every frame of a fade.
    let musicDuck = null;
    // What is ducked now, each { until: context time, by: { bus: dB } }, and the dB each bus is
    // held down by as a result.
    const ducks = [];
    // The duck a film holds the music under, for as long as it plays.
    let filmDuck = null;
    const ducked = Object.fromEntries(BUSES.map((bus) => [bus, 0]));
    // Wind-ups being heard: { enemy, voice, strikeAt: context time, distance }.
    const windUps = [];
    // The page has come back to the front: { at: when, in the page's milliseconds, clock: the
    // context's clock then, nudged: whether it has been woken since }, until the clock is seen
    // to move or a press has dealt with it.
    let back = null;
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

    function hush(voice) {
      voice.gain.gain.setTargetAtTime(0, context.currentTime, STEAL_FADE);
      voice.node.stop(context.currentTime + STEAL_FADE * 5);
    }

    // Holds each bus down by the most that anything now sounding asks of it.
    function settleDucks() {
      const now = context.currentTime;
      for (let i = ducks.length - 1; i >= 0; i -= 1) {
        if (ducks[i].until <= now) {
          ducks.splice(i, 1);
        }
      }
      for (const bus of BUSES) {
        let down = 0;
        for (const each of ducks) {
          down = Math.min(down, each.by[bus] ?? 0);
        }
        const level = bus === "music" ? musicDuck : groups[bus];
        if (down === ducked[bus] || !level) {
          continue;
        }
        level.gain.cancelScheduledValues(now);
        level.gain.setTargetAtTime(gainOf((MIX.groups[bus] ?? 0) + down), now, down < ducked[bus] ? MIX.duck.fall : MIX.duck.rise);
        ducked[bus] = down;
      }
    }

    function duck(by, seconds) {
      ducks.push({ by, until: context.currentTime + seconds });
      settleDucks();
    }

    // A wind-up is cut off when its attack is: the hostile killed or stopped, or the game held.
    function settleWindUps() {
      const { running, paused } = sim.state;
      for (let i = windUps.length - 1; i >= 0; i -= 1) {
        const { enemy, voice, strikeAt } = windUps[i];
        const broken = !running || paused || enemy.health <= 0 || (enemy.attackState !== "windup" && context.currentTime < strikeAt - MIX.windUps.slack);
        if (broken && !voice.ended) {
          hush(voice);
        }
        if (broken || voice.ended) {
          windUps.splice(i, 1);
        }
      }
    }

    // Back from another tab or another app, a context can say it is running while its clock
    // stands still. Suspending it and resuming it sets it going again.
    function wake() {
      const resume = () => context.resume().catch(() => {});
      if (context.state === "running") {
        context.suspend().then(resume, resume);
      } else {
        resume();
      }
    }

    // After a return: a clock that has moved needs nothing; one still where it was after
    // RETURN_WAIT is woken, once. A context that is running is left alone until then, so that
    // one in good order is never stopped.
    function settleReturn() {
      if (!back) {
        return;
      }
      if (context.currentTime !== back.clock) {
        back = null;
      } else if (!back.nudged && performance.now() - back.at >= RETURN_WAIT) {
        back.nudged = true;
        wake();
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

    // The voice that was started, or null: no context yet, or the sound is still cooling down.
    function playSfx(soundId, options = {}, source = null) {
      const definition = library[soundId];
      if (!definition) {
        throw new Error(`Unknown sound "${soundId}".`);
      }
      const buffer = buffers.get(soundId);
      if (!buffer || !context) {
        return null;
      }
      const now = performance.now();
      if (now - (lastPlayedAt.get(soundId) || 0) < (definition.cooldownMs || 0)) {
        return null;
      }
      lastPlayedAt.set(soundId, now);

      const active = voices.get(soundId);
      if (active.length >= definition.poolSize) {
        hush(active.shift());
      }

      const node = context.createBufferSource();
      node.buffer = buffer;
      node.playbackRate.value =
        (options.playbackRate || 1) * (1 + (Math.random() * 2 - 1) * pitchSpread[soundId]);
      const gain = context.createGain();
      const panner = context.createStereoPanner();
      const tell = tells.has(soundId);
      const volume =
        clamp(definition.volume * (options.volumeScale ?? 1), 0, 1) *
        gainOf((MIX.trim[soundId] ?? 0) + (tell ? MIX.tells.crowd * active.length : 0));

      if (source) {
        const place = placement(source);
        const filter = context.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = tell ? Math.max(place.cutoff, MIX.tells.cutoff) : place.cutoff;
        gain.gain.value = volume * (tell ? Math.max(place.gain, MIX.tells.floor) : place.gain);
        panner.pan.value = place.pan;
        node.connect(filter).connect(gain);
      } else {
        gain.gain.value = volume;
        node.connect(gain);
      }
      gain.connect(panner).connect(groups[MIX.of[soundId] ?? "world"]);

      const voice = { node, gain, ended: false };
      active.push(voice);
      node.onended = () => {
        voice.ended = true;
        panner.disconnect();
        const index = active.indexOf(voice);
        if (index >= 0) {
          active.splice(index, 1);
        }
      };
      const delay = options.delay || 0;
      node.start(context.currentTime + delay);
      if (soundId === MIX.duck.stir.sound) {
        duck(MIX.duck.stir.by, MIX.duck.stir.seconds);
      } else if (tell) {
        duck(MIX.duck.warning, delay + buffer.duration / node.playbackRate.value);
      }
      if (soundId === MIX.duck.hurt.sound) {
        duck(MIX.duck.hurt.by, MIX.duck.hurt.seconds);
      }
      return voice;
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
    // A wind-up is heard for the chassis the mix names, the nearest of them first.
    sim.on("enemyAttackStarted", ({ enemy }) => {
      const heardAs = MIX.windUps.of[enemy.type];
      if (!heardAs || !context) {
        return;
      }
      const { player } = sim.state;
      const distance = Math.hypot(enemy.x - player.x, enemy.y - player.y);
      if (distance > MIX.windUps.reach) {
        return;
      }
      if (windUps.length >= MIX.windUps.voices) {
        const furthest = windUps.reduce((a, b) => (b.distance > a.distance ? b : a));
        if (furthest.distance <= distance) {
          return;
        }
        hush(furthest.voice);
        windUps.splice(windUps.indexOf(furthest), 1);
      }
      const playbackRate = clamp(heardAs.seconds / enemy.attackDuration, MIX.windUps.rate[0], MIX.windUps.rate[1]);
      const voice = playSfx(heardAs.sound, { playbackRate }, enemy);
      if (voice) {
        windUps.push({ enemy, voice, strikeAt: context.currentTime + enemy.attackDuration, distance });
      }
    });
    // The page is in front again: a context that is not running is asked to, its clock is
    // watched (settleReturn), and the music is set going if the browser stopped it. An iPhone
    // may refuse all of it outside a press, so the next press looks again (unlock).
    const returned = () => {
      if (!unlocked) {
        return;
      }
      back = { at: performance.now(), clock: context.currentTime, nudged: false };
      if (context.state !== "running") {
        context.resume().catch(() => {});
      }
      if (currentMusicId && !musicPaused && !windDown && music.paused) {
        playElement();
      }
    };
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        returned();
      }
    });
    window.addEventListener("pageshow", returned);
    let strainedAt = -Infinity;
    let strainTake = 0;
    sim.on("playerDamaged", ({ amount }) => {
      const { player, time } = sim.state;
      if (player.health <= 0 || amount < player.maxHealth * MIX.strain.from || time - strainedAt < MIX.strain.gap) {
        return;
      }
      strainedAt = time;
      strainTake = (strainTake + 1 + Math.floor(Math.random() * (MIX.strain.takes.length - 1))) % MIX.strain.takes.length;
      playSfx(MIX.strain.takes[strainTake]);
    });
    sim.on("runReset", () => {
      strainedAt = -Infinity;
    });
    sim.on("frameCast", ({ kind }) => {
      playSfx(kind === "first" ? "frameCast" : "frameCastShort");
    });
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
      } else if (action === "lower") {
        if (!filmDuck) {
          filmDuck = { by: MIX.duck.film, until: Infinity };
          ducks.push(filmDuck);
        }
      } else if (action === "raise") {
        if (filmDuck) {
          ducks.splice(ducks.indexOf(filmDuck), 1);
          filmDuck = null;
        }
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
          // Not running, or back from elsewhere with its clock where it was: woken here, inside
          // the press.
          if (context.state !== "running" || (back && context.currentTime === back.clock)) {
            wake();
          }
          back = null;
          if (currentMusicId && !musicPaused && music.paused) {
            playElement();
          }
          return;
        }
        unlocked = true;
        context = new AudioContext();
        limiter = context.createDynamicsCompressor();
        limiter.threshold.value = MIX.limiter.threshold;
        limiter.knee.value = 0;
        limiter.ratio.value = MIX.limiter.ratio;
        limiter.attack.value = MIX.limiter.attack;
        limiter.release.value = MIX.limiter.release;
        out = context.createGain();
        out.gain.value = MAKE_UP;
        // The one connection to the destination there is.
        out.connect(limiter).connect(context.destination);
        master = context.createGain();
        master.connect(out);
        for (const [id, decibels] of Object.entries(MIX.groups)) {
          groups[id] = context.createGain();
          groups[id].gain.value = gainOf(decibels);
          groups[id].connect(master);
        }
        setSoundLevel();
        if (!LEVEL_ON_ELEMENT) {
          musicGain = context.createGain();
          musicDuck = context.createGain();
          context.createMediaElementSource(music).connect(musicGain).connect(musicDuck).connect(out);
        }
        settleReady(decoded.then(() => ({ context, master, musicGain, limiter, groups, decoded: buffers.size })));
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
          // dB each group and the music are held down by just now, and what the limiter is taking off.
          ducked: { ...ducked },
          limiting: limiter ? limiter.reduction : 0,
        };
      },
      update(dt) {
        if (context) {
          settleReturn();
          settleDucks();
          settleWindUps();
        }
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
