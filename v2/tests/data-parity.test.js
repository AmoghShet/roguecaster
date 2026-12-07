"use strict";

// Data parity test: v2/js/data/* against the v1 game.js it was transcribed from.
// Run: node v2/tests/data-parity.test.js   (no dependencies; exits non-zero on any mismatch)

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..", "..");
const V2_JS = path.join(ROOT, "v2", "js");
const V1_SOURCE = fs.readFileSync(path.join(ROOT, "game.js"), "utf8");
const V1_HTML = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");

const DATA_LOAD_ORDER = [
  "core/namespace.js",
  "core/rng.js",
  "core/math.js",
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
];

for (const file of DATA_LOAD_ORDER) {
  require(path.join(V2_JS, file));
}
const RC = globalThis.RC;
const D = RC.data;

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

function show(value) {
  if (typeof value === "function") {
    return "[function]";
  }
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

// Structural equality that works across vm realms. Functions only have to be functions on both
// sides; their behaviour is compared separately by calling them.
function compare(label, a, b) {
  if (typeof a === "function" || typeof b === "function") {
    check(label, typeof a === "function" && typeof b === "function", `function on one side only`);
    return;
  }
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") {
    check(label, Object.is(a, b), `v1 ${show(a)} !== v2 ${show(b)}`);
    return;
  }
  if (Array.isArray(a) !== Array.isArray(b)) {
    check(label, false, "array on one side only");
    return;
  }
  const keysA = Object.keys(a).sort();
  const keysB = Object.keys(b).sort();
  check(`${label} keys`, keysA.join("|") === keysB.join("|"), `v1 [${keysA}] vs v2 [${keysB}]`);
  for (const key of keysA) {
    if (key in b) {
      compare(`${label}.${key}`, a[key], b[key]);
    }
  }
}

function normalizeSpace(text) {
  return text.replace(/\s+/g, " ");
}

const V1_SOURCE_FLAT = normalizeSpace(V1_SOURCE);
const V1_HTML_FLAT = normalizeSpace(V1_HTML);

function inV1Sources(fragment) {
  const flat = normalizeSpace(fragment);
  return V1_SOURCE_FLAT.includes(flat) || V1_HTML_FLAT.includes(flat);
}

// ---------------------------------------------------------------------------------------------
// v1 in a vm context with DOM stubs

const V1_EXPORTS = [
  "state", "audioState",
  "VIEW_WIDTH", "VIEW_HEIGHT", "FOV", "HALF_FOV", "NUM_RAYS", "RAY_WIDTH", "PROJECTION_PLANE",
  "MAX_VIEW_DISTANCE", "PLAYER_RADIUS", "REGEN_DELAY", "REGEN_RATE", "WAVE_HEAL", "MELEE_RANGE",
  "MELEE_ARC", "MELEE_DAMAGE", "MELEE_COOLDOWN", "MELEE_SWING_DURATION", "SPAWN_SECTOR_COUNT",
  "RUN_BUFF_LANES", "RUN_BUFF_SLOT_LIMIT", "RUN_BUFF_LANE_LABELS", "RUN_BUFF_LANE_COLORS",
  "STORAGE_KEYS", "BASE_PLAYER_STATS", "ARMAMENT_FAMILY", "DAMAGE_NUMBER_COLORS", "AUDIO_LIBRARY",
  "ALT_MUSIC_TRACK_IDS", "UI_HOVER_SELECTOR", "CHEAT_CODES", "MAX_CHEAT_SEQUENCE_LENGTH",
  "SHOTGUN_PELLET_PATTERN", "WEAPON_DEFS", "WEAPON_WIKI", "POWERUP_DEFS", "FIELD_TOOL_WIKI",
  "ENEMY_WIKI", "WIKI_LORE_CARDS", "ENEMY_ARCHETYPES", "ELITE_MODS", "PERMANENT_UPGRADES",
  "MODULE_VARIANTS", "RUN_BUFF_DEFS",
];

function loadV1() {
  const elements = new Map();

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

  const storage = new Map();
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
    localStorage: {
      getItem: (key) => (storage.has(key) ? storage.get(key) : null),
      setItem: (key, value) => storage.set(key, String(value)),
    },
    performance: { now: () => 0 },
    requestAnimationFrame: () => 0,
    addEventListener() {},
    setTimeout: () => 0,
    close() {},
    location: { protocol: "file:" },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(
    `${V1_SOURCE}\n;globalThis.__v1 = { ${V1_EXPORTS.join(", ")} };`,
    sandbox,
    { filename: "game.js" },
  );
  return { ctx: sandbox, v1: sandbox.__v1, elements };
}

const { ctx, v1, elements } = loadV1();

function setV1Random(fn) {
  ctx.__random = fn;
  vm.runInContext("Math.random = __random;", ctx);
}

// Replace a v1 top-level function for the duration of `body`.
function withV1Override(name, replacement, body) {
  const original = ctx[name];
  ctx[name] = replacement;
  try {
    return body();
  } finally {
    ctx[name] = original;
  }
}

function resetV1RunState() {
  v1.state.runBuffs = { aggression: null, survival: null, utility: null };
  v1.state.activePowerups = [];
  for (const id of Object.keys(v1.PERMANENT_UPGRADES)) {
    v1.state.persistentUpgrades[id] = 0;
  }
  v1.state.enemies = [];
  v1.state.time = 0;
  v1.state.wave = 0;
  v1.state.player.lastShotAt = -999;
  v1.state.player.threatBudgetMultiplier = 1;
  v1.state.weaponInventory = ["rifle"];
  v1.state.activeWeaponId = "rifle";
  v1.state.intermissionChoices = [];
  v1.state.pendingBuffChoice = null;
}

check("v1 function overrides take effect", withV1Override("formatPercent", () => "X", () => ctx.getSlotPowerLabel("aggression", v1.RUN_BUFF_DEFS.glassChamber).includes("X")));

// ---------------------------------------------------------------------------------------------
// A. Tables: every non-function field

const C = D.constants;
for (const name of [
  "VIEW_WIDTH", "VIEW_HEIGHT", "FOV", "HALF_FOV", "NUM_RAYS", "RAY_WIDTH", "PROJECTION_PLANE",
  "MAX_VIEW_DISTANCE", "PLAYER_RADIUS", "REGEN_DELAY", "REGEN_RATE", "WAVE_HEAL", "MELEE_RANGE",
  "MELEE_ARC", "MELEE_DAMAGE", "MELEE_COOLDOWN", "MELEE_SWING_DURATION", "SPAWN_SECTOR_COUNT",
  "RUN_BUFF_LANES", "RUN_BUFF_SLOT_LIMIT", "RUN_BUFF_LANE_LABELS", "RUN_BUFF_LANE_COLORS",
  "STORAGE_KEYS", "BASE_PLAYER_STATS", "ARMAMENT_FAMILY", "DAMAGE_NUMBER_COLORS",
  "UI_HOVER_SELECTOR", "SHOTGUN_PELLET_PATTERN",
]) {
  compare(`constants.${name}`, v1[name], C[name]);
}
check("index.html canvas is 960x540", /width="960"/.test(V1_HTML) && /height="540"/.test(V1_HTML));

