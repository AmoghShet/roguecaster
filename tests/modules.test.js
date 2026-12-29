"use strict";

// V3's modules: the nine it adds, the licences that surface them, and what it adds to two of v1's.
// Run: node tests/modules.test.js   (no dependencies; exits non-zero on any failure)
//
// v1's eighteen are checked against v1 in tests/data-parity.test.js and tests/sim.test.js. The
// first block here checks the other direction: with sim.v3.classic on, nothing of V3's is there.

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { STEP } = RC.sim;
const { MODULES, MODULE_RULES, MODULE_REWORKS, LICENCES, FORMATIONS, ARRESTOR_RULES, RAM_RULES, getModule } = RC.data.v3;
const { RUN_BUFF_DEFS, getRunBuffDisplayName } = RC.data.modules;
const { RUN_BUFF_LANES, BASE_PLAYER_STATS, PLAYER_RADIUS } = RC.data.constants;
const { TUNE, MODULE_GAINS } = RC.data.v3;
// Each module's own numbers are checked with the difficulty levers neutral: no gain on what a
// module gives, no health added to the frame. What the levers add is checked last.
const LEVERS = { moduleGain: TUNE.moduleGain, frameHealth: TUNE.frameHealth, piercing: MODULE_GAINS.piercing };
TUNE.moduleGain = 1;
TUNE.frameHealth = 0;
MODULE_GAINS.piercing = 1;
const COUNTER = ["counterAggression", "counterSurvival", "counterUtility"];
const near = (a, b) => Math.abs(a - b) < 1e-9;

function createSim(seed, { classic = false, owned = [] } = {}) {
  const sim = RC.sim.createSim({ seed, storage: createStorage() });
  sim.v3.castIn = 0;
  sim.v3.classic = classic;
  for (const id of owned) {
    sim.v3.save.licences[id] = true;
  }
  return sim;
}

// The frame at the head of a straight run of open floor, looking down it.
function toLane(sim, length = 8) {
  const { map, player } = sim.state;
  const clear = (x, y) => sim.canOccupyPoint(x, y, 0.45);
  for (let cellY = 1; cellY < map.height - 1; cellY += 1) {
    for (let cellX = 1; cellX < map.width - 1; cellX += 1) {
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        let open = true;
        for (let along = 0; along <= length && open; along += 0.5) {
          open = clear(cellX + 0.5 + dx * along, cellY + 0.5 + dy * along);
        }
        if (open) {
          player.x = cellX + 0.5;
          player.y = cellY + 0.5;
          player.angle = Math.atan2(dy, dx);
          return;
        }
      }
    }
  }
  throw new Error(`No lane ${length} cells long.`);
}

// A run with the first wave taken away and one module seated, in its own lane unless told. The
// frame stands at the head of a lane, so a hostile placed ahead of it stands on floor.
function seated(id, lane = getModule(id).lane, seed = 4) {
  const sim = createSim(seed);
  sim.beginRun();
  sim.state.enemies = [];
  toLane(sim);
  sim.equipRunBuff(lane, { kind: "module", offerId: "test", id, powerScale: 1, variantId: "tuned", variantLabel: "Tuned" });
  sim.state.player.health = sim.state.player.maxHealth;
  return sim;
}

// A hostile `range` cells from the frame, `bearing` radians off the way it looks.
function place(sim, type, range, bearing = 0) {
  const { player } = sim.state;
  const hostile = sim.createEnemy(type, player.x + Math.cos(player.angle + bearing) * range, player.y + Math.sin(player.angle + bearing) * range, 1);
  hostile.speed = 1e-6;
  hostile.attackRange = 0;
  hostile.attackTimer = 99;
  sim.state.enemies.push(hostile);
  return hostile;
}

function steps(sim, seconds) {
  for (let i = 0; i < Math.round(seconds / STEP); i += 1) {
    sim.step();
  }
}

// What a hit of 10 from `source` takes off the frame.
function hurt(sim, source) {
  const { player } = sim.state;
  player.health = player.maxHealth;
  sim.damagePlayer(10, source);
  return player.maxHealth - player.health;
}

