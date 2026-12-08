"use strict";

// A real fight under game lighting: the full roster placed in front of the player, sim running.
//   ?run=fight[&types=scout,brute,...][&elite=1][&frames=240][&every=30][&shoot=1][&columns=4]
RCDEV.runs.fight = async function (api, params) {
  const { RC, sim, state } = api;
  const types = (params.types || "scout,brute,spitter,skulker,relay,bulwark,seeder").split(",");
  const frames = Number(params.frames || 240);
  const every = Number(params.every || 30);

  sim.beginRun();
  api.pump(3);
  state.enemies = [];

  // The most open floor cell: the fight is staged around it.
  const { map } = state;
  const open = (x, y) => x >= 0 && y >= 0 && x < map.width && y < map.height && map.cells[y * map.width + x] === 1;
  let best = null;
  for (let y = 2; y < map.height - 2; y += 1) {
    for (let x = 2; x < map.width - 2; x += 1) {
      let room = 0;
      for (let dy = -3; dy <= 3; dy += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          room += open(x + dx, y + dy) ? 1 : 0;
        }
      }
      if (open(x, y) && (!best || room > best.room)) {
        best = { x: x + 0.5, y: y + 0.5, room };
      }
    }
  }
  const player = state.player;
  // Back the player off to the edge of the open patch, looking across it.
  let px = best.x;
  while (open(Math.floor(px - 1), Math.floor(best.y)) && best.x - px < 3) {
    px -= 1;
  }
  player.x = px;
  player.y = best.y;
  player.angle = 0;

  types.forEach((type, i) => {
    const row = Math.floor(i / 4);
    const column = (i % 4) - 1.5;
    let x = player.x + 2.6 + row * 1.3;
    let y = player.y + column * 0.9;
    if (!sim.canOccupyPoint(x, y, 0.3)) {
      x = best.x;
      y = best.y;
    }
    const enemy = sim.createEnemy(type, x, y, 8);
    if (params.elite) {
      const mods = RC.data.enemies.ENEMY_ARCHETYPES[type].eliteMods;
      sim.applyEliteMod(enemy, mods[i % mods.length]);
    }
    enemy.health = enemy.maxHealth = 4000;
    enemy.attackTimer = 0.2 + i * 0.12;
    state.enemies.push(enemy);
  });

  if (params.spectate) {
    // Watch from above and behind the player's shoulder instead of through their eyes.
    const renderer = RC.debug.renderer;
    const setCamera = renderer.setCamera;
    renderer.setCamera = (camera) => setCamera({ ...camera, x: player.x - 0.6, y: 1.38, z: player.y, yaw: 0, pitch: -0.42, roll: 0 });
  }

  for (let i = 1; i <= frames; i += 1) {
    player.health = player.maxHealth;
    if (params.shoot && i % 9 === 0) {
      const target = state.enemies[(i / 9) % state.enemies.length | 0];
      if (target) {
        player.angle = Math.atan2(target.y - player.y, target.x - player.x);
        sim.fireActiveWeapon();
      }
    }
    api.pump(1);
    if (i % every === 0) {
      api.capture(`t = ${(i / 60).toFixed(2)} s`);
    }
  }
  if (params.kill) {
    for (const enemy of [...state.enemies]) {
      enemy.health = 1;
      sim.applyAuxDamage(enemy, 50);
    }
    api.pump(8);
    api.capture("all killed +0.13 s");
    api.pump(24);
    api.capture("all killed +0.53 s");
  }
};
