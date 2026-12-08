"use strict";

// Districts (V3): the map growing past the Foundry at set waves.
// Run: node tests/districts.test.js   (no dependencies; exits non-zero on any failure)
//
// v1's arena is the Foundry alone, and tests/arena.test.js compares that with v1 cell for cell
// with districts switched off. This suite checks what is added beside it, and that adding it
// leaves the Foundry and the game's own random stream untouched.

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { DISTRICTS } = RC.data.v3;
const SEEDS = 40;
const ADDED = DISTRICTS.filter((district) => district.wave);

function createSim(seed, districts = true) {
  const sim = RC.sim.createSim({ seed, storage: createStorage() });
  sim.v3.districts = districts;
  return sim;
}

function clearWave(sim) {
  const state = sim.state;
  for (let guard = 0; guard < 400 && !state.awaitingBuffPick; guard += 1) {
    for (const enemy of [...state.enemies]) {
      sim.applyAuxDamage(enemy, 1e6);
    }
    state.player.health = state.player.maxHealth;
    sim.step();
  }
  if (!state.awaitingBuffPick) {
    throw new Error(`Wave ${state.wave} would not clear.`);
  }
}

function toWave(sim, wave) {
  if (!sim.state.running) {
    sim.beginRun();
  }
  while (sim.state.wave < wave) {
    clearWave(sim);
    sim.skipBuffDraft();
  }
}

function reachable(stage, from) {
  const { width, height, cells } = stage.map;
  const seen = new Uint8Array(width * height);
  const queue = [Math.floor(from.x), Math.floor(from.y)];
  seen[queue[1] * width + queue[0]] = 1;
  for (let at = 0; at < queue.length; at += 2) {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = queue[at] + dx;
      const y = queue[at + 1] + dy;
      if (x >= 0 && y >= 0 && x < width && y < height && cells[y * width + x] === 1 && !seen[y * width + x]) {
        seen[y * width + x] = 1;
        queue.push(x, y);
      }
    }
  }
  return seen;
}

let allStages = true;
let foundryKept = true;
let zonesRight = true;
let allReached = true;
let bordered = true;
let doorsCut = true;
let foundryStagesSame = true;
let streamSame = true;
let openFloor = 0;
for (let seed = 1; seed <= SEEDS; seed += 1) {
  const sim = createSim(seed);
  const plain = createSim(seed, false);
  sim.beginRun();
  plain.beginRun();
  const stages = sim.state.arenaStages;
  const base = plain.state.arenaStages;
  allStages = allStages && stages.length === base.length + ADDED.length;
  // The Foundry's own stages, and everything the game drew to make them, are as without districts.
  foundryStagesSame = foundryStagesSame && base.every((stage, index) => stage.width === stages[index].width && stage.map.cells.every((cell, at) => cell === stages[index].map.cells[at]));
  streamSame = streamSame && sim.random() === plain.random() && sim.state.enemies.length === plain.state.enemies.length;

  ADDED.forEach((district, order) => {
    const stage = stages[base.length + order];
    const previous = stages[base.length + order - 1];
    const zone = DISTRICTS.indexOf(district);
    const { width, height, cells } = stage.map;
    const shiftX = previous.originX - stage.originX;
    const shiftY = previous.originY - stage.originY;
    const doors = new Set(stage.doors.map((cell) => `${cell.x},${cell.y}`));
    for (let y = 0; y < previous.height; y += 1) {
      for (let x = 0; x < previous.width; x += 1) {
        const now = cells[(y + shiftY) * width + x + shiftX];
        const was = previous.map.cells[y * previous.width + x];
        foundryKept = foundryKept && (now === was || doors.has(`${x + shiftX},${y + shiftY}`));
      }
    }
    let inZone = 0;
    for (let i = 0; i < cells.length; i += 1) {
      inZone += stage.zones[i] === zone ? 1 : 0;
      openFloor += stage.zones[i] === zone && cells[i] === 1 ? 1 : 0;
    }
    zonesRight = zonesRight && stage.wave === district.wave && stage.district === district.id && inZone >= district.width * district.height;
    const seen = reachable(stage, stage.spawn);
    allReached = allReached && cells.every((cell, at) => cell === 0 || seen[at] === 1);
    for (let x = 0; x < width; x += 1) {
      bordered = bordered && cells[x] === 0 && cells[(height - 1) * width + x] === 0;
    }
    for (let y = 0; y < height; y += 1) {
      bordered = bordered && cells[y * width] === 0 && cells[y * width + width - 1] === 0;
    }
    doorsCut = doorsCut && stage.doors.length >= 4 && stage.doors.every((cell) => cells[cell.y * width + cell.x] === 1);
  });
}
check("each added district is one more stage", allStages);
check("the Foundry's own stages are untouched", foundryStagesSame);
check("the game's own random stream is untouched", streamSame);
check("what was there before a district is kept, but for the doors", foundryKept);
check("a district's cells carry its zone and its wave", zonesRight);
check("every floor cell can be walked to", allReached);
check("the outer edge is wall", bordered);
check("at least two doors are cut", doorsCut);
check("Quench Hall is mostly open floor", openFloor / SEEDS > 300, `${Math.round(openFloor / SEEDS)} floor cells on average`);

// A run: the hall is not there before its wave, and is there from it.
{
  const [hall] = ADDED;
  const sim = createSim(7);
  const state = sim.state;
  toWave(sim, hall.wave - 1);
  const before = { width: state.mapWidth, height: state.mapHeight };
  check("before its wave the map is the Foundry", state.arenaStageIndex === 2 && state.zones.every((zone) => zone === 0) && !sim.hasRecord(`district:${hall.id}`));
  const opened = [];
  sim.on("districtOpened", (payload) => opened.push(payload));
  const foot = { x: state.player.x, y: state.player.y };
  toWave(sim, hall.wave);
  check("at its wave the map grows to hold it", state.mapWidth === before.width + hall.width && state.mapHeight === Math.max(before.height, hall.height), `${state.mapWidth}x${state.mapHeight}`);
  check("zones cover the new map", state.zones.length === state.mapWidth * state.mapHeight && state.zones.some((zone) => zone === 1));
  check("it is announced once, as a first meeting", opened.length === 1 && opened[0].district.id === hall.id && opened[0].first && sim.hasRecord(`district:${hall.id}`));
  check("the frame is still on floor", sim.isFloorCell(Math.floor(state.player.x), Math.floor(state.player.y)) && Math.hypot(state.player.x - foot.x, state.player.y - foot.y) < state.mapWidth);
  check("hostiles and pickups are on floor", [...state.enemies, ...state.pickups].every((thing) => sim.isFloorCell(Math.floor(thing.x), Math.floor(thing.y))));
  check("some of the wave arrives in the hall", state.enemies.some((enemy) => sim.zoneAt(enemy.x, enemy.y) === 1), state.enemies.map((enemy) => sim.zoneAt(enemy.x, enemy.y)).join(""));
  toWave(sim, hall.wave + 3);
  check("it stays open", state.zones.some((zone) => zone === 1) && opened.length === 1);

  const again = createSim(7);
  toWave(again, hall.wave);
  check("the same seed builds the same hall", again.state.map.cells.every((cell, at) => cell === state.arenaStages[3].map.cells[at]));

  const off = createSim(7, false);
  toWave(off, hall.wave + 1);
  check("switched off, the map stays the Foundry", off.state.arenaStages.length === 3 && off.state.mapWidth === before.width && off.state.zones.every((zone) => zone === 0));
}

report("districts");