compare("WEAPON_DEFS", v1.WEAPON_DEFS, D.weapons.WEAPON_DEFS);
compare("WEAPON_WIKI", v1.WEAPON_WIKI, D.weapons.WEAPON_WIKI);
compare("POWERUP_DEFS", v1.POWERUP_DEFS, D.powerups.POWERUP_DEFS);
compare("FIELD_TOOL_WIKI", v1.FIELD_TOOL_WIKI, D.powerups.FIELD_TOOL_WIKI);
compare("ENEMY_WIKI", v1.ENEMY_WIKI, D.enemies.ENEMY_WIKI);
compare("ENEMY_ARCHETYPES", v1.ENEMY_ARCHETYPES, D.enemies.ENEMY_ARCHETYPES);
compare("ELITE_MODS", v1.ELITE_MODS, D.enemies.ELITE_MODS);
compare("PERMANENT_UPGRADES", v1.PERMANENT_UPGRADES, D.upgrades.PERMANENT_UPGRADES);
compare("MODULE_VARIANTS", v1.MODULE_VARIANTS, D.modules.MODULE_VARIANTS);
compare("RUN_BUFF_DEFS", v1.RUN_BUFF_DEFS, D.modules.RUN_BUFF_DEFS);
compare("WIKI_LORE_CARDS", v1.WIKI_LORE_CARDS, D.archive.WIKI_LORE_CARDS);
compare("AUDIO_LIBRARY", v1.AUDIO_LIBRARY, D.audio.AUDIO_LIBRARY);
compare("ALT_MUSIC_TRACK_IDS", v1.ALT_MUSIC_TRACK_IDS, D.audio.ALT_MUSIC_TRACK_IDS);
compare("CHEAT_CODES", v1.CHEAT_CODES, D.cheats.CHEAT_CODES);
compare("MAX_CHEAT_SEQUENCE_LENGTH", v1.MAX_CHEAT_SEQUENCE_LENGTH, D.cheats.MAX_CHEAT_SEQUENCE_LENGTH);

// ---------------------------------------------------------------------------------------------
// B. Module apply(): every module, every output scale, three firing-recency cases

const MODULES = D.modules;
const OUTPUT_SCALES = [];
for (const slotScale of [1, 0.5]) {
  for (const variant of MODULES.MODULE_VARIANTS) {
    OUTPUT_SCALES.push(slotScale * variant.scale);
  }
}

function makeSim(stateOverrides = {}) {
  const sim = {
    state: {
      time: 0,
      enemies: [],
      weaponInventory: ["rifle"],
      activeWeaponId: "rifle",
      weaponSwapTimer: 0,
      player: { x: 0, y: 0, angle: 0, lastShotAt: -999, fireCooldown: 0 },
      ...stateOverrides,
    },
    log: [],
    emit(name, payload) {
      sim.log.push({ name, payload });
    },
    applyAuxDamage(enemy, damage, color) {
      sim.log.push({ name: "applyAuxDamage", payload: { index: sim.state.enemies.indexOf(enemy), damage, color } });
    },
    hasWeapon(id) {
      return sim.state.weaponInventory.includes(id);
    },
    acquireWeapon(id) {
      if (sim.hasWeapon(id) || sim.state.weaponInventory.length >= 2) {
        return false;
      }
      sim.state.weaponInventory.push(id);
      return true;
    },
  };
  return sim;
}

resetV1RunState();
for (const [id, v2Def] of Object.entries(MODULES.RUN_BUFF_DEFS)) {
  const v1Def = v1.RUN_BUFF_DEFS[id];
  for (const scale of [...OUTPUT_SCALES, undefined]) {
    for (const sinceShot of [0.1, 0.3, 1.0]) {
      v1.state.time = 10;
      v1.state.player.lastShotAt = 10 - sinceShot;
      const statsV1 = { ...v1.BASE_PLAYER_STATS };
      const statsV2 = { ...C.BASE_PLAYER_STATS };
      const sim = makeSim({ time: 10 });
      sim.state.player.lastShotAt = 10 - sinceShot;
      if (scale === undefined) {
        v1Def.apply(statsV1);
        v2Def.apply(sim, statsV2);
      } else {
        v1Def.apply(statsV1, scale, v2Def.lane);
        v2Def.apply(sim, statsV2, scale, v2Def.lane);
      }
      compare(`module ${id}.apply scale=${scale} sinceShot=${sinceShot}`, statsV1, statsV2);
    }
  }
}

// ---------------------------------------------------------------------------------------------
// C. Module onHit / onDamage hooks

function sampleEnemies() {
  return [
    { x: 5, y: 5, health: 40 },
    { x: 5.5, y: 5, health: 40 },
    { x: 5, y: 5.9, health: 40 },
    { x: 5, y: 5.96, health: 40 },
    { x: 5.3, y: 5, health: 0 },
    { x: 6.8, y: 5, health: 12, slowUntil: 20, slowFactor: 0.5 },
    { x: 5, y: 6.9, health: 12, slowUntil: 10.2, slowFactor: 0.9 },
    { x: 9, y: 9, health: 30 },
  ];
}

for (const scale of OUTPUT_SCALES) {
  // reverbChamber.onHit -> applyAuxDamage on neighbours
  {
    resetV1RunState();
    v1.state.enemies = sampleEnemies();
    const v1Log = [];
    withV1Override(
      "applyAuxDamage",
      (enemy, damage, color) => v1Log.push({ index: v1.state.enemies.indexOf(enemy), damage, color }),
      () => v1.RUN_BUFF_DEFS.reverbChamber.onHit(v1.state.enemies[0], 26, scale),
    );
    const sim = makeSim({ enemies: sampleEnemies() });
    MODULES.RUN_BUFF_DEFS.reverbChamber.onHit(sim, sim.state.enemies[0], 26, scale);
    compare(`reverbChamber.onHit scale=${scale}`, v1Log, sim.log.map((entry) => entry.payload));
    check(`reverbChamber.onHit scale=${scale} hits someone`, v1Log.length === 2, `v1 hit ${v1Log.length}`);
  }
  // disruptor.onHit -> slow on the target
  for (let index = 0; index < sampleEnemies().length; index += 1) {
    resetV1RunState();
    v1.state.time = 10;
    v1.state.enemies = sampleEnemies();
    v1.RUN_BUFF_DEFS.disruptor.onHit(v1.state.enemies[index], 26, scale);
    const sim = makeSim({ time: 10, enemies: sampleEnemies() });
    MODULES.RUN_BUFF_DEFS.disruptor.onHit(sim, sim.state.enemies[index], 26, scale);
    compare(`disruptor.onHit scale=${scale} enemy=${index}`, v1.state.enemies, sim.state.enemies);
  }
  // shockWeave.onDamage -> slow around the source (or the player when there is no source)
  for (const source of [{ x: 5, y: 5 }, null, undefined]) {
    resetV1RunState();
    v1.state.time = 10;
    v1.state.player.x = 6;
    v1.state.player.y = 5;
    v1.state.enemies = sampleEnemies();
    v1.RUN_BUFF_DEFS.shockWeave.onDamage(source, 9, scale);
    const sim = makeSim({ time: 10, enemies: sampleEnemies() });
    sim.state.player.x = 6;
    sim.state.player.y = 5;
    MODULES.RUN_BUFF_DEFS.shockWeave.onDamage(sim, source, 9, scale);
    compare(`shockWeave.onDamage scale=${scale} source=${show(source)}`, v1.state.enemies, sim.state.enemies);
  }
}

// ---------------------------------------------------------------------------------------------
// D. Permanent upgrades at every level

