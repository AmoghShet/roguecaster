"use strict";

// The muster, the cache and its intercept (V3): the pause before a wave lands, the ring the
// Relay marks on the newest ground, and the card an opened ring pays at the refit.
// Run: node tests/muster.test.js   (no dependencies; exits non-zero on any failure)
//
// v1 has none of it, so there is no v1 side to compare with. The first block checks the other
// direction: with sim.v3.classic on none of it ever happens, and no wave before 5 has a cache.

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { STEP } = RC.sim;
const { MUSTER_RULES, CACHE_RULES, ARRIVAL_RULES, DISTRICTS, FORMATIONS, TEMPER_RULES, ARMAMENT_RULES, FIRST_NOTES, FIRST_GUIDES, MITE_RULES } = RC.data.v3;
const { RUN_BUFF_LANES } = RC.data.constants;

// castIn 0 is "hostiles at once", which also means no muster: `muster` true leaves the Relay's
// own cast-in on.
function createSim(seed, { muster = false, classic = false, owned = [] } = {}) {
  const sim = RC.sim.createSim({ seed, storage: createStorage() });
  sim.v3.castIn = muster ? ARRIVAL_RULES.castIn : 0;
  sim.v3.classic = classic;
  for (const id of owned) {
    sim.v3.save.licences[id] = true;
  }
  return sim;
}

function steps(sim, seconds) {
  for (let i = 0; i < Math.round(seconds / STEP); i += 1) {
    sim.state.player.health = sim.state.player.maxHealth;
    sim.step();
  }
}

