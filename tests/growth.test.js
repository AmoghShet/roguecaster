"use strict";

// Growth (V3): annexes cast onto open ground, and recast once there are enough.
// Run: node tests/growth.test.js   (no dependencies; exits non-zero on any failure)

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { DISTRICTS, GROWTH_RULES, DISTRICT_COPY } = RC.data.v3;
const { settledGround, overlaps } = RC.sim.growthInternals;

function createSim(seed) {
  const sim = RC.sim.createSim({ seed, storage: createStorage() });
  sim.v3.castIn = 0;
  return sim;
}

function clearWave(sim) {
  const state = sim.state;
  for (let guard = 0; guard < 400 && !state.awaitingBuffPick && state.running; guard += 1) {
    for (const enemy of [...state.enemies]) {
      sim.applyAuxDamage(enemy, 1e6);
    }
    state.player.health = state.player.maxHealth;
    // A capstone waits for the frame to walk in, and its wave is over when it is dead (sim/bosses.js).
    if (state.awaited) {
      sim.enterGate();
    }
    if (state.boss) {
      state.boss.health = 0;
    }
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

function ownCast(block) {
  return block.zone === 0 ? "foundry" : DISTRICTS[block.zone].id;
}

// Where a cell of the Foundry's frame is in the grid now.
function floorAt(state, cell, cells = state.map.cells) {
  const x = cell.x - state.arenaOriginX;
  const y = cell.y - state.arenaOriginY;
  return x >= 0 && y >= 0 && x < state.mapWidth && y < state.mapHeight && cells[y * state.mapWidth + x] === 1;
}

// Every floor cell that can be walked to from the frame.
function reachedFloor(state, cells = state.map.cells) {
  const { width, height } = state.map;
  const reached = new Uint8Array(width * height);
  const start = Math.floor(state.player.y) * width + Math.floor(state.player.x);
  const queue = [start];
  reached[start] = 1;
  for (let head = 0; head < queue.length; head += 1) {
    const x = queue[head] % width;
    const y = (queue[head] - x) / width;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const next = (y + dy) * width + x + dx;
      if (x + dx >= 0 && y + dy >= 0 && x + dx < width && y + dy < height && cells[next] === 1 && !reached[next]) {
        reached[next] = 1;
        queue.push(next);
      }
    }
  }
  return reached;
}

// A boss's ground (sim/grounds.js) is kept with the annexes and is none of them.
const annexesOf = (state) => state.growth.blocks.filter((block) => !block.ground);

// The ground is read with every boss's door open: a shut one (a hidden boss's gate not yet
// found, a fight under way) is wall in state.map and nowhere else.
function soundGround(sim) {
  const state = sim.state;
  const { blocks } = state.growth;
  const cells = state.map.cells.slice();
  for (const ground of state.grounds.filter((each) => each.shut)) {
    for (const cell of ground.block.gate) {
      cells[(cell.y - state.arenaOriginY) * state.mapWidth + cell.x - state.arenaOriginX] = 1;
    }
  }
  // Everything placed keeps clear of everything else, a boss's ground still to come included
  // (sim/grounds.js); only what is in the map yet can be walked to.
  const all = [...settledGround(state), ...blocks];
  const apart = all.every((a, i) => all.slice(i + 1).every((b) => !overlaps(a, b)));
  const reached = reachedFloor(state, cells);
  const whole = cells.every((cell, at) => cell !== 1 || reached[at] === 1);
  const standing = blocks.filter((block) => !block.dormant);
  const joined = standing.every((block) => block.doors.length > 0 && block.doors.every((door) => door.cut.every((cell) => floorAt(state, cell, cells))));
  // A boss's ground is built against nothing but ordinary ground, and nothing is built against it.
  const alone = blocks.every((block) => block.doors.every((door) => !String(door.to).startsWith("ground:")) && (!block.ground || block.doors.length === 1));
  const zoned = alone && standing.every((block) => block.doors.every((door) => state.zones[(door.cut[1].y - state.arenaOriginY) * state.mapWidth + door.cut[1].x - state.arenaOriginX] === block.zone));
  return { apart, whole, joined, zoned };
}

// 1. Off, and before its wave
{
  const classic = createSim(2);
  classic.v3.classic = true;
  toWave(classic, GROWTH_RULES.firstWave + 1);
  check("classic: nothing grows", classic.state.growth.blocks.length === 0 && classic.state.arenaStages.length === 3);
  const sim = createSim(2);
  sim.beginRun();
  toWave(sim, GROWTH_RULES.firstWave - 1);
  check("before its first wave there is no annex", annexesOf(sim.state).length === 0);
}

// 2. The first annex
{
  const sim = createSim(2);
  const annexed = [];
  sim.on("groundAnnexed", (payload) => annexed.push(payload));
  toWave(sim, GROWTH_RULES.firstWave - 1);
  const state = sim.state;
  const before = { x: state.player.x + state.arenaOriginX, y: state.player.y + state.arenaOriginY, open: state.floorCells.length };
  toWave(sim, GROWTH_RULES.firstWave);
  const [block] = annexesOf(state);
  check("the first is cast at its wave", annexesOf(state).length === 1 && annexed.length === 1 && annexed[0].block === block);
  check("against the Foundry, the only ground fully open by then", block.zone === 0 && block.cast === "foundry" && block.doors.every((door) => door.to === "foundry") && block.ring === 1);
  check("its sides are the rules' sizes", [block.width, block.height].every((side) => [...GROWTH_RULES.along, ...GROWTH_RULES.depth].includes(side)));
  check("it adds floor", state.floorCells.length > before.open && annexed[0].cells.length > 20);
  check("it is told as its district's", annexed[0].district === DISTRICTS[0] && DISTRICT_COPY.annexed("Foundry") === "Foundry: annex cast");
  const ground = state.newGround;
  check("its doors are pointed out", ground !== null && ground.doors.length === block.doors.length * 2 && ground.doors.every((door) => state.map.cells[door.y * state.mapWidth + door.x] === 1));
  const sound = soundGround(sim);
  check("it overlaps nothing, not even a district still to open", sound.apart);
  check("all of it can be walked to", sound.whole && sound.joined && sound.zoned);
  check("the frame is where it was", Math.abs(state.player.x + state.arenaOriginX - before.x) < 1e-9 && Math.abs(state.player.y + state.arenaOriginY - before.y) < 1e-9);
  check("the district still opening goes on widening", state.arenaStages[state.arenaStageIndex].sliced === true && state.arenaStages[state.arenaStageIndex].district === "quenchHall");
}

// 3. The pace, the cap, and what stays true all the way
{
  for (const seed of [1, 4, 9]) {
    const sim = createSim(seed);
    const state = sim.state;
    const recasts = [];
    sim.on("groundRecast", (payload) => recasts.push({ wave: state.wave, id: payload.block.id }));
    let sound = true;
    let mixedEarly = false;
    const counts = {};
    sim.beginRun();
    while (state.wave < 46) {
      clearWave(sim);
      sim.skipBuffDraft();
      const each = soundGround(sim);
      sound = sound && each.apart && each.whole && each.joined && each.zoned;
      counts[state.wave] = annexesOf(state).length;
      if (state.wave < GROWTH_RULES.mixedFromWave) {
        mixedEarly = mixedEarly || annexesOf(state).some((block) => block.cast !== ownCast(block));
      }
    }
    const tag = `seed ${seed}:`;
    check(`${tag} one annex every third wave to wave 19`, counts[10] === 1 && counts[11] === 2 && counts[14] === 3 && counts[17] === 4 && counts[19] === 4);
    check(`${tag} then one a wave`, counts[20] === 5 && counts[25] === 10);
    check(`${tag} and no more than the cap`, counts[39] === GROWTH_RULES.cap && counts[46] === GROWTH_RULES.cap);
    check(`${tag} past the cap one is recast each wave`, recasts.length === 7 && recasts.every((recast, i) => recast.wave === 40 + i));
    check(`${tag} never the same one twice running`, recasts.every((recast, i) => i === 0 || recast.id !== recasts[i - 1].id));
    check(`${tag} the ground is sound at every wave`, sound);
    check(`${tag} nothing is mixed before wave ${GROWTH_RULES.mixedFromWave}`, !mixedEarly);
  }
}

// 4. Mixed ground, and joins
{
  let mixed = 0;
  let joins = 0;
  let slagElsewhere = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const sim = createSim(seed);
    toWave(sim, 34);
    const { blocks } = sim.state.growth;
    mixed += blocks.filter((block) => block.cast !== ownCast(block)).length;
    joins += blocks.filter((block) => new Set(block.doors.map((door) => door.to)).size > 1).length;
    slagElsewhere += blocks.filter((block) => block.cast === "slagDeep" && block.zone !== 2).length;
  }
  check("from wave 20 some annexes have another district's layout", mixed >= 6);
  check("and some are joined to more than one block", joins >= 3);
  check("slag turns up outside Slag Deep", slagElsewhere >= 1);
}