for (const [id, v2Def] of Object.entries(D.upgrades.PERMANENT_UPGRADES)) {
  const v1Def = v1.PERMANENT_UPGRADES[id];
  check(`upgrade ${id} apply presence`, typeof v1Def.apply === typeof v2Def.apply);
  if (typeof v2Def.apply !== "function") {
    continue;
  }
  for (let level = 0; level <= v2Def.costs.length; level += 1) {
    const statsV1 = { ...v1.BASE_PLAYER_STATS };
    const statsV2 = { ...C.BASE_PLAYER_STATS };
    v1Def.apply(statsV1, level);
    v2Def.apply(statsV2, level);
    compare(`upgrade ${id}.apply level=${level}`, statsV1, statsV2);
  }
}

// ---------------------------------------------------------------------------------------------
// E. Elite mods on a sample enemy of every archetype

for (const [modId, v2Mod] of Object.entries(D.enemies.ELITE_MODS)) {
  for (const [type, base] of Object.entries(D.enemies.ENEMY_ARCHETYPES)) {
    const sample = () => ({
      type,
      health: base.health,
      maxHealth: base.health,
      speed: base.speed,
      size: base.size,
      attackWindup: base.attackWindup,
      attackRecovery: base.attackRecovery,
      projectileSpeed: base.projectileSpeed || 0,
      burstShotsPerVolley: 1,
    });
    const enemyV1 = sample();
    const enemyV2 = sample();
    v1.ELITE_MODS[modId].apply(enemyV1);
    v2Mod.apply(enemyV2);
    compare(`elite ${modId} on ${type}`, enemyV1, enemyV2);
  }
}

// ---------------------------------------------------------------------------------------------
// F. Wave functions, waves 1-30

const W = D.waves;
const TYPES = Object.keys(D.enemies.ENEMY_ARCHETYPES);
const rng = RC.core.createRng(20261208);

resetV1RunState();
for (let wave = 1; wave <= 30; wave += 1) {
  compare(`getWaveIntroType(${wave})`, ctx.getWaveIntroType(wave), W.getWaveIntroType(wave));
  compare(`getWaveTypeWeights(${wave})`, ctx.getWaveTypeWeights(wave), W.getWaveTypeWeights(wave));
  compare(`getShotgunOfferChance(${wave})`, ctx.getShotgunOfferChance(wave), W.getShotgunOfferChance(wave));
  compare(`getWaveHazardCap(${wave})`, ctx.getWaveHazardCap(wave), W.getWaveHazardCap(wave));

  for (const multiplier of [1, 1.06, 1.12, 1.1416, 0]) {
    v1.state.player.threatBudgetMultiplier = multiplier;
    compare(
      `getWaveThreatBudget(${wave}, ${multiplier})`,
      ctx.getWaveThreatBudget(wave),
      W.getWaveThreatBudget(wave, multiplier),
    );
  }
  v1.state.player.threatBudgetMultiplier = 1;
  compare(`getWaveThreatBudget(${wave}) default multiplier`, ctx.getWaveThreatBudget(wave), W.getWaveThreatBudget(wave));

  for (const type of [...TYPES, "unknown"]) {
    for (let estimated = 1; estimated <= 40; estimated += 1) {
      compare(
        `getEnemyWaveCap(${type}, ${wave}, ${estimated})`,
        ctx.getEnemyWaveCap(type, wave, estimated),
        W.getEnemyWaveCap(type, wave, estimated),
      );
    }
  }

  const totalBudgetBase = W.getWaveThreatBudget(wave);
  for (let trial = 0; trial < 300; trial += 1) {
    const roster = Array.from({ length: rng.int(0, 20) }, () => rng.pick(TYPES));
    const totalBudget = totalBudgetBase * rng.range(0.9, 1.3);
    const remaining = rng.range(-0.5, totalBudget);
    for (const type of [...TYPES, "unknown"]) {
      compare(
        `canAddEnemyTypeToWave(${type}, ${wave}) trial ${trial}`,
        ctx.canAddEnemyTypeToWave(type, wave, remaining, roster, totalBudget),
        W.canAddEnemyTypeToWave(type, wave, remaining, roster, totalBudget),
      );
    }
    const poolV1 = withV1Override("pickWeighted", (entries) => entries, () =>
      ctx.pickEnemyTypeForWave(wave, remaining, roster, totalBudget),
    );
    compare(`getWaveTypePool(${wave}) trial ${trial}`, poolV1 || [], W.getWaveTypePool(wave, remaining, roster, totalBudget));
    if (trial < 20) {
      compare(`getRosterTypeCount trial ${trial}`, ctx.getRosterTypeCount(roster, "brute"), W.getRosterTypeCount(roster, "brute"));
      compare(
        `getRosterSpecialists trial ${trial}`,
        [...ctx.getRosterSpecialists(roster)].sort(),
        [...W.getRosterSpecialists(roster)].sort(),
      );
    }
  }

  for (let step = 0; step < 50; step += 1) {
    const roll = step === 49 ? 0.999999 : step / 49;
    setV1Random(() => roll);
    const entries = W.getWaveTypeWeights(wave);
    compare(`pickWeighted wave ${wave} roll ${roll}`, ctx.pickWeighted(ctx.getWaveTypeWeights(wave)), W.pickWeighted(entries, roll));
  }
  setV1Random(Math.random);

  const fakeEnemies = Array.from({ length: 40 }, () => ({
    type: "scout",
    eliteMod: null,
    reward: 10,
    points: 1,
    attackWindup: 0.2,
    attackRecovery: 0.26,
    speed: 2.4,
    health: 40,
    maxHealth: 40,
    size: 0.22,
  }));
  compare(`getEliteCount(${wave})`, ctx.assignWaveElites(fakeEnemies, wave).length, W.getEliteCount(wave));

  v1.state.wave = wave;
  const variantsV1 = withV1Override("pickWeighted", (entries) => entries, () => ctx.rollModuleVariant());
  compare(
    `getModuleVariantWeights(${wave})`,
    variantsV1.map((entry) => ({ id: entry.value.id, scale: entry.value.scale, weight: entry.weight })),
    W.getModuleVariantWeights(wave).map((entry) => ({ id: entry.value.id, scale: entry.value.scale, weight: entry.weight })),
  );

  compare(`getEnemySpawnMinDistance(${wave})`, 5.1 + Math.min(wave, 6) * 0.22, W.getEnemySpawnMinDistance(wave));
  compare(`getWavePickupCount(${wave})`, 1 + Math.floor(wave / 3), W.getWavePickupCount(wave));
}
check("spawn distance formula anchored in v1", inV1Sources("5.1 + Math.min(state.wave, 6) * 0.22"));
check("pickup count formula anchored in v1", inV1Sources("const pickupCount = 1 + Math.floor(state.wave / 3);"));
check("empty pickWeighted", W.pickWeighted([], 0.5) === null && ctx.pickWeighted([]) === null);

// ---------------------------------------------------------------------------------------------
// G. Powerups

for (let step = 0; step < 1000; step += 1) {
  const roll = step / 1000;
  setV1Random(() => roll);
  compare(`pickupTypeForRoll(${roll})`, ctx.randomPickupType(), D.powerups.pickupTypeForRoll(roll));
}
setV1Random(Math.random);

