"use strict";

// Arena test: js/sim/arena.js against v1/game.js and PARITY_CHECKLIST.md section 8.
// Run: node tests/arena.test.js   (no dependencies; exits non-zero on any failure)
//
// v1 runs in a vm context with its Math.random replaced by the same seeded stream the v2 sim
// uses, so a faithful transcription must produce the same arena cell for cell.

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const V2_JS = path.join(ROOT, "js");
const V1_SOURCE = fs.readFileSync(path.join(ROOT, "v1", "game.js"), "utf8");

const LOAD_ORDER = [
  "core/namespace.js",
  "core/rng.js",
  "core/math.js",
  "core/grid.js",
  "data/constants.js",
  "data/weapons.js",
  "data/powerups.js",
  "data/enemies.js",
  "data/upgrades.js",
  "data/modules.js",
  "data/waves.js",
  "data/archive.js",
  "data/audio.js",
  "data/cheats.js",
  "data/copy.js",
  "data/v3.js",
  "data/bosses.js",
  "sim/core.js",
  "sim/arena.js",
  "sim/v3.js",
  "sim/districts.js",
  "sim/annexes.js",
  "sim/hostiles.js",
  "sim/arrivals.js",
  "sim/grounds.js",
  "sim/bosses.js",
];

for (const file of LOAD_ORDER) {
  require(path.join(V2_JS, file));
}
const RC = globalThis.RC;
const { PLAYER_RADIUS, TUNING } = RC.data.constants;
const { POWERUP_DEFS, pickupTypeForRoll } = RC.data.powerups;
const { STATUS } = RC.data.copy;
const grid = RC.core.grid;

const SEED_COUNT = 240;

// ---------------------------------------------------------------------------------------------
// Bookkeeping

let passed = 0;
const failures = [];

function check(label, condition, detail = "") {
  if (condition) {
    passed += 1;
    return;
  }
  failures.push(detail ? `${label}: ${detail}` : label);
}

function same(label, a, b) {
  const left = JSON.stringify(a);
  const right = JSON.stringify(b);
  check(label, left === right, left.length + right.length < 400 ? `${left} !== ${right}` : "structures differ");
}

// ---------------------------------------------------------------------------------------------
// Stand-ins for the sim functions other files provide. Each draws from the seeded stream exactly
// where v1 draws from Math.random, so both sides stay in step.

const proto = RC.sim.proto;
proto.recomputePlayerStats = function () {};
proto.randomPickupType = function () {
  return pickupTypeForRoll(this.random());
};
proto.spawnPickup = function (x, y, type) {
  this.state.pickups.push({ x, y, type, bob: this.rand(0, Math.PI * 2), radius: TUNING.player.pickupRadius });
  this.spawnPickupCalls = (this.spawnPickupCalls || 0) + 1;
};
proto.rebuildFlowField = function () {
  this.flowRebuilds = (this.flowRebuilds || 0) + 1;
};

function createStorage() {
  const values = new Map();
  return {
    getItem: (key) => (values.has(key) ? values.get(key) : null),
    setItem: (key, value) => values.set(key, String(value)),
  };
}

function createSim(seed) {
  const sim = RC.sim.createSim({ seed, storage: createStorage() });
  // This suite is about v1's arena, which is the Foundry alone. V3's districts have their own
  // suite (tests/districts.test.js).
  sim.v3.classic = true;
  sim.events = [];
  for (const name of ["arenaChanged", "status", "burst"]) {
    sim.on(name, (payload) => sim.events.push({ name, ...payload }));
  }
  return sim;
}

// ---------------------------------------------------------------------------------------------
// v1 in a vm context with DOM stubs

