"use strict";

// Dev only. Pictures for the look-dev lab (dev/lab/): the same frozen frame drawn as the game
// draws it and again with the lab's experiments on, so that what differs is the experiment.
//   dev/shot.html?run=lookdev&lab=1&ui=off&seed=7&set=<set>[&wave=<n>][&view=over][&only=<id,id>]
//     set=hostiles   every chassis, close, one after another: as the game has it, then treated
//     set=weapons    every weapon in the hand, the same
//     set=player     the player's figure (the overhead view's), close and as it is played
//     set=ideas      one fight, drawn once for each experiment alone, and for all of them
//   &treat=<switch,switch> treats the models with those switches alone, not with all of them
//   Without &lab=1 only the "game" picture of each is taken: the lab is not loaded at all. That
//   is how the lab's own "game" pictures are checked against the game's.
// Every picture's caption is "<subject> | <variant>": the sheets are cut from those.
RCDEV.runs.lookdev = async function (api, params) {
  const { RC, sim, state } = api;
  const { renderer, scene } = RC.debug;
  const { lab } = renderer.look;
  const set = params.set || "hostiles";
  const only = params.only ? params.only.split(",") : null;

  // What a model gets when it is "treated": the surface, the occlusion, the rim, the shadow.
  const OFF = { detail: 0, ao: 0, rim: 0, fog: 0, shadow: 0, contact: 0 };
  const ALL = { detail: 1, ao: 1, rim: 0.3, shadow: 1, contact: 1 };
  // &treat=detail,contact treats with those alone (for telling the experiments apart on one model).
  const TREATED = params.treat ? Object.fromEntries(params.treat.split(",").map((key) => [key, ALL[key]])) : ALL;
  const GAME_LOOK = { bloomStrength: renderer.look.bloomStrength, bloomThreshold: renderer.look.bloomThreshold, emissiveBoost: renderer.look.emissiveBoost };

  // One picture of the frame as it stands, under these lab switches and these look values.
  function shot(subject, variant, switches = {}, look = {}) {
    if (lab) {
      Object.assign(lab, OFF, switches);
    } else if (Object.keys(switches).length || Object.keys(look).length) {
      return;
    }
    Object.assign(renderer.look, GAME_LOOK, look);
    api.redraw();
    api.capture(`${subject} | ${variant}`);
    Object.assign(renderer.look, GAME_LOOK);
    if (lab) {
      Object.assign(lab, OFF);
    }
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
      shot(type, "game");
      shot(type, "treated", TREATED);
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
      shot(id, "game");
      shot(id, "treated", TREATED);
    }
    if (!only || only.includes("knife")) {
      sim.switchWeapon("rifle");
      settle(60);
      sim.performMelee();
      api.pump(5);
      shot("knife", "game");
      shot("knife", "treated", TREATED);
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
    shot("player, as it is played", "game");
    shot("player, as it is played", "treated", TREATED);
    // Close: from in front and to one side, a little above its head.
    lens = lookFrom(at(2.6, 1.5), 1.05, player, 0.6);
    api.pump(2);
    shot("player, close", "game");
    shot("player, close", "treated", TREATED);
    lens = lookFrom(at(-2.6, -1.5), 1.05, player, 0.6);
    api.pump(2);
    shot("player, from behind", "game");
    shot("player, from behind", "treated", TREATED);
    return;
  }

  if (set === "ideas") {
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
    const name = params.view === "over" ? "fight from overhead" : "fight";
    shot(name, "game");
    shot(name, "1 surface detail", { detail: 1 });
    shot(name, "2a occlusion from the site", { ao: 1 });
    shot(name, "2b occlusion between parts", { contact: 1 });
    shot(name, "2c shadow map", { shadow: 1 });
    shot(name, "3a rim", { rim: 0.45 });
    shot(name, "3b fog that carries light", { fog: 1 });
    shot(name, "3c bloom off", {}, { bloomStrength: 0 });
    shot(name, "3c bloom wider and stronger", {}, { bloomStrength: 0.75, bloomThreshold: 0.8 });
    shot(name, "models treated", TREATED);
    shot(name, "everything", { ...TREATED, fog: 1 });
    return;
  }
  throw new Error(`lookdev has no set "${set}".`);
};
