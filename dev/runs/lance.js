"use strict";

// The lance: at rest, winding up, the shot down a lane of hostiles, and the swap.
//   ?run=lance&ui=off&columns=4
RCDEV.runs.lance = async function (api) {
  const { sim, state, RC } = api;
  const { windUp } = RC.data.v3.ARMAMENTS.lance;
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
  state.enemies = [];
  for (const [type, distance] of [["scout", 0.42], ["brute", 0.62], ["scout", 0.8]]) {
    const enemy = sim.createEnemy(type, player.x + Math.cos(best.angle) * best.distance * distance, player.y + Math.sin(best.angle) * best.distance * distance, 1);
    // Not zero: the presenter divides by a chassis's speed to judge its gait.
    enemy.speed = 1e-6;
    enemy.health = enemy.maxHealth = type === "brute" ? 1e6 : 20;
    enemy.attackRange = 0;
    state.enemies.push(enemy);
  }
  sim.rigArmament("lance");
  sim.switchWeapon("lance");
  hold(40);
  api.capture(`lance, idle (lane ${best.distance.toFixed(1)} cells)`);
  sim.fireActiveWeapon();
  hold(Math.round(windUp * 60 * 0.35));
  api.capture("winding up, a third");
  hold(Math.round(windUp * 60 * 0.55));
  api.capture("winding up, nearly full");
  while (state.armament.windUp !== null) {
    hold(1);
  }
  hold(1);
  api.capture("shot +1 frame");
  hold(3);
  api.capture("shot +4 frames");
  hold(8);
  api.capture("shot +12 frames");
  hold(14);
  api.capture("shot +26 frames");
  hold(60);
  sim.switchWeapon("rifle");
  hold(5);
  api.capture("swap, lance dropping");
};
