"use strict";

// A bot plays the whole loop through the real interface: fight, refit, arena growth, death, menu.
//   ?run=loop[&waves=6][&columns=4][&own=all]   own=all: the save holds every V3 licence
RCDEV.runs.loop = async function (api, params) {
  const { sim, state } = api;
  const waves = Number(params.waves || 6);
  const player = state.player;
  const types = new Set();
  let frames = 0;
  let shownWave = 0;
  let refits = 0;

  if (params.own === "all") {
    for (const id of Object.keys(api.RC.data.v3.LICENCES)) {
      sim.v3.save.licences[id] = true;
    }
  }
  api.click('button[data-action="start-run"]');
  api.pump(5);
  while (state.running && state.wave <= waves && frames < 60 * 100 * waves) {
    frames += 1;
    if (state.overlayMode === "directive") {
      api.pump(6);
      api.click('button[data-action="acknowledge-directive"]');
      api.pump(4);
      continue;
    }
    if (state.overlayMode === "intermission") {
      refits += 1;
      api.pump(10);
      if (document.querySelector("[data-wager]")) {
        api.click("[data-wager]");
      }
      api.click("[data-offer-id]");
      api.pump(4);
      if (state.overlayMode === "intermission") {
        // A module asks for a socket; an armament taken with both slots full asks which to give up.
        const slots = [...document.querySelectorAll("[data-slot-key], [data-weapon-slot]")];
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
      for (let i = 0; i < 50; i += 1) {
        player.health = player.maxHealth;
        api.pump(1);
      }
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
