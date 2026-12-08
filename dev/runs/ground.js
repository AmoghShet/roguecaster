"use strict";

// Ground effects in the world: a patch that burns both sides, with hostiles walking through it.
//   ?run=ground&ui=off&columns=3
RCDEV.runs.ground = async function (api) {
  const { sim, state } = api;
  sim.beginRun();
  api.pump(3);
  const player = state.player;
  let best = null;
  for (let i = 0; i < 48; i += 1) {
    const angle = (i / 48) * Math.PI * 2;
    const ray = sim.castRay(angle);
    if (!best || ray.distance > best.distance) {
      best = { angle, distance: ray.distance };
    }
  }
  player.angle = best.angle;
  const reach = Math.min(best.distance - 1, 3.2);
  const at = (ahead) => ({ x: player.x + Math.cos(best.angle) * ahead, y: player.y + Math.sin(best.angle) * ahead });
  state.enemies = [];
  for (const [type, ahead] of [["scout", reach + 1.4], ["brute", reach + 2.2]]) {
    const spot = at(Math.min(ahead, best.distance - 0.6));
    const enemy = sim.createEnemy(type, spot.x, spot.y, 1);
    enemy.health = enemy.maxHealth = 400;
    state.enemies.push(enemy);
  }
  sim.spawnGroundEffect({
    kind: "patch",
    ...at(reach),
    radius: 1.1,
    color: "#ffb13a",
    life: 4,
    frame: { damage: 4, interval: 0.5, slow: 0.7 },
    hostiles: { damage: 8, interval: 0.5, slow: 0.7, slowFor: 0.6 },
  });
  const hold = (frames) => {
    for (let i = 0; i < frames; i += 1) {
      player.health = player.maxHealth;
      api.pump(1);
    }
  };
  hold(8);
  api.capture("patch opening");
  hold(50);
  api.capture(`1 s in: scout ${state.enemies[0]?.health.toFixed(0)}, brute ${state.enemies[1]?.health.toFixed(0)}`);
  hold(60);
  api.capture(`2 s in: scout ${state.enemies[0]?.health.toFixed(0)}, brute ${state.enemies[1]?.health.toFixed(0)}`);
  hold(100);
  api.capture("closing");
  hold(30);
  api.capture(`gone: ${state.groundEffects.length} effects left`);
};
