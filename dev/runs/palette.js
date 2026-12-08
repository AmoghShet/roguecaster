"use strict";

// District colour study: one view of today's arena, graded four ways. A look at palettes only;
// the geometry is the Foundry's in every panel.  ?run=palette&ui=off&columns=2
RCDEV.runs.palette = async function (api, params) {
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
  player.angle = best.angle + Number(params.turn || 0);
  const stand = state.enemies.slice(0, 2);
  stand.forEach((enemy, i) => {
    const reach = Math.min(best.distance - 0.8, 3.2 + i * 1.5);
    enemy.x = player.x + Math.cos(best.angle) * reach - Math.sin(best.angle) * (i ? 0.3 : -0.3);
    enemy.y = player.y + Math.sin(best.angle) * reach + Math.cos(best.angle) * (i ? 0.3 : -0.3);
    enemy.speed = 1e-6;
    enemy.health = enemy.maxHealth = 1e6;
  });
  state.enemies = stand;
  for (let i = 0; i < 50; i += 1) {
    player.health = player.maxHealth;
    api.pump(1);
  }

  const source = document.getElementById("game");
  const grades = [
    ["Foundry (today): rust, brown-grey, ember", "none"],
    ["Quench Hall: silver-white steel, teal light", "hue-rotate(158deg) saturate(0.5) brightness(1.5) contrast(1.05)"],
    ["Slag Deep: black glass, sulphur yellow", "hue-rotate(34deg) saturate(1.4) brightness(0.8) contrast(1.5)"],
    ["Synod Vault: bone-white stone, gold light", "sepia(0.75) saturate(0.7) brightness(1.75) contrast(0.92)"],
  ];
  const sheet = document.getElementById("devSheet");
  for (const [label, filter] of grades) {
    const copy = document.createElement("canvas");
    copy.width = source.width;
    copy.height = source.height;
    const ctx = copy.getContext("2d");
    ctx.filter = filter;
    ctx.drawImage(source, 0, 0);
    const figure = document.createElement("figure");
    const image = new Image();
    image.src = copy.toDataURL("image/jpeg", 0.92);
    const caption = document.createElement("figcaption");
    caption.textContent = label;
    figure.append(image, caption);
    sheet.append(figure);
  }
};
