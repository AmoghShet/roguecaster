"use strict";

// The plot's chart and the view's edge marks, each moment left live on screen to be photographed.
//   ?run=plot&show=start|walked|grown|mark|arriving  [&wave=6] [&touch=1]
//     grown:  the wave after &wave, begun on ground that has just grown  &frames=30 (into it)  &zone=<district id> (stood there)
//     walked: &share=0.5 (how much of the reachable floor the frame has walked)  &frames=30 (then waits)
//     mark:   &side=left|right|behind  &urgent=1 (winding up)  &all=1 (all three at once)
RCDEV.runs.plot = async function (api, params) {
  const { sim, state, RC } = api;
  const { FIRST_NOTES } = RC.data.v3;
  const { player } = state;
  for (const id of Object.keys(FIRST_NOTES)) {
    sim.tell(`note:${id}`);
  }
  sim.tell("prompts");
  // Waves on the way to the one asked for land at once.
  sim.v3.castIn = 0;
  sim.beginRun();
  api.pump(3);
  if (params.touch) {
    document.getElementById("frame").dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", bubbles: true }));
  }
  state.invincible = true;
  const wave = Number(params.wave || 1);
  while (state.wave < wave) {
    for (let guard = 0; guard < 600 && !state.awaitingBuffPick; guard += 1) {
      api.meetBoss();
      for (const enemy of [...state.enemies]) {
        sim.applyAuxDamage(enemy, 1e6);
      }
      api.pump(1);
    }
    sim.acknowledgeDirective();
    sim.skipBuffDraft();
    api.pump(2);
  }
  sim.v3.castIn = RC.data.v3.ARRIVAL_RULES.castIn;
  const show = params.show || "start";
  const park = (hostile) => {
    hostile.speed = 1e-6;
    hostile.attackRange = 0;
    hostile.attackTimer = 999;
  };

  if (show === "start") {
    api.pump(240);
    return;
  }
  if (show === "walked") {
    // The frame is set down on every few cells of the floor nearest its start, then put back.
    const home = { x: player.x, y: player.y };
    const steps = (cell) => state.flowField[cell.y * state.mapWidth + cell.x];
    sim.rebuildFlowField();
    const reachable = state.floorCells.filter((cell) => Number.isFinite(steps(cell))).sort((a, b) => steps(a) - steps(b));
    const share = Number(params.share || 0.5);
    state.enemies.forEach(park);
    for (const cell of reachable.slice(0, Math.floor(reachable.length * share)).filter((_, index) => index % 5 === 0)) {
      player.x = cell.x + 0.5;
      player.y = cell.y + 0.5;
      api.pump(1);
    }
    player.x = home.x;
    player.y = home.y;
    api.pump(Number(params.frames || 30));
    return;
  }
  if (show === "grown") {
    // The map as a wave begins on ground that has just grown: the floor of the wave reached is
    // walked first, as a player would have, then that wave is cleared and the next one started.
    const steps = (cell) => state.flowField[cell.y * state.mapWidth + cell.x];
    sim.rebuildFlowField();
    // &zone=quenchHall: the frame ends up standing in the middle of that district's open floor.
    const zone = params.zone ? RC.data.v3.DISTRICTS.findIndex((district) => district.id === params.zone) : -1;
    const own = state.floorCells.filter((cell) => state.zones[cell.y * state.mapWidth + cell.x] === zone && !sim.isSlagCell(cell.x, cell.y));
    const stand = own.length ? own[Math.floor(own.length / 2)] : null;
    const home = stand ? { x: stand.x + 0.5, y: stand.y + 0.5 } : { x: player.x, y: player.y };
    for (const cell of state.floorCells.filter((each) => Number.isFinite(steps(each))).filter((_, index) => index % 4 === 0)) {
      player.x = cell.x + 0.5;
      player.y = cell.y + 0.5;
      api.pump(1);
    }
    player.x = home.x;
    player.y = home.y;
    for (let guard = 0; guard < 600 && !state.awaitingBuffPick; guard += 1) {
      api.meetBoss();
      for (const enemy of [...state.enemies]) {
        sim.applyAuxDamage(enemy, 1e6);
      }
      api.pump(1);
    }
    sim.acknowledgeDirective();
    sim.skipBuffDraft();
    api.pump(Number(params.frames || 30));
    return;
  }
  if (show === "arriving") {
    // A wave caught half cast in.
    api.meetBoss();
    for (const enemy of [...state.enemies]) {
      sim.applyAuxDamage(enemy, 1e6);
    }
    for (let guard = 0; guard < 600 && !state.awaitingBuffPick; guard += 1) {
      api.pump(1);
    }
    sim.acknowledgeDirective();
    sim.skipBuffDraft();
    api.pump(90);
    return;
  }
  if (show === "mark") {
    api.pump(200);
    // A spot with floor on every side, so there is somewhere to stand a hostile on each.
    const open = (x, y) => sim.isFloorCell(x, y);
    const spot = state.floorCells.find((cell) => [-2, -1, 1, 2].every((d) => open(cell.x + d, cell.y) && open(cell.x, cell.y + d)));
    if (!spot) {
      throw new Error("No open spot on this map.");
    }
    state.enemies = [];
    player.x = spot.x + 0.5;
    player.y = spot.y + 0.5;
    // Facing the longest view from there.
    let best = { angle: 0, distance: -1 };
    for (let turn = 0; turn < 4; turn += 1) {
      const angle = (turn * Math.PI) / 2;
      const { distance } = RC.core.grid.castRay(state.map, player.x, player.y, angle, 28, {});
      if (distance > best.distance) {
        best = { angle, distance };
      }
    }
    player.angle = best.angle;
    const sides = params.all ? ["left", "right", "behind"] : [params.side || "left"];
    const turns = { left: -Math.PI / 2, right: Math.PI / 2, behind: Math.PI };
    for (const side of sides) {
      const angle = player.angle + turns[side];
      const hostile = sim.createEnemy("brute", player.x + Math.cos(angle) * 2, player.y + Math.sin(angle) * 2, state.wave);
      park(hostile);
      if (params.urgent) {
        hostile.attackState = "windup";
        hostile.attackTimer = 999;
      }
      state.enemies.push(hostile);
    }
    // Others far off, so the wave is neither cleared nor down to its last few.
    const far = state.floorCells.filter((cell) => Math.hypot(cell.x - spot.x, cell.y - spot.y) > 12).slice(0, 5);
    for (const cell of far) {
      const hostile = sim.createEnemy("scout", cell.x + 0.5, cell.y + 0.5, state.wave);
      park(hostile);
      state.enemies.push(hostile);
    }
    sim.rebuildFlowField();
    api.pump(Number(params.frames || 20));
    return;
  }
  throw new Error(`Unknown show "${show}".`);
};
