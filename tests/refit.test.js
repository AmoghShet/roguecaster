"use strict";

// What V3 adds to the refit: wagers and tempering.
// Run: node tests/refit.test.js   (no dependencies; exits non-zero on any failure)
//
// v1 has neither, so there is no v1 side to compare with. The first block checks the other
// direction: on a save that owns neither licence, a refit is exactly v1's.

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { WAGERS, WAGER_RULES, TEMPER_RULES } = RC.data.v3;
const { RUN_BUFF_LANES } = RC.data.constants;
const { RUN_BUFF_DEFS, TEMPER_STEP, getRunBuffOutputScale, getRunBuffDisplayName } = RC.data.modules;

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

// Clears waves until the refit after `wave` is open.
function refitAfter(sim, wave) {
  if (!sim.state.running) {
    sim.beginRun();
  }
  while (sim.state.wave < wave) {
    clearWave(sim);
    sim.skipBuffDraft();
  }
  clearWave(sim);
}

function seatAll(sim) {
  for (const lane of RUN_BUFF_LANES) {
    clearWave(sim);
    const offer = sim.state.intermissionChoices.find((choice) => choice.kind === "module" && sim.getRunBuff(choice.id).lane === lane);
    sim.chooseOfferedBuff(offer.offerId, "button");
    sim.chooseBuffSlot(lane);
  }
}

// 1. A save with neither licence
{
  const sim = createSim(2);
  sim.beginRun();
  let touched = false;
  for (let wave = 1; wave <= 12; wave += 1) {
    clearWave(sim);
    const { refit } = sim.state;
    touched = touched || refit.offer !== null || refit.temperOpen || refit.result !== null || sim.state.intermissionChoices.length !== 3;
    sim.toggleWager();
    sim.temperModule("aggression");
    touched = touched || refit.accepted || !sim.state.awaitingBuffPick;
    sim.skipBuffDraft();
    touched = touched || sim.state.refit.live !== null || Math.abs(sim.state.player.threatBudgetMultiplier - 1) > 1e-9;
  }
  check("no licence: twelve plain refits", !touched);
}

// 2. When a wager is offered
{
  let early = false;
  let backToBack = false;
  let eligible = 0;
  let offered = 0;
  const kinds = new Set();
  for (let seed = 1; seed <= 40; seed += 1) {
    const sim = createSim(seed, ["wagers"]);
    sim.beginRun();
    let last = false;
    for (let wave = 1; wave <= 12; wave += 1) {
      clearWave(sim);
      const now = sim.state.refit.offer !== null;
      if (wave + 1 < WAGER_RULES.firstWave) {
        early = early || now;
      } else {
        eligible += 1;
        offered += now ? 1 : 0;
      }
      backToBack = backToBack || (now && last);
      last = now;
      if (now) {
        kinds.add(sim.state.refit.offer);
      }
      sim.skipBuffDraft();
    }
  }
  check(`never before wave ${WAGER_RULES.firstWave}`, !early);
  check("never at two refits running", !backToBack);
  check("at roughly one refit in four", offered / eligible > 0.15 && offered / eligible < 0.4, `${offered} of ${eligible}`);
  check("both wagers turn up", kinds.size === Object.keys(WAGERS).length);
}

// 3. Overpressure
{
  const sim = createSim(5, ["wagers"]);
  refitAfter(sim, 6);
  const state = sim.state;
  state.refit.offer = "overpressure";
  sim.toggleWager();
  sim.toggleWager();
  check("a wager can be put back", !state.refit.accepted && state.awaitingBuffPick);
  sim.toggleWager();
  check("taking it leaves the refit open", state.refit.accepted && state.awaitingBuffPick && state.intermissionChoices.length === 3);
  sim.skipBuffDraft();
  check("the next wave carries more threat", state.refit.live === "overpressure" && Math.abs(state.player.threatBudgetMultiplier - (1 + WAGERS.overpressure.threat)) < 1e-9);
  const plain = createSim(5);
  refitAfter(plain, 6);
  plain.skipBuffDraft();
  check("so it has more to kill", state.enemies.length > plain.state.enemies.length, `${state.enemies.length} against ${plain.state.enemies.length}`);
  clearWave(sim);
  const modules = state.intermissionChoices.filter((offer) => offer.kind === "module");
  check("the refit after it is all overclocked", modules.length > 0 && modules.every((offer) => offer.variantId === "overclocked" && offer.powerScale === 1.18));
  check("and says how it came out", state.refit.result && state.refit.result.id === "overpressure" && state.refit.result.won);
  sim.skipBuffDraft();
  sim.step();
  check("the wave after is back to normal", state.refit.live === null && state.player.threatBudgetMultiplier === 1);
}

