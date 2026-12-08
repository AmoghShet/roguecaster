"use strict";

// Grenades: the belt on the HUD, a frag in flight and bursting, a shock bursting.
//   ?run=grenades&columns=3
RCDEV.runs.grenades = async function (api) {
  const { sim, state, RC } = api;
  const { GRENADE_RULES } = RC.data.v3;
  sim.v3.castIn = 0;
  sim.beginRun();
  api.pump(3);
  for (const letter of "grenades") {
    sim.processCheatKey(letter);
  }
  const { player } = state;
  const hold = (n) => {
    for (let i = 0; i < n; i += 1) {
      player.health = player.maxHealth;
      api.pump(1);
    }
  };
  let best = { distance: 0, angle: 0 };
  for (let i = 0; i < 64; i += 1) {
    const angle = (i / 64) * Math.PI * 2;
    const { distance } = sim.castRay(angle);
    if (distance > best.distance) {
      best = { distance, angle };
    }
  }
  player.angle = best.angle;
  const reach = Math.min(GRENADE_RULES.range, best.distance - GRENADE_RULES.wallInset);
  state.enemies = [];
  for (const back of [0, 0.7, 1.4]) {
    const enemy = sim.createEnemy("brute", player.x + Math.cos(best.angle) * (reach - back), player.y + Math.sin(best.angle) * (reach - back), 1);
    // Not zero: the presenter divides by a chassis's speed to judge its gait.
    enemy.speed = 1e-6;
    enemy.attackRange = 0;
    enemy.health = enemy.maxHealth = 1e6;
    state.enemies.push(enemy);
  }
  hold(50);
  api.capture(`belt ${state.grenades.belt} of ${GRENADE_RULES.belt}`);
  sim.throwGrenade("frag");
  hold(Math.round(state.grenades.flying[0].flight * 60 * 0.55));
  api.capture("frag in flight");
  while (state.grenades.flying.length) {
    hold(1);
  }
  hold(2);
  api.capture("frag, burst +2 frames");
  hold(10);
  api.capture("frag, burst +12 frames");
  hold(40);
  sim.throwGrenade("shock");
  while (state.grenades.flying.length) {
    hold(1);
  }
  hold(2);
  api.capture("shock, burst +2 frames");
  hold(12);
  api.capture(`shock, burst +14 frames; belt ${state.grenades.belt}`);
};
