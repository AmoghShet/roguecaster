"use strict";

// A wave arriving, as the page shows it (the plot above all): the page as it stands `at` seconds
// into a descent. The countdown is 8 s and the cast-in 3 s, so 9.5 is mid cast-in and 12 is a
// second after the wave lands.
//   dev/shot.sh "run=landing&seed=7&at=9.5" out.png
RCDEV.runs.landing = async function (api, params) {
  const { sim } = api;
  sim.beginRun();
  api.pump(Math.round(Number(params.at || 9.5) * 60));
};
