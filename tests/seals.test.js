"use strict";

// Seals and records (V3).
// Run: node tests/seals.test.js   (no dependencies; exits non-zero on any failure)
//
// v1 has neither. The first block checks that an unsealed run is untouched by them.

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { SEALS, SEAL_RULES, V3_SAVE_KEY } = RC.data.v3;

function createSim(seed, storage = createStorage()) {
  const sim = RC.sim.createSim({ seed, storage });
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

function threatOf(sim) {
  return sim.state.enemies.reduce((sum, enemy) => sum + RC.data.enemies.ENEMY_ARCHETYPES[enemy.type].threatCost, 0);
}

function throws(action) {
  try {
    action();
  } catch {
    return true;
  }
  return false;
}

// 1. Unsealed
{
  const sim = createSim(6);
  check("a new save has no seal and none open", sim.v3.save.seal === 0 && sim.getSealsOpen() === 0);
  check("a seal that is not open cannot be set", sim.setSeal(1) === false && sim.v3.save.seal === 0);
  check("a seal that does not exist is an error", throws(() => sim.setSeal(4)) && throws(() => sim.setSeal(0.5)));
  sim.beginRun();
  check("the run is unsealed", sim.state.seal.level === 0 && sim.state.player.threatBudgetMultiplier === 1);
  const before = sim.state.bankedPoints;
  const worth = sim.state.enemies.reduce((sum, enemy) => sum + enemy.points, 0);
  clearWave(sim);
  check("kills pay what they always paid", sim.state.bankedPoints - before === worth, `${sim.state.bankedPoints - before} for ${worth}`);
}

// 2. Breaking seals open
{
  const storage = createStorage();
  const sim = createSim(6, storage);
  toWave(sim, SEAL_RULES.openWave - 1);
  check("before the wave, nothing is broken", sim.getSealsOpen() === 0);
  toWave(sim, SEAL_RULES.openWave);
  check(`reaching wave ${SEAL_RULES.openWave} breaks the first seal`, sim.getSealsOpen() === 1 && sim.hasRecord("seal:1"));
  check("and the run records it", sim.state.newRecords.includes("seal:1"));
  check("a seal cannot be set during a run", sim.setSeal(1) === false);
  toWave(sim, SEAL_RULES.openWave + 3);
  check("an unsealed run breaks no more than the first", sim.getSealsOpen() === 1);
  sim.returnToMainMenu();
  check("it can be set between runs", sim.setSeal(1) === true && sim.v3.save.seal === 1);
  check("the next cannot", sim.setSeal(2) === false);
  check("setting it again changes nothing", sim.setSeal(1) === false);

  const later = createSim(7, storage);
  check("the seal is kept in the save", later.v3.save.seal === 1 && later.getSealsOpen() === 1 && JSON.parse(storage.getItem(V3_SAVE_KEY)).seal === 1);
  toWave(later, SEAL_RULES.openWave);
  check("a run under Seal I breaks Seal II", later.getSealsOpen() === 2);
  later.returnToMainMenu();
  later.setSeal(2);
  toWave(later, SEAL_RULES.openWave);
  check("and one under Seal II breaks Seal III", later.getSealsOpen() === 3);
  later.returnToMainMenu();
  later.setSeal(3);
  toWave(later, SEAL_RULES.openWave);
  check("there are three", later.getSealsOpen() === SEALS.length && SEALS.length === 3);
  later.returnToMainMenu();
  check("a seal can be lifted", later.setSeal(0) === true && later.v3.save.seal === 0);
}

// 3. What a seal does
{
  const plainThreat = [];
  for (let level = 0; level <= SEALS.length; level += 1) {
    const sim = createSim(12);
    for (let n = 1; n <= level; n += 1) {
      sim.v3.save.records[`seal:${n}`] = true;
    }
    sim.setSeal(level);
    sim.beginRun();
    const seal = SEALS[level - 1];
    const state = sim.state;
    if (!seal) {
      for (let wave = 1; wave <= 6; wave += 1) {
        plainThreat.push(threatOf(sim));
        clearWave(sim);
        sim.skipBuffDraft();
      }
      continue;
    }
    check(`${seal.label}: the run is sealed from its first wave`, state.seal.level === level && Math.abs(state.player.threatBudgetMultiplier - (1 + seal.threat)) < 1e-9);
    let heavier = 0;
    let paid = 0;
    let worth = 0;
    for (let wave = 1; wave <= 6; wave += 1) {
      heavier += threatOf(sim) >= plainThreat[wave - 1] ? 1 : 0;
      // A capstone's wave has no kills to pay for: its first kill pays a bounty of its own, which
      // no seal raises (sim/bosses.js).
      const capstone = sim.capstoneAt(state.wave) !== null;
      const before = state.bankedPoints;
      worth += capstone ? 0 : state.enemies.reduce((sum, enemy) => sum + enemy.points, 0);
      clearWave(sim);
      paid += capstone ? 0 : state.bankedPoints - before;
      sim.skipBuffDraft();
    }
    check(`${seal.label}: every wave carries at least an unsealed wave's threat`, heavier === 6, `${heavier} of 6`);
    check(
      `${seal.label}: kills pay ${Math.round(seal.marks * 100)}% more, in whole marks`,
      Number.isInteger(paid) && Math.abs(paid - worth * (1 + seal.marks)) < 1,
      `${paid} for ${worth}`,
    );
    check(`${seal.label}: the seal is all that weighs on the wave`, Math.abs(state.player.threatBudgetMultiplier - (1 + seal.threat)) < 1e-9);
  }
  check("each seal asks more and pays more than the one before", SEALS.every((seal, i) => i === 0 || (seal.threat > SEALS[i - 1].threat && seal.marks > SEALS[i - 1].marks)));
  check("a seal's bonus per kill is smaller than the threat it adds", SEALS.every((seal) => seal.marks > 0 && seal.marks < seal.threat));
}

// 4. Records
{
  const storage = createStorage();
  const sim = createSim(3, storage);
  for (const id of ["twist:blackout", "wagers", "lance"]) {
    sim.v3.save.licences[id] = true;
  }
  sim.beginRun();
  check("a run starts with nothing newly recorded", sim.state.newRecords.length === 0);
  toWave(sim, 7);
  check("a district is recorded when it opens", sim.state.newRecords.includes("district:quenchHall"));
  // A directive is a chance per wave, not a certainty, so play on until one runs.
  while (!sim.state.twists.active.length && sim.state.wave < 20) {
    toWave(sim, sim.state.wave + 1);
  }
  check("a directive is recorded when it runs", sim.hasRecord("twist:blackout") && sim.state.newRecords.includes("twist:blackout"));
  sim.rigArmament("lance");
  check("an armament is recorded when it is rigged", sim.hasRecord("weapon:lance") && sim.state.newRecords.includes("weapon:lance"));
  clearWave(sim);
  sim.state.refit.offer = "overpressure";
  sim.toggleWager();
  sim.skipBuffDraft();
  check("a wager is recorded when it is taken", sim.hasRecord("wager:overpressure"));
  const met = sim.state.newRecords.length;
  sim.rigArmament("lance");
  toWave(sim, 9);
  check("nothing is recorded twice", new Set(sim.state.newRecords).size === sim.state.newRecords.length && sim.state.newRecords.filter((id) => id === "weapon:lance").length === 1 && met > 0);

  const next = createSim(3, storage);
  next.beginRun();
  toWave(next, 7);
  check("the next run records nothing it has met before", !next.state.newRecords.includes("district:quenchHall") && !next.state.newRecords.includes("twist:blackout"));
}

report("seals");
