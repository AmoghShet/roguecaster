"use strict";

// The slag mortar: at rest, the shot, the shell in flight, the landing, the patch burning.
//   ?run=mortar&ui=off&columns=4
RCDEV.runs.mortar = async function (api) {
  const { sim, state, RC } = api;
  const weapon = RC.data.v3.ARMAMENTS.mortar;
  sim.v3.castIn = 0;
  sim.beginRun();
  api.pump(3);
  const player = state.player;
  const hold = (n) => {
    for (let i = 0; i < n; i += 1) {
      player.health = player.maxHealth;
      api.pump(1);
    }
  };
  let best = null;
  for (let i = 0; i < 64; i += 1) {
    const angle = (i / 64) * Math.PI * 2;
    const ray = sim.castRay(angle);
    if (!best || ray.distance > best.distance) {
      best = { angle, distance: ray.distance };
    }
  }
  player.angle = best.angle;
  const reach = Math.min(weapon.range, best.distance - weapon.wallInset);
  state.enemies = [];
  for (const [type, side] of [["brute", 0], ["scout", 0.6], ["scout", -0.6]]) {
    const enemy = sim.createEnemy(
      type,
      player.x + Math.cos(best.angle) * reach - Math.sin(best.angle) * side,
      player.y + Math.sin(best.angle) * reach + Math.cos(best.angle) * side,
      1,
    );
    // Not zero: the presenter divides by a chassis's speed to judge its gait.
    enemy.speed = 1e-6;
    enemy.health = enemy.maxHealth = 1e6;
    enemy.attackRange = 0;
    state.enemies.push(enemy);
  }
  sim.rigArmament("mortar");
  sim.switchWeapon("mortar");
  hold(40);
  api.capture(`mortar, idle (lands ${reach.toFixed(1)} cells out)`);
  sim.fireActiveWeapon();
  const { flight } = state.armament.shells[0];
  hold(1);
  api.capture("shot +1 frame");
  hold(5);
  api.capture("shot +6 frames");
  hold(Math.round(flight * 60 * 0.5) - 6);
  api.capture("shell at the top of its arc");
  hold(Math.round(flight * 60 * 0.35));
  api.capture("shell coming down");
  while (state.armament.shells.length) {
    hold(1);
  }
  hold(2);
  api.capture("landed +2 frames");
  hold(40);
  api.capture("patch burning, tube run out");
  hold(Math.round((weapon.patch.life - 1.1) * 60));
  api.capture("patch going out");
};