// 1. The table and the licences
{
  const ids = Object.keys(MODULES);
  check("V3 adds nine modules, three a lane", ids.length === 9 && RUN_BUFF_LANES.every((lane) => ids.filter((id) => MODULES[id].lane === lane).length === 3));
  check("each has a gain, a price, a file line and a licence", ids.every((id) => MODULES[id].summary && MODULES[id].drawback && MODULES[id].description && COUNTER.includes(MODULES[id].licence)));
  check("none shares a name with one of v1's", ids.every((id) => !RUN_BUFF_DEFS[id]) && new Set([...ids, ...Object.keys(RUN_BUFF_DEFS)].map((id) => getModule(id).label)).size === 27);
  check("a module's own lane is its licence's", ids.every((id) => MODULES[id].licence.toLowerCase().endsWith(MODULES[id].lane)));
  check("every module a formation is answered with is a module", Object.values(FORMATIONS).every((formation) => formation.answers.every((id) => getModule(id))));
  check("every one of the nine answers some formation", ids.every((id) => Object.values(FORMATIONS).some((formation) => formation.answers.includes(id))));

  const fresh = createSim(1);
  check("a new save's pool is v1's three a lane", RUN_BUFF_LANES.every((lane) => fresh.getModulePool(lane).length === 3 && fresh.getModulePool(lane).every((id) => RUN_BUFF_DEFS[id])));
  fresh.state.bankedPoints = 1000;
  fresh.state.deepestWave = 6;
  check("a countermeasures licence cannot be bought before a descent has reached wave 7", COUNTER.every((id) => LICENCES[id].fromWave === 7 && fresh.getLicenceWave(id) === 7 && fresh.buyLicence(id) === false));
  fresh.state.deepestWave = 7;
  check("and then it can", fresh.getLicenceWave("counterSurvival") === null && fresh.buyLicence("counterSurvival") === true && fresh.state.bankedPoints === 1000 - LICENCES.counterSurvival.cost);
  check("it adds its lane's three to the pool, and no other lane's", fresh.getModulePool("survival").length === 6 && fresh.getModulePool("aggression").length === 3 && fresh.getModulePool("utility").length === 3);
  fresh.setLicenceEnabled("counterSurvival", false);
  check("switched off in the Foundry, they stay out", fresh.getModulePool("survival").length === 3);

  const classic = createSim(1, { classic: true, owned: COUNTER });
  check("with classic on the pool is v1's, whatever the save holds", RUN_BUFF_LANES.every((lane) => classic.getModulePool(lane).every((id) => RUN_BUFF_DEFS[id])));
  check("and a reworked module is v1's own", classic.getRunBuff("nanosplice") === RUN_BUFF_DEFS.nanosplice && classic.getRunBuff("nanosplice").summary === "+3 regen/sec.");
  check("a seated module of V3's has a name", getRunBuffDisplayName({ id: "barbMesh", variantLabel: "Tuned" }) === "Barb Mesh // Tuned");
}

// 2. Aggression: where and what a shot lands on
{
  const choke = seated("chokeChamber");
  check("Choke Chamber: +40% within 3 cells", near(choke.getModuleShotScale(place(choke, "brute", 2)), 1.4));
  check("Choke Chamber: nothing between", near(choke.getModuleShotScale(place(choke, "brute", 4.5)), 1));
  check("Choke Chamber: -25% past 6", near(choke.getModuleShotScale(place(choke, "brute", 7)), 0.75));
  const half = seated("chokeChamber", "utility");
  check("in another lane, half of each", near(half.getModuleShotScale(place(half, "brute", 2)), 1.2) && near(half.getModuleShotScale(place(half, "brute", 7)), 0.875));
  const shotAt = (sim, hostile) => {
    const before = hostile.health;
    sim.state.player.fireCooldown = 0;
    sim.fireActiveWeapon();
    return before - hostile.health;
  };
  const plain = seated("ablativePlates");
  choke.state.enemies = [];
  check("a rifle shot carries it", near(shotAt(choke, place(choke, "brute", 2)) / shotAt(plain, place(plain, "brute", 2)), 1.4));

  const counter = seated("counterCircuit");
  const spitter = place(counter, "spitter", 5);
  spitter.attackState = "windup";
  check("Counter Circuit: +60% to a hostile winding up a shot", near(counter.getModuleShotScale(spitter), 1.6));
  const ram = place(counter, "ram", 5);
  ram.attackState = "windup";
  ram.attackKind = "charge";
  check("or a charge", near(counter.getModuleShotScale(ram), 1.6));
  const brute = place(counter, "brute", 5);
  brute.attackState = "windup";
  check("not to one winding up a strike", near(counter.getModuleShotScale(brute), 1));
  check("-15% to anything within 2 cells", near(counter.getModuleShotScale(place(counter, "scout", 1.5)), 0.85));

  const rail = seated("fractureRail");
  const dazed = place(rail, "brute", 4);
  check("Fracture Rail: -12% to a hostile on its feet", near(rail.getModuleShotScale(dazed), 0.88));
  rail.dazeEnemy(dazed, RAM_RULES.stun);
  check("+60% to one dazed or stunned", near(rail.getModuleShotScale(dazed), 1.6));
}

