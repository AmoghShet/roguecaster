"use strict";

// The HUD's alerts, each left live on screen to be photographed.
//   ?run=alerts&show=hunter|district|slag|muster|cache|annex[&wave=8][&inside=1]
//     cache: &open=1 for one already opened
RCDEV.runs.alerts = async function (api, params) {
  const { sim, state, RC } = api;
  const { player } = state;
  sim.v3.castIn = 0;
  sim.beginRun();
  api.pump(3);
  const hold = (n) => {
    for (let i = 0; i < n; i += 1) {
      player.health = player.maxHealth;
      api.pump(1);
    }
  };
  const clearWave = () => {
    for (let guard = 0; guard < 400 && !state.awaitingBuffPick; guard += 1) {
      api.meetBoss();
      for (const enemy of [...state.enemies]) {
        sim.applyAuxDamage(enemy, 1e6);
      }
      hold(1);
    }
  };
  const toWave = (wave) => {
    while (state.wave < wave) {
      clearWave();
      sim.skipBuffDraft();
      hold(2);
    }
  };
  const stillHostiles = () => {
    for (const enemy of state.enemies) {
      enemy.speed = 1e-6;
      enemy.attackRange = 0;
    }
  };
  const show = params.show || "hunter";
  if (show === "hunter") {
    clearWave();
    state.twists.next = ["hunter"];
    sim.skipBuffDraft();
    stillHostiles();
    const { hunter } = state.twists;
    hunter.x = player.x + Math.cos(player.angle) * 2.6;
    hunter.y = player.y + Math.sin(player.angle) * 2.6;
    hold(50);
  } else if (show === "district") {
    toWave(5);
    stillHostiles();
    const [door] = state.newGround.doors;
    player.angle = Math.atan2(door.y + 0.5 - player.y, door.x + 0.5 - player.x);
    hold(150);
  } else if (show === "slag") {
    toWave(12);
    stillHostiles();
    const cell = state.floorCells.find((each) => sim.isSlagCell(each.x, each.y) && sim.isSlagCell(each.x + 1, each.y) && sim.isSlagCell(each.x + 2, each.y));
    player.x = cell.x + 0.5;
    player.y = cell.y + 0.5;
    player.angle = 0;
    const [wader] = state.enemies;
    wader.x = cell.x + 2.5;
    wader.y = cell.y + 0.5;
    hold(60);
  } else if (show === "annex") {
    // The annex cast (or, past the cap, recast) for `wave`: from outside, or with inside=1 from
    // just within its first door.
    toWave(Number(params.wave || 8));
    stillHostiles();
    const { block } = state.arenaStages[state.arenaStageIndex].change;
    const [theirs, ours] = block.doors[0].cut.map((cell) => ({ x: cell.x - state.arenaOriginX, y: cell.y - state.arenaOriginY }));
    const inward = { x: ours.x - theirs.x, y: ours.y - theirs.y };
    const stand = params.inside ? 0.5 : -2.5;
    player.x = ours.x + 0.5 + inward.x * stand;
    player.y = ours.y + 0.5 + inward.y * stand;
    player.angle = Math.atan2(inward.y, inward.x);
    hold(150);
  } else if (show === "muster") {
    // The frame has left the refit after wave 4: the wave is held back and the plate counts down.
    toWave(4);
    for (let guard = 0; guard < 600 && !state.awaitingBuffPick; guard += 1) {
      api.meetBoss();
      for (const enemy of [...state.enemies]) {
        sim.applyAuxDamage(enemy, 1e6);
      }
      hold(1);
    }
    sim.v3.castIn = RC.data.v3.ARRIVAL_RULES.castIn;
    sim.skipBuffDraft();
    hold(120);
  } else if (show === "cache") {
    // Standing in the wave's ring, with a kill or two made from it.
    toWave(6);
    const { cache } = state;
    player.x = cache.ring.x - 1.6;
    player.y = cache.ring.y;
    player.angle = 0;
    hold(2);
    for (const enemy of state.enemies.slice(0, params.open ? cache.need : 2)) {
      sim.applyAuxDamage(enemy, 1e6);
    }
    for (const enemy of state.enemies) {
      enemy.speed = 1e-6;
      enemy.attackRange = 0;
    }
    hold(90);
  } else {
    throw new Error(`Unknown alert "${show}".`);
  }
};