const TIMED_TYPES = Object.keys(D.powerups.POWERUP_STAT_EFFECTS);
check(
  "timed powerups are exactly those with a duration",
  TIMED_TYPES.sort().join("|") ===
    Object.entries(D.powerups.POWERUP_DEFS).filter(([, def]) => def.duration).map(([id]) => id).sort().join("|"),
);
for (const active of [["barrier"], ["overdrive"], ["coolantCapsule"], ["barrier", "overdrive", "coolantCapsule"], ["coolantCapsule", "barrier"]]) {
  resetV1RunState();
  v1.state.activePowerups = active.map((type) => ({ type, expiresAt: Infinity }));
  v1.state.player.health = 1;
  ctx.recomputePlayerStats();
  const stats = { ...C.BASE_PLAYER_STATS };
  for (const type of active) {
    D.powerups.POWERUP_STAT_EFFECTS[type](stats);
  }
  compare(`powerup stats ${active.join("+")}`, {
    moveSpeed: v1.state.player.moveSpeed,
    spread: v1.state.player.spread,
    regenRate: v1.state.player.regenRate,
    regenDelay: v1.state.player.regenDelay,
    damageReduction: v1.state.player.damageReduction,
  }, {
    moveSpeed: stats.moveSpeed,
    spread: stats.spread,
    regenRate: stats.regenRate,
    regenDelay: stats.regenDelay,
    damageReduction: RC.core.math.clamp(stats.damageReduction, 0, C.TUNING.player.maxDamageReduction),
  });
}
resetV1RunState();
ctx.recomputePlayerStats();

// ---------------------------------------------------------------------------------------------
// H. Module helpers and the module part of the shot damage pipeline

compare("emptyRunBuffLoadout", ctx.emptyRunBuffLoadout(), MODULES.emptyRunBuffLoadout());
for (const value of [0, 41, 49.5, 82, 100, 118.4]) {
  compare(`formatPercent(${value})`, ctx.formatPercent(value), MODULES.formatPercent(value));
}

for (const [id, v2Def] of Object.entries(MODULES.RUN_BUFF_DEFS)) {
  const v1Def = v1.RUN_BUFF_DEFS[id];
  for (const lane of C.RUN_BUFF_LANES) {
    compare(`getRunBuffScale(${lane}, ${id})`, ctx.getRunBuffScale(lane, v1Def), MODULES.getRunBuffScale(lane, v2Def));
    for (const variant of [...MODULES.MODULE_VARIANTS, null]) {
      const entry = variant
        ? { id, powerScale: variant.scale, variantId: variant.id, variantLabel: variant.label }
        : null;
      compare(
        `getRunBuffOutputScale(${lane}, ${id}, ${variant?.id})`,
        ctx.getRunBuffOutputScale(lane, v1Def, entry),
        MODULES.getRunBuffOutputScale(lane, v2Def, entry),
      );
      compare(
        `getSlotPowerLabel(${lane}, ${id}, ${variant?.id})`,
        ctx.getSlotPowerLabel(lane, v1Def, entry),
        MODULES.getSlotPowerLabel(lane, v2Def, entry),
      );
      compare(`getRunBuffDisplayName(${id}, ${variant?.id})`, ctx.getRunBuffDisplayName(entry), MODULES.getRunBuffDisplayName(entry));
    }
  }
}

const LICENSES = ["aggressionLicense", "survivalLicense", "utilityLicense"];
for (let mask = 0; mask < 8; mask += 1) {
  resetV1RunState();
  const upgrades = {};
  LICENSES.forEach((id, bit) => {
    upgrades[id] = (mask >> bit) & 1;
    v1.state.persistentUpgrades[id] = upgrades[id];
  });
  for (const lane of C.RUN_BUFF_LANES) {
    compare(
      `getAvailableRunBuffIdsForLane(${lane}) licences=${mask}`,
      ctx.getAvailableRunBuffIdsForLane(lane),
      MODULES.getAvailableRunBuffIdsForLane(lane, upgrades),
    );
  }
}
resetV1RunState();
for (const lane of C.RUN_BUFF_LANES) {
  compare(`getAvailableRunBuffIdsForLane(${lane}) with no saved upgrades`, ctx.getAvailableRunBuffIdsForLane(lane), MODULES.getAvailableRunBuffIdsForLane(lane, {}));
}

const DAMAGE_LOADOUTS = [
  {},
  { aggression: "execution" },
  { survival: "execution" },
  { aggression: "sunderArray" },
  { utility: "sunderArray" },
  { aggression: "execution", survival: "sunderArray" },
  { aggression: "sunderArray", utility: "execution" },
  { aggression: "glassChamber", survival: "ablativePlates", utility: "disruptor" },
];
for (const loadoutIds of DAMAGE_LOADOUTS) {
  for (const variant of MODULES.MODULE_VARIANTS) {
    resetV1RunState();
    const equipped = [];
    for (const lane of C.RUN_BUFF_LANES) {
      const id = loadoutIds[lane];
      if (!id) {
        continue;
      }
      const entry = { id, powerScale: variant.scale, variantId: variant.id, variantLabel: variant.label };
      v1.state.runBuffs[lane] = entry;
      equipped.push({ id, scale: MODULES.getRunBuffOutputScale(lane, MODULES.RUN_BUFF_DEFS[id], entry) });
    }
    for (const type of ["scout", "brute", "spitter"]) {
      for (const isElite of [false, true]) {
        for (const ratio of [0, 0.2, 0.35, 0.36, 0.5, 0.75, 0.76, 0.9, 1]) {
          for (const maxHealth of [100, 0.5]) {
            const enemy = { type, isElite, health: maxHealth * ratio, maxHealth, shielded: false };
            compare(
              `scaleShotDamage ${show(loadoutIds)} ${variant.id} ${type} elite=${isElite} ratio=${ratio} max=${maxHealth}`,
              ctx.getShotDamage(enemy, "rifle", 26, {}),
              MODULES.scaleShotDamage(26, enemy, equipped),
            );
          }
        }
      }
    }
  }
}
resetV1RunState();

// ---------------------------------------------------------------------------------------------
// I. Cheat

compare("cheat sequences", v1.CHEAT_CODES.map((entry) => entry.sequence), D.cheats.CHEAT_CODES.map((entry) => entry.sequence));
for (const inventory of [["rifle"], ["rifle", "shotgun"]]) {
  resetV1RunState();
  v1.state.weaponInventory = [...inventory];
  v1.state.weaponSwapTimer = 0.2;
  v1.state.player.fireCooldown = 0.3;
  v1.state.player.x = 4.5;
  v1.state.player.y = 7.5;
  v1.state.player.angle = 0.6;
  const v1Log = [];
  const record = (name, map) => (...args) => v1Log.push({ name, payload: map(...args) });
  const originals = {};
  const stubs = {
    playSfx: record("sfx", (soundId) => ({ soundId })),
    showBanner: record("banner", (text) => ({ text })),
    updateStatus: record("status", (text) => ({ text })),
    createBurst: record("burst", (x, y, color, count) => ({ x, y, color, count })),
  };
  for (const [name, stub] of Object.entries(stubs)) {
    originals[name] = ctx[name];
    ctx[name] = stub;
  }
  v1.CHEAT_CODES[0].apply();
  for (const [name, original] of Object.entries(originals)) {
    ctx[name] = original;
  }

  const sim = makeSim({ weaponInventory: [...inventory], weaponSwapTimer: 0.2 });
  Object.assign(sim.state.player, { fireCooldown: 0.3, x: 4.5, y: 7.5, angle: 0.6 });
  D.cheats.CHEAT_CODES[0].apply(sim);
  compare(`cheat boomstick events inventory=${inventory}`, v1Log, sim.log);
  compare(`cheat boomstick state inventory=${inventory}`, {
    weaponInventory: v1.state.weaponInventory,
    activeWeaponId: v1.state.activeWeaponId,
    weaponSwapTimer: v1.state.weaponSwapTimer,
    fireCooldown: v1.state.player.fireCooldown,
  }, {
    weaponInventory: sim.state.weaponInventory,
    activeWeaponId: sim.state.activeWeaponId,
    weaponSwapTimer: sim.state.weaponSwapTimer,
    fireCooldown: sim.state.player.fireCooldown,
  });
}
resetV1RunState();

