"use strict";

// Being hurt, as the page shows it: the bands, the wash and the rock for a blow of a given size.
//   dev/shot.sh "run=hurt&amount=16&side=left&at=0.1" out.png
//   amount: of the frame's 100 health. side: front, left, right, behind. at: seconds after the blow.
RCDEV.runs.hurt = async function (api, params) {
  const { sim, state } = api;
  sim.beginRun();
  api.pump(30);
  const { player } = state;
  const bearing = { front: 0, left: -Math.PI / 2, right: Math.PI / 2, behind: Math.PI }[params.side || "left"];
  sim.damagePlayer(Number(params.amount || 16), {
    x: player.x + Math.cos(player.angle + bearing) * 2,
    y: player.y + Math.sin(player.angle + bearing) * 2,
  }, "brute");
  api.pump(Math.round(Number(params.at || 0.1) * 60));
};
