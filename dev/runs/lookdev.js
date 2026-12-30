"use strict";

// Dev only. Pictures of every model, and of one fight, as the game draws them: what the look of
// the models is judged from (a "before" is the same run from an earlier checkout, served apart).
//   dev/shot.html?run=lookdev&ui=off&seed=7&set=<set>[&wave=<n>][&view=over][&only=<id,id>][&cost=<frames>]
//     set=hostiles   every chassis, close, one after another, each lit the same
//     set=weapons    every weapon in the hand
//     set=player     the player's figure (the overhead view's), as it is played and close
//     set=fight      one fight (&view=over: from overhead)
//     set=walk       one hostile walking at the frame, 30 pictures a second (&only=<id>, &frames=<n>, &view=side|front|top)
//     set=strike     each chassis let loose from a few cells ahead, a picture every 0.3 s as it comes on and
//                    strikes, through the frame's own eye (&only=<id,id>)
//     set=gaze       a hostile held facing where the frame stood, seen from a step to each side of that:
//                    its head should be turned to the frame (&only=<id,id>)
//     set=close      what stands at striking distance: a Scout and a Brute where each stops to strike, then
//                    five Scouts round the front (&gap=<cells between them>, &stop=<cells from the frame>)
//     set=check      each weapon's check: the frame left alone in a lull for six seconds, then a picture
//                    every tenth of a second for a second (&only=<id,id>)
//     set=break      each chassis broken three cells ahead by the frame's own shots, a picture every eighth
//                    of a second for three seconds (&only=<id,id>; &rare=eye|stand: the rare break of that
//                    kind, not an ordinary one)
//     set=marks      what a wave leaves on the floor: twenty hostiles broken about the room (&count=<n>), then
//                    the floor as the frame sees it, and with the wave over (&view=over: from overhead)
//   &across=<degrees>: the first-person lens forced to that many degrees across on a 16:9 picture.
//     The game has no such setting: this is for looking at one before it is built.
//   &cost=<frames>: after each picture the same frame is drawn that many times over, each waited
//     for, and the time one takes is put in the next picture's caption. Not under a virtual clock:
//     it is for a real browser tab.
RCDEV.runs.lookdev = async function (api, params) {
  const { RC, sim, state } = api;
  const { renderer, scene } = RC.debug;
  const set = params.set || "hostiles";
  // &ambient=<n>: how many of the shader's lights the furnaces' flicker may take (the game's is
  // renderer.look.ambientLights; 12 is all of them, as it was before lights were ranked).
  if (params.ambient) {
    renderer.look.ambientLights = Number(params.ambient);
  }
  if (params.across) {
    const vertical = 2 * Math.atan(Math.tan((Number(params.across) * Math.PI) / 360) / (16 / 9));
    const setLens = renderer.setLens;
    renderer.setLens = (fov) => setLens(fov === undefined ? vertical : fov);
  }
  const only = params.only ? params.only.split(",") : null;
  const gl = document.querySelector("canvas").getContext("webgl2");
  const pixel = new Uint8Array(4);

  // One picture of the frame as it stands.
  function shot(subject) {
    api.redraw();
    api.capture(subject);
    const frames = Number(params.cost || 0);
    if (!frames) {
      return;
    }
    const draw = () => {
      api.redraw();
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    };
    for (let i = 0; i < 20; i += 1) {
      draw();
    }
    const from = performance.now();
    for (let i = 0; i < frames; i += 1) {
      draw();
    }
    const each = (performance.now() - from) / frames;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    api.capture(`COST ${subject}: ${each.toFixed(3)} ms a frame over ${frames}, ${gl.drawingBufferWidth}x${gl.drawingBufferHeight}, ${info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "unknown gpu"}`);
  }

  // ---- A descent at the wave asked for, with nothing alive in it.
  sim.v3.castIn = 0;
  sim.beginRun();
  api.pump(3);
  state.invincible = true;
  while (state.wave < Number(params.wave || 1)) {
    for (let guard = 0; guard < 600 && !state.awaitingBuffPick; guard += 1) {
      api.meetBoss();
      for (const enemy of [...state.enemies]) {
        sim.applyAuxDamage(enemy, 1e6);
      }
      api.pump(1);
    }
    sim.acknowledgeDirective();
    sim.skipBuffDraft();
    api.pump(30);
  }
  // Walls a new stage has dropped are still sinking for a while.
  api.pump(Number(params.wave || 1) > 1 ? 240 : 0);
  state.enemies = [];
  state.arriving.hostiles = [];
  state.projectiles = [];
  state.hazards = [];

  // ---- Where to stand: the most open dry floor of the newest district, looking down its longest view.
  const { map, player } = state;
  const open = (x, y) => x >= 0 && y >= 0 && x < map.width && y < map.height && map.cells[y * map.width + x] === 1 && !sim.isSlagCell(x, y);
  const newest = Math.max(...state.zones);
  let best = null;
  for (let y = 3; y < map.height - 3; y += 1) {
    for (let x = 3; x < map.width - 3; x += 1) {
      if (!open(x, y) || state.zones[y * map.width + x] !== newest) {
        continue;
      }
      let room = 0;
      for (let dy = -4; dy <= 4; dy += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          room += open(x + dx, y + dy) ? 1 : 0;
        }
      }
      if (!best || room > best.room) {
        best = { x: x + 0.5, y: y + 0.5, room };
      }
    }
  }
  player.x = best.x;
  player.y = best.y;
  let view = { distance: 0, angle: 0 };
  for (let i = 0; i < 48; i += 1) {
    const angle = (i / 48) * Math.PI * 2;
    const { distance } = sim.castRay(angle);
    if (distance > view.distance) {
      view = { distance, angle };
    }
  }
  player.angle = view.angle;
  const ahead = { x: Math.cos(view.angle), y: Math.sin(view.angle) };
  const across = { x: -ahead.y, y: ahead.x };
  const at = (f, s) => ({ x: player.x + ahead.x * f + across.x * s, y: player.y + ahead.y * f + across.y * s });

  // The lens, when a set wants its own: null is the game's.
  let lens = null;
  const setCamera = renderer.setCamera;
  renderer.setCamera = (camera) => setCamera(lens ? { ...camera, ...lens } : camera);
  // A model sheet is lit the same for every model, as a catalogue is: a warm key from above and
  // to one side of the lens, a dim cool fill from the other. `studio` is what they light, or null.
  // (The fight pictures have none of this: they are lit by the site alone.)
  let studio = null;
  const render = renderer.render;
  renderer.render = (fx) => {
    if (studio) {
      const key = { x: studio.x - ahead.x * 1.5 + across.x * 1.3, y: studio.y - ahead.y * 1.5 + across.y * 1.3 };
      const fill = { x: studio.x - ahead.x * 1.2 - across.x * 1.6, y: studio.y - ahead.y * 1.2 - across.y * 1.6 };
      renderer.addLight(key.x, studio.height + 0.9, key.y, [2.6, 2.3, 1.9], 5.5);
      renderer.addLight(fill.x, studio.height * 0.5 + 0.2, fill.y, [0.35, 0.5, 0.7], 4.5);
    }
    return render(fx);
  };
  // A lens at a point of the floor plan and a height, looking at another.
  const lookFrom = (from, height, to, toHeight) => {
    const flat = Math.hypot(to.x - from.x, to.y - from.y);
    return { x: from.x, y: height, z: from.y, yaw: Math.atan2(to.y - from.y, to.x - from.x), pitch: Math.atan2(toHeight - height, flat), roll: 0 };
  };

  function hostile(type, f, s, wave = 6) {
    const where = at(f, s);
    if (!sim.canOccupyPoint(where.x, where.y, 0.3)) {
      throw new Error(`No room for a ${type} ${f} cells ahead.`);
    }
    const enemy = sim.createEnemy(type, where.x, where.y, wave);
    enemy.health = enemy.maxHealth = 1e6;
    enemy.home = where;
    state.enemies.push(enemy);
    return enemy;
  }
  // Held where it was put (a Shade's speed is not its own to slow: it is put back).
  const still = (enemy) => {
    enemy.speed = 1e-6;
    enemy.attackRange = 0;
    enemy.attackTimer = 99;
    enemy.x = enemy.home.x;
    enemy.y = enemy.home.y;
  };
  // Time passes with every hostile held where it stands: one just made glows with the heat of
  // its casting for a couple of seconds, and that is not how it looks in a fight.
  const settle = (frames) => {
    for (let i = 0; i < frames; i += 1) {
      state.enemies.forEach(still);
      player.health = player.maxHealth;
      api.pump(1);
    }
  };

  // Time passes with nothing left alive and the wave not let end: a wave with nothing in it
  // is over in a moment, and the refit that follows stops the picture.
  const linger = (frames) => {
    for (let i = 0; i < frames; i += 1) {
      state.waveDelay = 0;
      player.health = player.maxHealth;
      api.pump(1);
    }
  };

  const { ENEMY_ARCHETYPES } = RC.data.enemies;
  const { HOSTILES } = RC.data.v3;
  const chassis = [...Object.keys(ENEMY_ARCHETYPES), ...Object.keys(HOSTILES).filter((id) => !HOSTILES[id].boss && !ENEMY_ARCHETYPES[id])];

  if (set === "hostiles") {
    scene.weaponShown = false;
    for (const type of chassis.filter((id) => !only || only.includes(id))) {
      state.enemies = [];
      state.projectiles = [];
      state.hazards = [];
      const model = RC.render.actors.modelOf(type);
      const far = Math.min(view.distance - 1.5, model.height * 1.2 + 0.95);
      const enemy = hostile(type, far, 0);
      still(enemy);
      // Three-quarter on, from a little above its middle.
      lens = lookFrom(at(0.15, 0.95), model.height * 0.62 + 0.12, enemy, model.height * 0.5);
      studio = { x: enemy.x, y: enemy.y, height: model.height };
      settle(200);
      shot(type);
    }
    return;
  }

  if (set === "walk") {
    // A hostile walking at the frame, a picture every second frame (30 a second): &only=<id>,
    // &frames=<pictures>, &view=side (a lens beside it, keeping pace) or front (ahead of it).
    scene.weaponShown = false;
    const type = (only && only[0]) || "brute";
    const model = RC.render.actors.modelOf(type);
    const enemy = hostile(type, Math.min(view.distance - 1.5, 9.5), 0);
    const own = { speed: enemy.speed, attackRange: enemy.attackRange, attackTimer: enemy.attackTimer };
    settle(200);
    Object.assign(enemy, own);
    const side = params.view !== "front";
    for (let i = 0; i < Number(params.frames || 100); i += 1) {
      player.health = player.maxHealth;
      api.pump(2);
      const from = side ? { x: enemy.x + across.x * 2.3 - ahead.x * 0.3, y: enemy.y + across.y * 2.3 - ahead.y * 0.3 } : { x: enemy.x - ahead.x * 2.4 + across.x * 0.9, y: enemy.y - ahead.y * 2.4 + across.y * 0.9 };
      // view=top: from straight above, the way it is going to the picture's right.
      lens = params.view === "top"
        ? { x: enemy.x, y: 3.1, z: enemy.y, yaw: Math.atan2(across.y, across.x), pitch: -Math.PI / 2 + 0.001, roll: 0 }
        : lookFrom(from, model.height * 0.6, enemy, model.height * 0.48);
      studio = { x: enemy.x, y: enemy.y, height: model.height };
      api.redraw();
      api.capture(`walk ${String(i).padStart(3, "0")}`);
    }
    return;
  }

  if (set === "weapons") {
    // Something to look at past the weapon, well out of reach.
    for (const [type, f, s] of [["brute", Math.min(view.distance - 1.5, 7), -0.8], ["scout", Math.min(view.distance - 2, 6), 1.1]]) {
      let far = f;
      while (far > 2 && !sim.canOccupyPoint(at(far, s).x, at(far, s).y, 0.3)) {
        far -= 0.5;
      }
      still(hostile(type, far, s));
    }
    settle(200);
    const weapons = ["rifle", "shotgun", "lance", "mortar", "katana"].filter((id) => !only || only.includes(id));
    for (const id of weapons) {
      if (id !== "rifle") {
        sim.rigArmament(id);
        sim.switchWeapon(id);
      }
      settle(70);
      shot(id);
    }
    if (!only || only.includes("knife")) {
      sim.switchWeapon("rifle");
      settle(60);
      sim.performMelee();
      api.pump(5);
      shot("knife");
    }
    return;
  }

  if (set === "player") {
    sim.v3.save.licences.relaySight = true;
    sim.setOverhead(true);
    for (const [type, f, s] of [["scout", 3.2, -1.4], ["brute", 4.4, 1.2]]) {
      still(hostile(type, f, s));
    }
    settle(200);
    shot("player, as it is played");
    // Close: from in front and to one side, a little above its head.
    lens = lookFrom(at(2.6, 1.5), 1.05, player, 0.6);
    api.pump(2);
    shot("player, close");
    lens = lookFrom(at(-2.6, -1.5), 1.05, player, 0.6);
    api.pump(2);
    shot("player, from behind");
    return;
  }

  if (set === "strike") {
    for (const type of chassis.filter((id) => !only || only.includes(id))) {
      state.enemies = [];
      state.projectiles = [];
      state.hazards = [];
      let far = Math.min(view.distance - 1, 3.6);
      while (far > 1.6 && !sim.canOccupyPoint(at(far, 0).x, at(far, 0).y, 0.3)) {
        far -= 0.2;
      }
      const enemy = hostile(type, far, 0);
      const own = { speed: enemy.speed, attackRange: enemy.attackRange };
      settle(200);
      Object.assign(enemy, own, { attackTimer: 0 });
      const hold = (frames) => {
        for (let frame = 0; frame < frames; frame += 1) {
          player.health = player.maxHealth;
          player.angle = view.angle;
          api.pump(1);
        }
      };
      // &dense=1: its walk in fifteenths of a second from 2.6 cells out, then its strike in
      // thirtieths from the moment it winds up.
      if (params.dense) {
        for (let guard = 0; guard < 600 && Math.hypot(enemy.x - player.x, enemy.y - player.y) > 2.6; guard += 1) {
          hold(1);
        }
        for (let i = 0; i < 8; i += 1) {
          hold(4);
          shot(`${type} walk ${i}`);
        }
        for (let guard = 0; guard < 600 && enemy.attackState !== "windup"; guard += 1) {
          hold(1);
        }
        for (let i = 0; i < 24; i += 1) {
          shot(`${type} strike ${String(i).padStart(2, "0")}`);
          hold(2);
        }
        continue;
      }
      for (let i = 1; i <= 12; i += 1) {
        for (let frame = 0; frame < 18; frame += 1) {
          player.health = player.maxHealth;
          player.angle = view.angle;
          api.pump(1);
        }
        shot(`${type} ${(i * 0.3).toFixed(1)} s`);
      }
    }
    return;
  }

  if (set === "gaze") {
    const home = { x: player.x, y: player.y };
    for (const type of (only || ["scout", "brute", "spitter"])) {
      state.enemies = [];
      const enemy = hostile(type, 2.2, 0);
      const facing = Math.atan2(home.y - enemy.y, home.x - enemy.x);
      for (const [name, side] of [["from where it faces", 0], ["from a step to its left", 1.3], ["from a step to its right", -1.3]]) {
        player.x = home.x + across.x * side;
        player.y = home.y + across.y * side;
        for (let frame = 0; frame < 150; frame += 1) {
          still(enemy);
          enemy.facingAngle = facing;
          player.health = player.maxHealth;
          player.angle = Math.atan2(enemy.y - player.y, enemy.x - player.x);
          api.pump(1);
        }
        shot(`${type} ${name}`);
      }
      player.x = home.x;
      player.y = home.y;
    }
    return;
  }

  if (set === "close") {
    hostile("scout", 0.85, -0.25);
    hostile("brute", 1.0, 0.45);
    settle(200);
    shot("a Scout and a Brute where each stops to strike");
    state.enemies = [];
    const gap = Number(params.gap || 0.37);
    const stop = Number(params.stop || 0.88);
    for (let k = -2; k <= 2; k += 1) {
      const bearing = (k * gap) / stop;
      hostile("scout", Math.cos(bearing) * stop, Math.sin(bearing) * stop);
    }
    settle(200);
    shot(`five Scouts ${gap} apart, ${stop} from the frame`);
    return;
  }

  if (set === "check") {
    const weapons = ["rifle", "shotgun", "lance", "mortar", "katana"].filter((id) => !only || only.includes(id));
    for (const id of weapons) {
      if (id !== "rifle") {
        sim.rigArmament(id);
        sim.switchWeapon(id);
      }
      // A lull has one check: a hostile on the floor for a moment ends the lull before it.
      let far = Math.min(view.distance - 1.5, 6);
      while (far > 2 && !sim.canOccupyPoint(at(far, 0).x, at(far, 0).y, 0.3)) {
        far -= 0.5;
      }
      hostile("scout", far, 0);
      linger(2);
      state.enemies = [];
      linger(60);
      shot(`${id} at rest`);
      linger(300 - 2);
      for (let i = 0; i <= 10; i += 1) {
        shot(`${id} check ${(i * 0.1).toFixed(1)} s`);
        linger(6);
      }
    }
    return;
  }

  if (set === "break") {
    const { RARE } = RC.render.actors;
    RARE.apart = 0;
    RARE.every = params.rare ? 1 : 1e9;
    RARE.stands = params.rare === "stand" ? 1 : 0;
    for (const type of chassis.filter((id) => !only || only.includes(id))) {
      state.enemies = [];
      const enemy = hostile(type, 3, 0);
      settle(200);
      player.angle = Math.atan2(enemy.y - player.y, enemy.x - player.x);
      enemy.health = 1;
      for (let guard = 0; guard < 240 && state.enemies.includes(enemy); guard += 1) {
        still(enemy);
        player.health = player.maxHealth;
        sim.fireActiveWeapon();
        api.pump(1);
      }
      if (state.enemies.includes(enemy)) {
        throw new Error(`The ${type} would not break.`);
      }
      for (let i = 0; i <= 24; i += 1) {
        shot(`${type}${params.rare ? ` (${params.rare})` : ""} ${(i * 0.125).toFixed(2)} s`);
        linger(i === 0 ? 7 : 8);
      }
    }
    return;
  }

  if (set === "marks") {
    if (params.view === "over") {
      sim.v3.save.licences.relaySight = true;
      sim.setOverhead(true);
    }
    const reach = Math.min(view.distance - 1.2, 9);
    const kinds = ["scout", "brute", "skulker", "spitter", "bulwark", "scout", "seeder", "ram", "scout", "sighter"];
    // &count=<n>: how many are broken (20), a batch at a time: the floor keeps 64 marks.
    const count = Number(params.count || 20);
    let put = 0;
    for (let batch = 0; put < count && batch < 12; batch += 1) {
      for (let i = 0; i < 40 && state.enemies.length < 20 && put < count; i += 1) {
        const f = 1.6 + (((i + batch * 3) * 7) % 10) * (reach - 1.6) / 10;
        const s = ((((i + batch) * 13) % 9) - 4) * 0.55;
        if (sim.canOccupyPoint(at(f, s).x, at(f, s).y, 0.3)) {
          hostile(kinds[i % kinds.length], f, s);
          put += 1;
        }
      }
      settle(batch === 0 ? 200 : 20);
      // Half fall to a light blow and half to a heavy one: the weight of the last blow told.
      [...state.enemies].forEach((enemy, index) => {
        sim.emit("enemyHit", { enemy, damage: index % 2 ? 9 : 60, weaponId: index % 2 ? "rifle" : "shotgun", braced: false });
        sim.applyAuxDamage(enemy, 1e9);
      });
      linger(1);
      if (batch === 0) {
        shot(`${state.enemies.length ? "some" : "the first batch"} broken, as they fall`);
      }
    }
    linger(240);
    shot("four seconds on: the pieces are gone, the marks stay");
    sim.emit("waveEnded", { wave: state.wave });
    linger(36);
    shot("the wave over, 0.6 s on: the marks going");
    linger(60);
    shot("the wave over, 1.6 s on: gone");
    return;
  }

  if (set === "fight") {
    if (params.view === "over") {
      sim.v3.save.licences.relaySight = true;
      sim.setOverhead(true);
    }
    const reach = Math.min(view.distance - 1.2, 9);
    const cast = [["brute", 0.42, -0.9], ["scout", 0.3, 0.9], ["skulker", 0.55, 1.6], ["spitter", 0.8, -1.7], ["bulwark", 0.62, 0.2], ["relay", 0.92, 1.2], ["seeder", 0.95, -0.6], ["ram", 0.74, 2.3], ["sighter", 1.0, 0.4]];
    for (const [type, share, s] of cast) {
      const f = Math.max(2.2, reach * share);
      if (sim.canOccupyPoint(at(f, s).x, at(f, s).y, 0.3)) {
        hostile(type, f, s);
      }
    }
    // A fight going on: the hostiles cool where they were put, then come on for a quarter of a
    // second while the frame fires, and the picture is taken on a shot.
    settle(200);
    for (let i = 1; i <= 16; i += 1) {
      player.health = player.maxHealth;
      player.angle = view.angle;
      if (i % 8 === 0) {
        sim.fireActiveWeapon();
      }
      api.pump(1);
    }
    shot(params.view === "over" ? "fight from overhead" : "fight");
    return;
  }
  throw new Error(`lookdev has no set "${set}".`);
};
