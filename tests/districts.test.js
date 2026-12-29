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
  sim.v3.classic = !districts;
  sim.v3.castIn = 0;
  return sim;
}

function clearWave(sim) {
  const state = sim.state;
  for (let guard = 0; guard < 400 && !state.awaitingBuffPick; guard += 1) {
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
let grows = true;
let staysPut = true;
let opensOnce = true;
let openFloor = 0;
const STAGES_ADDED = ADDED.reduce((sum, district) => sum + district.stages, 0);
for (let seed = 1; seed <= SEEDS; seed += 1) {
  const sim = createSim(seed);
  const plain = createSim(seed, false);
  sim.beginRun();
  plain.beginRun();
  const stages = sim.state.arenaStages;
  const base = plain.state.arenaStages;
  allStages = allStages && stages.length === base.length + STAGES_ADDED;
  // The Foundry is the same maze as without districts. Its last stage is all of it, cell for
  // cell; the ones before are that maze's middle (sim/arena.js), where the first game's follow
  // the spawn, so every floor cell of one is floor at the same place in the whole.
  const whole = base[base.length - 1];
  foundryStagesSame = foundryStagesSame && whole.map.cells.every((cell, at) => cell === stages[base.length - 1].map.cells[at]) && base.every((stage, index) => {
    const mine = stages[index];
    const inset = (whole.width - mine.width) / 2;
    return mine.width === stage.width && mine.originX === inset && mine.originY === inset &&
      mine.map.cells.every((cell, at) => cell === 0 || whole.map.cells[(Math.floor(at / mine.width) + inset) * whole.width + (at % mine.width) + inset] === 1);
  });
  // Building the ground, districts and all, draws from the game's own stream exactly what the
  // first game's ground does. (Where a wave then lands depends on the map it lands on.)
  const built = createSim(seed);
  const builtPlain = createSim(seed, false);
  built.setupRunArena();
  builtPlain.setupRunArena();
  streamSame = streamSame && built.random() === builtPlain.random() && sim.state.enemies.length === plain.state.enemies.length;

  let next = base.length;
  for (const district of ADDED) {
    const list = stages.slice(next, next + district.stages);
    const previous = stages[next - 1];
    next += district.stages;
    const [first] = list;
    const zone = DISTRICTS.indexOf(district);
    const { width, height } = first.map;
    const shiftX = previous.originX - first.originX;
    const shiftY = previous.originY - first.originY;
    const doors = new Set(first.doors.map((cell) => `${cell.x},${cell.y}`));
    for (let y = 0; y < previous.height; y += 1) {
      for (let x = 0; x < previous.width; x += 1) {
        const now = first.map.cells[(y + shiftY) * width + x + shiftX];
        const was = previous.map.cells[y * previous.width + x];
        foundryKept = foundryKept && (now === was || doors.has(`${x + shiftX},${y + shiftY}`));
      }
    }
    let inZone = 0;
    for (let i = 0; i < first.zones.length; i += 1) {
      inZone += first.zones[i] === zone ? 1 : 0;
    }
    zonesRight = zonesRight && inZone >= district.width * district.height && list.every((stage, step) => stage.wave === district.wave + step && stage.district === district.id);
    opensOnce = opensOnce && list.every((stage, step) => Boolean(stage.opening) === (step === 0));
    let floorBefore = 0;
    list.forEach((stage, step) => {
      const { cells } = stage.map;
      const seen = reachable(stage, stage.spawn);
      allReached = allReached && cells.every((cell, at) => cell === 0 || seen[at] === 1);
      for (let x = 0; x < width; x += 1) {
        bordered = bordered && cells[x] === 0 && cells[(height - 1) * width + x] === 0;
      }
      for (let y = 0; y < height; y += 1) {
        bordered = bordered && cells[y * width] === 0 && cells[y * width + width - 1] === 0;
      }
      doorsCut = doorsCut && stage.doors.length >= 4 && stage.doors.every((cell) => cells[cell.y * width + cell.x] === 1);
      staysPut = staysPut && stage.width === width && stage.height === height && stage.originX === first.originX && stage.originY === first.originY;
      let floor = 0;
      for (let i = 0; i < cells.length; i += 1) {
        floor += stage.zones[i] === zone ? cells[i] : 0;
        // Nothing that was open closes, and nothing outside the district changes.
        if (step > 0) {
          const before = list[step - 1].map.cells[i];
          grows = grows && (before === 0 || cells[i] === 1) && (stage.zones[i] === zone || before === cells[i]);
        }
      }
      grows = grows && floor > floorBefore;
      floorBefore = floor;
    });
    openFloor += floorBefore;
  }
}
check("each added district adds its stages", allStages);
check("the Foundry is the first game's maze: its last stage cell for cell, the earlier ones its middle", foundryStagesSame);
check("building the ground leaves the game's own random stream where the first game's does", streamSame);
check("what was there before a district is kept, but for the doors", foundryKept);
check("a district's cells carry its zone, and its stages their waves", zonesRight);
check("every floor cell can be walked to, at every stage", allReached);
check("the outer edge is wall", bordered);
check("at least two doors are cut", doorsCut);
check("a district opens further at every stage and never closes", grows);
{
  // How much of a district is floor at its first stage, against its last.
  const sim = createSim(2);
  sim.beginRun();
  const stages = sim.state.arenaStages;
  const shares = ADDED.map((district) => {
    const list = stages.filter((stage) => stage.district === district.id);
    const zone = RC.data.v3.DISTRICTS.indexOf(district);
    const floor = (stage) => stage.map.cells.reduce((sum, cell, at) => sum + (cell === 1 && stage.zones[at] === zone ? 1 : 0), 0);
    return floor(list[0]) / floor(list[list.length - 1]);
  });
  check("a district arrives with a good part of its floor open, not a strip", shares.every((share) => share > 0.25 && share < 0.6), shares.map((share) => share.toFixed(2)).join());
}
check("the map does not move while a district grows", staysPut);
check("only a district's first stage is its opening", opensOnce);
check("the districts add open floor", openFloor / SEEDS > 900, `${Math.round(openFloor / SEEDS)} floor cells on average`);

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
  // The wave is a capstone's (sim/bosses.js): the district opens when the capstone is dead.
  check("on its wave it is not there yet: the wave's capstone waits, in ground of the Foundry's", state.awaited !== null && state.zones.every((zone) => zone === 0) && opened.length === 0);
  sim.enterGate();
  sim.step();
  check("nor while the capstone lives", state.boss !== null && state.zones.every((zone) => zone === 0) && opened.length === 0);
  state.boss.health = 0;
  for (let guard = 0; guard < 600 && state.boss; guard += 1) {
    sim.step();
  }
  check("when the capstone is dead the map grows to hold it", state.mapWidth >= before.width + hall.width && state.mapHeight >= Math.max(before.height, hall.height), `${state.mapWidth}x${state.mapHeight}`);
  check("zones cover the new map", state.zones.length === state.mapWidth * state.mapHeight && state.zones.some((zone) => zone === 1));
  check("it is announced then, as a first meeting", opened.length === 1 && opened[0].district.id === hall.id && opened[0].first && sim.hasRecord(`district:${hall.id}`));
  check("the frame is still on floor", sim.isFloorCell(Math.floor(state.player.x), Math.floor(state.player.y)) && Math.hypot(state.player.x - foot.x, state.player.y - foot.y) < state.mapWidth);
  check("hostiles and pickups are on floor", [...state.enemies, ...state.pickups].every((thing) => sim.isFloorCell(Math.floor(thing.x), Math.floor(thing.y))));
  check("the wave arrives within reach of the frame, not only in the hall", state.enemies.every((enemy) => Math.hypot(enemy.x - state.player.x, enemy.y - state.player.y) <= RC.data.v3.ARRIVAL_RULES.reach + 1));
  toWave(sim, hall.wave + 3);
  check("it stays open, and is announced once", state.zones.some((zone) => zone === 1) && opened.length === 1);
  // The hall's own floor: the ground of the capstone that ends it wears its surfaces too (sim/grounds.js).
  const ofGround = (cell) => state.grounds.some((ground) => sim.inGround(ground, cell.x + 0.5, cell.y + 0.5) || ground.block.gate.some((gate) => gate.x - state.arenaOriginX === cell.x && gate.y - state.arenaOriginY === cell.y));
  const hallFloor = () => state.floorCells.filter((cell) => sim.zoneAt(cell.x + 0.5, cell.y + 0.5) === 1 && !ofGround(cell)).length;
  const sizes = [hallFloor()];
  for (let wave = hall.wave + 4; wave <= hall.wave + hall.stages; wave += 1) {
    toWave(sim, wave);
    sizes.push(hallFloor());
  }
  check("it has grown each wave until it is whole", sizes[1] > sizes[0] && sizes[2] === sizes[1] && state.mapWidth >= before.width + hall.width, sizes.join());

  const again = createSim(7);
  toWave(again, hall.wave);
  const stageAt = again.state.arenaStageIndex;
  check("the same seed builds the same hall", again.state.arenaStages[stageAt].map.cells.every((cell, at) => cell === state.arenaStages[stageAt].map.cells[at]));

  const off = createSim(7, false);
  toWave(off, hall.wave + 1);
  check("switched off, the map stays the Foundry", off.state.arenaStages.length === 3 && off.state.mapWidth === before.width && off.state.zones.every((zone) => zone === 0));
}

// The shapes of the later districts, over many seeds.
{
  const { SLAG_FLOOR } = RC.data.v3;
  const deep = DISTRICTS.find((district) => district.id === "slagDeep");
  const vault = DISTRICTS.find((district) => district.id === "synodVault");
  const deepZone = DISTRICTS.indexOf(deep);
  const vaultZone = DISTRICTS.indexOf(vault);
  let slagOnlyInDeep = true;
  let slagIsFloor = true;
  let dryJoined = true;
  let shoreDry = true;
  let slagShare = 0;
  let centreOpen = true;
  let ringWhole = true;
  let vaultFloor = 0;
  for (let seed = 1; seed <= SEEDS; seed += 1) {
    const sim = createSim(seed);
    sim.beginRun();
    const stages = sim.state.arenaStages;
    const stage = stages[stages.length - 1];
    const { width, height, cells } = stage.map;
    const at = (x, y) => y * width + x;
    // Slag Deep
    let slagCells = 0;
    let deepFloor = 0;
    let box = { x0: width, y0: height, x1: 0, y1: 0 };
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const i = at(x, y);
        if (stage.slag[i]) {
          slagCells += 1;
          slagOnlyInDeep = slagOnlyInDeep && stage.zones[i] === deepZone;
          slagIsFloor = slagIsFloor && cells[i] === 1;
        }
        if (stage.zones[i] === deepZone && cells[i] === 1) {
          deepFloor += 1;
          box = { x0: Math.min(box.x0, x), y0: Math.min(box.y0, y), x1: Math.max(box.x1, x), y1: Math.max(box.y1, y) };
        }
      }
    }
    slagShare += slagCells / deepFloor;
    // The whole of the rectangle's first three rows (the side it is entered from) is dry.
    for (let x = box.x0; x <= box.x1; x += 1) {
      for (const y of [box.y0 + 1, box.y0 + 2, box.y0 + 3]) {
        shoreDry = shoreDry && (stage.zones[at(x, y)] !== deepZone || cells[at(x, y)] === 0 || stage.slag[at(x, y)] === 0);
      }
    }
    // Every dry cell of the Deep can be walked to from the old map without touching slag.
    const dry = { map: { width, height, cells: cells.map((cell, i) => (cell === 1 && !stage.slag[i] ? 1 : 0)) } };
    const seen = reachable(dry, stage.spawn);
    dryJoined = dryJoined && cells.every((cell, i) => cell === 0 || stage.slag[i] === 1 || seen[i] === 1);

    // Synod Vault
    let v = { x0: width, y0: height, x1: 0, y1: 0 };
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (stage.zones[at(x, y)] === vaultZone) {
          v = { x0: Math.min(v.x0, x), y0: Math.min(v.y0, y), x1: Math.max(v.x1, x), y1: Math.max(v.y1, y) };
          vaultFloor += cells[at(x, y)];
        }
      }
    }
    // The zone's box is the rectangle plus the door cells cut into the old map's edge.
    const left = v.x1 - vault.width;
    const top = v.y0;
    const cx = left + Math.floor(vault.width / 2);
    const cy = top + Math.floor(vault.height / 2);
    centreOpen = centreOpen && cells[at(cx, cy)] === 1;
    // The outermost and innermost lanes of the ring are never blocked.
    for (let x = left + 1; x < left + vault.width - 1; x += 1) {
      ringWhole = ringWhole && cells[at(x, top + 1)] === 1 && cells[at(x, top + vault.height - 2)] === 1;
    }
    for (let y = top + 1; y < top + vault.height - 1; y += 1) {
      ringWhole = ringWhole && cells[at(left + 1, y)] === 1 && cells[at(left + vault.width - 2, y)] === 1;
    }
  }
  check("slag lies only in Slag Deep", slagOnlyInDeep);
  check("slag is floor", slagIsFloor);
  check("the side it is entered from is a dry shore", shoreDry);
  check("every dry cell can be reached without touching slag", dryJoined);
  check("between a fifth and a half of the Deep is slag", slagShare / SEEDS > 0.2 && slagShare / SEEDS < 0.5, `${Math.round((slagShare / SEEDS) * 100)}% on average`);
  check("the Vault's centre is open", centreOpen);
  check("the Vault's ring runs all the way round", ringWhole);
  check("the Vault is mostly stone", vaultFloor / SEEDS > 250 && vaultFloor / SEEDS < 430, `${Math.round(vaultFloor / SEEDS)} floor cells of ${vault.width * vault.height}`);

  // Slag and the frame
  const sim = createSim(11);
  // Its first slice is the dry shore and the nearest of the lake.
  toWave(sim, deep.wave + 2);
  const state = sim.state;
  const { player } = state;
  for (const enemy of state.enemies) {
    enemy.speed = 1e-6;
    enemy.attackRange = 0;
  }
  state.projectiles = [];
  const slagCell = state.floorCells.find((cell) => sim.isSlagCell(cell.x, cell.y) && sim.isSlagCell(cell.x + 1, cell.y));
  const dryCell = state.floorCells.find((cell) => sim.zoneAt(cell.x + 0.5, cell.y + 0.5) === deepZone && !sim.isSlagCell(cell.x, cell.y));
  const hits = [];
  sim.on("playerDamaged", ({ amount, source }) => hits.push({ amount, kind: source?.kind, time: state.time }));
  const stand = (cell, seconds) => {
    for (let i = 0; i < Math.round(seconds / RC.sim.STEP); i += 1) {
      player.x = cell.x + 0.5;
      player.y = cell.y + 0.5;
      player.health = player.maxHealth;
      state.enemies = state.enemies.filter((enemy) => enemy.health > 0);
      state.projectiles = [];
      sim.step();
    }
  };
  stand(dryCell, 1);
  check("dry ground in the Deep costs nothing", hits.length === 0 && sim.getPlayerHazardSlowMultiplier() === 1);
  player.x = slagCell.x + 0.5;
  player.y = slagCell.y + 0.5;
  check("slag slows the frame", sim.getPlayerHazardSlowMultiplier() === SLAG_FLOOR.slow);
  stand(slagCell, SLAG_FLOOR.grace - 0.05);
  check("a brush with it is free", hits.length === 0);
  stand(slagCell, 0.1 + SLAG_FLOOR.interval * 3);
  const slagHits = hits.filter((hit) => hit.kind === "slagFloor");
  check("standing in it burns", slagHits.length === 4 && slagHits.every((hit) => hit.amount === SLAG_FLOOR.damage), `${slagHits.length} hits`);
  check("once per interval", slagHits.length === 4 && Math.abs(slagHits[3].time - slagHits[0].time - SLAG_FLOOR.interval * 3) < 0.05, JSON.stringify(hits.slice(0, 6)));
  const count = slagHits.length;
  stand(dryCell, 1);
  check("stepping out stops it", hits.filter((hit) => hit.kind === "slagFloor").length === count);

  // Slag and hostiles
  const wader = sim.createEnemy("scout", slagCell.x + 0.5, slagCell.y + 0.5, 1);
  wader.speed = 1e-6;
  state.enemies.push(wader);
  const health = wader.health;
  stand(dryCell, 2);
  check("slag does not burn hostiles", wader.health === health);
  check("but it slows them while they wade", wader.slowUntil > state.time && wader.slowFactor === SLAG_FLOOR.hostileSlow);
  wader.x = dryCell.x + 0.5;
  wader.y = dryCell.y + 0.5;
  stand(dryCell, 0.5);
  check("and lets go as they step out", !(wader.slowUntil > state.time));
}

