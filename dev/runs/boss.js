// Dev only. A boss as the game has it: its film, or its fight.
//   dev/shot.html?run=boss&ui=off&seed=7&boss=riser&film=<frames>[&step=2]   the film, a picture every `step` frames
//   ...&film=<frames>&step=2&sound=1   the film with its sound, for dev/look/films.sh: the pictures and a WAV of what the
//       game plays over them are posted to the server the page came from (dev/look/film-server.py), under <boss>/
//   dev/shot.html?run=boss&seed=7&boss=riser&still=<seconds>[&touch=1]   the page as it stands that far into the film
//   dev/shot.html?run=boss&ui=off&seed=7&boss=riser&fight=<seconds>[&every=<seconds>][&view=over][&walk=0|line][&at=<f>,<s>][&kill=<seconds>]
//       the fight: the frame walks a square round its start and fires at whatever of the boss can be hit;
//       a picture every `every` seconds. kill: its health is gone that far in, and the pictures go on as it dies
//   dev/shot.html?run=boss&seed=7&boss=riser&wait=1   the page as its capstone waits behind its open gate
//   &watch=<cells>[,<lens height>,<turn>]   the fight's pictures are taken through a lens that far from the FRAME, looking
//       at where it stands from `turn` radians round it: what comes at the frame is seen from outside
//   &close=<cells>[,<lens height>,<aim height>,<turn>]   the fight's pictures are taken through a lens that far
//       from the boss, on the frame's side of it turned `turn` radians about it, and no weapon is in the hand
RCDEV.runs.boss = async function (api, params) {
  const { RC, sim, state } = api;
  const id = params.boss || "riser";
  const rules = RC.data.bosses.BOSSES[id];
  const { bosses } = RC.debug.scene;
  if (params.view === "over") {
    sim.v3.save.licences.relaySight = true;
    sim.setOverhead(true);
  }
  // A capstone waits on its wave; a hidden boss's ground is in a descent begun at its wave. Either
  // way the frame is put through the gate.
  if (rules.wave) {
    sim.beginRunAt(rules.wave);
  } else {
    sim.beginRunWithHidden(id);
  }
  const ready = () => (rules.wave ? state.awaited === id : state.grounds.some((ground) => ground.boss === id) && !state.awaitingBuffPick && !sim.isMustering() && !state.paused);
  for (let guard = 0; !ready() && guard < 4000; guard += 1) {
    if (state.awaitingBuffPick) {
      sim.skipBuffDraft();
    } else if (sim.isMustering()) {
      sim.callWave();
    } else {
      api.pump(1);
    }
  }
  if (params.wait) {
    api.pump(90);
    return;
  }
  if (rules.fromWave) {
    api.pump(240);
    for (const enemy of [...state.enemies]) {
      sim.applyAuxDamage(enemy, 1e6);
    }
  }
  // &sound=1: the game's sound is rendered, not played. Its context is an offline one, made
  // here so that nothing from before the gate is in it, and run a frame at a time with the film.
  const RATE = 48000;
  let heard = null;
  if (params.sound) {
    heard = new OfflineAudioContext(2, RATE * 40, RATE);
    heard.createMediaElementSource = () => heard.createGain();
    window.AudioContext = function () {
      return heard;
    };
    RC.debug.audio.unlock();
    await RC.debug.audio.ready;
  }
  sim.enterGate();
  for (let guard = 0; !state.boss && guard < 6; guard += 1) {
    api.pump(1);
  }
  if (!state.boss) {
    const ground = sim.groundOf(id);
    throw new Error(`${rules.label} never came: wave ${state.wave}, running ${state.running}, paused ${state.paused}, pick ${state.awaitingBuffPick}, muster ${sim.isMustering()}, ground ${ground ? `shut ${ground.shut}, in ${sim.inGround(ground, state.player.x, state.player.y)}` : "none"}, hidden ${state.hidden}, met ${state.metBosses}`);
  }
  // &still=<seconds> leaves the page as it stands that far into the film, for a picture of the
  // whole page (&hold=<seconds> does the same; dev/phone.html has a `hold` of its own).
  // &touch=1: the page has been touched, so it speaks in touch's words.
  if (params.touch) {
    document.getElementById("frame").dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", bubbles: true }));
  }
  const still = Number(params.still || params.hold);
  if (still) {
    api.pump(Math.round(still * 60));
    return;
  }
  const { renderer, scene } = RC.debug;
  const frames = Number(params.film || 0);
  const step = Number(params.step || 2);
  if (frames && heard) {
    // One frame of sound to each frame of the game: the context is stopped at every sixtieth
    // of a second, the game is moved on a frame there, and the context is let go again.
    const view = document.getElementById("game");
    const pictures = [];
    let played = 0;
    const sound = await new Promise((resolve) => {
      const frame = (k) => {
        const filming = played < frames * step && bosses.filming;
        if (filming) {
          api.pump(1);
          played += 1;
          if (played % step === 0) {
            pictures.push(view.toDataURL("image/jpeg", 0.9));
          }
          heard.suspend((k + 1) / 60).then(() => frame(k + 1));
        }
        if (k === 0) {
          resolve(heard.startRendering());
        } else {
          heard.resume();
        }
      };
      frame(0);
    });
    // The film's length of it and a second and a half of what rings on, as 16-bit PCM.
    const length = Math.round((played / 60 + 1.5) * RATE);
    const wav = new DataView(new ArrayBuffer(44 + length * 4));
    const text = (at, word) => [...word].forEach((letter, i) => wav.setUint8(at + i, letter.charCodeAt(0)));
    text(0, "RIFF");
    wav.setUint32(4, 36 + length * 4, true);
    text(8, "WAVEfmt ");
    wav.setUint32(16, 16, true);
    wav.setUint16(20, 1, true);
    wav.setUint16(22, 2, true);
    wav.setUint32(24, RATE, true);
    wav.setUint32(28, RATE * 4, true);
    wav.setUint16(32, 4, true);
    wav.setUint16(34, 16, true);
    text(36, "data");
    wav.setUint32(40, length * 4, true);
    const sides = [sound.getChannelData(0), sound.getChannelData(1)];
    let peak = 0;
    for (let i = 0; i < length; i += 1) {
      for (let side = 0; side < 2; side += 1) {
        peak = Math.max(peak, Math.abs(sides[side][i]));
        wav.setInt16(44 + i * 4 + side * 2, Math.round(Math.max(-1, Math.min(1, sides[side][i])) * 32767), true);
      }
    }
    const put = async (name, body) => {
      const answer = await fetch(`/put/${id}/${name}`, { method: "POST", body });
      if (!answer.ok) {
        throw new Error(`The server would not keep ${name}: ${answer.status}.`);
      }
    };
    await put("sound.wav", wav.buffer);
    for (let i = 0; i < pictures.length; i += 1) {
      await put(`f${String(i).padStart(3, "0")}.jpg`, await (await fetch(pictures[i])).blob());
    }
    await put("done", `${played} frames of the game, ${pictures.length} pictures, sound peak ${peak.toFixed(3)}`);
    return;
  }
  if (frames) {
    for (let i = 0; i < frames && bosses.filming; i += 1) {
      api.pump(step);
      api.capture(`film ${String(i).padStart(2, "0")}`);
    }
    return;
  }
  bosses.skip();
  let lens = null;
  const close = params.close ? params.close.split(",").map(Number) : null;
  const watch = params.watch ? params.watch.split(",").map(Number) : null;
  if (close || watch) {
    const setCamera = renderer.setCamera;
    renderer.setCamera = (camera) => setCamera(lens ? { ...camera, ...lens } : camera);
    scene.weaponShown = false;
  }
  const seconds = Number(params.fight || 6);
  const every = Number(params.every || 1);
  const ground = state.boss.ground;
  // &at=<f>,<s>: the frame is put there on the boss's stage, in place of where it walked in.
  if (params.at) {
    const [f, across] = params.at.split(",").map(Number);
    const point = sim.groundPoint(ground, f, across);
    if (!sim.canOccupyPoint(point.x, point.y, 0.2)) {
      throw new Error(`The frame cannot stand at ${params.at} on ${rules.label}'s stage.`);
    }
    state.player.x = point.x;
    state.player.y = point.y;
  }
  for (let tick = 1; tick <= seconds * 60 && state.boss && state.running; tick += 1) {
    const { player } = state;
    player.health = player.maxHealth;
    // Felled at the first moment past `kill` at which it can be hurt, as a shot would fell it.
    if (params.kill && tick >= Math.round(Number(params.kill) * 60) && state.boss.phase === "fight" && sim.isBossOpen()) {
      state.boss.health = 0;
    }
    if (params.walk !== "0") {
      const stage = sim.groundStage(ground);
      // walk=line: to and fro across the hall, two seconds each way, in place of the square.
      const [along, across] = params.walk === "line" ? [[0, 1], [0, -1]][Math.floor((tick + 60) / 120) % 2] : [[1, 0], [0, 1], [-1, 0], [0, -1]][Math.floor(tick / 150) % 4];
      const x = player.x + ((stage.way.dx * along + stage.side.dx * across) * 3) / 60;
      const y = player.y + ((stage.way.dy * along + stage.side.dy * across) * 3) / 60;
      if (sim.canOccupyPoint(x, y, 0.2)) {
        player.x = x;
        player.y = y;
      }
    }
    const body = state.enemies.find((enemy) => enemy.boss);
    if (body) {
      player.angle = Math.atan2(body.y - player.y, body.x - player.x);
      if (params.fire !== "0") {
        sim.fireActiveWeapon();
      }
    } else if (state.boss.phase === "dying") {
      // The frame goes on looking at where it is dying.
      const { own } = state.boss;
      const at = own.body || (own.bodies && own.bodies[0]) || (own.casts && own.casts.find((cast) => cast.mode === "up")) || (own.head ? own.head : own);
      if (at && Number.isFinite(at.x)) {
        player.angle = Math.atan2(at.y - player.y, at.x - player.x);
      }
    }
    if (watch) {
      // From the first way round the frame, starting at `turn`, that is clear of walls that far out.
      const [far, high = 1.5, turn = 0.6] = watch;
      const facing = sim.groundStage(ground).facing;
      const clear = Array.from({ length: 16 }, (unused, i) => facing + turn + (i * Math.PI) / 8).find((angle) => sim.castRay(angle).distance > far + 0.6);
      if (clear === undefined) {
        throw new Error(`Nowhere ${far} cells from the frame is clear of walls.`);
      }
      lens = { x: player.x + Math.cos(clear) * far, y: high, z: player.y + Math.sin(clear) * far, yaw: clear + Math.PI, pitch: Math.atan2(0.55 - high, far), roll: 0 };
    }
    if (close && body) {
      const [far, high = 1.1, aim = 0.6, turn = 0.5] = close;
      const toward = Math.atan2(player.y - body.y, player.x - body.x) + turn;
      lens = { x: body.x + Math.cos(toward) * far, y: high, z: body.y + Math.sin(toward) * far, yaw: toward + Math.PI, pitch: Math.atan2(aim - high, far), roll: 0 };
    }
    api.pump(1);
    if (tick % Math.round(every * 60) === 0) {
      api.capture(`${(tick / 60).toFixed(1)} s`);
    }
  }
  // &opened=<seconds>: once it is dead, the frame is put on the floor of the district its death opened
  // (the newest there is), looking down the longest view from there, and that is pictured.
  if (params.opened && !state.boss) {
    // As in play: the wave ends, its refit is closed, and the next wave is on its way.
    for (let guard = 0; guard < 400 && !state.awaitingBuffPick; guard += 1) {
      api.pump(1);
    }
    sim.acknowledgeDirective();
    sim.skipBuffDraft();
    state.invincible = true;
    api.pump(30);
    const newest = Math.max(...state.zones);
    const cells = state.floorCells.filter((cell) => state.zones[cell.y * state.mapWidth + cell.x] === newest && !sim.isSlagCell(cell.x, cell.y));
    const cell = cells[Math.floor(cells.length / 2)];
    state.player.x = cell.x + 0.5;
    state.player.y = cell.y + 0.5;
    let best = { distance: 0, angle: 0 };
    for (let i = 0; i < 32; i += 1) {
      const angle = (i / 32) * Math.PI * 2;
      const { distance } = sim.castRay(angle);
      if (distance > best.distance) {
        best = { distance, angle };
      }
    }
    state.player.angle = best.angle;
    // Walls that the opening dropped are still sinking for a while (render/world.js).
    api.pump(Math.round(Number(params.opened) * 60));
    api.capture(`after the kill: zone ${newest}, ${RC.data.v3.DISTRICTS[newest].label}, ${cells.length} cells of it open`);
  }
};
