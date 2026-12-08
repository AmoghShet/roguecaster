"use strict";

// A wave being cast in: the marks on the floor, the map and the count, then the landing.
//   ?run=arrivals&columns=3
RCDEV.runs.arrivals = async function (api) {
  const { sim, state } = api;
  sim.beginRun();
  api.pump(2);
  const { player } = state;
  // Bring three of the wave into view ahead of the frame, as a player would see the nearest of it.
  let best = { distance: 0, angle: 0 };
  for (let i = 0; i < 64; i += 1) {
    const angle = (i / 64) * Math.PI * 2;
    const { distance } = sim.castRay(angle);
    if (distance > best.distance) {
      best = { distance, angle };
    }
  }
  player.angle = best.angle;
  state.arriving.hostiles.slice(0, 3).forEach((hostile, index) => {
    const out = Math.min(best.distance - 1, 3 + index * 1.4);
    hostile.x = player.x + Math.cos(best.angle) * out - Math.sin(best.angle) * (index - 1) * 0.5;
    hostile.y = player.y + Math.sin(best.angle) * out + Math.cos(best.angle) * (index - 1) * 0.5;
  });
  api.pump(30);
  api.capture(`cast in: ${state.arriving.timer.toFixed(1)} s to go, ${state.arriving.hostiles.length} arriving`);
  api.pump(120);
  api.capture(`cast in: ${state.arriving.timer.toFixed(1)} s to go`);
  while (state.arriving.hostiles.length) {
    api.pump(1);
  }
  api.pump(2);
  api.capture(`landed: ${state.enemies.length} hostiles`);
};
