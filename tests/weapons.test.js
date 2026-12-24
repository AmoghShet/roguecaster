"use strict";

// The armaments V3 adds beside v1's shotgun.
// Run: node tests/weapons.test.js   (no dependencies; exits non-zero on any failure)
//
// v1 has none of these, so there is no v1 side to compare with. The first block checks the other
// direction: on a save without the licence, no refit ever shows one.

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { STEP } = RC.sim;
const { ARMAMENTS } = RC.data.v3;
const LANCE = ARMAMENTS.lance;
const MORTAR = ARMAMENTS.mortar;

function createSim(seed, owned = []) {
  const sim = RC.sim.createSim({ seed, storage: createStorage() });
  // Hostiles at once: the wait while a wave is cast in is tests/arrivals.test.js's business.
  sim.v3.castIn = 0;
  for (const id of owned) {
    sim.v3.save.licences[id] = true;
  }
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

function steps(sim, seconds) {
  for (let i = 0; i < Math.round(seconds / STEP); i += 1) {
    sim.state.player.health = sim.state.player.maxHealth;
    sim.step();
  }
}

// A hostile that stays where it is put.
function park(sim, type, x, y, health = 5000) {
  const enemy = sim.createEnemy(type, x, y, 1);
  enemy.speed = 1e-6;
  enemy.health = enemy.maxHealth = health;
  sim.state.enemies.push(enemy);
  return enemy;
}

// A run with the lance in hand, the wave cleared away, and the frame looking down its longest lane.
function lanceRun(seed = 5) {
  const sim = createSim(seed, ["lance"]);
  sim.beginRun();
  const state = sim.state;
  state.enemies = [];
  sim.rigArmament("lance");
  state.activeWeaponId = "lance";
  state.weaponSwapTimer = 0;
  const { player } = state;
  player.spread = 0;
  let best = { distance: 0, angle: 0 };
  for (let i = 0; i < 64; i += 1) {
    const angle = (i / 64) * Math.PI * 2;
    const { distance } = sim.castRay(angle);
    if (distance > best.distance) {
      best = { distance, angle };
    }
  }
  if (best.distance < 4.5) {
    throw new Error(`Seed ${seed} starts with no lane of 4.5 cells (${best.distance.toFixed(2)}).`);
  }
  player.angle = best.angle;
  const at = (distance) => [player.x + Math.cos(best.angle) * distance, player.y + Math.sin(best.angle) * distance];
  return { sim, state, player, at, lane: best.distance };
}

// 1. No licence
{
  const sim = createSim(3);
  sim.beginRun();
  let seen = false;
  for (let wave = 1; wave <= 14; wave += 1) {
    clearWave(sim);
    seen = seen || sim.state.intermissionChoices.some((offer) => offer.id === "lance");
    sim.skipBuffDraft();
  }
  check("no licence: the lance is never offered", !seen);
}

// 2. Offers
{
  let offered = 0;
  let early = false;
  let crowded = false;
  let whileHeld = false;
  let firstWave = Infinity;
  for (let seed = 1; seed <= 30; seed += 1) {
    const sim = createSim(seed, ["lance"]);
    sim.beginRun();
    for (let wave = 1; wave <= 10; wave += 1) {
      clearWave(sim);
      const offers = sim.state.intermissionChoices;
      const lance = offers.find((offer) => offer.id === "lance");
      if (lance) {
        offered += 1;
        firstWave = Math.min(firstWave, sim.state.wave + 1);
        early = early || sim.state.wave + 1 < LANCE.fromWave;
        crowded = crowded || offers.length !== 3 || offers.filter((offer) => offer.kind === "armament").length !== 1;
        whileHeld = whileHeld || sim.hasWeapon("lance");
        if (seed % 2) {
          sim.chooseOfferedBuff(lance.offerId, "button");
          continue;
        }
      }
      sim.skipBuffDraft();
    }
  }
  check("with the licence it turns up", offered > 10, `${offered} offers in 300 refits`);
  check("never before its wave", !early && firstWave >= LANCE.fromWave, `first seen for wave ${firstWave}`);
  check("it takes one module's place and is the only armament on the table", !crowded);
  check("never while it is held", !whileHeld);
}

// 3. Taking it
{
  const sim = createSim(4, ["lance"]);
  sim.beginRun();
  clearWave(sim);
  const state = sim.state;
  state.intermissionChoices[0] = sim.createArmamentOffer("lance");
  sim.chooseOfferedBuff(state.intermissionChoices[0].offerId, "button");
  check("taken into the second slot", state.weaponInventory.join() === "rifle,lance", state.weaponInventory.join());
  check("taking it ends the refit", !state.awaitingBuffPick);
  check("the rifle stays in hand", state.activeWeaponId === "rifle");

  // Both slots full: the offer is primed, and the weapon it replaces is chosen.
  const other = createSim(4, ["lance"]);
  other.beginRun();
  other.acquireWeapon("shotgun");
  other.state.activeWeaponId = "shotgun";
  clearWave(other);
  const full = other.state;
  full.intermissionChoices[0] = other.createArmamentOffer("lance");
  const { offerId } = full.intermissionChoices[0];
  other.chooseOfferedBuff(offerId, "button");
  check("with two weapons held, an armament is primed, not taken", full.awaitingBuffPick && full.pendingBuffChoice === offerId && full.weaponInventory.join() === "rifle,shotgun");
  other.chooseOfferedBuff(offerId, "card");
  check("it can be put back", full.pendingBuffChoice === null && full.awaitingBuffPick);
  other.chooseOfferedBuff(offerId, "button");
  other.chooseWeaponToReplace("mortar");
  check("a weapon not held cannot be given up", full.awaitingBuffPick && full.weaponInventory.join() === "rifle,shotgun");
  other.chooseWeaponToReplace("shotgun");
  check("it takes the place of the weapon given up", !full.awaitingBuffPick && full.weaponInventory.join() === "rifle,lance", full.weaponInventory.join());
  check("and the hand that held it", full.activeWeaponId === "lance");
  check("a second one cannot be rigged", other.rigArmament("lance") === false);

  // The rifle is not fixed: it can be the one given up.
  const bare = createSim(4, ["lance", "mortar"]);
  bare.beginRun();
  bare.rigArmament("lance");
  clearWave(bare);
  bare.state.intermissionChoices[0] = bare.createArmamentOffer("mortar");
  bare.chooseOfferedBuff(bare.state.intermissionChoices[0].offerId, "button");
  bare.chooseWeaponToReplace("rifle");
  check("the rifle can be given up", bare.state.weaponInventory.join() === "mortar,lance" && bare.state.activeWeaponId === "mortar", bare.state.weaponInventory.join());
  check("a kit without the rifle switches and fires", bare.switchWeapon("lance") && (bare.state.weaponSwapTimer = 0, bare.state.player.fireCooldown = 0, bare.fireActiveWeapon(), bare.state.armament.windUp !== null));
  check("rigging by hand replaces the weapon in hand", bare.rigArmament("shotgun") && bare.state.weaponInventory.join() === "mortar,shotgun");
}

// 3b. The weapon a descent begins with
{
  const storage = createStorage();
  const sim = RC.sim.createSim({ seed: 4, storage });
  sim.v3.castIn = 0;
  check("a new save begins with the rifle", sim.v3.save.startWeapon === "rifle" && sim.getStartWeaponNeed("rifle") === null);
  check("anything else needs the Open Rack", sim.getStartWeaponNeed("shotgun") === "openRack" && sim.setStartWeapon("shotgun") === false);
  sim.v3.save.licences.openRack = true;
  check("with it, the shotgun can be set", sim.getStartWeaponNeed("shotgun") === null);
  check("a licensed weapon still needs its own licence", sim.getStartWeaponNeed("lance") === "lance" && sim.setStartWeapon("lance") === false);
  sim.v3.save.licences.lance = true;
  check("and can be set once it has it", sim.setStartWeapon("lance") === true && sim.v3.save.startWeapon === "lance");
  check("setting it again changes nothing", sim.setStartWeapon("lance") === false);
  sim.beginRun();
  check("the descent begins with it, alone", sim.state.weaponInventory.join() === "lance" && sim.state.activeWeaponId === "lance");
  check("it cannot be changed during a run", sim.setStartWeapon("rifle") === false);
  sim.rigArmament("shotgun");
  check("a second weapon joins it as usual", sim.state.weaponInventory.join() === "lance,shotgun");
  const again = RC.sim.createSim({ seed: 5, storage });
  again.beginRun();
  check("it is kept in the save", again.v3.save.startWeapon === "lance" && again.state.weaponInventory.join() === "lance");
  again.v3.save.licences.lance = false;
  again.beginRun();
  check("without its licence the frame is handed the rifle", again.state.weaponInventory.join() === "rifle");
  const classic = RC.sim.createSim({ seed: 5, storage });
  classic.v3.save.licences.lance = true;
  classic.v3.classic = true;
  classic.beginRun();
  check("classic: always the rifle", classic.state.weaponInventory.join() === "rifle");
  const throws = (action) => { try { action(); } catch { return true; } return false; };
  check("a weapon that does not exist is an error", throws(() => sim.setStartWeapon("glaive")));
  check("the katana is not a weapon to begin with", throws(() => sim.setStartWeapon("katana")));
}

// 3c. The katana
{
  const KATANA = ARMAMENTS.katana;
  const { sim, state, player, at } = lanceRun();
  state.weaponInventory = ["rifle"];
  state.activeWeaponId = "rifle";
  sim.rigArmament("katana");
  state.activeWeaponId = "katana";
  const cut = () => {
    state.player.fireCooldown = 0;
    state.weaponSwapTimer = 0;
    sim.fireActiveWeapon();
  };
  const victim = (health = 5000, type = "brute") => park(sim, type, ...at(0.9), health);
  check("a new katana has its full edge", state.armament.katana.edge === KATANA.edge && KATANA.edge === 4 && KATANA.regen === 10);
  check("in hand, the frame runs 25% faster", KATANA.handSpeed === 1.25 && sim.getPlayerHazardSlowMultiplier() === KATANA.handSpeed);
  check("it can be swung five times a second", KATANA.fireRate === 0.2 && sim.getWeaponCycleTime("katana") === 0.2);
  state.activeWeaponId = "rifle";
  check("put away, it does not", sim.getPlayerHazardSlowMultiplier() === 1);
  state.activeWeaponId = "katana";
  const cuts = [];
  sim.on("katanaCut", (event) => cuts.push(event));
  cut();
  check("a cut at nothing spends no edge", state.armament.katana.edge === 4);
  check("and is the first cut, missing", cuts.length === 1 && cuts[0].number === 1 && cuts[0].hit === false && cuts[0].broke === false);
  const big = victim(5000);
  big.isElite = true;
  big.eliteAccent = "#ffffff";
  const killed = [];
  sim.on("enemyKilled", ({ enemy }) => killed.push(enemy));
  cut();
  check("a cut that lands destroys what it lands on, whatever it is", big.health <= 0 && killed.includes(big));
  check("and spends one of the edge", state.armament.katana.edge === 3);
  const far = park(sim, "brute", ...at(KATANA.range + 0.8));
  cut();
  check("it reaches no further than a blade does", far.health === far.maxHealth && state.armament.katana.edge === 3);
  far.x = player.x + 30;

  // In hand the edge comes back, three times as slowly as put away.
  steps(sim, KATANA.regen + 1);
  check("in hand, ten seconds brings nothing back", state.armament.katana.edge === 3 && KATANA.regenInHand === 30);
  steps(sim, KATANA.regenInHand - KATANA.regen);
  check("thirty seconds in hand brings back one cut", state.armament.katana.edge === 4);
  victim(50);
  cut();
  state.weaponSwapTimer = 0;
  sim.switchWeapon("rifle");
  steps(sim, KATANA.regen - 0.5);
  check("put away, not before ten seconds", state.armament.katana.edge === 3);
  steps(sim, 1);
  check("then one cut comes back", state.armament.katana.edge === 4);
  steps(sim, KATANA.regen + 1);
  check("and never more than its full edge", state.armament.katana.edge === 4);

  // One, two, three, hold.
  state.weaponSwapTimer = 0;
  sim.switchWeapon("katana");
  for (let n = 0; n < 3; n += 1) {
    victim(50);
    cut();
  }
  check("three cuts leave one", state.armament.katana.edge === 1 && sim.hasWeapon("katana"));
  state.weaponSwapTimer = 0;
  sim.switchWeapon("rifle");
  steps(sim, KATANA.regen * 3 + 1);
  check("held back for thirty seconds, it is whole again", state.armament.katana.edge === 4);

  // Reckless: all four in a row.
  state.weaponSwapTimer = 0;
  sim.switchWeapon("katana");
  const broken = [];
  sim.on("katanaBroken", () => broken.push(state.time));
  let last = null;
  for (let n = 0; n < 4; n += 1) {
    last = victim(50);
    cut();
  }
  check("the fourth cut still kills", last.health <= 0);
  const chain = cuts.slice(-4);
  check("the four in a row are cuts one to four", chain.map((event) => event.number).join() === "1,2,3,4" && chain.every((event) => event.hit));
  check("and only the fourth is told as the one that breaks it", chain.map((event) => event.broke).join() === "false,false,false,true");
  check("and breaks the blade", broken.length === 1 && !sim.hasWeapon("katana") && state.weaponInventory.join() === "rifle");
  check("the other weapon comes to hand", state.activeWeaponId === "rifle");
  steps(sim, KATANA.regen * 2);
  check("a broken katana does not come back", !sim.hasWeapon("katana"));
  sim.rigArmament("katana");
  check("a fresh one is whole", state.armament.katana.edge === 4);

  // The Unbreakable Edge
  sim.v3.save.licences.unbreakableEdge = true;
  state.activeWeaponId = "katana";
  const before = broken.length;
  const from = cuts.length;
  const victims = [];
  for (let n = 0; n < 9; n += 1) {
    victims.push(victim(50));
    cut();
  }
  check("with the Unbreakable Edge every cut kills, as many as are made", victims.every((each) => each.dead && each.health <= 0) && cuts.slice(from).every((each) => each.hit));
  check("no edge is spent, and nothing is waited for", state.armament.katana.edge === 4 && state.armament.katana.timer === 0);
  check("it never breaks and stays in hand", broken.length === before && sim.hasWeapon("katana") && state.activeWeaponId === "katana" && cuts.slice(from).every((each) => each.broke === false));
  check("its four cuts follow one another in turn", cuts.slice(from).map((each) => each.number).join("") === "123412341");
  cut();
  check("a cut at nothing takes its turn too", cuts[cuts.length - 1].number === 2 && cuts[cuts.length - 1].hit === false);
  check("it costs twenty thousand marks", RC.data.v3.LICENCES.unbreakableEdge.cost === 20000);
}

// 4. The shot
{
  const { sim, state, player, at } = lanceRun();
  const near = park(sim, "brute", ...at(1.6));
  const mid = park(sim, "brute", ...at(2.7));
  const far = park(sim, "brute", ...at(3.8));
  const aside = park(sim, "brute", player.x - Math.cos(player.angle) * 1.5, player.y - Math.sin(player.angle) * 1.5);
  const shots = [];
  const traces = [];
  const windUps = [];
  sim.on("shotFired", (event) => shots.push({ ...event, time: state.time }));
  sim.on("shotTrace", (event) => traces.push(event));
  sim.on("armamentWindUp", (event) => windUps.push(event));
  let effects = 0;
  const applyEffects = sim.applyRunBuffHitEffects;
  sim.applyRunBuffHitEffects = function (...args) {
    effects += 1;
    return applyEffects.apply(this, args);
  };

  const pressedAt = state.time;
  sim.fireActiveWeapon();
  check("the press starts a wind-up, not a shot", shots.length === 0 && state.armament.windUp === LANCE.windUp && windUps.length === 1);
  check("the frame drags while it winds up", sim.getPlayerHazardSlowMultiplier() === LANCE.windUpSpeed);
  sim.fireActiveWeapon();
  check("pressing again does nothing", windUps.length === 1 && state.armament.windUp === LANCE.windUp);
  steps(sim, LANCE.windUp - 0.05);
  check("nothing has gone just before the wind-up ends", shots.length === 0 && near.health === near.maxHealth);
  steps(sim, 0.1);
  check("then one shot goes", shots.length === 1 && shots[0].weaponId === "lance");
  check("after the wind-up", Math.abs(shots[0].time - pressedAt - LANCE.windUp) < STEP * 1.5, String(shots[0].time - pressedAt));
  check(
    "every hostile on the line is destroyed, whatever its health",
    [near, mid, far].every((enemy) => enemy.health <= 0 && !state.enemies.includes(enemy)),
    [near, mid, far].map((enemy) => enemy.health).join(),
  );
  check("one behind the frame takes nothing", aside.health === aside.maxHealth);
  check("modules see each hit", effects === 3, String(effects));
  check("the frame moves freely again", sim.getPlayerHazardSlowMultiplier() === 1 && state.armament.windUp === null);
  check("the beam is drawn to the wall", traces.length === 1 && traces[0].options.weaponId === "lance" && traces[0].options.wall === true);
  const beamLength = Math.hypot(traces[0].x - player.x, traces[0].y - player.y);
  check("past the last hostile", beamLength > 3.8, beamLength.toFixed(2));

  steps(sim, 0.3);
  sim.fireActiveWeapon();
  check("it cannot wind up again inside its cycle", windUps.length === 1);
  // Held fire: the next wind-up starts the moment the cycle allows.
  for (let guard = 0; guard < 600 && shots.length < 2; guard += 1) {
    sim.fireActiveWeapon();
    steps(sim, STEP);
  }
  const gap = shots[1].time - shots[0].time;
  check("held, shots are a cycle apart", Math.abs(gap - sim.getWeaponCycleTime("lance")) < STEP * 2.5, String(gap));
}

// 5. A braced Bulwark
{
  const { sim, state, player, at } = lanceRun();
  const bulwark = park(sim, "bulwark", ...at(2.2));
  const behind = park(sim, "brute", ...at(3.6));
  const hits = [];
  sim.on("enemyHit", (event) => hits.push(event));
  sim.fireActiveWeapon();
  steps(sim, LANCE.windUp - STEP * 2);
  // The hostile's own turn has run by now; the brace is set here so the test decides it.
  bulwark.shielded = true;
  bulwark.facingAngle = Math.atan2(player.y - bulwark.y, player.x - bulwark.x);
  state.armament.windUp = 0;
  bulwark.attackState = "ready";
  sim.emit("tick", { dt: STEP });
  check("a braced Bulwark breaks to it all the same", hits.length === 2 && hits[0].braced && bulwark.health <= 0);
  check("and does not stop it", behind.health <= 0);
}

// 5b. Five a shot
{
  const { sim, state, player, at, lane } = lanceRun();
  const gap = Math.min(0.7, (lane - 2.2) / 6);
  const line = [0, 1, 2, 3, 4, 5].map((n) => park(sim, "scout", ...at(1.2 + n * gap)));
  const traces = [];
  sim.on("shotTrace", (event) => traces.push(event));
  sim.fireActiveWeapon();
  steps(sim, LANCE.windUp + STEP);
  check("one shot breaks the first five on the line", LANCE.maxTargets === 5 && line.slice(0, 5).every((enemy) => enemy.health <= 0));
  check("and leaves the sixth", line[5].health === line[5].maxHealth && state.enemies.includes(line[5]));
  const beam = Math.hypot(traces[0].x - player.x, traces[0].y - player.y);
  check("the beam is spent in the fifth", Math.abs(beam - (1.2 + 4 * gap)) < 0.05 && traces[0].options.wall === false, beam.toFixed(2));
}

// 6. A wind-up is a commitment
{
  const { sim, state } = lanceRun();
  park(sim, "brute", sim.state.player.x + 30, sim.state.player.y);
  const shots = [];
  sim.on("shotFired", (event) => shots.push(event));
  sim.fireActiveWeapon();
  steps(sim, 0.3);
  check("the rifle cannot be drawn during a wind-up", sim.switchWeapon("rifle") === false && sim.cycleWeapons(1) === false);
  steps(sim, 0.5);
  check("so the shot goes", shots.length === 1 && state.activeWeaponId === "lance");
  check("and then it can be put away", sim.switchWeapon("rifle") === true);

  steps(sim, 2);
  sim.switchWeapon("lance");
  steps(sim, 2);
  sim.fireActiveWeapon();
  check("a new run starts without a charge", state.armament.windUp !== null && (sim.beginRun(), sim.state.armament.windUp === null));
}

// 7. Kills
{
  const { sim, state, at } = lanceRun();
  const weak = park(sim, "brute", ...at(1.8), 10);
  const strong = park(sim, "brute", ...at(3), 5000);
  const killed = [];
  sim.on("enemyKilled", ({ enemy }) => killed.push(enemy));
  const scoreBefore = state.score;
  sim.fireActiveWeapon();
  steps(sim, LANCE.windUp + STEP);
  check("a kill on the line counts", killed.includes(weak) && !state.enemies.includes(weak));
  check("and pays", state.score > scoreBefore);
  check("the shot goes on to the next hostile", strong.health < strong.maxHealth);
}

// 7b. Nothing survives a lance
{
  const { sim, state, player, at } = lanceRun();
  const deepBrute = sim.createEnemy("brute", ...at(1.8), 12);
  deepBrute.speed = 1e-6;
  const elite = park(sim, "brute", ...at(3.2), 4000);
  elite.isElite = true;
  elite.eliteAccent = "#ffffff";
  state.enemies.push(deepBrute);
  const bruteHealth = deepBrute.health;
  sim.fireActiveWeapon();
  steps(sim, LANCE.windUp + STEP);
  check("a wave-12 Brute at full health dies to one shot", bruteHealth > player.damage * LANCE.damageScale * 2 && deepBrute.health <= 0, String(bruteHealth));
  check("and so does an elite with forty times a rifle shot's health", elite.health <= 0);
}

// 8. The main random stream
{
  const a = lanceRun(9);
  const b = lanceRun(9);
  park(a.sim, "brute", a.player.x + 30, a.player.y);
  park(b.sim, "brute", b.player.x + 30, b.player.y);
  a.player.spread = b.player.spread = 0.3;
  a.sim.fireActiveWeapon();
  steps(a.sim, 1);
  steps(b.sim, 1);
  check("firing draws nothing from the main stream", a.sim.random() === b.sim.random());
}

// 9. The table
{
  const { sim } = lanceRun();
  check("its cycle is longer than its wind-up", sim.getWeaponCycleTime("lance") > LANCE.windUp);
  check("it is offered only past the first waves", LANCE.fromWave >= 4);
  check("getWeapon knows it", sim.getWeapon("lance") === LANCE);
}

// A run with the mortar in hand, the wave cleared away, and the frame looking down its longest lane.
function mortarRun(seed = 5) {
  const run = lanceRun(seed);
  run.sim.rigArmament("mortar");
  run.state.activeWeaponId = "mortar";
  return run;
}

// 10. The mortar's shell
{
  const { sim, state, player, at, lane } = mortarRun();
  const reach = Math.min(MORTAR.range, lane - MORTAR.wallInset);
  const [landX, landY] = at(reach);
  const inPatch = park(sim, "brute", landX, landY);
  const onTheWay = park(sim, "brute", ...at(reach * 0.45));
  const events = [];
  for (const name of ["shotFired", "shellFired", "shellLanded", "groundEffectSpawned"]) {
    sim.on(name, (event) => events.push({ name, time: state.time, ...event }));
  }
  sim.fireActiveWeapon();
  const [shell] = state.armament.shells;
  check("the press sends one shell", events.filter((event) => event.name === "shellFired").length === 1 && state.armament.shells.length === 1);
  check("aimed a set distance ahead", Math.abs(Math.hypot(shell.x - player.x, shell.y - player.y) - reach) < 1e-9, String(reach));
  check("the shell is slow", shell.flight > 0.5 && Math.abs(shell.flight - (MORTAR.flightBase + reach / MORTAR.shellSpeed)) < 1e-9, String(shell.flight));
  steps(sim, shell.flight - 0.05);
  check("nothing is touched while it flies", inPatch.health === inPatch.maxHealth && onTheWay.health === onTheWay.maxHealth && state.groundEffects.length === 0);
  steps(sim, 0.1);
  const landed = events.find((event) => event.name === "shellLanded");
  check("it lands where it was aimed", landed && state.armament.shells.length === 0 && state.groundEffects.length === 1);
  const [patch] = state.groundEffects;
  check("and leaves a patch there", patch.kind === "slag" && patch.x === shell.x && patch.y === shell.y && patch.radius === MORTAR.patch.radius);
  check("it flies over what stands in the way", onTheWay.health === onTheWay.maxHealth);
  const afterImpact = inPatch.maxHealth - inPatch.health;
  check("the impact itself is small", afterImpact >= MORTAR.impactDamage && afterImpact <= MORTAR.impactDamage + player.damage * MORTAR.patch.burnScale, String(afterImpact));
  check("the hostile in it is slowed", inPatch.slowFactor === MORTAR.patch.slow && inPatch.slowUntil > state.time);

  steps(sim, MORTAR.recover + 0.05);
  sim.fireActiveWeapon();
  check("it cannot fire again inside its cycle", state.armament.shells.length === 0);
  check("but the frame can fire something else by then", state.player.fireCooldown <= 0 && sim.switchWeapon("rifle") === true);
  check("the mortar's wait goes on while it is put away", sim.getMortarReadiness() < 1 && sim.getMortarReadiness() > 0);
  steps(sim, 0.3);
  const rifleShots = [];
  sim.on("shotFired", (event) => rifleShots.push(event.weaponId));
  sim.fireActiveWeapon();
  check("the rifle, while the patch burns", rifleShots.join() === "rifle" && state.groundEffects.length === 1);
  steps(sim, MORTAR.patch.life + 0.2);
  const burned = inPatch.maxHealth - inPatch.health - MORTAR.impactDamage;
  const perSecond = burned / MORTAR.patch.life;
  check("the patch burns out", state.groundEffects.length === 0 && state.armament.patches.length === 0);
  check(
    "having burned about a quarter of a rifle shot a second",
    perSecond > player.damage * 0.2 && perSecond < player.damage * 0.3,
    `${perSecond.toFixed(2)} a second against a rifle shot of ${player.damage}`,
  );
}

// 11. The mortar's hard rule
{
  const { sim, state, at, lane } = mortarRun();
  const reach = Math.min(MORTAR.range, lane - MORTAR.wallInset);
  const brute = sim.createEnemy("brute", ...at(reach), 1);
  brute.speed = 1e-6;
  state.enemies.push(brute);
  const full = brute.health;
  sim.fireActiveWeapon();
  steps(sim, 1.2 + MORTAR.patch.life);
  check("one patch cannot kill a full-health Brute", brute.health > full * 0.5, `${full} -> ${brute.health}`);
  // Held on one hostile that never moves, it still does a fraction of the rifle's work.
  const dummy = park(sim, "brute", ...at(reach));
  const from = state.time;
  for (let shot = 0; shot < 5; shot += 1) {
    sim.fireActiveWeapon();
    steps(sim, sim.getWeaponCycleTime("mortar") + STEP);
  }
  const mortarRate = (dummy.maxHealth - dummy.health) / (state.time - from);
  const rifleRate = state.player.damage / sim.getWeaponCycleTime("rifle");
  check("kept burning, it does under a third of the rifle's damage", mortarRate < rifleRate / 3, `${mortarRate.toFixed(1)} against ${rifleRate.toFixed(1)} a second`);
}

// 12. Patches
{
  const { sim, state, player, at, lane } = mortarRun();
  park(sim, "brute", player.x + 30, player.y);
  const reach = Math.min(MORTAR.range, lane - MORTAR.wallInset);
  const count = [];
  for (let shot = 0; shot < 3; shot += 1) {
    state.player.fireCooldown = 0;
    state.armament.mortarReadyAt = 0;
    sim.fireActiveWeapon();
    steps(sim, 0.3);
    count.push(state.groundEffects.length);
  }
  steps(sim, 1);
  check("at most two patches burn at once", state.groundEffects.length === MORTAR.maxPatches && state.armament.patches.length === MORTAR.maxPatches, `${state.groundEffects.length}`);
  check("the oldest is the one put out", state.groundEffects.every((effect) => effect.age < 1.2));

  // The frame walks into its own patch.
  const hits = [];
  sim.on("playerDamaged", ({ amount, source }) => hits.push({ amount, source }));
  [player.x, player.y] = at(reach);
  check("the frame is slowed in its own slag", sim.getPlayerHazardSlowMultiplier() === MORTAR.patch.frameSlow);
  sim.step();
  check("and burned by it", hits.length > 0 && hits.every((hit) => hit.amount === MORTAR.patch.frameDamage && hit.source.kind === "slag"), JSON.stringify(hits.map((hit) => hit.amount)));
}

// 13. Against a wall
{
  const { sim, state, player } = mortarRun();
  park(sim, "brute", player.x + 30, player.y);
  let nearest = { distance: Infinity, angle: 0 };
  for (let i = 0; i < 64; i += 1) {
    const angle = (i / 64) * Math.PI * 2;
    const { distance } = sim.castRay(angle);
    if (distance < nearest.distance) {
      nearest = { distance, angle };
    }
  }
  player.angle = nearest.angle;
  sim.fireActiveWeapon();
  const [shell] = state.armament.shells;
  const reach = Math.hypot(shell.x - player.x, shell.y - player.y);
  check("the shell lands short of the wall", reach <= Math.max(0, nearest.distance - MORTAR.wallInset) + 1e-9 && reach >= 0, `${reach.toFixed(2)} of ${nearest.distance.toFixed(2)}`);
  steps(sim, shell.flight + STEP);
  check("which up close means in the frame's own lap", reach > MORTAR.patch.radius || sim.getPlayerHazardSlowMultiplier() === MORTAR.patch.frameSlow);
}

// 14. Mortar offers
{
  let earliest = Infinity;
  let both = 0;
  for (let seed = 1; seed <= 30; seed += 1) {
    const sim = createSim(seed, ["lance", "mortar"]);
    sim.beginRun();
    for (let wave = 1; wave <= 12; wave += 1) {
      clearWave(sim);
      const armaments = sim.state.intermissionChoices.filter((offer) => offer.kind === "armament");
      both += armaments.length > 1 ? 1 : 0;
      if (armaments.some((offer) => offer.id === "mortar")) {
        earliest = Math.min(earliest, sim.state.wave + 1);
      }
      sim.skipBuffDraft();
    }
  }
  check("the mortar turns up, and never before its wave", earliest >= MORTAR.fromWave && earliest < Infinity, String(earliest));
  check("a refit never shows two armaments", both === 0);
}

report("weapons");