// ---------------------------------------------------------------------------------------------
// J. Copy: overlay modes read back from v1's DOM writes

const COPY = D.copy;
const BUTTON_IDS = ["primaryButton", "secondaryButton", "tertiaryButton", "quaternaryButton", "quinaryButton"];

function readV1Overlay() {
  const text = (id) => elements.get(id).textContent;
  return {
    eyebrow: text("overlayEyebrow"),
    title: text("overlayTitle"),
    body: text("overlayBody"),
    hint: text("overlayHint"),
    stats: [...elements.get("overlayStats").innerHTML.matchAll(/instruction-label">([^<]+)</g)].map((match) => match[1]),
    buttons: BUTTON_IDS.map((id) => elements.get(id))
      .filter((button) => !button.classList.contains("hidden"))
      .map((button) => ({ text: button.textContent, action: button.dataset.action })),
  };
}

for (const mode of ["start", "foundry", "wiki", "controls", "pause", "gameover"]) {
  ctx.showOverlay(mode);
  const expected = COPY.OVERLAY_MODES[mode];
  compare(`overlay ${mode}`, readV1Overlay(), {
    eyebrow: expected.eyebrow,
    title: expected.title,
    body: expected.body,
    hint: expected.hint,
    stats: expected.stats,
    buttons: expected.buttons,
  });
}
compare("overlay mode list", Object.keys(COPY.OVERLAY_MODES).sort(), ["controls", "foundry", "gameover", "intermission", "pause", "start", "wiki"]);

{
  const moduleOffer = { kind: "module", offerId: "offer-a", id: "glassChamber", powerScale: 1.18, variantId: "overclocked", variantLabel: "Overclocked" };
  const otherOffer = { kind: "module", offerId: "offer-b", id: "nanosplice", powerScale: 1, variantId: "tuned", variantLabel: "Tuned" };
  const armamentOffer = { kind: "armament", offerId: "offer-c", id: "shotgun" };
  const cases = [
    { choices: [moduleOffer, otherOffer], pending: null },
    { choices: [moduleOffer, armamentOffer], pending: null },
    { choices: [moduleOffer, otherOffer], pending: "offer-a" },
    { choices: [moduleOffer, armamentOffer], pending: "offer-a" },
  ];
  const mode = COPY.OVERLAY_MODES.intermission;
  for (const [index, testCase] of cases.entries()) {
    resetV1RunState();
    v1.state.intermissionChoices = testCase.choices;
    v1.state.pendingBuffChoice = testCase.pending;
    ctx.showOverlay("intermission");
    const hasPending = Boolean(testCase.pending);
    const hasArmament = testCase.choices.some((offer) => offer.kind === "armament");
    const pendingName = hasPending ? MODULES.getRunBuffDisplayName(moduleOffer) : "";
    compare(`overlay intermission case ${index}`, readV1Overlay(), {
      eyebrow: mode.eyebrow,
      title: mode.title(hasPending),
      body: mode.body(pendingName, hasArmament),
      hint: mode.hint(hasPending, hasArmament),
      stats: mode.stats,
      buttons: mode.buttons,
    });
    compare(`refit stage title case ${index}`, elements.get("refitStageTitle").textContent, COPY.REFIT.stageTitle(hasPending));
    compare(`refit slot count case ${index}`, elements.get("buffSlotCount").textContent, COPY.REFIT.slotCount(0, C.RUN_BUFF_SLOT_LIMIT));
    const bannerHtml = elements.get("selectedModuleBanner").innerHTML;
    check(
      `refit selected banner case ${index}`,
      bannerHtml.includes(`>${hasPending ? COPY.REFIT.selectedNote(pendingName) : COPY.REFIT.idleNote(hasArmament)}<`),
      bannerHtml,
    );
    const slotsHtml = elements.get("slottedBuffs").innerHTML;
    const offersHtml = elements.get("buffOffers").innerHTML;
    for (const lane of C.RUN_BUFF_LANES) {
      const laneLabel = C.RUN_BUFF_LANE_LABELS[lane];
      check(`refit slot label ${lane} case ${index}`, slotsHtml.includes(`>${COPY.REFIT.slotLabel(laneLabel)}<`));
      check(
        `refit open socket copy ${lane} case ${index}`,
        slotsHtml.includes(`>${COPY.REFIT.openSocket}<`) &&
          slotsHtml.includes(`>${hasPending ? COPY.REFIT.openSocketArmed : COPY.REFIT.openSocketIdle(laneLabel)}<`),
      );
      if (hasPending) {
        const powerLabel = MODULES.getSlotPowerLabel(lane, MODULES.RUN_BUFF_DEFS.glassChamber, moduleOffer);
        check(`refit slot preview ${lane} case ${index}`, slotsHtml.includes(`>${COPY.REFIT.slotPreview(pendingName, powerLabel)}<`));
      }
    }
    check(`refit module tag case ${index}`, offersHtml.includes(`>${COPY.REFIT.moduleTag("Aggression")}<`));
    check(`refit module bias case ${index}`, offersHtml.includes(`>${COPY.REFIT.moduleBias(MODULES.formatPercent(118))}<`));
    check(`refit module button case ${index}`, offersHtml.includes(COPY.REFIT.moduleButton(hasPending)));
    if (hasPending) {
      check(`refit selected mark case ${index}`, offersHtml.includes(`>${COPY.REFIT.selectedMark}<`));
    }
    if (hasArmament) {
      check(
        `refit armament card case ${index}`,
        offersHtml.includes(`>${COPY.REFIT.armamentTag}<`) &&
          offersHtml.includes(`>${COPY.REFIT.armamentFit}<`) &&
          offersHtml.includes(COPY.REFIT.armamentButton),
      );
    }
  }
  // Occupied slot preview
  resetV1RunState();
  v1.state.runBuffs.survival = { ...otherOffer };
  v1.state.intermissionChoices = [moduleOffer];
  v1.state.pendingBuffChoice = "offer-a";
  ctx.showOverlay("intermission");
  const powerLabel = MODULES.getSlotPowerLabel("survival", MODULES.RUN_BUFF_DEFS.glassChamber, moduleOffer);
  check(
    "refit occupied slot preview",
    elements.get("slottedBuffs").innerHTML.includes(`>${COPY.REFIT.occupiedPreview(MODULES.getRunBuffDisplayName(moduleOffer), powerLabel)}<`),
  );
  compare("refit slot count with one seated", elements.get("buffSlotCount").textContent, COPY.REFIT.slotCount(1, C.RUN_BUFF_SLOT_LIMIT));
  resetV1RunState();
}

// Foundry rows
{
  resetV1RunState();
  v1.state.bankedPoints = 15;
  ctx.showOverlay("foundry");
  const shopHtml = elements.get("shopList").innerHTML;
  for (const upgrade of Object.values(D.upgrades.PERMANENT_UPGRADES)) {
    check(`foundry level copy ${upgrade.label}`, shopHtml.includes(`>${COPY.FOUNDRY.level(0, upgrade.costs.length)}<`));
    check(`foundry buy copy ${upgrade.label}`, shopHtml.includes(COPY.FOUNDRY.buy(upgrade.costs[0])));
  }
  for (const id of Object.keys(D.upgrades.PERMANENT_UPGRADES)) {
    v1.state.persistentUpgrades[id] = D.upgrades.PERMANENT_UPGRADES[id].costs.length;
  }
  ctx.showOverlay("foundry");
  check("foundry maxed copy", elements.get("shopList").innerHTML.includes(COPY.FOUNDRY.maxed));

  resetV1RunState();
  v1.state.bankedPoints = 100;
  withV1Override("playSfx", () => {}, () => {
    ctx.purchaseUpgrade("vitality");
    compare("foundry calibration hint", elements.get("overlayHint").textContent, COPY.FOUNDRY.purchasedCalibration("Vitality Calibration"));
    ctx.purchaseUpgrade("survivalLicense");
    compare("foundry licence hint", elements.get("overlayHint").textContent, COPY.FOUNDRY.purchasedLicense("Survival License", "Survival"));
  });
  compare("foundry purchase cost", v1.state.bankedPoints, 100 - 10 - 18);
  resetV1RunState();
  v1.state.bankedPoints = 0;
  ctx.recomputePlayerStats();
}

// Archive panel
{
  ctx.showOverlay("wiki");
  const wikiHtml = elements.get("wikiContent").innerHTML;
  const A = D.archive;
  for (const section of Object.values(A.ARCHIVE_SECTIONS)) {
    check(`archive section "${section.title}"`, wikiHtml.includes(`<summary>${section.title}</summary>`) && wikiHtml.includes(`>${section.note}<`));
  }
  for (const card of A.WIKI_LORE_CARDS) {
    check(`archive lore card "${card.title}"`, wikiHtml.includes(`>${card.title}<`) && wikiHtml.includes(`>${card.body}<`));
  }
  for (const [id, enemy] of Object.entries(D.enemies.ENEMY_ARCHETYPES)) {
    check(`archive enemy meta ${id}`, wikiHtml.includes(`>${A.ARCHIVE_LABELS.enemyMeta(enemy)}<`));
    const eliteLabels = enemy.eliteMods.map((modId) => D.enemies.ELITE_MODS[modId].label);
    check(`archive enemy elite tags ${id}`, wikiHtml.includes(`>${A.ARCHIVE_LABELS.enemyEliteTags(eliteLabels)}<`));
  }
  for (const lane of C.RUN_BUFF_LANES) {
    const laneLabel = C.RUN_BUFF_LANE_LABELS[lane];
    check(`archive module section ${lane}`, wikiHtml.includes(`>${A.ARCHIVE_LABELS.moduleSectionTitle(laneLabel)}<`));
  }
  check("archive module section note", wikiHtml.includes(`>${A.ARCHIVE_LABELS.moduleSectionNote}<`));
  for (const [id, buff] of Object.entries(MODULES.RUN_BUFF_DEFS)) {
    const requirement = buff.unlockedBy
      ? A.ARCHIVE_LABELS.moduleRequires(D.upgrades.PERMANENT_UPGRADES[buff.unlockedBy].label)
      : A.ARCHIVE_LABELS.moduleFieldReady;
    check(`archive module meta ${id}`, wikiHtml.includes(`>${A.ARCHIVE_LABELS.moduleMeta(C.RUN_BUFF_LANE_LABELS[buff.lane], requirement)}<`));
  }
  for (const weapon of Object.values(D.weapons.WEAPON_DEFS)) {
    check(`archive armament meta ${weapon.id}`, wikiHtml.includes(`>${A.ARCHIVE_LABELS.armamentMeta(weapon.family)}<`));
  }
  check(
    "archive section headings",
    wikiHtml.includes(`>${A.ARCHIVE_LABELS.armamentsTitle}<`) &&
      wikiHtml.includes(`>${A.ARCHIVE_LABELS.fieldToolsTitle}<`) &&
      wikiHtml.includes(`>${A.ARCHIVE_LABELS.fieldToolMeta}<`),
  );
  ctx.showOverlay("start");
}

// Remaining copy: every literal fragment must exist in game.js or index.html. Template functions
// are called with marker arguments and split on them.
function checkFragments(label, text, markers = []) {
  let pieces = [text];
  for (const marker of markers) {
    pieces = pieces.flatMap((piece) => piece.split(String(marker)));
  }
  for (const piece of pieces) {
    if (piece.trim().length < 3) {
      continue;
    }
    check(`copy fragment ${label}`, inV1Sources(piece), `"${piece}" not found in v1 sources`);
  }
}

const M = ["§A", "§B", "§C", "§D"];
const TEMPLATE_CALLS = {
  "FOUNDRY.level": [COPY.FOUNDRY.level(M[0], M[1]), M],
  "FOUNDRY.buy": [COPY.FOUNDRY.buy(M[0]), M],
  "REFIT.selectedNote": [COPY.REFIT.selectedNote(M[0]), M],
  "REFIT.idleNote(false)": [COPY.REFIT.idleNote(false), []],
  "REFIT.idleNote(true)": [COPY.REFIT.idleNote(true), [" Armaments rig live."]],
  "REFIT.idleNote armament suffix": [COPY.REFIT.idleNote(true).slice(COPY.REFIT.idleNote(false).length), []],
  "REFIT.slotLabel": [COPY.REFIT.slotLabel(M[0]), M],
  "REFIT.openSocketIdle": [COPY.REFIT.openSocketIdle(M[0]), [M[0].toLowerCase()]],
  "REFIT.occupiedPreview": [COPY.REFIT.occupiedPreview(M[0], M[1]), M],
  "REFIT.moduleTag": [COPY.REFIT.moduleTag(M[0]), M],
  "REFIT.moduleBias": [COPY.REFIT.moduleBias(M[0]), M],
  "REFIT.moduleButton(true)": [COPY.REFIT.moduleButton(true), []],
  "REFIT.moduleButton(false)": [COPY.REFIT.moduleButton(false), []],
  "REFIT.stageTitle(true)": [COPY.REFIT.stageTitle(true), []],
  "REFIT.stageTitle(false)": [COPY.REFIT.stageTitle(false), []],
  "HUD.slotFilled": [COPY.HUD.slotFilled(M[0], M[1]), M],
  "BANNERS.waveNewHostile": [COPY.BANNERS.waveNewHostile(M[0]), M],
  "BANNERS.waveElite": [COPY.BANNERS.waveElite(M[0]), M],
  "BANNERS.waveDefault": [COPY.BANNERS.waveDefault(M[0]), M],
  "STATUS.weaponReady": [COPY.STATUS.weaponReady(M[0]), M],
  "STATUS.resumed": [COPY.STATUS.resumed(M[0]), M],
  "STATUS.pickupApplied": [COPY.STATUS.pickupApplied(M[0]), M],
  "STATUS.pickupDischarged": [COPY.STATUS.pickupDischarged(M[0]), M],
  "STATUS.pickupLive": [COPY.STATUS.pickupLive(M[0]), M],
  "STATUS.armamentRigged": [COPY.STATUS.armamentRigged(M[0]), M],
  "STATUS.moduleSeated": [COPY.STATUS.moduleSeated(M[0], M[1], M[2]), M],
  "STATUS.moduleReplaced": [COPY.STATUS.moduleReplaced(M[0], M[1], M[2], M[3]), M],
  "STATUS.refitSkipped": [COPY.STATUS.refitSkipped(M[0]), M],
  "STATUS.eliteSummary": [COPY.STATUS.eliteSummary([{ eliteLabel: M[0], typeLabel: M[1] }]), M],
  "STATUS.firstContactSummary": [COPY.STATUS.firstContactSummary([{ typeLabel: M[0], summary: M[1] }]), M],
  "STATUS.firstWave": [COPY.STATUS.firstWave(M[0], 12.25, [], []), [M[0], "12.3", "12.2"]],
  "STATUS.waveLive": [COPY.STATUS.waveLive(M[0], 12.25, null, [], []), [M[0], "12.3", "12.2"]],
};
for (const [label, [text, markers]] of Object.entries(TEMPLATE_CALLS)) {
  checkFragments(label, text, markers);
}

function checkStaticStrings(label, value) {
  if (typeof value === "string") {
    checkFragments(label, value);
  } else if (Array.isArray(value)) {
    value.forEach((item, index) => checkStaticStrings(`${label}[${index}]`, item));
  } else if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      if (key === "action") {
        check(`copy action ${label}.${key}`, V1_SOURCE.includes(`"${item}"`), `action "${item}" not in v1`);
      } else {
        checkStaticStrings(`${label}.${key}`, item);
      }
    }
  }
}
for (const group of ["CONTROLS", "FOUNDRY", "QUIT", "REFIT", "HUD", "BANNERS", "STATUS"]) {
  checkStaticStrings(group, COPY[group]);
}
compare("STATUS.eliteSummary lists at most 3", COPY.STATUS.eliteSummary(
  ["a", "b", "c", "d"].map((name) => ({ eliteLabel: name, typeLabel: "Scout" })),
), " Elite pressure from a Scout, b Scout, c Scout.");
check("STATUS.waveLive expansion clause anchored", inV1Sources("${expandedStage ? ` Cast-space widened to ${expandedStage.width}x${expandedStage.height}.` : \"\"}"));
compare(
  "STATUS.waveLive with expansion",
  COPY.STATUS.waveLive(4, 18.35, { width: 29, height: 29 }, [{ eliteLabel: "Armored", typeLabel: "Brute" }], []),
  "Wave 4 is live. Threat 18.4. Cast-space widened to 29x29. Elite pressure from Armored Brute.",
);
compare("STATUS.firstWave", COPY.STATUS.firstWave(7, 10.4, [], [{ typeLabel: "Scout", summary: "Fast breach unit." }]), "Ground is hot. 7 hostiles are live. Threat 10.4. First sighting: Scout. Fast breach unit.");
compare("STATUS.eliteSummary empty", COPY.STATUS.eliteSummary([]), "");
compare("STATUS.firstContactSummary empty", COPY.STATUS.firstContactSummary([]), "");
compare("HUD.health", COPY.HUD.health(41.2, 90), "42 / 90");
compare("HUD.regenCountdown", COPY.HUD.regenCountdown(2.34), "2.3s");
check("HUD.health format anchored", inV1Sources("`${Math.ceil(state.player.health)} / ${state.player.maxHealth}`"));
check("HUD regen countdown anchored", inV1Sources("`${(regenDelay - regenElapsed).toFixed(1)}s`"));
check("HUD field tool timer anchored", inV1Sources("Math.max(0, buff.expiresAt - state.time).toFixed(1)"));
check("quit refusal delay anchored", inV1Sources("}, 250);"));

