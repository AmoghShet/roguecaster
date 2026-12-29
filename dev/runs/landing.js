"use strict";

// A wave arriving, as the page shows it (the plot above all): the page as it stands `at` seconds
// into a descent. The countdown is 8 s and the cast-in 3 s, so 9.5 is mid cast-in and 12 is a
// second after the wave lands.
//   dev/shot.sh "run=landing&seed=7&at=9.5" out.png
//   &again=1: a second descent begun after two seconds of a first, so the frame's cast-in is the
//   short one that every descent but a page's first has (js/ui/death.js).
RCDEV.runs.landing = async function (api, params) {
  const { sim } = api;
  if (params.again) {
    sim.beginRun();
    api.pump(120);
  }
  sim.beginRun();
  api.pump(Math.round(Number(params.at || 9.5) * 60));
};