// Where waves arrive
{
  const { ARRIVAL_RULES } = RC.data.v3;
  const farthest = (sim) => Math.max(...sim.state.enemies.map((enemy) => Math.hypot(enemy.x - sim.state.player.x, enemy.y - sim.state.player.y)));
  const sim = createSim(5);
  toWave(sim, 4);
  check("while the map is the Foundry alone, a wave may arrive anywhere on it", sim.getArrivalCells() === sim.state.floorCells);
  for (const district of ADDED) {
    toWave(sim, district.wave);
    check(`wave ${district.wave} arrives within reach of the frame`, farthest(sim) <= ARRIVAL_RULES.reach + 1, farthest(sim).toFixed(1));
    toWave(sim, district.wave + 2);
    check(`and so do the waves after it`, farthest(sim) <= ARRIVAL_RULES.reach + 1, farthest(sim).toFixed(1));
  }
  const state = sim.state;
  // Annexes (tests/growth.test.js) are built onto the districts' ground; this is the ground under them.
  const districts = state.arenaStages[state.arenaStageIndex].base;
  check("every district is placed by the end", districts.width === 85 && districts.height === 56, `${districts.width}x${districts.height}`);

  // Wherever the frame stands, the wave comes to it: here, back in the Foundry with every district open.
  const home = state.floorCells.find((cell) => sim.zoneAt(cell.x + 0.5, cell.y + 0.5) === 0 && Math.hypot(cell.x - state.mapWidth / 2, cell.y - state.mapHeight / 2) < 8);
  state.player.x = home.x + 0.5;
  state.player.y = home.y + 0.5;
  sim.spawnWaveContent();
  const zones = new Set(state.enemies.map((enemy) => sim.zoneAt(enemy.x, enemy.y)));
  check("a frame in the Foundry is met in the Foundry", farthest(sim) <= ARRIVAL_RULES.reach + 1 && zones.has(0), [...zones].join());
  check("arrivals keep v1's distance from the frame", Math.min(...state.enemies.map((enemy) => Math.hypot(enemy.x - state.player.x, enemy.y - state.player.y))) > 3);

  // Placing a wave on the full map stays cheap. Counted per hostile, since the roster is not a
  // fixed size (V3 schedules chassis onto it), and after one placement to warm the code up.
  sim.spawnWaveContent();
  const started = process.hrtime.bigint();
  const rounds = 5;
  for (let i = 0; i < rounds; i += 1) {
    sim.spawnWaveContent();
  }
  const ms = Number(process.hrtime.bigint() - started) / 1e6 / rounds;
  check("placing a wave on the full map takes under 1.6 ms a hostile", ms / state.enemies.length < 1.6, `${ms.toFixed(1)} ms for ${state.enemies.length} hostiles`);
}