// 3. Survival: what the frame takes, and from where
{
  const shot = { id: 1, x: 0, y: 0, vx: 1, vy: 0, damage: 10, by: "spitter" };
  const plain = seated("ablativePlates");
  const base = hurt(plain, place(plain, "brute", 1));
  check("a hit of 10 takes 10 off a frame with nothing that bears on it", near(base, 10));

  const mantle = seated("deflectorMantle");
  check("Deflector Mantle: -40% from a shot", near(hurt(mantle, shot), 6));
  check("+20% from a strike", near(hurt(mantle, place(mantle, "brute", 1)), 12));
  check("the floor is neither", near(hurt(mantle, { kind: "slagFloor", x: 0, y: 0 }), 10));

  const barb = seated("barbMesh");
  const biter = place(barb, "scout", 1);
  const before = biter.health;
  const taken = hurt(barb, biter);
  check("Barb Mesh: a hostile that strikes takes 12", near(before - biter.health, MODULE_RULES.barb) && near(taken, 10));
  const mite = place(barb, "mite", 1);
  hurt(barb, mite);
  check("which kills a Mite", mite.dead === true);
  check("+15% from a shot", near(hurt(barb, shot), 11.5));

  const sheath = seated("dorsalSheath");
  check("Dorsal Sheath: -40% from outside the view", near(hurt(sheath, place(sheath, "scout", 1, Math.PI)), 6));
  check("+20% from inside it", near(hurt(sheath, place(sheath, "scout", 1, 0)), 12));
  const { player } = sheath.state;
  const fromBehind = { id: 2, x: 0, y: 0, vx: Math.cos(player.angle), vy: Math.sin(player.angle), damage: 10, by: "spitter" };
  check("a shot is judged by the way it flew in", near(hurt(sheath, fromBehind), 6));
}

// 4. Utility: what moves the frame, and what closes on it
{
  const anchor = seated("anchorCradle");
  const { player } = anchor.state;
  check("Anchor Cradle: -12% move speed", near(player.moveSpeed, BASE_PLAYER_STATS.moveSpeed * 0.88));
  anchor.state.hazards.push({ x: player.x, y: player.y, radius: 1, slowFactor: 0.68, life: 9, maxLife: 9, damage: 0, tickInterval: 9, tickTimer: 9 });
  check("a pod slows it half as hard", near(anchor.getPlayerHazardSlowMultiplier(), 1 - 0.32 * 0.5));
  const loose = seated("ablativePlates");
  loose.state.hazards.push({ x: loose.state.player.x, y: loose.state.player.y, radius: 1, slowFactor: 0.68, life: 9, maxLife: 9, damage: 0, tickInterval: 9, tickTimer: 9 });
  check("which without it is the whole slow", near(loose.getPlayerHazardSlowMultiplier(), 0.68));
  check("a ring would hold half as long, and a charge would not throw it", near(player.holdResist, 0.5) && near(ARRESTOR_RULES.hold * (1 - player.holdResist), ARRESTOR_RULES.hold / 2));

  const wake = seated("wakeLattice");
  const close = place(wake, "scout", 2);
  const far = place(wake, "scout", MODULE_RULES.wakeFar + 1);
  const slowed = (hostile) => hostile.slowUntil > wake.state.time && near(hostile.slowFactor, 0.65);
  steps(wake, 0.05);
  check("Wake Lattice: a hostile in view is not slowed", !slowed(close) && !slowed(far));
  check("-15% damage past 5 cells, and none nearer", near(wake.getModuleShotScale(far), 0.85) && near(wake.getModuleShotScale(close), 1));
  wake.state.player.angle += Math.PI;
  steps(wake, 0.05);
  check("turn away, and one within 4 cells is slowed by 35%", slowed(close));
  check("one farther off is not", !slowed(far));
  wake.state.player.angle += Math.PI;
  steps(wake, MODULE_RULES.wakeHold + 0.1);
  check("turn back to face it and it is let go", !slowed(close));

  const stride = seated("strideProtocol");
  const floorAround = (count) => {
    const cell = stride.state.floorCells.find((each) => stride.getFloorAround(each.x + 0.5, each.y + 0.5) === count && stride.canOccupyPoint(each.x + 0.5, each.y + 0.5, PLAYER_RADIUS));
    stride.state.player.x = cell.x + 0.5;
    stride.state.player.y = cell.y + 0.5;
    stride.recomputePlayerStats();
    return stride.state.player.moveSpeed / BASE_PLAYER_STATS.moveSpeed;
  };
  check("Stride Protocol: +20% move speed on open floor", near(floorAround(8), 1.2));
  check("-10% in a passage", near(floorAround(2), 0.9));
  check("neither at the side of a room", near(floorAround(5), 1));
}