// Kills whatever is left and waits for the wave to be called cleared. A muster is called in.
function clearWave(sim) {
  const state = sim.state;
  for (let guard = 0; guard < 2400 && !state.awaitingBuffPick && state.running; guard += 1) {
    sim.callWave();
    sim.landArrivals();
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

function leaveRefit(sim) {
  if (sim.state.overlayMode === "directive") {
    sim.acknowledgeDirective();
  }
  sim.skipBuffDraft();
}

// Plays until wave `wave` has begun (it may be mustering).
function toWave(sim, wave) {
  if (!sim.state.running) {
    sim.beginRun();
  }
  while (sim.state.wave < wave) {
    clearWave(sim);
    leaveRefit(sim);
  }
}

// Clears the wave under way with the frame standing in its ring, so the ring opens.
function openCache(sim) {
  const state = sim.state;
  sim.callWave();
  sim.landArrivals();
  state.player.x = state.cache.ring.x;
  state.player.y = state.cache.ring.y;
  clearWave(sim);
}

// 1. Where there is none
{
  const sim = createSim(3, { muster: true });
  sim.beginRun();
  const held = [];
  const cached = [];
  for (let wave = 1; wave < CACHE_RULES.firstWave; wave += 1) {
    held.push(sim.isMustering() && sim.state.enemies.length === 0 && sim.state.arriving.hostiles.length === 0);
    cached.push(Boolean(sim.state.cache.ring));
    clearWave(sim);
    leaveRefit(sim);
  }
  check("every wave is held back, a descent's first included", MUSTER_RULES.firstWave === 1 && held.length === CACHE_RULES.firstWave - 1 && held.every((yes) => yes));
  check(`no wave before ${CACHE_RULES.firstWave} has a cache`, cached.every((any) => !any));
  check(`wave ${CACHE_RULES.firstWave} is a capstone's: it waits for the frame behind its gate with no clock running, and has none`, sim.state.wave === CACHE_RULES.firstWave && !sim.isMustering() && sim.state.awaited === sim.capstoneAt(sim.state.wave) && sim.state.enemies.length === 0 && !sim.state.cache.ring);
  clearWave(sim);
  leaveRefit(sim);
  check("the wave after is held back, and has one", sim.state.wave === CACHE_RULES.firstWave + 1 && sim.isMustering() && Boolean(sim.state.cache.ring));

  const classic = createSim(3, { muster: true, classic: true });
  toWave(classic, 7);
  check("with classic on there is neither", !classic.isMustering() && !classic.state.cache.ring && classic.state.enemies.length + classic.state.arriving.hostiles.length > 0);

  const quick = createSim(3);
  toWave(quick, 6);
  check("with the Relay's cast-in at 0 a wave arrives at once", !quick.isMustering() && quick.state.enemies.length > 0);
  check("each has its first-time note", Boolean(FIRST_NOTES.muster) && Boolean(FIRST_NOTES.cache) && Boolean(FIRST_GUIDES.intercept.pick));
}

// 2. The muster
// Wave 6, the first after Quench Hall opens: wave 5 itself is a capstone's (data/bosses.js),
// with nothing cast in and no cache.
{
  const sim = createSim(5, { muster: true });
  toWave(sim, 6);
  const state = sim.state;
  check("the wave has begun: its number, on ground a district has opened", state.wave === 6 && state.floorCells.some((cell) => sim.zoneAt(cell.x, cell.y) === 1));
  check("nothing is on the floor or being cast in", state.enemies.length === 0 && state.arriving.hostiles.length === 0);
  check(`the Relay holds it for ${MUSTER_RULES.seconds} seconds`, state.muster.timer === MUSTER_RULES.seconds && state.muster.seconds === MUSTER_RULES.seconds);
  steps(sim, 3);
  check("the wave is not called cleared while the frame musters", !state.awaitingBuffPick && sim.isMustering() && Math.abs(state.muster.timer - (MUSTER_RULES.seconds - 3)) < 0.05);
  // The frame walks somewhere else; the wave lands round where it now stands.
  const far = state.floorCells
    .filter((cell) => sim.canOccupyPoint(cell.x + 0.5, cell.y + 0.5, 0.2))
    .sort((a, b) => Math.hypot(b.x - state.player.x, b.y - state.player.y) - Math.hypot(a.x - state.player.x, a.y - state.player.y))[0];
  state.player.x = far.x + 0.5;
  state.player.y = far.y + 0.5;
  const heard = [];
  sim.on("waveStarted", ({ wave }) => heard.push(wave));
  steps(sim, MUSTER_RULES.seconds - 3 + 0.1);
  check("when the time is up the wave is cast in", !sim.isMustering() && heard.join() === "6" && state.arriving.hostiles.length > 0);
  check("round the frame where it now stands", state.arriving.hostiles.every((hostile) => Math.hypot(hostile.x - state.player.x, hostile.y - state.player.y) <= ARRIVAL_RULES.reach + 2.5));
  check("with the Relay's own cast-in still to run", state.arriving.timer > ARRIVAL_RULES.castIn - 0.2);

  clearWave(sim);
  leaveRefit(sim);
  check("the next wave is held back too", sim.isMustering() && state.wave === 7);
  check("the player may call it in at once", sim.callWave() === true && !sim.isMustering() && state.arriving.hostiles.length > 0);
  check("and there is then nothing left to call", sim.callWave() === false);
}

// 3. The cache
{
  const sim = createSim(9);
  toWave(sim, 6);
  const state = sim.state;
  const { ring } = state.cache;
  check("wave 6's ring is in Quench Hall, the newest ground", state.cache.zone === 1 && ring.cells.every((cell) => sim.zoneAt(cell.x, cell.y) === 1));
  check("on dry floor, in one piece, within its radius", ring.cells.length >= 5 && ring.cells.every((cell) => sim.isFloorCell(cell.x, cell.y) && !sim.isSlagCell(cell.x, cell.y) && Math.hypot(cell.x + 0.5 - ring.x, cell.y + 0.5 - ring.y) <= CACHE_RULES.radius + 0.01));
  check("away from the frame", Math.hypot(ring.x - state.player.x, ring.y - state.player.y) >= CACHE_RULES.clearOfFrame);
  const wave = state.enemies.length;
  check("it takes a third of the wave to open, within its bounds", state.cache.need === Math.min(CACHE_RULES.most, Math.max(CACHE_RULES.least, Math.ceil(wave * CACHE_RULES.share))), `${state.cache.need} of ${wave}`);
  // A corpse stays in the wave until the next tick, so each kill takes one still standing.
  const kill = () => sim.applyAuxDamage(state.enemies.find((enemy) => !enemy.dead), 1e6);
  kill();
  check("a kill made from outside the ring does not count", state.cache.kills === 0 && !sim.isInCache());
  state.player.x = ring.x;
  state.player.y = ring.y;
  const heard = [];
  sim.on("cacheOpened", () => heard.push(state.cache.kills));
  for (let i = 0; i < state.cache.need - 1; i += 1) {
    kill();
  }
  check("kills made from inside it do", sim.isInCache() && state.cache.kills === state.cache.need - 1 && !state.cache.open);
  kill();
  check("the last of them opens it, once", state.cache.open && heard.length === 1);
  kill();
  check("an open cache counts no more", state.cache.kills === state.cache.need && heard.length === 1);
  check("a Mite is a third of a kill here too", MITE_RULES.killShare === 1 / 3);
}

// 4. What an opened cache pays
{
  const sim = createSim(9);
  toWave(sim, 6);
  const state = sim.state;
  // The refit's own cards, as they stood before the cache's was added.
  let drawn = null;
  const offerIntercept = sim.offerIntercept;
  sim.offerIntercept = function () {
    drawn = this.state.intermissionChoices.map((offer) => ({ ...offer }));
    offerIntercept.call(this);
  };
  openCache(sim);
  const cards = state.intermissionChoices;
  const intercept = cards.filter((offer) => offer.intercept);
  check("the cache's card is a fourth, after the refit's own three", cards.length === 4 && intercept.length === 1 && cards[3] === intercept[0] && intercept[0].kind === "module");
  check("and those three are what the refit drew without it", drawn.length === 3 && JSON.stringify(cards.slice(0, 3)) === JSON.stringify(drawn));
  const lanes = cards.slice(0, 3).filter((offer) => offer.kind === "module").map((offer) => sim.getRunBuff(offer.id).lane);
  check("no lane has lost its card to it", new Set(lanes).size === lanes.length && lanes.length === 3 && lanes.includes(sim.getRunBuff(intercept[0].id).lane));
  check("it is not a card already on the table, or a module already seated", cards.filter((offer) => offer.id === intercept[0].id).length === 1 && !RUN_BUFF_LANES.some((lane) => state.runBuffs[lane]?.id === intercept[0].id));
  check("Quench Hall's cache pays it overclocked", intercept[0].variantId === "overclocked" && DISTRICTS[1].cache.overclock === true);
  check("the prize is kept for the refit, and the ring is gone", state.cache.prize.intercept === true && state.cache.ring === null);
  sim.chooseOfferedBuff(intercept[0].offerId, "button");
  const lane = sim.getRunBuff(intercept[0].id).lane;
  sim.chooseBuffSlot(lane);
  check("it seats like any card", state.runBuffs[lane].id === intercept[0].id && state.wave === 7);

  // Not opened: three cards.
  clearWave(sim);
  check("a ring left closed pays nothing", state.intermissionChoices.length === 3 && !state.cache.prize.intercept);

  // With four on the table, one of the refit's own may be taken, or none.
  const own = createSim(9);
  toWave(own, 6);
  openCache(own);
  const first = own.state.intermissionChoices[0];
  own.chooseOfferedBuff(first.offerId, "button");
  own.chooseBuffSlot(own.getRunBuff(first.id).lane);
  check("one of the refit's own three is taken as ever", own.state.runBuffs[own.getRunBuff(first.id).lane].id === first.id && own.state.wave === 7 && own.state.intermissionChoices.length === 0);
  const none = createSim(9);
  toWave(none, 6);
  openCache(none);
  check("and all four may be left", none.state.intermissionChoices.length === 4 && (leaveRefit(none), none.state.wave === 7) && RUN_BUFF_LANES.every((each) => !none.state.runBuffs[each]));

  // Cut for the wave ahead: the refit before a Breach.
  const cut = createSim(9);
  toWave(cut, 6);
  openCache(cut);
  const card = cut.state.intermissionChoices.find((offer) => offer.intercept);
  check("the refit before wave 7 names a Breach", cut.state.formation.next.join() === "breach");
  check("and the card is one that answers it", FORMATIONS.breach.answers.includes(card.id), card.id);

  // Every answer already seated or on the table: any other module, overclocked.
  let fallback = 0;
  let answered = 0;
  for (let seed = 20; seed < 32; seed += 1) {
    const run = createSim(seed);
    toWave(run, 7);
    run.setFormation("hunt");
    openCache(run);
    const offer = run.state.intermissionChoices.find((each) => each.intercept);
    answered += FORMATIONS.hunt.answers.includes(offer.id) ? 1 : 0;
    fallback += !FORMATIONS.hunt.answers.includes(offer.id) && offer.variantId === "overclocked" ? 1 : 0;
  }
  check("a save whose pool holds no answer is paid any module, overclocked", answered === 0 && fallback === 12, `${answered} answered, ${fallback} overclocked`);
}

// 5. What each district's cache adds
{
  const zoneOf = (id) => DISTRICTS.findIndex((district) => district.id === id);
  check("the Foundry holds no cache of its own", DISTRICTS[0].cache === undefined);
  const opening = (wave) => {
    const sim = createSim(40 + wave);
    toWave(sim, wave);
    return sim.state.cache.zone;
  };
  // The wave a district opens on is a capstone's and has no ring. Waves 12 and 16 are the first
  // after it on which no annex is cast: the newest ground is then the district.
  check("the ring of a wave soon after a district opens is in that district", opening(12) === zoneOf("slagDeep") && opening(16) === zoneOf("synodVault"));
  // Refits after waves fought with a ring in `zone` opened, and with it left closed. An annex is
  // new ground too, so the ring is not in the newest district every wave: it is put there here.
  const tally = (seed, from, to, owned, open, zone) => {
    const sim = createSim(seed, { owned });
    toWave(sim, from);
    const state = sim.state;
    const seen = { refits: 0, armaments: 0, tempers: 0 };
    for (let wave = from; wave < to; wave += 1) {
      state.cache.zone = zone;
      if (open) {
        openCache(sim);
      } else {
        clearWave(sim);
      }
      seen.refits += 1;
      seen.armaments += state.intermissionChoices.some((offer) => offer.kind === "armament" && offer.id !== "shotgun") ? 1 : 0;
      seen.tempers += state.refit.temperOpen ? 1 : 0;
      const free = state.intermissionChoices.find((offer) => offer.kind === "module" && !state.runBuffs[sim.getRunBuff(offer.id).lane]);
      if (free) {
        sim.chooseOfferedBuff(free.offerId, "button");
        sim.chooseBuffSlot(sim.getRunBuff(free.id).lane);
      } else {
        leaveRefit(sim);
      }
    }
    return seen;
  };
  const sum = (from, to, owned, open, zone) => {
    const total = { refits: 0, armaments: 0, tempers: 0 };
    for (let seed = 1; seed <= 10; seed += 1) {
      const seen = tally(seed, from, to, owned, open, zone);
      total.refits += seen.refits;
      total.armaments += seen.armaments;
      total.tempers += seen.tempers;
    }
    return total;
  };
  const deep = sum(11, 14, ["lance", "mortar"], true, zoneOf("slagDeep"));
  const deepShut = sum(11, 14, ["lance", "mortar"], false, zoneOf("slagDeep"));
  check("its cache surfaces armaments more often than a ring left closed", deep.armaments > deepShut.armaments && DISTRICTS[zoneOf("slagDeep")].cache.armamentChance > ARMAMENT_RULES.offerChance, `${deep.armaments} against ${deepShut.armaments} in ${deep.refits}`);

  const vault = sum(16, 19, ["tempering"], true, zoneOf("synodVault"));
  const vaultShut = sum(16, 19, ["tempering"], false, zoneOf("synodVault"));
  check("its cache opens tempering at refits that are not milestones", vault.tempers > 0 && vaultShut.tempers === 0 && ![16, 17, 18].some((wave) => TEMPER_RULES.waves.includes(wave)), `${vault.tempers} against ${vaultShut.tempers}`);
}

// 6. The demo descent, and the code that charts the whole map
{
  const { DEMO_RULES, HOSTILES, CHEATS } = RC.data.v3;
  const own = new Set(DEMO_RULES.lead.map((entry) => entry[0]));
  const type = (sim, text) => [...text].forEach((letter) => sim.processCheatKey(letter));
  const sim = createSim(6, { owned: Object.keys(RC.data.v3.LICENCES) });
  sim.beginRun();
  const before = sim.state.time;
  type(sim, "demo");
  const state = sim.state;
  check("the demo code begins a new descent, marked as a code's", state.wave === 1 && state.formation.demo === true && state.overridden === true && state.time <= before);
  const waves = [];
  for (let wave = 1; wave <= 8; wave += 1) {
    waves.push(state.enemies.map((enemy) => enemy.type));
    clearWave(sim);
    leaveRefit(sim);
  }
  check("every wave of it is cast from the four new chassis alone", waves.every((wave) => wave.length > 0 && wave.every((each) => own.has(each))) && own.size === 4 && [...own].every((id) => HOSTILES[id]));
  check("its first wave holds one of each, and a clutch of Mites", ["ram", "sighter", "shade"].every((id) => waves[0].filter((each) => each === id).length === 1) && waves[0].filter((each) => each === "mite").length >= MITE_RULES.clutch);
  check("later waves hold more", waves[7].length > waves[0].length);
  check("no formation is drawn or forecast in it, and no directive issued", state.formation.active.length === 0 && state.formation.next.length === 0 && state.twists.active.length === 0 && state.twists.next.length === 0);
  sim.beginRun();
  check("the descent after it is an ordinary one", sim.state.formation.demo === false && sim.state.enemies.every((enemy) => !own.has(enemy.type)));

  const classic = createSim(6, { classic: true });
  classic.beginDemo();
  check("with classic on there is no demo", classic.state.formation.demo === false && classic.state.enemies.every((enemy) => !own.has(enemy.type)));

  const fog = createSim(7);
  fog.beginRun();
  const far = fog.state.floorCells.find((cell) => !fog.isCharted(cell.x, cell.y));
  check("a new descent has floor the frame has not charted", Boolean(far));
  type(fog, "nofog");
  check("the nofog code charts every cell", fog.state.fullPlot === true && fog.state.floorCells.every((cell) => fog.isCharted(cell.x, cell.y)));
  check("so every hostile shows on the plot", fog.state.enemies.every((enemy) => fog.plotsHostileAt(enemy.x, enemy.y)));
  type(fog, "nofog");
  check("typed again, it is lifted", fog.state.fullPlot === false && !fog.isCharted(far.x, far.y));
  type(fog, "nofog");
  fog.beginRun();
  check("it ends with the descent", fog.state.fullPlot === false);
  check("both codes are in the Archive's list", ["demo", "nofog"].every((code) => CHEATS.some((entry) => entry.sequence === code && entry.note)));
}

report("muster");