function loadV1() {
  function makeElement(id) {
    const classes = new Set();
    return {
      id,
      width: 960,
      height: 540,
      tabIndex: 0,
      textContent: "",
      innerHTML: "",
      dataset: {},
      style: {},
      classList: {
        add: (name) => classes.add(name),
        remove: (name) => classes.delete(name),
        toggle: (name, force) => {
          const on = force === undefined ? !classes.has(name) : Boolean(force);
          if (on) {
            classes.add(name);
          } else {
            classes.delete(name);
          }
          return on;
        },
        contains: (name) => classes.has(name),
      },
      addEventListener() {},
      getContext: () => ({}),
      querySelectorAll: () => [],
      closest: () => null,
      focus() {},
      requestPointerLock() {},
    };
  }

  const elements = new Map();
  const storage = createStorage();
  const sandbox = {
    console,
    document: {
      pointerLockElement: null,
      getElementById(id) {
        if (!elements.has(id)) {
          elements.set(id, makeElement(id));
        }
        return elements.get(id);
      },
      addEventListener() {},
      exitPointerLock() {},
    },
    localStorage: storage,
    performance: { now: () => 0 },
    requestAnimationFrame: () => 0,
    addEventListener() {},
    setTimeout: () => 0,
    close() {},
    location: { protocol: "file:" },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(`${V1_SOURCE}\n;globalThis.__state = state;`, sandbox, { filename: "game.js" });
  return sandbox;
}

const v1 = loadV1();
const v1State = v1.__state;

function setV1Random(fn) {
  v1.__random = fn;
  vm.runInContext("Math.random = __random;", v1);
}

function resetV1Run(seed) {
  setV1Random(RC.core.createRng(seed).next);
  v1State.pickups = [];
  v1State.particles = [];
  v1State.enemies = [];
}

// ---------------------------------------------------------------------------------------------
// Shape helpers

function gridRows(map) {
  const rows = [];
  for (let y = 0; y < map.height; y += 1) {
    rows.push(Array.from(map.cells.subarray(y * map.width, (y + 1) * map.width)));
  }
  return rows;
}

function plainRows(rows) {
  return rows.map((row) => Array.from(row));
}

function routeShape(route) {
  return {
    id: route.id,
    label: route.label,
    rewardType: route.rewardType,
    opened: route.opened,
    gate: [route.gate.x, route.gate.y],
    cells: route.cells.map((cell) => [cell.x, cell.y]),
    rewardCell: route.rewardCell ? [route.rewardCell.x, route.rewardCell.y] : null,
  };
}

function stageShape(stage, rows) {
  return {
    width: stage.width,
    height: stage.height,
    originX: stage.originX,
    originY: stage.originY,
    rows,
    routes: stage.secretRoutes.map(routeShape),
    spawn: [stage.spawn.x, stage.spawn.y, stage.spawn.angle],
  };
}

function v2ArenaShape(stages) {
  return stages.map((stage) => stageShape(stage, gridRows(stage.map)));
}

function v1ArenaShape(stages) {
  return Array.from(stages).map((stage) => stageShape(stage, plainRows(stage.map)));
}

function liveShape(state, rows) {
  return {
    rows,
    mapWidth: state.mapWidth,
    mapHeight: state.mapHeight,
    stageIndex: state.arenaStageIndex,
    originX: state.arenaOriginX,
    originY: state.arenaOriginY,
    floorCells: Array.from(state.floorCells).map((cell) => [cell.x, cell.y]),
    routes: Array.from(state.secretRoutes).map(routeShape),
    opened: [...state.openedSecretRouteIds].sort(),
    player: [state.player.x, state.player.y],
    pickups: Array.from(state.pickups).map((pickup) => [pickup.x, pickup.y, pickup.type]),
  };
}

const CARDINALS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

function reachableCount(map, startX, startY) {
  if (!grid.isFloorCell(map, startX, startY)) {
    return 0;
  }
  const seen = new Uint8Array(map.width * map.height);
  const queue = [[startX, startY]];
  seen[startY * map.width + startX] = 1;
  let count = 0;
  while (queue.length) {
    const [x, y] = queue.pop();
    count += 1;
    for (const [dx, dy] of CARDINALS) {
      const nx = x + dx;
      const ny = y + dy;
      if (grid.isFloorCell(map, nx, ny) && !seen[ny * map.width + nx]) {
        seen[ny * map.width + nx] = 1;
        queue.push([nx, ny]);
      }
    }
  }
  return count;
}

function floorCount(map) {
  let count = 0;
  for (const cell of map.cells) {
    count += cell;
  }
  return count;
}

function edgeFloorCount(map) {
  let count = 0;
  for (let i = 0; i < map.width; i += 1) {
    count += map.cells[i] + map.cells[(map.height - 1) * map.width + i];
  }
  for (let y = 1; y < map.height - 1; y += 1) {
    count += map.cells[y * map.width] + map.cells[y * map.width + map.width - 1];
  }
  return count;
}

// ---------------------------------------------------------------------------------------------
// Stage size rule (checklist 8: createArena)

for (let seed = 1; seed <= 6; seed += 1) {
  const expectedInitial = [25, 27, 27, 29, 29, 31][seed - 1];
  const sizes = createSim(seed).createArena(seed).stages.map((stage) => stage.width);
  same(`createArena(${seed}) stage sizes`, sizes, [expectedInitial, expectedInitial + 4, expectedInitial + 8]);
}

// ---------------------------------------------------------------------------------------------
// Per-seed: v1 parity, structure, secrets, expansion

const totals = { cachesPlanned: 0, shortcutsPlanned: 0, shortcutsOpened: 0, edgeFloorStages: 0, earlyStages: 0 };

for (let seed = 1; seed <= SEED_COUNT; seed += 1) {
  const tag = `seed ${seed}`;

  resetV1Run(seed);
  v1.setupRunArena();
  const sim = createSim(seed);
  sim.setupRunArena();
  const state = sim.state;

  // --- v1 parity -----------------------------------------------------------------------------
  same(`${tag} stages match v1`, v2ArenaShape(state.arenaStages), v1ArenaShape(v1State.arenaStages));
  same(`${tag} live state matches v1`, liveShape(state, gridRows(state.map)), liveShape(v1State, plainRows(v1State.map)));
  check(`${tag} facing matches v1`, state.player.angle === v1State.player.angle);

  // --- structure -----------------------------------------------------------------------------
  const stages = state.arenaStages;
  check(`${tag} three stages`, stages.length === 3);
  check(`${tag} initial size 25-31 odd`, [25, 27, 29, 31].includes(stages[0].width));
  same(
    `${tag} stage sizes step by 4`,
    stages.map((stage) => stage.width),
    [stages[0].width, stages[0].width + 4, stages[0].width + 8],
  );

  stages.forEach((stage, index) => {
    const stageTag = `${tag} stage ${index}`;
    const map = stage.map;
    check(
      `${stageTag} square`,
      map.width === stage.width && map.height === stage.height && stage.width === stage.height &&
        map.cells.length === stage.width * stage.height,
    );
    const spawnCellX = Math.floor(stage.spawn.x);
    const spawnCellY = Math.floor(stage.spawn.y);
    check(`${stageTag} spawn on floor`, grid.isFloorCell(map, spawnCellX, spawnCellY));
    check(`${stageTag} spawn occupiable`, grid.canOccupyPoint(map, stage.spawn.x, stage.spawn.y, PLAYER_RADIUS));
    check(
      `${stageTag} every floor cell reachable`,
      reachableCount(map, spawnCellX, spawnCellY) === floorCount(map),
    );
    check(
      `${stageTag} same world spawn`,
      stage.spawn.x + stage.originX === stages[0].spawn.x + stages[0].originX &&
        stage.spawn.y + stage.originY === stages[0].spawn.y + stages[0].originY,
    );
    if (index === stages.length - 1) {
      check(`${stageTag} full map at origin 0`, stage.originX === 0 && stage.originY === 0);
      check(`${stageTag} bordered by wall`, edgeFloorCount(map) === 0);
    } else {
      totals.earlyStages += 1;
      totals.edgeFloorStages += edgeFloorCount(map) > 0 ? 1 : 0;
      const next = stages[index + 1];
      check(
        `${stageTag} window inside next stage`,
        next.originX <= stage.originX && next.originY <= stage.originY &&
          next.originX + next.width >= stage.originX + stage.width &&
          next.originY + next.height >= stage.originY + stage.height,
      );
      const nextIds = new Set(next.secretRoutes.map((route) => route.id));
      check(`${stageTag} routes persist into next stage`, stage.secretRoutes.every((route) => nextIds.has(route.id)));
    }

    const ids = stage.secretRoutes.map((route) => route.id);
    check(`${stageTag} route ids unique 1-3`, new Set(ids).size === ids.length && ids.every((id) => id >= 1 && id <= 3));
    for (const route of stage.secretRoutes) {
      const routeTag = `${stageTag} route ${route.id}`;
      check(`${routeTag} cells are wall`, route.cells.every((cell) => !grid.isFloorCell(map, cell.x, cell.y)));
      check(`${routeTag} cells inside stage`, route.cells.every((cell) => grid.isInside(map, cell.x, cell.y)));
      check(`${routeTag} gate is first cell`, route.cells[0].x === route.gate.x && route.cells[0].y === route.gate.y);
      check(
        `${routeTag} gate touches reachable floor`,
        CARDINALS.some(([dx, dy]) => grid.isFloorCell(map, route.gate.x + dx, route.gate.y + dy)),
      );
      check(`${routeTag} starts closed`, route.opened === false);
      if (route.label === "cache") {
        check(`${routeTag} reward type known`, Boolean(POWERUP_DEFS[route.rewardType]));
        check(
          `${routeTag} reward cell in route`,
          route.cells.some((cell) => cell.x === route.rewardCell.x && cell.y === route.rewardCell.y),
        );
        check(`${routeTag} corridor then room`, route.cells.length >= 1 + 9);
      } else {
        check(`${routeTag} label`, route.label === "shortcut");
        check(`${routeTag} shortcut is one cell, no reward`, route.cells.length === 1 && route.rewardCell === null && route.rewardType === null);
      }
    }
  });

  // --- run start (stage 0 applied) -------------------------------------------------------------
  check(`${tag} live map is a copy`, state.map !== stages[0].map && state.map.cells !== stages[0].map.cells);
  check(`${tag} map size fields`, state.mapWidth === stages[0].width && state.mapHeight === stages[0].height);
  check(`${tag} player at spawn`, state.player.x === stages[0].spawn.x && state.player.y === stages[0].spawn.y);
  check(`${tag} player occupiable`, sim.canOccupyPoint(state.player.x, state.player.y, PLAYER_RADIUS));
  check(`${tag} floor cell list complete`, state.floorCells.length === floorCount(state.map));
  check(`${tag} nothing opened at start`, state.openedSecretRouteIds.size === 0);
  same(`${tag} stage event at start`, sim.events, [{ name: "arenaChanged", reason: "stage", offsetX: 0, offsetY: 0 }]);
  check(`${tag} outside is wall`, sim.isWallAt(-0.5, 3) && sim.isWallAt(3, state.mapHeight + 0.2) && !sim.isFloorCell(state.mapWidth, 1));

  // --- secrets ---------------------------------------------------------------------------------
  for (const route of stages[stages.length - 1].secretRoutes) {
    totals[route.label === "cache" ? "cachesPlanned" : "shortcutsPlanned"] += 1;
  }
  for (const route of [...state.secretRoutes]) {
    const routeTag = `${tag} reveal ${route.id}`;
    const { x: gateX, y: gateY } = route.gate;
    const pickupsBefore = state.pickups.length;
    const rebuildsBefore = sim.flowRebuilds || 0;
    const floorsBefore = state.floorCells.length;
    sim.events.length = 0;

    check(`${routeTag} gate hidden before`, sim.isHiddenSecretGate(gateX, gateY));
    check(`${routeTag} wrong cell does nothing`, sim.revealSecretRoute(gateX + 100, gateY) === false);
    check(`${routeTag} reveal returns true`, sim.revealSecretRoute(gateX, gateY) === true);
    v1.revealSecretRoute(gateX, gateY);

    check(`${routeTag} cells carved`, route.cells.every((cell) => sim.isFloorCell(cell.x, cell.y)));
    check(`${routeTag} marked opened`, route.opened === true && state.openedSecretRouteIds.has(route.id));
    check(`${routeTag} gate no longer hidden`, !sim.isHiddenSecretGate(gateX, gateY));
    check(`${routeTag} floor list grew`, state.floorCells.length === floorsBefore + route.cells.length);
    check(`${routeTag} flow rebuilt once`, sim.flowRebuilds === rebuildsBefore + 1);
    check(
      `${routeTag} stored stage untouched`,
      route.cells.every((cell) => !grid.isFloorCell(stages[0].map, cell.x, cell.y)),
    );

    const isShortcut = route.label === "shortcut";
    if (isShortcut) {
      totals.shortcutsOpened += 1;
      check(`${routeTag} no reward`, state.pickups.length === pickupsBefore);
    } else {
      const reward = state.pickups[state.pickups.length - 1];
      check(
        `${routeTag} reward spawned once at cell centre`,
        state.pickups.length === pickupsBefore + 1 &&
          reward.x === route.rewardCell.x + 0.5 && reward.y === route.rewardCell.y + 0.5 &&
          reward.type === route.rewardType,
      );
    }
    same(`${routeTag} events`, sim.events, [
      { name: "arenaChanged", reason: "secret", offsetX: 0, offsetY: 0 },
      { name: "status", text: isShortcut ? STATUS.secretShortcut : STATUS.secretCache },
      { name: "burst", x: gateX + 0.5, y: gateY + 0.5, color: "#ffd166", count: isShortcut ? 6 : 9 },
    ]);

    const pickupsAfter = state.pickups.length;
    check(`${routeTag} second reveal does nothing`, sim.revealSecretRoute(gateX, gateY) === false && state.pickups.length === pickupsAfter);
  }
  same(`${tag} after reveals matches v1`, liveShape(state, gridRows(state.map)), liveShape(v1State, plainRows(v1State.map)));

  // --- expansion -------------------------------------------------------------------------------
  // One pickup that must survive the shift, one that leaves the map, one that lands in a wall.
  const next = stages[1];
  const shiftX = state.arenaOriginX - next.originX;
  const shiftY = state.arenaOriginY - next.originY;
  let wallCell = null;
  for (let index = 0; index < next.map.cells.length && !wallCell; index += 1) {
    const x = index % next.map.width;
    const y = Math.floor(index / next.map.width);
    const inRoute = next.secretRoutes.some((route) => route.cells.some((cell) => cell.x === x && cell.y === y));
    if (next.map.cells[index] === 0 && !inRoute) {
      wallCell = { x, y };
    }
  }
  const extraPickups = [
    { x: state.player.x, y: state.player.y, type: "medigel", bob: 0, radius: TUNING.player.pickupRadius, keep: true },
    { x: -200, y: 2.5, type: "barrier", bob: 0, radius: TUNING.player.pickupRadius, keep: false },
    { x: wallCell.x + 0.5 - shiftX, y: wallCell.y + 0.5 - shiftY, type: "overdrive", bob: 0, radius: TUNING.player.pickupRadius, keep: false },
  ];
  for (const pickup of extraPickups) {
    state.pickups.push({ ...pickup });
    v1State.pickups.push({ ...pickup });
  }

  for (let stageIndex = 1; stageIndex < stages.length; stageIndex += 1) {
    const stageTag = `${tag} expand to ${stageIndex}`;
    const before = { x: state.player.x, y: state.player.y, originX: state.arenaOriginX, originY: state.arenaOriginY };
    const keptBefore = state.pickups.filter((pickup) => pickup.keep).map((pickup) => ({ x: pickup.x, y: pickup.y }));
    const openedBefore = [...state.openedSecretRouteIds];
    sim.events.length = 0;

    const result = sim.expandArena();
    v1.expandArena();
    const stage = stages[stageIndex];
    const offsetX = before.originX - stage.originX;
    const offsetY = before.originY - stage.originY;

    check(`${stageTag} returns the stage`, result === stage && result.width === stage.width);
    check(`${stageTag} stage index`, state.arenaStageIndex === stageIndex && state.mapWidth === stage.width);
    check(`${stageTag} player shifted by origin difference`, state.player.x === before.x + offsetX && state.player.y === before.y + offsetY);
    check(`${stageTag} player occupiable`, sim.canOccupyPoint(state.player.x, state.player.y, PLAYER_RADIUS));
    same(`${stageTag} event`, sim.events, [{ name: "arenaChanged", reason: "stage", offsetX, offsetY }]);
    check(
      `${stageTag} kept pickup shifted`,
      state.pickups.filter((pickup) => pickup.keep).every((pickup, i) => pickup.x === keptBefore[i].x + offsetX && pickup.y === keptBefore[i].y + offsetY) &&
        state.pickups.filter((pickup) => pickup.keep).length === keptBefore.length,
    );
    check(`${stageTag} invalid pickups dropped`, state.pickups.every((pickup) => pickup.keep !== false));
    check(`${stageTag} opened ids kept`, openedBefore.every((id) => state.openedSecretRouteIds.has(id)));
    for (const route of state.secretRoutes) {
      const wasOpened = openedBefore.includes(route.id);
      check(`${stageTag} route ${route.id} opened flag`, route.opened === wasOpened);
      check(
        `${stageTag} route ${route.id} carve state`,
        route.cells.every((cell) => sim.isFloorCell(cell.x, cell.y) === wasOpened),
      );
    }
    check(`${stageTag} floor cell list complete`, state.floorCells.length === floorCount(state.map));
    same(`${stageTag} matches v1`, liveShape(state, gridRows(state.map)), liveShape(v1State, plainRows(v1State.map)));
  }

  const finalShape = JSON.stringify(liveShape(state, gridRows(state.map)));
  check(`${tag} expand past last stage returns null`, sim.expandArena() === null);
  check(`${tag} state untouched after null expand`, JSON.stringify(liveShape(state, gridRows(state.map))) === finalShape);
}

check("shortcuts were opened in stage 0", totals.shortcutsOpened > 20, `${totals.shortcutsOpened}`);

// ---------------------------------------------------------------------------------------------
// Caches. v1's generator never produces one (every odd cell is floor after the maze pass, so no
// room stamp fits), and the parity checks above confirm v2 behaves the same. The cache code is
// still part of the transcription, so it is exercised here directly: planHiddenBranch on maps
// with room for a stamp, and the reveal path on a hand-made route.

{
  const { planHiddenBranch } = RC.sim.arenaInternals;
  const optionSets = [
    { kinds: ["chamber", "pillars", "dogleg"], short: true, rewardType: "medigel", label: "cache", id: 1 },
    { kinds: ["gallery", "pillars", "chamber"], short: false, rewardType: "overdrive", label: "cache", id: 2 },
  ];
  let planned = 0;
  for (let seed = 1; seed <= 80; seed += 1) {
    for (const options of optionSets) {
      const size = 31;
      const buildMap = () => {
        const map = Array.from({ length: size }, () => Array(size).fill(0));
        for (let x = 12; x <= 18; x += 1) {
          map[15][x] = 1;
        }
        map[14][15] = 1;
        map[16][15] = 1;
        return map;
      };
      const origins = () => [
        { x: 12, y: 15 }, { x: 15, y: 14 }, { x: 18, y: 15 }, { x: 15, y: 16 }, { x: 14, y: 15 },
      ];

      const sim = createSim(seed);
      const reservedV2 = new Set();
      const routeV2 = planHiddenBranch(sim, buildMap(), reservedV2, origins(), options);

      setV1Random(RC.core.createRng(seed).next);
      const reservedV1 = new Set();
      const routeV1 = v1.planHiddenBranch(buildMap(), reservedV1, origins(), { ...options });

      const tag = `planHiddenBranch seed ${seed} ${options.short ? "near" : "far"}`;
      same(`${tag} matches v1`, routeV2 && routeShape(routeV2), routeV1 && routeShape(routeV1));
      same(`${tag} reserved cells match v1`, [...reservedV2].sort(), [...reservedV1].sort());
      if (routeV2) {
        planned += 1;
        const corridor = options.short ? [1, 2] : [2, 3];
        const map = buildMap();
        check(`${tag} gate is first cell`, routeV2.cells[0].x === routeV2.gate.x && routeV2.cells[0].y === routeV2.gate.y);
        check(`${tag} all cells were wall`, routeV2.cells.every((cell) => map[cell.y][cell.x] === 0));
        check(
          `${tag} reward cell is a room cell`,
          routeV2.cells.slice(corridor[0]).some((cell) => cell.x === routeV2.rewardCell.x && cell.y === routeV2.rewardCell.y),
        );
        check(`${tag} fields`, routeV2.label === "cache" && routeV2.id === options.id && routeV2.rewardType === options.rewardType && routeV2.opened === false);
      }
    }
  }
  check("planHiddenBranch succeeded on open maps", planned > 100, `${planned}`);
}

{
  const seed = 4242;
  resetV1Run(seed);
  v1.setupRunArena();
  const sim = createSim(seed);
  sim.setupRunArena();
  const state = sim.state;

  let route = null;
  for (const cell of state.floorCells) {
    const gate = { x: cell.x + 1, y: cell.y };
    const room = { x: cell.x + 2, y: cell.y };
    const taken = (c) => state.secretRoutes.some((entry) => entry.cells.some((other) => other.x === c.x && other.y === c.y));
    if (
      sim.isInsideMap(room.x + 1, room.y) && !sim.isFloorCell(gate.x, gate.y) && !sim.isFloorCell(room.x, room.y) &&
      !taken(gate) && !taken(room)
    ) {
      route = { gate, cells: [gate, room], rewardCell: room, rewardType: "shockAmpoule", label: "cache", id: 9, opened: false };
      break;
    }
  }
  const copy = () => ({ ...route, gate: { ...route.gate }, cells: route.cells.map((cell) => ({ ...cell })), rewardCell: { ...route.rewardCell } });
  const live = copy();
  state.secretRoutes.push(live);
  v1State.secretRoutes.push(copy());

  const rebuildsBefore = sim.flowRebuilds || 0;
  sim.events.length = 0;
  check("cache gate hidden before", sim.isHiddenSecretGate(route.gate.x, route.gate.y));
  check("cache reveal returns true", sim.revealSecretRoute(route.gate.x, route.gate.y) === true);
  v1.revealSecretRoute(route.gate.x, route.gate.y);
  check("cache cells carved", live.cells.every((cell) => sim.isFloorCell(cell.x, cell.y)));
  check("cache marked opened", live.opened === true && state.openedSecretRouteIds.has(9));
  check("cache flow rebuilt once", sim.flowRebuilds === rebuildsBefore + 1);
  same("cache reward spawned once at the reward cell centre", state.pickups.map((pickup) => [pickup.x, pickup.y, pickup.type, pickup.radius]), [
    [route.rewardCell.x + 0.5, route.rewardCell.y + 0.5, "shockAmpoule", TUNING.player.pickupRadius],
  ]);
  same("cache reveal events", sim.events, [
    { name: "arenaChanged", reason: "secret", offsetX: 0, offsetY: 0 },
    { name: "status", text: STATUS.secretCache },
    { name: "burst", x: route.gate.x + 0.5, y: route.gate.y + 0.5, color: "#ffd166", count: 9 },
  ]);
  check("cache second reveal does nothing", sim.revealSecretRoute(route.gate.x, route.gate.y) === false && state.pickups.length === 1);
  same("cache reveal matches v1", liveShape(state, gridRows(state.map)), liveShape(v1State, plainRows(v1State.map)));
}

// ---------------------------------------------------------------------------------------------
// Reproducibility

for (let seed = 1000; seed < 1020; seed += 1) {
  const first = createSim(seed);
  const second = createSim(seed);
  const other = createSim(seed + 5000);
  first.setupRunArena();
  second.setupRunArena();
  other.setupRunArena();
  const firstShape = JSON.stringify(v2ArenaShape(first.state.arenaStages));
  check(`seed ${seed} reproduces`, firstShape === JSON.stringify(v2ArenaShape(second.state.arenaStages)));
  check(`seed ${seed} differs from another seed`, firstShape !== JSON.stringify(v2ArenaShape(other.state.arenaStages)));
}

// ---------------------------------------------------------------------------------------------
// Map helpers (checklist 3: unstick)

{
  const sim = createSim(77);
  sim.setupRunArena();
  const state = sim.state;
  const radius = PLAYER_RADIUS;

  const open = { x: state.player.x, y: state.player.y };
  check("unstick leaves a free entity alone", sim.unstickEntity(open, radius) === false && open.x === state.player.x && open.y === state.player.y);
  same("nearest open point of a free point is itself", sim.findNearestOpenPoint(open.x, open.y, radius), { x: open.x, y: open.y });

  let wallBesideFloor = null;
  for (const cell of state.floorCells) {
    if (!sim.isFloorCell(cell.x + 1, cell.y) && sim.isInsideMap(cell.x + 1, cell.y)) {
      wallBesideFloor = { x: cell.x + 1.5, y: cell.y + 0.5 };
      break;
    }
  }
  const stuck = { ...wallBesideFloor };
  check("unstick moves an entity out of a wall", sim.unstickEntity(stuck, radius) === true);
  check(
    "unstick lands on a floor-cell centre",
    sim.canOccupyPoint(stuck.x, stuck.y, radius) && stuck.x % 1 === 0.5 && stuck.y % 1 === 0.5 &&
      Math.hypot(stuck.x - wallBesideFloor.x, stuck.y - wallBesideFloor.y) <= 1.5,
  );

  const lost = { x: -40.3, y: -40.3 };
  check("no open point within the ring limit far outside", sim.findNearestOpenPoint(lost.x, lost.y, radius, 10) === null);
  let nearest = null;
  for (const cell of state.floorCells) {
    const d = Math.hypot(cell.x + 0.5 - lost.x, cell.y + 0.5 - lost.y);
    if (!nearest || d < nearest.d) {
      nearest = { x: cell.x + 0.5, y: cell.y + 0.5, d };
    }
  }
  check(
    "unstick falls back to the nearest floor cell anywhere",
    sim.unstickEntity(lost, radius) === true && lost.x === nearest.x && lost.y === nearest.y,
  );
}

// ---------------------------------------------------------------------------------------------
// Rough timing

{
  let total = 0;
  let worst = 0;
  const runs = 120;
  for (let i = 0; i < runs; i += 1) {
    const sim = createSim(9000 + i);
    const start = process.hrtime.bigint();
    sim.createArena((i % 6) + 1);
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    total += ms;
    worst = Math.max(worst, ms);
  }
  console.log(`arena: createArena avg ${(total / runs).toFixed(2)} ms, worst ${worst.toFixed(2)} ms over ${runs} runs`);
}

console.log(
  `arena: over ${SEED_COUNT} seeds the generator planned ${totals.cachesPlanned} caches and ${totals.shortcutsPlanned} shortcuts ` +
    `(${totals.shortcutsOpened} shortcuts lay inside stage 0); ` +
    `${totals.edgeFloorStages} of ${totals.earlyStages} early stages have floor on the window edge`,
);

if (failures.length) {
  console.error(`arena: ${failures.length} FAILED, ${passed} passed`);
  for (const failure of failures.slice(0, 60)) {
    console.error(`  - ${failure}`);
  }
  if (failures.length > 60) {
    console.error(`  ... ${failures.length - 60} more`);
  }
  process.exit(1);
}
console.log(`arena: ${passed} checks passed, 0 failed`);
