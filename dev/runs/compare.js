"use strict";

// V3's side of the v1/v3 comparison (dev/v1.js is v1's): a slice of a seeded descent
// (dev/slices.js), shown as V3 shows it, then the frame fires a burst.
//   ?run=compare&scene=start|foundry|maps|<slice>  [&marks=120]  [&fingerprint=1]
//     maps: the whole ground of the first game and of V3 at wave 20, on the same seed and scale
// Every first-time note is marked as said, so the screen is the one a returning player sees.
RCDEV.runs.compare = async function (api, params) {
  const { sim, state, RC } = api;
  for (const id of [...Object.keys(RC.data.v3.FIRST_NOTES), ...Object.keys(RC.data.v3.FIRST_GUIDES)]) {
    sim.tell(`note:${id}`);
  }
  sim.tell("prompts");
  sim.tell("foundry");
  for (const { id } of RC.data.v3.FOUNDRY_SHELVES) {
    sim.tell(`shelf:${id}`);
  }
  if (params.marks) {
    state.bankedPoints = Number(params.marks);
  }
  const scene = params.scene || "start";
  if (scene === "start" || scene === "foundry") {
    sim.showOverlay(scene);
    api.pump(30);
    return;
  }

  await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `dev/slices.js?t=${Date.now()}`;
    script.onload = resolve;
    script.onerror = () => reject(new Error("dev/slices.js did not load."));
    document.body.append(script);
  });
  if (scene === "maps") {
    drawMaps(RC);
    return;
  }
  RCDEV_SLICES.play(sim, scene);
  // The damage numbers of waves cleared in no time would all still be in the air, and the wave's
  // banner still up.
  RC.debug.feedback.reset();
  for (const id of ["banner", "statusCopy"]) {
    document.getElementById(id).classList.add("hidden");
  }
  if (params.fingerprint) {
    document.getElementById("devError").textContent = RCDEV_SLICES.fingerprint(state);
  }
  if (state.awaitingBuffPick) {
    api.pump(20);
    return;
  }
  const { player } = state;
  if (state.activeWeaponId === "katana") {
    // The katana reaches 1.4 cells: the frame waits, turned to the nearest hostile, for one to come
    // that close, then cuts.
    for (let i = 0; i < 600; i += 1) {
      player.health = player.maxHealth;
      const near = state.enemies.filter((enemy) => sim.hasClearPath(player.x, player.y, enemy.x, enemy.y)).sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y))[0];
      if (near) {
        player.angle = Math.atan2(near.y - player.y, near.x - player.x);
        if (Math.hypot(near.x - player.x, near.y - player.y) < 1.3) {
          break;
        }
      }
      api.pump(1);
    }
  }
  for (let i = 0; i < RCDEV_SLICES.ACTION_FRAMES[state.activeWeaponId]; i += 1) {
    player.health = player.maxHealth;
    if (i === 0) {
      sim.fireActiveWeapon();
    }
    api.pump(1);
  }
};

// The first game's ground is V3's Foundry on the first game's rules (sim.v3.classic), which the
// comparison suites hold to the first game cell for cell.
function drawMaps(RC) {
  const { DISTRICTS, SLAG_FLOOR } = RC.data.v3;
  const grounds = [
    { classic: true, wave: 12, title: "v1: its largest map, from wave 3 on" },
    { classic: false, wave: 20, title: "v3: wave 20" },
  ].map(({ classic, wave, title }) => {
    const memory = new Map();
    const sim = RC.sim.createSim({ seed: 1, storage: { getItem: (key) => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, String(value)) } });
    sim.v3.classic = classic;
    RCDEV_SLICES.advance(sim, wave);
    return { state: sim.state, title };
  });
  const canvas = document.createElement("canvas");
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  canvas.style.cssText = "position:fixed;inset:0;z-index:40;width:100vw;height:100vh;";
  document.body.append(canvas);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#08070a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const cell = Math.floor(Math.min((canvas.height - 140) / grounds[1].state.mapHeight, (canvas.width * 0.6) / grounds[1].state.mapWidth));
  let left = 60;
  for (const { state, title } of grounds) {
    const top = (canvas.height - state.mapHeight * cell) / 2 + 20;
    for (let y = 0; y < state.mapHeight; y += 1) {
      for (let x = 0; x < state.mapWidth; x += 1) {
        const index = y * state.mapWidth + x;
        if (state.map.cells[index] !== 1) {
          continue;
        }
        ctx.fillStyle = state.slag[index] ? SLAG_FLOOR.plot : DISTRICTS[state.zones[index]].look.plot;
        ctx.fillRect(left + x * cell, top + y * cell, cell - 1, cell - 1);
      }
    }
    ctx.fillStyle = "#f0e6d8";
    ctx.font = "600 26px 'DIN Condensed', 'Avenir Next Condensed', sans-serif";
    ctx.fillText(title, left, top - 40);
    ctx.fillStyle = "#b0a396";
    ctx.font = "18px 'Avenir Next Condensed', sans-serif";
    ctx.fillText(`${state.mapWidth} x ${state.mapHeight} cells, ${state.floorCells.length.toLocaleString()} of them floor`, left, top - 14);
    left += state.mapWidth * cell + 80;
  }
}