// ---------------------------------------------------------------------------------------------
// K. TUNING: each inline number is anchored to the v1 source text that contains it

const TUNING_ANCHORS = {
  "player.mouseTurnRate": "state.mouseDelta * 0.0024",
  "player.keyTurnRate": "turn * dt * 2.4",
  "player.collisionDiagonalScale": "!isWallAt(x + radius * 0.7, y + radius * 0.7)",
  "player.unstickMaxRing": "findNearestOpenPoint(entity.x, entity.y, radius, 10)",
  "player.footstepStride": "const stepThreshold = 0.8;",
  "player.footstepMinTravel": "travelled > 0.004",
  "player.footstepIdleCarry": "Math.min(state.player.stepAccumulator, 0.18)",
  "player.minMaxHealth": "Math.round(Math.max(36, stats.maxHealth))",
  "player.maxDamageReduction": "clamp(stats.damageReduction, 0, 0.45)",
  "player.maxPickupDropChance": "clamp(stats.pickupDropChance, 0, 0.95)",
  "player.pickupCollectRadius": "distance(pickup.x, pickup.y, state.player.x, state.player.y) < 0.68",
  "player.pickupRadius": "bob: rand(0, Math.PI * 2), radius: 0.18,",
  "player.frameDtCap": "Math.min((timestamp - state.lastTime) / 1000, 0.033)",
  "modules.matchedLaneScale": "return slotKey === buff.lane ? 1 : 0.5;",
  "modules.crossLaneScale": "return slotKey === buff.lane ? 1 : 0.5;",
  "combat.hitWindowScale": "Math.atan2(enemy.size * 1.25 * aimAssist, enemyDistance)",
  "combat.hitWallSlack": "enemyDistance > wallDistance + 0.3",
  "combat.clearPathStep": "Math.ceil(totalDistance / 0.24)",
  "combat.shotgunAssistFullRange": "if (distanceToTarget <= 2.5) {",
  "combat.shotgunAssistFarScale": "return 1 + (state.player.aimAssist - 1) * 0.5;",
  "combat.shotgunPelletJitter": "rand(-spreadHalf * 0.09, spreadHalf * 0.09)",
  "combat.impactWallInset": "Math.max(wallDistance - 0.06, 0.1)",
  "combat.impactMinDistance": "Math.max(wallDistance - 0.06, 0.1)",
  "combat.meleeRevealRange": "wallRay.distance <= 0.95 && revealSecretRoute",
  "combat.meleeWhiffReach": "state.player.x + Math.cos(state.player.angle) * 0.78",
  "enemies.healthPerWave": "base.health * (1 + waveScale * 0.16) * variance",
  "enemies.speedPerWave": "earlyPressureBonus * (1 + waveScale * 0.02)",
  "enemies.damagePerWave": "base.damage * (1 + waveScale * 0.11)",
  "enemies.rewardPerWave": "Math.round(base.reward * (1 + wave * 0.08))",
  "enemies.healthVariance": "const variance = rand(0.92, 1.18);",
  "enemies.sizeVariance": "size: base.size * rand(0.92, 1.08)",
  "enemies.speedVariance": "(1 + waveScale * 0.02) * rand(0.95, 1.05)",
  "enemies.earlyPressureBonus": "wave <= 3 && !base.ranged ? 1.12 : 1",
  "enemies.earlyPressureLastWave": "wave <= 3 && !base.ranged ? 1.12 : 1",
  "enemies.initialAttackDelay": "attackTimer: rand(0.12, 0.42)",
  "enemies.eliteRewardScale": "Math.round(enemy.reward * 1.28)",
  "enemies.elitePointBonus": "enemy.points += 1;",
  "enemies.projectileRadius": "vy: Math.sin(angle) * enemy.projectileSpeed, radius: 0.08,",
  "enemies.projectileLife": "color: enemy.isElite ? enemy.eliteAccent : enemy.color, life: 3.4,",
  "enemies.burstPause": "enemy.attackTimer = 0.16 * state.player.telegraphScale",
  "enemies.defaultSlowFactor": "enemy.slowUntil > state.time ? enemy.slowFactor || 0.85 : 1",
  "waves.clearDelay": "if (state.waveDelay > 1.15) {",
  "waves.bannerDuration": "state.bannerTimer = 2.1;",
  "waves.flowFieldInterval": "state.flowTimer = 0.22;",
  "waves.rosterLimit": "remainingBudget > 0.5 && roster.length < 36",
  "waves.rosterBudgetFloor": "remainingBudget > 0.5 && roster.length < 36",
  "waves.rosterEstimateDivisor": "Math.max(1, Math.round(totalBudget / 1.55))",
  "waves.pickupCarryover": "state.pickups = state.pickups.slice(-8);",
  "waves.pickupSpawnMinDistance": "findSpawnPoint(3.5, occupied, 0.2, sectorUsage)",
  "waves.pickupSpawnRadius": "findSpawnPoint(3.5, occupied, 0.2, sectorUsage)",
  "waves.enemySpawnPadding": "enemy.size + 0.05,",
  "waves.spawnSpacingMin": "const preferredSpacing = Math.max(1.4, radius * 4.6);",
  "waves.spawnSpacingRadiusScale": "const preferredSpacing = Math.max(1.4, radius * 4.6);",
  "waves.spawnTopCandidates": "pick(sectorPool.slice(0, Math.min(4, sectorPool.length)))",
};