// 5. A recast
{
  const sim = createSim(7);
  toWave(sim, 39);
  const state = sim.state;
  check("the cap is reached", annexesOf(state).length === GROWTH_RULES.cap);
  const frameX = () => state.player.x + state.arenaOriginX;
  const frameY = () => state.player.y + state.arenaOriginY;
  // Stand in an annex, well inside it.
  const home = annexesOf(state)[5];
  const spot = state.floorCells.find((cell) => {
    const x = cell.x + state.arenaOriginX;
    const y = cell.y + state.arenaOriginY;
    return x > home.x + 2 && y > home.y + 2 && x < home.x + home.width - 3 && y < home.y + home.height - 3;
  });
  state.player.x = spot.x + 0.5;
  state.player.y = spot.y + 0.5;
  const shapes = new Map(annexesOf(state).map((block) => [block.id, { rect: [block.x, block.y, block.width, block.height], doors: JSON.stringify(block.doors), cells: block.cells.slice() }]));
  const recast = [];
  sim.on("groundRecast", (payload) => recast.push(payload.block));
  const stood = { x: frameX(), y: frameY() };
  toWave(sim, 40);
  const [block] = recast;
  const was = shapes.get(block.id);
  check("one annex is recast", recast.length === 1 && block.wave === 40 && state.growth.lastRecast === block.id);
  check("never the one the frame stands in", block !== home && Math.abs(frameX() - stood.x) < 1e-9 && Math.abs(frameY() - stood.y) < 1e-9);
  check("it keeps its outline and its doors", JSON.stringify([block.x, block.y, block.width, block.height]) === JSON.stringify(was.rect) && JSON.stringify(block.doors) === was.doors);
  check("and has a new inside", block.cells.some((cell, at) => cell !== was.cells[at]));
  check("nothing else changes", annexesOf(state).every((each) => each === block || each.cells.every((cell, at) => cell === shapes.get(each.id).cells[at])));
  const sound = soundGround(sim);
  check("the ground is still sound", sound.apart && sound.whole && sound.joined);
  check("it is one of the nearest to the frame", (() => {
    const away = (each) => Math.hypot(Math.max(each.x - stood.x, 0, stood.x - (each.x + each.width)), Math.max(each.y - stood.y, 0, stood.y - (each.y + each.height)));
    const nearer = annexesOf(state).filter((each) => away(each) > GROWTH_RULES.keepClear && away(each) < away(block));
    return nearer.length < GROWTH_RULES.recastNearest;
  })());
  check("it is told as a recast", DISTRICT_COPY.recast("Slag Deep") === "Slag Deep: annex recast" && state.newGround !== null && state.newGround.cells.length > 0);
}

// 6. The same seed grows the same ground
{
  const first = createSim(11);
  const second = createSim(11);
  const other = createSim(12);
  for (const sim of [first, second, other]) {
    toWave(sim, 30);
  }
  const shape = (sim) => JSON.stringify(annexesOf(sim.state).map((block) => [block.zone, block.cast, block.x, block.y, block.width, block.height, block.doors]));
  check("seed 11 reproduces", shape(first) === shape(second) && first.state.map.cells.every((cell, at) => cell === second.state.map.cells[at]));
  check("and differs from seed 12", shape(first) !== shape(other));
}

// 7. Many seeds, deep
{
  let failed = null;
  for (let seed = 20; seed < 44 && !failed; seed += 1) {
    const sim = createSim(seed);
    try {
      toWave(sim, 44);
      const sound = soundGround(sim);
      if (!sound.apart || !sound.whole || !sound.joined || annexesOf(sim.state).length !== GROWTH_RULES.cap) {
        failed = `seed ${seed} is unsound at wave 44`;
      }
    } catch (error) {
      failed = `seed ${seed}: ${error.message}`;
    }
  }
  check(`two dozen seeds grow soundly to wave 44${failed ? ` (${failed})` : ""}`, failed === null);
}

report("growth");