// Twists mark ground near the frame, on dry floor
{
  const { ARRIVAL_RULES } = RC.data.v3;
  const sim = RC.sim.createSim({ seed: 3, storage: createStorage() });
  sim.v3.castIn = 0;
  for (const id of ["twist:ventCycle", "twist:killbox"]) {
    sim.v3.save.licences[id] = true;
  }
  toWave(sim, 10);
  let seen = 0;
  let near = true;
  let dry = true;
  for (let wave = 10; wave <= 14; wave += 1) {
    const { twists, groundEffects, player } = sim.state;
    const vents = groundEffects.filter((effect) => effect.kind === "vent");
    const marks = [...vents, ...(twists.killbox ? [twists.killbox] : [])];
    seen += marks.length;
    near = near && marks.every((mark) => Math.hypot(mark.x - player.x, mark.y - player.y) <= ARRIVAL_RULES.reach + 1);
    dry = dry && marks.every((mark) => !sim.isSlagAt(mark.x, mark.y));
    toWave(sim, wave + 1);
  }
  check("vents and the killbox are laid within reach of the frame", seen > 0 && near, `${seen} marks`);
  check("and start from dry floor", dry);
}

// Where a run starts: looking down open floor, from the first game's cell or the one beside it
{
  let open = true;
  let near = true;
  for (let seed = 1; seed <= 200; seed += 1) {
    const sim = createSim(seed);
    const plain = createSim(seed, false);
    sim.beginRun();
    plain.beginRun();
    const [mine, theirs] = [sim.state.arenaStages[0], plain.state.arenaStages[0]];
    open = open && sim.castRay(sim.state.player.angle).distance > 2.49;
    near =
      near &&
      Math.abs(mine.spawn.x + mine.originX - theirs.spawn.x - theirs.originX) +
        Math.abs(mine.spawn.y + mine.originY - theirs.spawn.y - theirs.originY) <=
        1;
  }
  check("a run starts with two cells of floor straight ahead", open);
  check("from the first game's cell or the one beside it", near);
}

report("districts");