function flattenLeaves(object, prefix = "") {
  const leaves = [];
  for (const [key, value] of Object.entries(object)) {
    const pathKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      leaves.push(...flattenLeaves(value, pathKey));
    } else {
      leaves.push([pathKey, value]);
    }
  }
  return leaves;
}

const tuningLeaves = flattenLeaves(C.TUNING);
compare("TUNING keys all anchored", tuningLeaves.map(([key]) => key).sort(), Object.keys(TUNING_ANCHORS).sort());
for (const [key, value] of tuningLeaves) {
  const anchor = TUNING_ANCHORS[key];
  if (!anchor) {
    continue;
  }
  check(`TUNING.${key} anchor exists in v1`, inV1Sources(anchor), `"${anchor}" not found`);
  for (const number of Array.isArray(value) ? value : [value]) {
    const pattern = new RegExp(`(^|[^0-9.])${String(number).replace(".", "\\.")}([^0-9.]|\\.?$|\\.[^0-9])`);
    check(`TUNING.${key} value ${number} in anchor`, pattern.test(anchor), `"${anchor}"`);
  }
}

const FADE_ANCHORS = {
  trackIn: "fadeMusicTo(track.volume, 0.45);",
  trackSwapOut: "fadeMusicTo(0, 0.2, startTrack);",
  pauseOut: "audioState.musicPaused = true; fadeMusicTo(0, 0.22, () => {",
  resumeIn: "fadeMusicTo(getMusicTrackVolume(), 0.38);",
  stopOut: "fadeMusicTo(0, 0.22, () => { audioState.musicPlayer.pause(); audioState.musicPlayer.currentTime = 0;",
};
compare("MUSIC_FADES keys", Object.keys(D.audio.MUSIC_FADES).sort(), Object.keys(FADE_ANCHORS).sort());
for (const [key, anchor] of Object.entries(FADE_ANCHORS)) {
  check(`MUSIC_FADES.${key} anchored`, inV1Sources(anchor) && anchor.includes(`, ${D.audio.MUSIC_FADES[key]}`), anchor);
}

