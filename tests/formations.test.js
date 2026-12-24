"use strict";

// Formations (V3): which wave is cast in one, how its lead is drafted, what the refit names.
// Run: node tests/formations.test.js   (no dependencies; exits non-zero on any failure)
//
// v1 has no formations, so there is no v1 side to compare with. The first block checks the other
// direction: with sim.v3.classic on, and before their first wave, nothing here ever happens.

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { FORMATION_RULES, FORMATIONS, FORMATION_DEBUTS, FORMATION_COPY, getChassis } = RC.data.v3;
const { getWaveThreatBudget } = RC.data.waves;
const IDS = Object.keys(FORMATIONS);
const FIRST = FORMATION_RULES.firstWave;

function createSim(seed, classic = false) {
  const sim = RC.sim.createSim({ seed, storage: createStorage() });
  sim.v3.castIn = 0;
  sim.v3.classic = classic;
  return sim;
}

// Kills whatever is left and waits for the wave to be called cleared.
function clearWave(sim) {
  const state = sim.state;
  for (let guard = 0; guard < 600 && !state.awaitingBuffPick; guard += 1) {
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
    throw new Error(`Wave ${state.wave} did not clear.`);
  }
}

// Plays to the refit after `wave`, skipping every refit before it. `each(sim)` is called at
// every wave's start.
function playTo(sim, wave, each = () => {}) {
  sim.beginRun();
  for (;;) {
    each(sim);
    clearWave(sim);
    if (sim.state.wave >= wave) {
      return;
    }
    if (sim.state.overlayMode === "directive") {
      sim.acknowledgeDirective();
    }
    sim.skipBuffDraft();
  }
}

function count(sim, type) {
  return sim.state.enemies.filter((enemy) => enemy.type === type).length;
}

// 1. Where there are none
{
  const sim = createSim(11);
  const seen = [];
  playTo(sim, FIRST - 1, (run) => seen.push([...run.state.formation.active]));
  check(`no wave before ${FIRST} is cast in a formation`, seen.length === FIRST - 1 && seen.every((active) => active.length === 0));
  check("the refit before the first of them names it", sim.state.formation.wave === FIRST && sim.state.formation.next.length === 1 && IDS.includes(sim.state.formation.next[0]));

  const classic = createSim(11, true);
  const classicSeen = [];
  playTo(classic, FIRST + 2, (run) => classicSeen.push([...run.state.formation.active]));
  check("with classic on no wave ever is, and none is forecast", classicSeen.every((active) => active.length === 0) && classic.state.formation.next.length === 0);

  const records = Object.keys(sim.v3.save.records).filter((id) => id.startsWith("formation:"));
  check("nothing is recorded until one is cast", records.length === 0);
}

// 2. The draw
{
  let repeats = 0;
  let waves = 0;
  let pairsEarly = 0;
  let pairsLate = 0;
  let lateWaves = 0;
  const met = new Set();
  for (let seed = 1; seed <= 12; seed += 1) {
    const sim = createSim(seed);
    let last = [];
    playTo(sim, 20, (run) => {
      const { wave } = run.state;
      const { active } = run.state.formation;
      if (wave < FIRST) {
        return;
      }
      waves += 1;
      active.forEach((id) => met.add(id));
      repeats += active.some((id) => last.includes(id)) ? 1 : 0;
      if (wave < FORMATION_RULES.pairFromWave) {
        pairsEarly += active.length > 1 ? 1 : 0;
      } else {
        lateWaves += 1;
        pairsLate += active.length > 1 ? 1 : 0;
      }
      last = active;
    });
  }
  check(`every wave from ${FIRST} is cast in at least one`, waves === 12 * (20 - FIRST + 1));
  check("none is cast twice running", repeats === 0);
  check("every formation open by wave 20 turns up in twelve descents", IDS.filter((id) => (FORMATIONS[id].fromWave || 1) <= 20).every((id) => met.has(id)));
  check(`no wave before ${FORMATION_RULES.pairFromWave} holds two`, pairsEarly === 0);
  check(`from ${FORMATION_RULES.pairFromWave} some do and some do not`, pairsLate > 0 && pairsLate < lateWaves);

  const a = createSim(5);
  const b = createSim(5);
  const order = (sim) => {
    const list = [];
    playTo(sim, 14, (run) => list.push(run.state.formation.active.join("+")));
    return list.join();
  };
  check("the same seed is cast in the same formations", order(a) === order(b));

  const debuts = Object.entries(FORMATION_DEBUTS);
  const held = debuts.every(([wave, id]) => {
    const sim = createSim(31 + Number(wave));
    let found = null;
    playTo(sim, Number(wave), (run) => {
      if (run.state.wave === Number(wave)) {
        found = run.state.formation.active.join();
      }
    });
    return found === id;
  });
  check("a wave that is always one formation is", held);
}

