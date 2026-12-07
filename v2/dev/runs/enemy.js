"use strict";

// Enemy rig contact sheet: every pose a chassis shows, without running the fight.
//   ?run=enemy&type=brute[&elite=frenzied][&kind=lunge][&dist=2.1][&columns=4]
RCDEV.runs.enemy = async function (api, params) {
  const { RC, sim, state } = api;
  const { scene, renderer } = RC.debug;
  const type = params.type || "scout";
  const dist = Number(params.dist || 2.1);
  const STEP = 1 / 60;

  sim.beginRun();
  api.pump(3);
  state.enemies = [];
  state.projectiles = [];
  state.hazards = [];

  // An open stretch of floor to stand the subject in.
  const { map } = state;
  const open = (x, y) => x >= 0 && y >= 0 && x < map.width && y < map.height && map.cells[y * map.width + x] === 1;
  let spot = null;
  for (let y = 1; y < map.height - 1 && !spot; y += 1) {
    for (let x = 1; x < map.width - 5 && !spot; x += 1) {
      let clear = true;
      for (let dx = 0; dx <= 4 && clear; dx += 1) {
        clear = open(x + dx, y - 1) && open(x + dx, y) && open(x + dx, y + 1);
      }
      if (clear) {
        spot = { x: x + 0.5, y: y + 0.5 };
      }
    }
  }
  if (!spot) {
    throw new Error("No open stretch in this arena; reload for another seed.");
  }
  const player = state.player;
  player.x = spot.x;
  player.y = spot.y;
  // Turned a little, so the subject stands clear of the weapon.
  player.angle = 0.2;
  state.mouseDelta = 0;

  const enemy = sim.createEnemy(type, spot.x + dist, spot.y, 1);
  if (params.elite) {
    sim.applyEliteMod(enemy, params.elite);
  }
  enemy.attackTimer = 99;
  state.enemies.push(enemy);
  const home = { x: enemy.x, y: enemy.y };
  const TOWARD = Math.PI;
  const SIDE = Math.PI / 2;
  const QUARTER = Math.PI * 0.78;

  function frames(n, each) {
    for (let i = 0; i < n; i += 1) {
      if (each) {
        each(i);
      }
      // A work light, so the sheet shows the model rather than the room's mood.
      renderer.addLight(player.x + 0.4, 1.3, player.y - 0.7, [2.2, 2.0, 1.8], 6);
      renderer.addLight(enemy.x + 0.6, 0.9, enemy.y + 1.2, [0.5, 0.7, 1.0], 5);
      scene.frame(STEP, 1);
    }
  }
  function settle(facing) {
    enemy.x = home.x;
    enemy.y = home.y;
    enemy.facingAngle = facing;
    enemy.attackState = "ready";
    enemy.attackKind = "standard";
    frames(40);
  }
  function walk(facing, count) {
    enemy.facingAngle = facing;
    frames(count, () => {
      enemy.x += Math.cos(facing) * enemy.speed * STEP;
      enemy.y += Math.sin(facing) * enemy.speed * STEP;
    });
  }
  function windup(kind, facing, progress) {
    enemy.facingAngle = facing;
    enemy.attackState = "windup";
    enemy.attackKind = kind;
    enemy.aimAngle = TOWARD;
    enemy.attackTargetX = player.x + 0.6;
    enemy.attackTargetY = player.y;
    enemy.attackDuration = 0.6;
    const total = Math.round(36 * progress);
    frames(total, (i) => {
      enemy.attackTimer = 0.6 * (1 - (i + 1) / 36);
    });
  }
  function resolve(kind, after) {
    enemy.attackState = "recover";
    enemy.attackTimer = 0.5;
    sim.emit("enemyAttackResolved", { enemy, kind });
    frames(after);
  }

  const kind = params.kind || (type === "seeder" ? "seed" : "standard");
  const resolved = kind === "standard" && enemy.ranged ? "ranged" : kind;

  frames(18);
  api.capture("cast-in 0.3 s");
  frames(40);
  settle(TOWARD);
  api.capture("idle, front");
  settle(QUARTER);
  api.capture("idle, three-quarter");
  settle(SIDE);
  api.capture("idle, side");

  enemy.x = home.x;
  enemy.y = home.y - 0.5;
  walk(SIDE, 14);
  api.capture("walk, side A");
  walk(SIDE, 5);
  api.capture("walk, side B");
  walk(SIDE, 5);
  api.capture("walk, side C");
  enemy.x = home.x + 0.5;
  enemy.y = home.y;
  walk(TOWARD, 22);
  api.capture("walk, toward");

  settle(QUARTER);
  windup(kind, QUARTER, 0.5);
  api.capture(`${kind} windup 50%`);
  settle(QUARTER);
  windup(kind, QUARTER, 1);
  api.capture(`${kind} windup 100%`);
  resolve(resolved, 4);
  api.capture("strike +0.07 s");
  frames(8);
  api.capture("recover +0.2 s");

  settle(SIDE);
  windup(kind, SIDE, 1);
  api.capture(`${kind} windup, side`);
  resolve(resolved, 5);
  api.capture("strike, side");

  if (type === "bulwark") {
    settle(TOWARD);
    enemy.braceStrength = 1;
    frames(10);
    api.capture("braced, front");
    enemy.facingAngle = QUARTER;
    frames(10);
    api.capture("braced, three-quarter");
    enemy.braceStrength = 0;
  }

  settle(QUARTER);
  enemy.flash = 0.07;
  sim.emit("enemyHit", { enemy, damage: 10, weaponId: "rifle", braced: false });
  frames(3);
  api.capture("flinch");

  settle(QUARTER);
  enemy.health = 0;
  sim.emit("enemyKilled", { enemy });
  state.enemies = [];
  frames(6);
  api.capture("death +0.1 s");
  frames(20);
  api.capture("death +0.43 s");
};