// Stat clamps, verified by behaviour as well as by anchor.
{
  resetV1RunState();
  v1.state.runBuffs.survival = { id: "aegisLattice", powerScale: 1.18 };
  v1.state.runBuffs.aggression = { id: "aegisLattice", powerScale: 1.18 };
  v1.state.activePowerups = [{ type: "barrier", expiresAt: Infinity }];
  ctx.recomputePlayerStats();
  compare("damage reduction cap", v1.state.player.damageReduction, C.TUNING.player.maxDamageReduction);
  resetV1RunState();
  v1.state.runBuffs.aggression = { id: "glassChamber", powerScale: 1.18 };
  v1.state.runBuffs.survival = { id: "nanosplice", powerScale: 1.18 };
  v1.state.runBuffs.utility = { id: "glassChamber", powerScale: 1.18 };
  ctx.recomputePlayerStats();
  check("max health floor holds", v1.state.player.maxHealth >= C.TUNING.player.minMaxHealth, String(v1.state.player.maxHealth));
  resetV1RunState();
  ctx.recomputePlayerStats();
}

// Enemy scaling, verified by behaviour: with Math.random pinned to 0.5 every rand(a, b) is the midpoint.
{
  const T = C.TUNING.enemies;
  const mid = ([min, max]) => min + 0.5 * (max - min);
  setV1Random(() => 0.5);
  for (const [type, base] of Object.entries(D.enemies.ENEMY_ARCHETYPES)) {
    for (const wave of [1, 2, 3, 4, 9, 20]) {
      const enemy = ctx.createEnemy(type, 3.5, 4.5, wave);
      const waveScale = Math.max(0, wave - 1);
      const early = wave <= T.earlyPressureLastWave && !base.ranged ? T.earlyPressureBonus : 1;
      compare(`createEnemy ${type} wave ${wave}`, {
        size: enemy.size,
        health: enemy.health,
        maxHealth: enemy.maxHealth,
        speed: enemy.speed,
        damage: enemy.damage,
        reward: enemy.reward,
        points: enemy.points,
        attackTimer: enemy.attackTimer,
      }, {
        size: base.size * mid(T.sizeVariance),
        health: base.health * (1 + waveScale * T.healthPerWave) * mid(T.healthVariance),
        maxHealth: base.health * (1 + waveScale * T.healthPerWave) * mid(T.healthVariance),
        speed: base.speed * early * (1 + waveScale * T.speedPerWave) * mid(T.speedVariance),
        damage: base.damage * (1 + waveScale * T.damagePerWave),
        reward: Math.round(base.reward * (1 + wave * T.rewardPerWave)),
        points: base.points,
        attackTimer: mid(T.initialAttackDelay),
      });
      const before = { reward: enemy.reward, points: enemy.points };
      ctx.applyEliteMod(enemy, "armored");
      compare(`elite reward ${type} wave ${wave}`, { reward: enemy.reward, points: enemy.points }, {
        reward: Math.round(before.reward * T.eliteRewardScale),
        points: before.points + T.elitePointBonus,
      });
    }
  }
  setV1Random(Math.random);
}

// ---------------------------------------------------------------------------------------------

if (failures.length) {
  console.error(`data-parity: ${failures.length} FAILED, ${passed} passed`);
  for (const failure of failures.slice(0, 60)) {
    console.error(`  - ${failure}`);
  }
  if (failures.length > 60) {
    console.error(`  ... ${failures.length - 60} more`);
  }
  process.exit(1);
}
console.log(`data-parity: ${passed} checks passed, 0 failed`);
