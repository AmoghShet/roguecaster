"use strict";

// Weapon contact sheet: both guns firing, the swap, the frame strike, wall impacts.
//   ?run=weapon&ui=off&columns=4
RCDEV.runs.weapon = async function (api) {
  const { sim, state } = api;
  sim.beginRun();
  api.pump(3);
  // One hostile parked out of the way keeps the wave open, so the game does not go to refit.
  const parked = state.enemies[0];
  parked.speed = 0;
  parked.health = parked.maxHealth = 1e6;
  state.enemies = [parked];
  sim.acquireWeapon("shotgun");
  sim.switchWeapon("rifle");
  api.pump(30);

  // Face the nearest wall from a couple of cells away, so impacts are in view.
  const player = state.player;
  let best = null;
  for (let i = 0; i < 16; i += 1) {
    const angle = (i / 16) * Math.PI * 2;
    const ray = sim.castRay(angle);
    const facesParked = Math.abs(Math.atan2(Math.sin(angle - Math.atan2(parked.y - player.y, parked.x - player.x)), Math.cos(angle - Math.atan2(parked.y - player.y, parked.x - player.x)))) < 0.6;
    if (!facesParked && ray.distance > 1.6 && (!best || ray.distance < best.distance)) {
      best = { angle, distance: ray.distance };
    }
  }
  player.angle = best.angle;
  const hold = (n) => {
    for (let i = 0; i < n; i += 1) {
      player.health = player.maxHealth;
      api.pump(1);
    }
  };

  hold(2);
  api.capture("rifle, idle");
  sim.fireActiveWeapon();
  hold(1);
  api.capture("rifle, shot +1 frame");
  hold(2);
  api.capture("rifle, shot +3 frames");
  hold(5);
  api.capture("rifle, shot +8 frames");

  sim.switchWeapon("shotgun");
  hold(4);
  api.capture("swap, rifle dropping");
  hold(6);
  api.capture("swap, shotgun rising");
  hold(20);
  api.capture("shotgun, idle");
  sim.fireActiveWeapon();
  hold(1);
  api.capture("shotgun, shot +1 frame");
  hold(3);
  api.capture("shotgun, shot +4 frames");
  hold(18);
  api.capture("shotgun, pump");
  hold(50);

  for (const [frames, label] of [[3, "strike 0.05 s"], [3, "strike 0.10 s"], [2, "strike 0.13 s"], [3, "strike 0.18 s"], [5, "strike 0.27 s"], [4, "strike 0.33 s"]]) {
    if (label === "strike 0.05 s") {
      sim.performMelee();
    }
    hold(frames);
    api.capture(label);
  }
};
