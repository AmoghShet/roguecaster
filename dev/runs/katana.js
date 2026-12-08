"use strict";

// The katana: at rest, then each of its four cuts frame by frame, the last with the blade breaking.
//   ?run=katana&ui=off&columns=6
//   &air=1 cuts at nothing, so the blade's own path can be read without a hostile coming apart.
RCDEV.runs.katana = async function (api, params) {
  const { sim, state, RC } = api;
  const weapon = RC.data.v3.ARMAMENTS.katana;
  sim.v3.castIn = 0;
  sim.beginRun();
  api.pump(3);
  const { player } = state;
  let best = { distance: 0, angle: 0 };
  for (let i = 0; i < 64; i += 1) {
    const angle = (i / 64) * Math.PI * 2;
    const { distance } = sim.castRay(angle);
    if (distance > best.distance) {
      best = { distance, angle };
    }
  }
  player.angle = best.angle;
  const hold = (n) => {
    for (let i = 0; i < n; i += 1) {
      player.health = player.maxHealth;
      api.pump(1);
    }
  };
  const victim = () => {
    const enemy = sim.createEnemy("brute", player.x + Math.cos(best.angle) * 1.05, player.y + Math.sin(best.angle) * 1.05, 1);
    // Not zero: the presenter divides by a chassis's speed to judge its gait.
    enemy.speed = 1e-6;
    enemy.attackRange = 0;
    state.enemies.push(enemy);
  };
  // One hostile far off keeps the wave open.
  const far = sim.createEnemy("scout", player.x - Math.cos(best.angle) * 40, player.y - Math.sin(best.angle) * 40, 1);
  far.speed = 1e-6;
  far.attackRange = 0;
  far.health = far.maxHealth = 1e9;
  state.enemies = [far];
  sim.rigArmament("katana");
  state.activeWeaponId = "katana";
  state.weaponSwapTimer = 0;
  hold(40);
  api.capture("at rest");
  for (let number = 1; number <= 4; number += 1) {
    state.armament.katana.edge = weapon.edge - number + 1;
    state.player.fireCooldown = 0;
    if (!params.air) {
      victim();
    }
    hold(2);
    sim.fireActiveWeapon();
    let at = 0;
    for (const frames of [1, 2, 2, 3, 4, 6]) {
      hold(frames);
      at += frames;
      api.capture(`cut ${number} +${at} frames`);
    }
    hold(30);
    // A cut at nothing spends no edge, so the run moves it on itself.
  }
  api.capture(`after the fourth: holds ${state.weaponInventory.join(" + ")}`);
};