// 5. What V3 adds to two of v1's
{
  check("two of v1's are reworked, and say so on the card", Object.keys(MODULE_REWORKS).join() === "nanosplice,reservoirMesh" && getModule("nanosplice").summary !== RUN_BUFF_DEFS.nanosplice.summary && getModule("reservoirMesh").drawback === RUN_BUFF_DEFS.reservoirMesh.drawback);
  check("every other one of v1's is v1's own", Object.keys(RUN_BUFF_DEFS).filter((id) => !MODULE_REWORKS[id]).every((id) => Object.keys(RUN_BUFF_DEFS[id]).every((key) => getModule(id)[key] === RUN_BUFF_DEFS[id][key])));

  const nano = seated("nanosplice");
  const frame = nano.state.player;
  check("Nanosplice still gives and takes what v1's does", near(frame.regenRate, BASE_PLAYER_STATS.regenRate + 3) && frame.maxHealth === Math.round(BASE_PLAYER_STATS.maxHealth * 0.85));
  nano.damagePlayer(30, null, "slagFloor");
  const low = frame.health;
  steps(nano, 1);
  check("and regen runs at half rate under fire", Math.abs(frame.health - low - frame.regenRate * 0.5) < 0.2, (frame.health - low).toFixed(2));
  const plain = seated("ablativePlates");
  plain.damagePlayer(30, null, "slagFloor");
  const plainLow = plain.state.player.health;
  steps(plain, 1);
  check("which without it does not run at all", plain.state.player.health === plainLow);

  const mesh = seated("reservoirMesh");
  const held = mesh.state.player;
  mesh.state.time = 20;
  held.lastDamageAt = 0;
  mesh.damagePlayer(7, null, "slagFloor");
  check("Reservoir Mesh: a hit for under 8 does not stop regen", held.lastDamageAt === 0 && held.health < held.maxHealth);
  mesh.damagePlayer(8, null, "slagFloor");
  check("a hit for 8 does", held.lastDamageAt === 20);
}

// 7. The difficulty levers (data/v3.js TUNE), back on: what a module gives is worth more, what
// it takes is not, and the frame has more health.
{
  TUNE.moduleGain = LEVERS.moduleGain;
  TUNE.frameHealth = LEVERS.frameHealth;
  MODULE_GAINS.piercing = LEVERS.piercing;
  const choke = seated("chokeChamber");
  check("with the gain on, what a module gives is that much more", LEVERS.moduleGain > 1 && near(choke.getModuleShotScale(place(choke, "brute", 2)), 1 + 0.4 * LEVERS.moduleGain));
  check("and what it takes is as it was", near(choke.getModuleShotScale(place(choke, "brute", 7)), 0.75));
  const plates = seated("ablativePlates");
  check("the frame's health is v1's, the lever's and the module's with its gain", plates.state.player.maxHealth === BASE_PLAYER_STATS.maxHealth + LEVERS.frameHealth + Math.round(22 * LEVERS.moduleGain), String(plates.state.player.maxHealth));
  const classic = createSim(4, { classic: true });
  classic.beginRun();
  check("with classic on the frame's health is v1's", classic.state.player.maxHealth === BASE_PLAYER_STATS.maxHealth);
  check("the Piercing Chamber's gain is its own, a whole number of hostiles", Number.isInteger(LEVERS.piercing) && LEVERS.piercing > 1);
}

report("modules");
