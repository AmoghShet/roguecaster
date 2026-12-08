"use strict";

// A bot plays the whole loop through the real interface: fight, refit, arena growth, death, menu.
//   ?run=loop[&waves=6][&columns=4]
RCDEV.runs.loop = async function (api, params) {
  const { sim, state } = api;
  const waves = Number(params.waves || 6);
  const player = state.player;
  const types = new Set();
  let frames = 0;
  let shownWave = 0;
  let refits = 0;

  api.click('button[data-action="start-run"]');
  api.pump(5);
  while (state.running && state.wave <= waves && frames < 60 * 400) {
    frames += 1;
    if (state.overlayMode === "intermission") {
      refits += 1;
      api.pump(10);
      api.click("[data-offer-id]");
      api.pump(4);
      if (state.overlayMode === "intermission") {
        const slots = [...document.querySelectorAll("[data-slot-key]")];
        slots[refits % slots.length].click();
      }
      api.pump(4);
      continue;
    }
    player.health = player.maxHealth;
    for (const enemy of state.enemies) {
      types.add(enemy.type);
    }
    let target = null;
    let nearest = Infinity;
    for (const enemy of state.enemies) {
      const away = Math.hypot(enemy.x - player.x, enemy.y - player.y);
      if (away < nearest && sim.hasClearPath(player.x, player.y, enemy.x, enemy.y)) {
        nearest = away;
        target = enemy;
      }
    }
    if (target) {
      player.angle = Math.atan2(target.y - player.y, target.x - player.x);
      if (nearest < 0.9) {
        sim.performMelee();
      }
      sim.fireActiveWeapon();
    } else if (state.enemies.length && frames % 240 === 0) {
      // Nothing in sight: step to the nearest hostile's side, as a player walking over would.
      const enemy = state.enemies[0];
      player.x = enemy.x;
      player.y = enemy.y;
      sim.unstickEntity(player, 0.2);
    }
    if (frames % 600 === 300) {
      sim.cycleWeapons(1);
    }
    api.pump(1);
    if (state.wave !== shownWave && state.enemies.length) {
      shownWave = state.wave;
      api.pump(50);
      api.capture(`wave ${state.wave}, ${state.mapWidth}x${state.mapHeight}, ${state.enemies.length} hostiles`);
    }
  }
  api.capture(`after ${frames} frames: wave ${state.wave}, score ${state.score}, chassis seen: ${[...types].join(" ")}`);

  // Let the breach win.
  for (let i = 0; i < 60 * 60 && state.running; i += 1) {
    player.health = Math.min(player.health, 3);
    api.pump(1);
  }
  api.pump(30);
  api.capture(`dying: overlay "${state.overlayMode}", running ${state.running}`);
  // The game-over screen arrives once the death sequence has played.
  api.pump(90);
  api.capture("after the death sequence");
  api.click('button[data-action="main-menu"]');
  api.pump(20);
  api.capture(`overlay "${state.overlayMode}"`);
};
