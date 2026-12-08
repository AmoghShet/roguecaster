"use strict";

// Sim test: js/sim/* against v1/game.js, plus v2's own invariants.
// Run: node tests/sim.test.js   (no dependencies; exits non-zero on any failure)
//
// Parity sections run v1 in a vm context beside v2 with the same inputs. Where a rule draws random
// numbers, both sides get the same constant, so every draw agrees however many each side makes
// (v1 also draws for particles, which v2's sim does not have).
//
// v2 changed how enemies share passages (body-width chase, right of way, wall-aware separation, what
// counts as stuck); tests/traffic.test.js covers those. The whole-update scenarios here put v1's
// versions of those four rules back on the v2 sim (useV1Traffic), so every other rule is still
// compared tick by tick.

const { CORE_AND_DATA, SIM, loadV2, loadV1, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { STEP } = RC.sim;
const { ENEMY_ARCHETYPES, ELITE_MODS } = RC.data.enemies;
const { RUN_BUFF_DEFS } = RC.data.modules;
const { PERMANENT_UPGRADES } = RC.data.upgrades;
const { POWERUP_DEFS } = RC.data.powerups;
const { RUN_BUFF_LANES, STORAGE_KEYS, TUNING } = RC.data.constants;
const W = RC.data.waves;
const grid = RC.core.grid;

const { check, report } = createChecker();
const v1 = loadV1();
const v1State = v1.__state;

const ENEMY_TYPES = Object.keys(ENEMY_ARCHETYPES);
const BUFF_IDS = Object.keys(RUN_BUFF_DEFS);
const EPSILON = 0;

// ---------------------------------------------------------------------------------------------
// Helpers

function createSim(seed, storage = createStorage()) {
  const sim = RC.sim.createSim({ seed, storage });
  // V2 as it was: this suite compares with v1.
  sim.v3.classic = true;
  return sim;
}

function useConstantRandom(sim, value) {
  sim.rng = RC.core.rngFromSource(() => value);
  v1.setRandom(() => value);
}

function useV1Traffic(sim) {
  sim.canWalkStraight = () => true;
  sim.isStuck = (enemy, movedDistance) => movedDistance < 0.012;

  sim.getCrowdSteering = function (enemy, baseX, baseY) {
    const phasing = this.isEnemyPhasing(enemy);
    let repelX = 0;
    let repelY = 0;
    let pressure = 0;
    for (const other of this.state.enemies) {
      if (other === enemy || other.health <= 0) {
        continue;
      }
      const dx = enemy.x - other.x;
      const dy = enemy.y - other.y;
      const dist = Math.hypot(dx, dy) || 0.0001;
      const influenceRadius = enemy.size + other.size + (phasing ? 0.38 : 0.95);
      if (dist >= influenceRadius) {
        continue;
      }
      const aheadDot = (other.x - enemy.x) * baseX + (other.y - enemy.y) * baseY;
      const aheadWeight = (aheadDot > 0 ? 1.28 : 0.82) * (phasing ? 0.28 : 1);
      const weight = ((influenceRadius - dist) / influenceRadius) * aheadWeight;
      repelX += (dx / dist) * weight;
      repelY += (dy / dist) * weight;
      pressure += weight;
    }
    const length = Math.hypot(repelX, repelY) || 1;
    return { x: repelX / length, y: repelY / length, strength: Math.min(1.45, pressure) };
  };

  sim.separateEnemies = function () {
    const enemies = this.state.enemies;
    for (let i = 0; i < enemies.length; i += 1) {
      for (let j = i + 1; j < enemies.length; j += 1) {
        const a = enemies[i];
        const b = enemies[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const distanceBetween = Math.hypot(dx, dy) || 0.0001;
        const jammed = (a.blockedTime || 0) > 0.18 || (b.blockedTime || 0) > 0.18;
        const phasing = this.isEnemyPhasing(a) || this.isEnemyPhasing(b);
        const desiredDistance = (a.size + b.size) * (phasing ? 0.14 : jammed ? 0.5 : 0.84);
        const overlap = desiredDistance - distanceBetween;
        if (overlap > 0) {
          const pushStrength = phasing ? 0.12 : jammed ? 0.24 : 0.45;
          const pushX = (dx / distanceBetween) * overlap * pushStrength;
          const pushY = (dy / distanceBetween) * overlap * pushStrength;
          a.x -= pushX;
          a.y -= pushY;
          b.x += pushX;
          b.y += pushY;
          this.unstickEntity(a, a.size);
          this.unstickEntity(b, b.size);
        }
      }
    }
  };
}

function sameValue(a, b) {
  if (typeof a === "number" && typeof b === "number") {
    return a === b || Math.abs(a - b) <= EPSILON || (Number.isNaN(a) && Number.isNaN(b));
  }
  return a === b;
}

// Compares every primitive field of the v1 object with the v2 object; returns the first difference.
function firstDifference(v1Object, v2Object, ignore = []) {
  for (const key of Object.keys(v1Object)) {
    const value = v1Object[key];
    if (ignore.includes(key) || (value !== null && typeof value === "object") || typeof value === "function") {
      continue;
    }
    if (!(key in v2Object)) {
      return `${key}: missing in v2 (v1 ${value})`;
    }
    if (!sameValue(value, v2Object[key])) {
      return `${key}: v1 ${value} / v2 ${v2Object[key]}`;
    }
  }
  return null;
}

function firstListDifference(name, v1List, v2List, ignore) {
  if (v1List.length !== v2List.length) {
    return `${name} count: v1 ${v1List.length} / v2 ${v2List.length}`;
  }
  for (let i = 0; i < v1List.length; i += 1) {
    const difference = firstDifference(v1List[i], v2List[i], ignore);
    if (difference) {
      return `${name}[${i}].${difference}`;
    }
  }
  return null;
}

function moduleEntry(id, powerScale = 1) {
  return { kind: "module", offerId: `test-${id}`, id, powerScale, variantId: "test", variantLabel: "Test" };
}

function setLoadout(sim, loadout) {
  for (const lane of RUN_BUFF_LANES) {
    const entry = loadout[lane] || null;
    sim.state.runBuffs[lane] = entry ? { ...entry } : null;
    v1State.runBuffs[lane] = entry ? { ...entry } : null;
  }
  sim.recomputePlayerStats();
  v1.recomputePlayerStats();
}

// ---------------------------------------------------------------------------------------------
// 1. Player stats: upgrades, modules in every socket and power, field tools

const PLAYER_STAT_KEYS = [
  "maxHealth",
  "moveSpeed",
  "damage",
  "fireRate",
  "spread",
  "damageReduction",
  "regenRate",
  "regenDelay",
  "killHeal",
  "pickupDropChance",
  "bonusBankPoints",
  "threatBudgetMultiplier",
  "telegraphScale",
  "pierceCount",
  "eliteMarkIntensity",
  "aimAssist",
  "health",
];

function comparePlayerStats(label, sim) {
  for (const key of PLAYER_STAT_KEYS) {
    check(`${label} ${key}`, sameValue(v1State.player[key], sim.state.player[key]), `v1 ${v1State.player[key]} / v2 ${sim.state.player[key]}`);
  }
}

function testPlayerStats() {
  const sim = createSim(1);
  const upgradeLevels = [
    {},
    Object.fromEntries(Object.entries(PERMANENT_UPGRADES).map(([id, definition]) => [id, definition.costs.length])),
    Object.fromEntries(Object.entries(PERMANENT_UPGRADES).map(([id]) => [id, 1])),
  ];

  for (const [levelIndex, levels] of upgradeLevels.entries()) {
    for (const id of Object.keys(PERMANENT_UPGRADES)) {
      sim.state.persistentUpgrades[id] = levels[id] || 0;
      v1State.persistentUpgrades[id] = levels[id] || 0;
    }
    for (const time of [0, 7.3]) {
      sim.state.time = time;
      v1State.time = time;
      sim.state.player.lastDamageAt = -999;
      v1State.player.lastDamageAt = -999;
      for (const buffId of BUFF_IDS) {
        for (const lane of RUN_BUFF_LANES) {
          for (const powerScale of [0.82, 1, 1.24]) {
            sim.state.player.health = 500;
            v1State.player.health = 500;
            setLoadout(sim, { [lane]: moduleEntry(buffId, powerScale) });
            comparePlayerStats(`stats L${levelIndex} t${time} ${buffId}@${lane}x${powerScale}`, sim);
          }
        }
      }
    }

    // Three modules at once, the same module in two sockets, and every field tool on top.
    for (let offset = 0; offset < BUFF_IDS.length; offset += 1) {
      const loadout = {
        aggression: moduleEntry(BUFF_IDS[offset], 1.24),
        survival: moduleEntry(BUFF_IDS[(offset + 5) % BUFF_IDS.length], 0.82),
        utility: moduleEntry(BUFF_IDS[offset % 2 ? offset : (offset + 11) % BUFF_IDS.length], 1),
      };
      const powerups = Object.keys(POWERUP_DEFS)
        .filter((_, index) => (index + offset) % 2 === 0)
        .map((type) => ({ type, expiresAt: 99, label: type, color: "#ffffff" }));
      sim.state.activePowerups = powerups.map((buff) => ({ ...buff }));
      v1State.activePowerups = powerups.map((buff) => ({ ...buff }));
      sim.state.player.health = 500;
      v1State.player.health = 500;
      setLoadout(sim, loadout);
      comparePlayerStats(`stats L${levelIndex} combo ${offset}`, sim);
    }
    sim.state.activePowerups = [];
    v1State.activePowerups = [];
  }

  for (const id of Object.keys(PERMANENT_UPGRADES)) {
    v1State.persistentUpgrades[id] = 0;
  }
  setLoadout(sim, {});
}

// ---------------------------------------------------------------------------------------------
// 2. Enemy creation and elite mods

function testEnemyCreation() {
  for (const value of [0.02, 0.37, 0.5, 0.81, 0.99]) {
    const sim = createSim(1);
    useConstantRandom(sim, value);
    for (const type of ENEMY_TYPES) {
      for (const wave of [1, 2, 3, 4, 5, 8, 13, 21, 40]) {
        const made = sim.createEnemy(type, 3.5, 4.5, wave);
        const expected = v1.createEnemy(type, 3.5, 4.5, wave);
        const difference = firstDifference(expected, made, ["id"]);
        check(`createEnemy ${type} wave ${wave} r${value}`, !difference, difference || "");

        for (const modId of Object.keys(ELITE_MODS)) {
          const elite = sim.createEnemy(type, 3.5, 4.5, wave);
          const expectedElite = v1.createEnemy(type, 3.5, 4.5, wave);
          sim.applyEliteMod(elite, modId);
          v1.applyEliteMod(expectedElite, modId);
          const eliteDifference = firstDifference(expectedElite, elite, ["id"]);
          check(`elite ${modId} ${type} wave ${wave} r${value}`, !eliteDifference, eliteDifference || "");
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------------------------
// 3. Weapon numbers: cadence, spread, aim assist, pellet falloff, shot damage

function testWeaponNumbers() {
  const sim = createSim(1);
  for (const buffId of [null, ...BUFF_IDS]) {
    setLoadout(sim, buffId ? { [RUN_BUFF_DEFS[buffId].lane]: moduleEntry(buffId, 1.24) } : {});
    for (const weaponId of ["rifle", "shotgun"]) {
      check(`cycle time ${weaponId} ${buffId}`, sameValue(v1.getWeaponCycleTime(weaponId), sim.getWeaponCycleTime(weaponId)));
      check(`spread ${weaponId} ${buffId}`, sameValue(v1.getWeaponSpread(weaponId), sim.getWeaponSpread(weaponId)));
      for (let distance = 0.2; distance < 14; distance += 0.45) {
        check(
          `aim assist ${weaponId} ${buffId} d${distance.toFixed(2)}`,
          sameValue(v1.getWeaponAimAssist(weaponId, distance), sim.getWeaponAimAssist(weaponId, distance)),
        );
      }
    }
  }
  for (let distance = 0; distance < 14; distance += 0.05) {
    check(
      `pellet falloff d${distance.toFixed(2)}`,
      sameValue(v1.getShotgunPelletDamageScale(distance), RC.sim.getShotgunPelletDamageScale(distance)),
    );
  }

  // Shot damage: Execution thresholds, Sunder Array targets, bulwark brace from front and behind.
  useConstantRandom(sim, 0.5);
  sim.state.player.x = 2.5;
  sim.state.player.y = 2.5;
  v1State.player.x = 2.5;
  v1State.player.y = 2.5;
  const loadouts = [
    {},
    { aggression: moduleEntry("execution", 1) },
    { survival: moduleEntry("execution", 1.24) },
    { aggression: moduleEntry("sunderArray", 1.24) },
    { aggression: moduleEntry("execution", 0.82), utility: moduleEntry("sunderArray", 1), survival: moduleEntry("execution", 1) },
  ];
  for (const [loadoutIndex, loadout] of loadouts.entries()) {
    setLoadout(sim, loadout);
    for (const type of ENEMY_TYPES) {
      for (const elite of [false, true]) {
        for (const healthRatio of [1, 0.76, 0.75, 0.5, 0.35, 0.34, 0.05]) {
          for (const facing of [0, Math.PI, Math.PI / 2]) {
            for (const shielded of [false, true]) {
              const made = sim.createEnemy(type, 6.5, 2.5, 6);
              const expected = v1.createEnemy(type, 6.5, 2.5, 6);
              for (const enemy of [made, expected]) {
                enemy.health = enemy.maxHealth * healthRatio;
                enemy.facingAngle = facing;
                enemy.shielded = shielded;
                enemy.braceStrength = shielded ? 1 : 0;
              }
              if (elite) {
                sim.applyEliteMod(made, "armored");
                v1.applyEliteMod(expected, "armored");
              }
              const madeContext = {};
              const expectedContext = {};
              const label = `shot damage L${loadoutIndex} ${type} elite ${elite} hp ${healthRatio} facing ${facing.toFixed(2)} shield ${shielded}`;
              check(
                label,
                sameValue(v1.getShotDamage(expected, "rifle", 34, expectedContext), sim.getShotDamage(made, "rifle", 34, madeContext)),
                `v1 ${v1.getShotDamage(expected, "rifle", 34, {})} / v2 ${sim.getShotDamage(made, "rifle", 34, {})}`,
              );
              check(`${label} braced flag`, Boolean(expectedContext.bracedHit) === Boolean(madeContext.bracedHit));
            }
          }
        }
      }
    }
  }
  setLoadout(sim, {});
}

// ---------------------------------------------------------------------------------------------
// 4. Whole-update parity: the same fight in v1 and v2, compared after every tick

const ROOM = [
  "###################",
  "#.................#",
  "#.................#",
  "#...##.......#....#",
  "#...##.......#....#",
  "#............#....#",
  "#.................#",
  "#......###........#",
  "#.................#",
  "#...#.........##..#",
  "#...#.........##..#",
  "#.................#",
  "###################",
];

const SPAWN_SPOTS = [
  [15.5, 2.5],
  [16.5, 10.5],
  [9.5, 10.5],
  [15.5, 6.5],
  [2.5, 10.5],
  [9.5, 1.5],
  [12.5, 8.5],
  [6.5, 5.5],
  [17.5, 1.5],
  [10.5, 5.5],
];

function startScenario(sim, seedForSetup) {
  // Both sides start a real run (seeded, so arena generation terminates), then the arena is
  // replaced with the fixed room.
  v1.setRandom(RC.core.createRng(seedForSetup).next);
  v1.beginRun();
  sim.beginRun();

  const rows = ROOM.map((row) => Array.from(row, (cell) => (cell === "#" ? 0 : 1)));
  const map = grid.gridFromRows(ROOM);

  for (const [state, mapValue] of [
    [v1State, rows.map((row) => [...row])],
    [sim.state, map],
  ]) {
    state.map = mapValue;
    state.mapWidth = rows[0].length;
    state.mapHeight = rows.length;
    state.secretRoutes = [];
    state.enemies = [];
    state.projectiles = [];
    state.hazards = [];
    state.pickups = [];
    state.relayLinks = [];
    state.activePowerups = [];
    state.time = 0;
    state.waveDelay = 0;
    state.wave = 6;
    state.player.x = 3.5;
    state.player.y = 6.5;
    state.player.angle = 0;
    state.player.fireCooldown = 0;
    state.player.meleeCooldown = 0;
  }
  v1.refreshFloorCells();
  sim.refreshFloorCells();
}

function addEnemy(sim, type, spotIndex, wave, eliteMod = null) {
  const [x, y] = SPAWN_SPOTS[spotIndex];
  const made = sim.createEnemy(type, x, y, wave);
  const expected = v1.createEnemy(type, x, y, wave);
  if (eliteMod) {
    sim.applyEliteMod(made, eliteMod);
    v1.applyEliteMod(expected, eliteMod);
  }
  for (const enemy of [made, expected]) {
    // Far more health than a scenario can remove: on a kill v1 lets the corpse act for one more
    // tick, which v2 deliberately does not.
    enemy.health *= 400;
    enemy.maxHealth *= 400;
    enemy.attackTimer = 0.2 + spotIndex * 0.13;
    enemy.strafeDir = spotIndex % 2 ? 1 : -1;
    enemy.routeBias = spotIndex % 3 ? 1 : -1;
    enemy.facingAngle = spotIndex * 0.7 - 2;
  }
  sim.state.enemies.push(made);
  v1State.enemies.push(expected);
}

const KEY_PHASES = [
  ["KeyW"],
  ["KeyW", "KeyD"],
  ["KeyD"],
  ["KeyS", "KeyA"],
  [],
  ["KeyA"],
  ["KeyW", "KeyA"],
  ["KeyS"],
];

function driveTick(sim, tick, options) {
  const keys = KEY_PHASES[Math.floor(tick / 75) % KEY_PHASES.length];
  // Part of the time the mouse sweeps; the rest the aim is held on one enemy so shots land.
  const aiming = tick % 40 < 14;
  const target = sim.state.enemies[Math.floor(tick / 40) % sim.state.enemies.length];
  const aimAngle = Math.atan2(target.y - sim.state.player.y, target.x - sim.state.player.x);
  const mouseDelta = aiming ? 0 : Math.round(9 * Math.sin(tick / 37) + 4 * Math.sin(tick / 11));
  for (const state of [v1State, sim.state]) {
    state.keys.clear();
    for (const key of keys) {
      state.keys.add(key);
    }
    state.mouseDelta += mouseDelta;
    if (aiming) {
      state.player.angle = aimAngle;
    }
  }
  if (options.shotgunAt === tick) {
    v1.acquireWeapon("shotgun");
    sim.acquireWeapon("shotgun");
    v1.switchWeapon("shotgun");
    sim.switchWeapon("shotgun");
  }
  if (options.rifleAt === tick) {
    v1.switchWeapon("rifle");
    sim.switchWeapon("rifle");
  }
  if (tick % 5 === 0) {
    v1.fireActiveWeapon();
    sim.fireActiveWeapon();
  }
  if (tick % 131 === 60) {
    v1.performMelee();
    sim.performMelee();
  }
  v1.update(STEP);
  sim.update(STEP);
}

const ENEMY_IGNORE = ["id", "dead"];
// Presentation state that v1 kept on the player.
const PLAYER_IGNORE = ["meleeSwingTimer"];

function compareTick(sim) {
  return (
    firstDifference(v1State.player, sim.state.player, PLAYER_IGNORE) ||
    firstListDifference("enemies", v1State.enemies, sim.state.enemies, ENEMY_IGNORE) ||
    firstListDifference("projectiles", v1State.projectiles, sim.state.projectiles, ENEMY_IGNORE) ||
    firstListDifference("hazards", v1State.hazards, sim.state.hazards, ENEMY_IGNORE) ||
    firstListDifference("pickups", v1State.pickups, sim.state.pickups, ENEMY_IGNORE) ||
    firstListDifference("powerups", v1State.activePowerups, sim.state.activePowerups, []) ||
    firstDifference(
      { score: v1State.score, kills: v1State.kills, banked: v1State.bankedPoints, weapon: v1State.activeWeaponId, swap: v1State.weaponSwapTimer },
      { score: sim.state.score, kills: sim.state.kills, banked: sim.state.bankedPoints, weapon: sim.state.activeWeaponId, swap: sim.state.weaponSwapTimer },
    )
  );
}

function runScenario(name, { random, roster, loadout = {}, pickups = [], ticks = 900, shotgunAt = 300, rifleAt = 700 }) {
  const sim = createSim(4242);
  useV1Traffic(sim);
  startScenario(sim, 4242);
  useConstantRandom(sim, random);
  setLoadout(sim, loadout);
  roster.forEach(([type, wave, eliteMod], index) => addEnemy(sim, type, index, wave, eliteMod));
  for (const [x, y, type] of pickups) {
    v1.spawnPickup(x, y, type);
    sim.spawnPickup(x, y, type);
  }
  v1.rebuildFlowField();
  sim.rebuildFlowField();

  let damageTaken = 0;
  let enemiesHit = 0;
  sim.on("playerDamaged", () => {
    damageTaken += 1;
  });
  sim.on("enemyHit", () => {
    enemiesHit += 1;
  });

  for (let tick = 0; tick < ticks; tick += 1) {
    driveTick(sim, tick, { shotgunAt, rifleAt });
    const difference = compareTick(sim);
    if (difference) {
      check(`scenario ${name}`, false, `tick ${tick}: ${difference}`);
      return { damageTaken, enemiesHit };
    }
    if (!sim.state.running || !v1State.running) {
      check(`scenario ${name}`, false, `run ended at tick ${tick}`);
      return { damageTaken, enemiesHit };
    }
    if (sim.state.player.health < 60) {
      sim.state.player.health = sim.state.player.maxHealth;
      v1State.player.health = v1State.player.maxHealth;
    }
  }
  check(`scenario ${name}`, true);
  return { damageTaken, enemiesHit };
}

function testScenarios() {
  let damageTaken = 0;
  let enemiesHit = 0;
  const randoms = [0.04, 0.33, 0.5, 0.71, 0.96];
  const run = (name, options) => {
    const result = runScenario(name, options);
    damageTaken += result.damageTaken;
    enemiesHit += result.enemiesHit;
  };

  for (const type of ENEMY_TYPES) {
    for (const [index, wave] of [1, 6, 15].entries()) {
      run(`${type} x4 wave ${wave}`, {
        random: randoms[(index + type.length) % randoms.length],
        roster: [
          [type, wave],
          [type, wave],
          [type, wave],
          [type, wave],
        ],
      });
    }
  }

  const mixed = [
    ["scout", 9],
    ["brute", 9],
    ["spitter", 9],
    ["skulker", 9],
    ["relay", 9],
    ["bulwark", 9],
    ["seeder", 9],
    ["scout", 9],
    ["spitter", 9],
    ["brute", 9],
  ];
  for (const random of randoms) {
    run(`mixed r${random}`, { random, roster: mixed, ticks: 1500 });
  }

  const eliteMods = Object.keys(ELITE_MODS);
  for (const [index, random] of randoms.entries()) {
    run(`elites r${random}`, {
      random,
      roster: mixed.map(([type, wave], slot) => [type, wave, eliteMods[(slot + index) % eliteMods.length]]),
      ticks: 1200,
    });
  }

  // Every module once in its own lane and once off-lane, in a mixed fight with field tools to walk over.
  const pickups = Object.keys(POWERUP_DEFS).map((type, index) => [4.5 + index * 1.4, 6.5 + (index % 2), type]);
  for (const [index, buffId] of BUFF_IDS.entries()) {
    const lane = RUN_BUFF_DEFS[buffId].lane;
    const offLane = RUN_BUFF_LANES[(RUN_BUFF_LANES.indexOf(lane) + 1) % RUN_BUFF_LANES.length];
    run(`module ${buffId}`, {
      random: randoms[index % randoms.length],
      roster: mixed,
      loadout: { [lane]: moduleEntry(buffId, 1.24), [offLane]: moduleEntry(buffId, 0.82) },
      pickups,
      ticks: 700,
      shotgunAt: 240,
      rifleAt: 520,
    });
  }

  check("scenarios hurt the player", damageTaken > 200, `${damageTaken} hits`);
  check("scenarios hit enemies", enemiesHit > 500, `${enemiesHit} hits`);
}

// ---------------------------------------------------------------------------------------------
// 5. Kill payout parity, and the double-payout fix

function testKills() {
  for (const random of [0.01, 0.2, 0.5, 0.99]) {
    for (const type of ENEMY_TYPES) {
      for (const loadout of [{}, { utility: moduleEntry("scavenger", 1.24) }, { survival: moduleEntry("reaperLoop", 1) }]) {
        const known = Object.values(loadout).every((entry) => RUN_BUFF_DEFS[entry.id]);
        if (!known) {
          throw new Error("Kill test names a module that does not exist.");
        }
        const sim = createSim(77);
        startScenario(sim, 77);
        useConstantRandom(sim, random);
        setLoadout(sim, loadout);
        v1State.bankedPoints = 0;
        sim.state.bankedPoints = 0;
        v1State.player.health = 40;
        sim.state.player.health = 40;
        const made = sim.createEnemy(type, 8.5, 6.5, 7);
        const expected = v1.createEnemy(type, 8.5, 6.5, 7);
        sim.state.enemies.push(made);
        v1State.enemies.push(expected);
        v1.removeEnemy(expected);
        sim.removeEnemy(made);
        const label = `kill ${type} r${random} ${Object.values(loadout).map((entry) => entry.id).join("+") || "bare"}`;
        const difference =
          firstDifference(
            { score: v1State.score, kills: v1State.kills, banked: v1State.bankedPoints, health: v1State.player.health, pickups: v1State.pickups.length },
            { score: sim.state.score, kills: sim.state.kills, banked: sim.state.bankedPoints, health: sim.state.player.health, pickups: sim.state.pickups.length },
          ) || firstListDifference("pickups", v1State.pickups, sim.state.pickups, ["id"]);
        check(label, !difference, difference || "");

        const before = { score: sim.state.score, kills: sim.state.kills, banked: sim.state.bankedPoints };
        sim.removeEnemy(made);
        check(
          `${label} pays once`,
          sim.state.score === before.score && sim.state.kills === before.kills && sim.state.bankedPoints === before.banked,
        );
      }
    }
  }
}

// ---------------------------------------------------------------------------------------------
// 6. Waves: budget, roster, spawn placement

function testWaves() {
  for (let seed = 1; seed <= 40; seed += 1) {
    const sim = createSim(seed);
    sim.beginRun();
    for (let wave = 1; wave <= 24; wave += 1) {
      const state = sim.state;
      const budget = W.getWaveThreatBudget(state.wave, state.player.threatBudgetMultiplier);
      const cost = state.enemies.reduce((sum, enemy) => sum + enemy.threatCost, 0);
      check(`seed ${seed} wave ${wave} number`, state.wave === wave);
      check(`seed ${seed} wave ${wave} has enemies`, state.enemies.length > 0);
      check(`seed ${seed} wave ${wave} roster limit`, state.enemies.length <= TUNING.waves.rosterLimit, `${state.enemies.length}`);
      check(`seed ${seed} wave ${wave} within budget`, cost <= budget + EPSILON, `${cost} > ${budget}`);
      const roster = state.enemies.map((enemy) => enemy.type);
      check(
        `seed ${seed} wave ${wave} spends budget`,
        roster.length === TUNING.waves.rosterLimit ||
          budget - cost <= TUNING.waves.rosterBudgetFloor ||
          W.getWaveTypePool(state.wave, budget - cost, roster, budget).length === 0,
        `${cost} of ${budget}`,
      );
      for (const enemy of state.enemies) {
        check(`seed ${seed} wave ${wave} ${enemy.type} on floor`, sim.canOccupyPoint(enemy.x, enemy.y, enemy.size));
      }
      for (const pickup of state.pickups) {
        check(`seed ${seed} wave ${wave} pickup on floor`, !sim.isWallAt(pickup.x, pickup.y));
      }
      const elites = state.enemies.filter((enemy) => enemy.isElite).length;
      check(`seed ${seed} wave ${wave} elite count`, elites <= W.getEliteCount(wave), `${elites}`);

      state.enemies = [];
      sim.openIntermission();
      check(`seed ${seed} wave ${wave} refit open`, state.awaitingBuffPick && state.paused && state.overlayMode === "intermission");
      check(`seed ${seed} wave ${wave} offers`, state.intermissionChoices.length === RUN_BUFF_LANES.length);
      sim.skipBuffDraft();
    }
  }
}

// ---------------------------------------------------------------------------------------------
// 7. Full runs driven by a bot: nothing leaves the map, nothing goes NaN, the loop holds together

function finite(...values) {
  return values.every(Number.isFinite);
}

// Steps from every floor cell to the given cell, for the bot to walk towards enemies it cannot see.
function stepsTo(sim, cellX, cellY) {
  const { mapWidth, mapHeight } = sim.state;
  const field = new Float32Array(mapWidth * mapHeight).fill(Infinity);
  const queue = [[cellX, cellY]];
  field[cellY * mapWidth + cellX] = 0;
  for (let index = 0; index < queue.length; index += 1) {
    const [x, y] = queue[index];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nextX = x + dx;
      const nextY = y + dy;
      if (sim.isFloorCell(nextX, nextY) && field[nextY * mapWidth + nextX] === Infinity) {
        field[nextY * mapWidth + nextX] = field[y * mapWidth + x] + 1;
        queue.push([nextX, nextY]);
      }
    }
  }
  return field;
}

function botTick(sim, tick) {
  const state = sim.state;
  const player = state.player;
  let target = null;
  let best = Infinity;
  for (const enemy of state.enemies) {
    const range = Math.hypot(enemy.x - player.x, enemy.y - player.y);
    if (range < best && sim.hasClearPath(player.x, player.y, enemy.x, enemy.y)) {
      best = range;
      target = enemy;
    }
  }
  state.keys.clear();
  if (target) {
    player.angle = Math.atan2(target.y - player.y, target.x - player.x);
    state.keys.add(best < 3.2 ? "KeyS" : "KeyW");
    state.keys.add(Math.floor(tick / 90) % 2 ? "KeyA" : "KeyD");
    if (best < 1.1) {
      sim.performMelee();
    }
    sim.fireActiveWeapon();
  } else if (state.enemies.length) {
    // Nothing in sight: walk towards the first enemy, as a player hunting stragglers would.
    const prey = state.enemies[0];
    const field = stepsTo(sim, Math.floor(prey.x), Math.floor(prey.y));
    const cellX = Math.floor(player.x);
    const cellY = Math.floor(player.y);
    let nextCell = [cellX, cellY];
    let nextSteps = field[cellY * state.mapWidth + cellX];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const steps = sim.isFloorCell(cellX + dx, cellY + dy) ? field[(cellY + dy) * state.mapWidth + cellX + dx] : Infinity;
      if (steps < nextSteps) {
        nextSteps = steps;
        nextCell = [cellX + dx, cellY + dy];
      }
    }
    player.angle = Math.atan2(nextCell[1] + 0.5 - player.y, nextCell[0] + 0.5 - player.x);
    state.keys.add("KeyW");
  }
  if (tick % 600 === 0) {
    sim.cycleWeapons(1);
  }
}

function botRefit(sim, picks) {
  const state = sim.state;
  const offer = state.intermissionChoices[picks % state.intermissionChoices.length];
  if (picks % 5 === 4) {
    sim.skipBuffDraft();
    return;
  }
  sim.chooseOfferedBuff(offer.offerId, "button");
  if (state.awaitingBuffPick) {
    sim.chooseBuffSlot(RUN_BUFF_LANES[picks % RUN_BUFF_LANES.length]);
  }
}

function stateDigest(sim) {
  const state = sim.state;
  return JSON.stringify([
    state.wave,
    state.score,
    state.kills,
    state.bankedPoints,
    state.player.x,
    state.player.y,
    state.player.health,
    state.enemies.map((enemy) => [enemy.type, enemy.x, enemy.y, enemy.health]),
    state.pickups.map((pickup) => [pickup.type, pickup.x, pickup.y]),
  ]);
}

function runBot(seed, { maxTicks, immortal }) {
  const sim = createSim(seed);
  const state = sim.state;
  const seenTypes = new Set();
  let picks = 0;
  let badTick = null;
  sim.beginRun();
  for (let tick = 0; tick < maxTicks && state.running; tick += 1) {
    if (state.awaitingBuffPick) {
      botRefit(sim, picks);
      picks += 1;
      continue;
    }
    botTick(sim, tick);
    if (immortal) {
      state.player.health = state.player.maxHealth;
    }
    sim.step();

    const player = state.player;
    if (!finite(player.x, player.y, player.angle, player.health) || sim.isWallAt(player.x, player.y)) {
      badTick = badTick || `player at tick ${tick}: ${player.x}, ${player.y}`;
    }
    for (const enemy of state.enemies) {
      seenTypes.add(enemy.type);
      if (!finite(enemy.x, enemy.y, enemy.health, enemy.attackTimer, enemy.facingAngle) || sim.isWallAt(enemy.x, enemy.y)) {
        badTick = badTick || `${enemy.type} at tick ${tick}: ${enemy.x}, ${enemy.y}`;
      }
    }
    for (const projectile of state.projectiles) {
      if (!finite(projectile.x, projectile.y)) {
        badTick = badTick || `projectile at tick ${tick}`;
      }
    }
    if (!finite(state.score, state.bankedPoints)) {
      badTick = badTick || `score at tick ${tick}`;
    }
  }
  return { sim, seenTypes, badTick, picks };
}

function testBotRuns() {
  const allTypes = new Set();
  let deepest = 0;
  for (let seed = 100; seed < 112; seed += 1) {
    const { sim, seenTypes, badTick, picks } = runBot(seed, { maxTicks: 60 * 60 * 6, immortal: true });
    check(`immortal bot seed ${seed} state stays valid`, !badTick, badTick || "");
    check(`immortal bot seed ${seed} clears waves`, sim.state.wave >= 4, `wave ${sim.state.wave}, ${picks} refits`);
    deepest = Math.max(deepest, sim.state.wave);
    seenTypes.forEach((type) => allTypes.add(type));
  }
  check("bot runs meet every enemy type", allTypes.size === ENEMY_TYPES.length, [...allTypes].join(","));
  check("bot runs reach the full arena", deepest >= 6, `deepest wave ${deepest}`);

  let deaths = 0;
  for (let seed = 200; seed < 212; seed += 1) {
    const storage = createStorage();
    const sim = createSim(seed, storage);
    const state = sim.state;
    sim.beginRun();
    let picks = 0;
    for (let tick = 0; tick < 60 * 60 * 5 && state.running; tick += 1) {
      if (state.awaitingBuffPick) {
        botRefit(sim, picks);
        picks += 1;
        continue;
      }
      state.keys.clear();
      sim.step();
    }
    if (state.gameOver) {
      deaths += 1;
      check(`idle run seed ${seed} ends cleanly`, !state.running && state.overlayMode === "gameover" && state.player.health === 0);
      check(`idle run seed ${seed} saves best`, Number(storage.getItem(STORAGE_KEYS.best)) === state.bestScore);
    }
  }
  check("an idle player dies", deaths === 12, `${deaths} of 12`);
}

function testDeterminism() {
  const first = runBot(31337, { maxTicks: 60 * 90, immortal: true });
  const second = runBot(31337, { maxTicks: 60 * 90, immortal: true });
  const other = runBot(31338, { maxTicks: 60 * 90, immortal: true });
  check("same seed, same run", stateDigest(first.sim) === stateDigest(second.sim));
  check("different seed, different run", stateDigest(first.sim) !== stateDigest(other.sim));
}

// ---------------------------------------------------------------------------------------------
// 8. Run flow, pause, saves, Foundry

function testRunFlow() {
  const storage = createStorage();
  const sim = createSim(5, storage);
  const state = sim.state;
  const events = [];
  for (const name of ["overlay", "pointer", "music", "banner", "status", "runReset", "waveStarted", "runEnded"]) {
    sim.on(name, (payload) => events.push({ name, ...payload }));
  }

  check("starts on the menu", !state.running && state.overlayMode === "start");
  check("no step on the menu", sim.step() === false);
  sim.beginRun();
  check("run is live", state.running && !state.paused && state.wave === 1 && state.overlayMode === "hidden");
  check("run start asks for pointer lock", events.some((event) => event.name === "pointer" && event.lock === true));
  check("run start cues music", events.some((event) => event.name === "music" && event.action === "runStart"));
  check("run start raises a banner", events.some((event) => event.name === "banner"));
  check("full health at start", state.player.health === state.player.maxHealth);
  check("steps while live", sim.step() === true);

  sim.pauseRun();
  check("pause holds the sim", state.paused && state.overlayMode === "pause" && sim.step() === false);
  sim.resumeRun();
  check("resume", !state.paused && state.overlayMode === "hidden" && sim.step() === true);

  // Rifle cadence: holding fire for ten seconds lands exactly one shot per cycle.
  let shots = 0;
  sim.on("shotFired", () => {
    shots += 1;
  });
  state.enemies.forEach((enemy) => {
    enemy.x = state.player.x;
    enemy.y = state.player.y;
  });
  const cycle = sim.getWeaponCycleTime("rifle");
  const frozen = state.enemies;
  state.enemies = [];
  state.awaitingBuffPick = true;
  for (let tick = 0; tick < 600; tick += 1) {
    sim.fireActiveWeapon();
    state.player.health = state.player.maxHealth;
    sim.update(STEP);
  }
  state.awaitingBuffPick = false;
  state.enemies = frozen;
  const expectedShots = Math.ceil(10 / (Math.ceil(cycle / STEP - 1e-9) * STEP));
  check("rifle cadence", Math.abs(shots - expectedShots) <= 1, `${shots} shots, expected ${expectedShots}`);

  // Best score survives a restart (v1 only saved it on death).
  state.score = 4321;
  sim.beginRun();
  check("restart saves best", Number(storage.getItem(STORAGE_KEYS.best)) === 4321 && state.bestScore === 4321);
  check("restart resets the run", state.score === 0 && state.wave === 1 && state.kills === 0);
  state.score = 9000;
  sim.pauseRun();
  sim.returnToMainMenu();
  check("menu saves best", Number(storage.getItem(STORAGE_KEYS.best)) === 9000);
  check("menu state", !state.running && !state.paused && state.overlayMode === "start");

  // Foundry: buy until the marks run out; a fresh sim on the same storage sees the same levels.
  state.bankedPoints = 100000;
  for (const [id, definition] of Object.entries(PERMANENT_UPGRADES)) {
    for (let level = 0; level < definition.costs.length; level += 1) {
      const cost = sim.getUpgradeCost(id);
      const before = state.bankedPoints;
      sim.purchaseUpgrade(id);
      check(`foundry ${id} level ${level + 1}`, state.persistentUpgrades[id] === level + 1 && state.bankedPoints === before - cost);
    }
    check(`foundry ${id} maxed`, sim.getUpgradeCost(id) === null);
    const before = state.bankedPoints;
    sim.purchaseUpgrade(id);
    check(`foundry ${id} cannot overbuy`, state.bankedPoints === before);
  }
  state.bankedPoints = 3;
  sim.saveMetaProgress();
  const reloaded = createSim(6, storage);
  check("marks persist", reloaded.state.bankedPoints === 3);
  check("upgrades persist", JSON.stringify(reloaded.state.persistentUpgrades) === JSON.stringify(state.persistentUpgrades));
  check("best persists", reloaded.state.bestScore === 9000);
  check("deepest wave persists", reloaded.state.deepestWave === state.deepestWave && state.deepestWave >= 1);
  check("upgrades shape stats", reloaded.state.player.maxHealth > createSim(7).state.player.maxHealth);

  const broke = createSim(8);
  broke.purchaseUpgrade("vitality");
  check("cannot buy without marks", broke.state.persistentUpgrades.vitality === 0);

  // Cheats only register during a run.
  const cheater = createSim(9);
  const typeCheat = (sequence) => [...sequence].map((key) => cheater.processCheatKey(key)).some(Boolean);
  const { CHEAT_CODES } = RC.data.cheats;
  check("cheat ignored on the menu", !typeCheat(CHEAT_CODES[0].sequence));
  cheater.beginRun();
  for (const cheat of CHEAT_CODES) {
    check(`cheat ${cheat.sequence} fires`, typeCheat(cheat.sequence));
  }
}

// ---------------------------------------------------------------------------------------------

testPlayerStats();
testEnemyCreation();
testWeaponNumbers();
testScenarios();
testKills();
testWaves();
testBotRuns();
testDeterminism();
testRunFlow();
report("sim");