// 4. Double Or Nothing (as the Overpressure above, wagered on wave 7: wave 5 is a capstone's)
{
  const play = (spoil) => {
    const sim = createSim(6, ["wagers"]);
    refitAfter(sim, 6);
    const state = sim.state;
    state.refit.offer = "doubleOrNothing";
    sim.toggleWager();
    sim.skipBuffDraft();
    spoil(sim);
    return sim;
  };
  const held = play(() => {});
  const before = held.state.bankedPoints - held.state.refit.marksAtStart;
  for (const enemy of [...held.state.enemies]) {
    held.applyAuxDamage(enemy, 1e6);
  }
  const earned = held.state.bankedPoints - held.state.refit.marksAtStart;
  clearWave(held);
  check("held: the descent's marks double", earned > before && held.state.bankedPoints - held.state.refit.marksAtStart === earned * 2 && held.state.refit.result.won, `${earned} -> ${held.state.bankedPoints - held.state.refit.marksAtStart}`);

  const fell = play((sim) => {
    sim.damagePlayer(sim.state.player.maxHealth * 0.6, null, "slagFloor");
    sim.state.player.health = sim.state.player.maxHealth;
  });
  const banked = fell.state.bankedPoints - fell.state.refit.marksAtStart;
  for (const enemy of [...fell.state.enemies]) {
    fell.applyAuxDamage(enemy, 1e6);
  }
  const total = fell.state.bankedPoints - fell.state.refit.marksAtStart;
  clearWave(fell);
  check("fell below half: they halve", total > banked && fell.state.bankedPoints - fell.state.refit.marksAtStart === total - Math.floor(total / 2) && !fell.state.refit.result.won);

  const died = play(() => {});
  const had = died.state.bankedPoints - died.state.refit.marksAtStart;
  died.damagePlayer(1e6, null, "slagFloor");
  check("dying loses it too", !died.state.running && died.state.bankedPoints - died.state.refit.marksAtStart === had - Math.floor(had / 2));
}

// 5. Tempering
{
  const sim = createSim(8, ["tempering"]);
  sim.beginRun();
  seatAll(sim);
  const state = sim.state;
  check("three modules are seated", RUN_BUFF_LANES.every((lane) => state.runBuffs[lane]));
  clearWave(sim);
  check("not on offer at an ordinary refit", !state.refit.temperOpen && state.wave === 4);
  sim.temperModule("aggression");
  check("so asking for it does nothing", state.awaitingBuffPick && !state.runBuffs.aggression.temper);
  sim.skipBuffDraft();
  clearWave(sim);
  check(`on offer after wave ${TEMPER_RULES.waves[0]}`, state.refit.temperOpen && state.wave === TEMPER_RULES.waves[0]);
  const entry = state.runBuffs.aggression;
  const buff = sim.getRunBuff(entry.id);
  const plain = getRunBuffOutputScale("aggression", buff, entry);
  sim.temperModule("aggression");
  check("tempering is the refit's choice", !state.awaitingBuffPick && state.wave === TEMPER_RULES.waves[0] + 1);
  check("the module is a step stronger", Math.abs(getRunBuffOutputScale("aggression", buff, entry) - plain * TEMPER_STEP) < 1e-9 && entry.temper === 1);
  check("and is named for it", getRunBuffDisplayName(entry).endsWith("Mk II"), getRunBuffDisplayName(entry));
  refitAfter(sim, TEMPER_RULES.waves[1]);
  sim.temperModule("aggression");
  check("a second tempering makes Mk III", entry.temper === 2 && getRunBuffDisplayName(entry).endsWith("Mk III"));
  refitAfter(sim, TEMPER_RULES.waves[2]);
  sim.temperModule("aggression");
  check("a module is tempered twice at most", entry.temper === 2 && state.awaitingBuffPick);
  sim.temperModule("survival");
  check("another can take the third", state.runBuffs.survival.temper === 1 && state.refit.tempersUsed === 3);
  clearWave(sim);
  // Which lanes a refit shows is the draw's business; this one is given an aggression module.
  const offer = sim.createRunBuffOffer("aggression");
  state.intermissionChoices[0] = offer;
  sim.chooseOfferedBuff(offer.offerId, "button");
  sim.chooseBuffSlot("aggression");
  check("replacing a module loses its temper", !state.runBuffs.aggression.temper);

  const bare = createSim(8, ["tempering"]);
  refitAfter(bare, TEMPER_RULES.waves[0]);
  check("nothing seated, nothing to temper", !bare.state.refit.temperOpen);
}

// 6. Every module tempers cleanly: each stat keeps moving the way the module already moved it
{
  const STATS = ["maxHealth", "moveSpeed", "damage", "fireRate", "spread", "damageReduction", "regenRate", "regenDelay", "killHeal", "pickupDropChance", "bonusBankPoints", "threatBudgetMultiplier", "telegraphScale", "pierceCount", "eliteMarkIntensity", "aimAssist"];
  for (const [id, buff] of Object.entries(RUN_BUFF_DEFS)) {
    const sim = createSim(1);
    sim.beginRun();
    const read = (temper) => {
      sim.state.runBuffs[buff.lane] = temper === null ? null : { kind: "module", id, powerScale: 1, variantId: "tuned", variantLabel: "Tuned", temper };
      sim.recomputePlayerStats();
      return STATS.map((stat) => sim.state.player[stat]);
    };
    const rows = [read(null), read(0), read(1), read(2)];
    const finite = rows.every((row) => row.every(Number.isFinite));
    const steady = STATS.every((_, index) => {
      const values = rows.map((row) => row[index]);
      const rising = values.every((value, at) => at === 0 || value >= values[at - 1] - 1e-9);
      const falling = values.every((value, at) => at === 0 || value <= values[at - 1] + 1e-9);
      return rising || falling;
    });
    check(`${id} tempers cleanly`, finite && steady, JSON.stringify(rows));
  }
}

report("refit");