// 3. The lead
{
  const lead = (id, wave) => {
    const sim = createSim(40 + wave);
    playTo(sim, wave - 1);
    sim.setFormation(id);
    if (sim.state.overlayMode === "directive") {
      sim.acknowledgeDirective();
    }
    sim.skipBuffDraft();
    return sim;
  };
  for (const id of IDS.filter((entry) => FORMATIONS[entry].lead.length > 0)) {
    const wave = Math.max(FIRST + 2, FORMATIONS[id].fromWave || 1);
    const sim = lead(id, wave);
    const types = FORMATIONS[id].lead.filter((entry) => wave >= entry[3]).map((entry) => entry[0]);
    const cost = sim.state.enemies.filter((enemy) => types.includes(enemy.type)).reduce((sum, enemy) => sum + getChassis(enemy.type).threatCost, 0);
    const budget = getWaveThreatBudget(wave, sim.state.player.threatBudgetMultiplier);
    check(`${id}: the wave is cast in it`, sim.state.formation.active.join() === id);
    check(`${id}: its lead holds at least a third of the wave's threat`, cost >= budget * 0.33);
    check(`${id}: every chassis it always holds by then is there`, FORMATIONS[id].always.every(([type, fromWave]) => wave < fromWave || count(sim, type) >= 1));
    check(`${id}: no lead chassis is over its most`, FORMATIONS[id].lead.every(([type, , most]) => count(sim, type) <= most + (RC.data.enemies.ENEMY_ARCHETYPES[type]?.maxPerWave ?? 99)));
    check(`${id}: it is recorded`, sim.hasRecord(`formation:${id}`));
  }
  const mixed = lead("mixed", FIRST + 2);
  check("mixed: the wave is drawn as it always was, with nothing drafted", mixed.state.formation.active.join() === "mixed");

  // The same wave drawn mixed and as a siege: a siege holds more plate.
  const plate = (id) => {
    let total = 0;
    for (let seed = 0; seed < 8; seed += 1) {
      const sim = createSim(200 + seed);
      playTo(sim, FIRST + 1);
      sim.setFormation(id);
      sim.skipBuffDraft();
      total += count(sim, "bulwark") + count(sim, "brute");
    }
    return total;
  };
  check("a siege holds more Bulwarks and Brutes than the same wave drawn mixed", plate("siege") > plate("mixed") * 1.3);
}

// 4. What is said
{
  const sim = createSim(3);
  const banners = [];
  sim.on("banner", ({ text }) => banners.push(text));
  playTo(sim, FIRST);
  sim.setFormation("siege");
  sim.skipBuffDraft();
  check("a wave cast in a formation is announced by it", banners[banners.length - 1] === FORMATION_COPY.banner(FIRST + 1, ["Siege"]));
  clearWave(sim);
  sim.setFormation("mixed");
  sim.skipBuffDraft();
  check("a mixed wave is announced as waves always were", !banners[banners.length - 1].includes("Mixed"));
  check("the forecast is words for the refit", FORMATION_COPY.forecast(["Siege", "Hunt"]) === "Next wave // Siege + Hunt");
}

// 5. The first time
{
  const sim = createSim(9);
  playTo(sim, FIRST - 1);
  check("the refit that first names a wave carries the note about it", sim.state.notes.refit === "forecast" || sim.isTold("note:forecast"));
  check("every formation has its file and what it asks", IDS.every((id) => FORMATIONS[id].file && FORMATIONS[id].asks && FORMATIONS[id].label));
}

report("formations");
