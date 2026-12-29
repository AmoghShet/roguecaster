"use strict";

// The first frame of a run: what the frame is looking at as it begins.  ?run=start&seed=<n>
RCDEV.runs.start = async function (api, params) {
  const { sim, state } = api;
  sim.beginRun();
  api.pump(2);
  const { distance } = sim.castRay(state.player.angle);
  api.capture(`seed ${params.seed}: ${distance.toFixed(1)} cells clear ahead`);
};
