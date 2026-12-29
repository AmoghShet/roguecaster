"use strict";

// Shotgun pellet spray: the blast against a wall at three ranges and against a hostile.
//   ?run=spray&ui=off&columns=4
RCDEV.runs.spray = async function (api) {
  const { sim, state } = api;
  sim.v3.castIn = 0;
  sim.beginRun();
  api.pump(3);
  // One hostile kept alive keeps the wave open, so the game does not go to refit.
  const parked = state.enemies[0];
  // Not zero: the presenter divides by a chassis's speed to judge its gait.
  parked.speed = 1e-6;
  parked.health = parked.maxHealth = 1e6;
  state.enemies = [parked];
  sim.acquireWeapon("shotgun");
  sim.switchWeapon("shotgun");
  api.pump(40);

  const player = state.player;
  const hold = (n) => {
    for (let i = 0; i < n; i += 1) {
      player.health = player.maxHealth;
      api.pump(1);
    }
  };
  const awayFromParked = (angle) => {
    const toParked = Math.atan2(parked.y - player.y, parked.x - player.x);
    return Math.abs(Math.atan2(Math.sin(angle - toParked), Math.cos(angle - toParked))) > 0.7;
  };
  // The direction whose wall is nearest to the wanted range.
  const faceWallAt = (range) => {
    let best = null;
    for (let i = 0; i < 48; i += 1) {
      const angle = (i / 48) * Math.PI * 2;
      const miss = Math.abs(sim.castRay(angle).distance - range);
      if (awayFromParked(angle) && (!best || miss < best.miss)) {
        best = { angle, miss };
      }
    }
    player.angle = best.angle;
  };

  for (const range of [1.6, 3, 5]) {
    faceWallAt(range);
    hold(50);
    sim.fireActiveWeapon();
    for (const frames of [2, 2, 2, 3]) {
      hold(frames);
      api.capture(`wall ${sim.castRay(player.angle).distance.toFixed(1)} cells, +${Math.round((state.time - player.lastShotAt) * 60)} frames`);
    }
  }

  faceWallAt(4);
  parked.x = player.x + Math.cos(player.angle) * 2.2;
  parked.y = player.y + Math.sin(player.angle) * 2.2;
  hold(50);
  sim.fireActiveWeapon();
  for (const frames of [2, 2, 2, 3]) {
    hold(frames);
    api.capture(`hostile at 2.2 cells, +${Math.round((state.time - player.lastShotAt) * 60)} frames`);
  }
};
