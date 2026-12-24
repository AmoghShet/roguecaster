"use strict";

// A district's picture for the Archive: the whole district open, seen from its most open dry
// spot, with no weapon, hostiles or interface in view. It leaves the live view on screen, to be
// photographed and cut to the stage (see tools/archive-pictures.sh).
//   ?run=portrait&ui=off&id=foundry|quenchHall|slagDeep|synodVault
RCDEV.runs.portrait = async function (api, params) {
  const { sim, state, RC } = api;
  const { DISTRICTS } = RC.data.v3;
  const district = DISTRICTS.find((entry) => entry.id === (params.id || "foundry"));
  const zone = DISTRICTS.indexOf(district);
  const lastWave = district.wave ? district.wave + district.stages - 1 : 3;
  sim.v3.castIn = 0;
  sim.beginRun();
  api.pump(2);
  while (state.wave < lastWave) {
    for (let guard = 0; guard < 400 && !state.awaitingBuffPick; guard += 1) {
      api.meetBoss();
      for (const enemy of [...state.enemies]) {
        sim.applyAuxDamage(enemy, 1e6);
      }
      state.player.health = state.player.maxHealth;
      api.pump(1);
    }
    sim.skipBuffDraft();
    api.pump(1);
  }
  const { player } = state;
  // The dry cell of the district from which the most floor can be seen, and the longest look from it.
  let best = null;
  for (const cell of state.floorCells) {
    if (sim.zoneAt(cell.x + 0.5, cell.y + 0.5) !== zone || sim.isSlagCell(cell.x, cell.y)) {
      continue;
    }
    player.x = cell.x + 0.5;
    player.y = cell.y + 0.5;
    let open = 0;
    let look = { distance: 0, angle: 0 };
    const rays = [];
    for (let i = 0; i < 24; i += 1) {
      rays.push(Math.min(sim.castRay((i / 24) * Math.PI * 2).distance, 12));
      open += rays[i];
    }
    // The look is clear to both sides as well as ahead: the menu view pans a little.
    for (let i = 0; i < 24; i += 1) {
      const distance = Math.min(rays[(i + 22) % 24], rays[i], rays[(i + 2) % 24]);
      if (distance > look.distance) {
        look = { distance, angle: (i / 24) * Math.PI * 2 };
      }
    }
    open += look.distance * 6;
    if (!best || open > best.open) {
      best = { open, x: player.x, y: player.y, angle: look.angle };
    }
  }
  player.x = best.x;
  player.y = best.y;
  player.angle = best.angle;
  // One hostile is kept, far off and still, so the wave stays open and the world keeps moving.
  const [kept] = state.enemies;
  let far = state.floorCells[0];
  for (const cell of state.floorCells) {
    if (Math.hypot(cell.x - player.x, cell.y - player.y) > Math.hypot(far.x - player.x, far.y - player.y)) {
      far = cell;
    }
  }
  kept.x = far.x + 0.5;
  kept.y = far.y + 0.5;
  kept.speed = 1e-6;
  kept.attackRange = 0;
  kept.health = kept.maxHealth = 1e9;
  state.enemies = [kept];
  state.relayLinks = [];
  state.projectiles = [];
  state.hazards = [];
  state.pickups = [];
  state.groundEffects = [];
  RC.debug.scene.weaponShown = false;
  // Long enough for opened walls to finish sinking and the air to fill.
  for (let i = 0; i < 300; i += 1) {
    player.health = player.maxHealth;
    player.x = best.x;
    player.y = best.y;
    player.angle = best.angle;
    state.projectiles = [];
    state.hazards = [];
    api.pump(1);
  }
};
