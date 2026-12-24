"use strict";

// Entries: a descent begun past wave 1, and the refits it opens with. Also that a descent a
// test code has touched sets no record.
// Run: node tests/starts.test.js   (no dependencies; exits non-zero on any failure)

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { START_RULES, STARTS, LICENCES, DISTRICTS, FOUNDRY_SHELVES, FOUNDRY_GUIDES, TWISTS, FIRST_NOTES, FIRST_ARCHIVE, ENTRY_COPY } = RC.data.v3;
const { STORAGE_KEYS, RUN_BUFF_LANES } = RC.data.constants;

function createSim(seed, storage = createStorage(), owned = []) {
  const sim = RC.sim.createSim({ seed, storage });
  sim.v3.castIn = 0;
  for (const id of owned) {
    sim.v3.save.licences[id] = true;
  }
  sim.said = [];
  sim.on("firstNote", ({ id }) => sim.said.push(id));
  return sim;
}

function clearWave(sim) {
  const state = sim.state;
  for (let guard = 0; guard < 600 && !state.awaitingBuffPick && state.running; guard += 1) {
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
  while (sim.state.wave < wave) {
    clearWave(sim);
    // A directive is acknowledged before its refit.
    sim.acknowledgeDirective();
    sim.skipBuffDraft();
  }
}

function type(sim, word) {
  let taken = false;
  for (const letter of word) {
    taken = sim.processCheatKey(letter);
  }
  return taken;
}

const hostiles = (state) => state.enemies.length + state.arriving.hostiles.length;
const throws = (action) => {
  try {
    action();
  } catch {
    return true;
  }
  return false;
};

// 1. The table
{
  check("there is an entry where each district opens", STARTS.map((start) => start.wave).join() === DISTRICTS.filter((district) => district.wave).map((district) => district.wave).join() && STARTS.map((start) => start.wave).join() === "5,10,15");
  check("each is a licence on the Entry shelf, and a deeper one costs more", STARTS.map((start) => LICENCES[start.licence].cost).join() === "400,800,1400" && STARTS.every((start) => LICENCES[start.licence].shelf === "entry"));
  check("the Foundry has the shelf, and a guide for it", FOUNDRY_SHELVES.some((shelf) => shelf.id === "entry") && FOUNDRY_GUIDES.entry.length > 40);
  check("the rules: five waves past, three refits", START_RULES.lead === 5 && START_RULES.refits === 3);
  check("each says what it costs in the playing", STARTS.every((start) => LICENCES[start.licence].description === ENTRY_COPY.terms(start.wave, START_RULES.refits)));
}

// 2. Opening, buying and setting
{
  const storage = createStorage();
  const sim = createSim(3, storage);
  const state = sim.state;
  check("a new save begins at wave 1", sim.v3.save.startWave === 1 && sim.getStartWave() === 1 && sim.ownsStart(1) && sim.isStartOpen(1));
  state.bankedPoints = 5000;
  state.deepestWave = 9;
  check("an entry is shut until the save has come five waves past it", !sim.isStartOpen(5) && sim.buyStart(5) === false && state.bankedPoints === 5000);
  check("and cannot be set while it is not owned", sim.setStartWave(5) === false && sim.v3.save.startWave === 1);
  state.deepestWave = 10;
  check("at wave 10 the first opens, and only the first", sim.isStartOpen(5) && !sim.isStartOpen(10) && !sim.isStartOpen(15));
  state.bankedPoints = 399;
  check("it is not bought without the marks", sim.buyStart(5) === false && !sim.ownsStart(5));
  state.bankedPoints = 1000;
  check("with them, it is", sim.buyStart(5) === true && sim.ownsStart(5) && state.bankedPoints === 600);
  check("once", sim.buyStart(5) === false && state.bankedPoints === 600);
  check("buying is not setting", sim.v3.save.startWave === 1);
  check("it can be set", sim.setStartWave(5) === true && sim.getStartWave() === 5);
  check("setting what is set changes nothing", sim.setStartWave(5) === false);
  const reopened = createSim(4, storage);
  check("both are saved", reopened.ownsStart(5) && reopened.getStartWave() === 5 && reopened.state.bankedPoints === 600);
  check("a wave with no entry is an error", throws(() => sim.isStartOpen(7)) && throws(() => sim.setStartWave(3)) && throws(() => sim.buyStart(12)));
  sim.beginRun();
  check("nothing is set during a descent", sim.setStartWave(1) === false && sim.v3.save.startWave === 5);
}

// 3. Arriving
{
  const storage = createStorage();
  const sim = createSim(7, storage, ["start:quenchHall"]);
  const state = sim.state;
  state.deepestWave = 11;
  state.bankedPoints = 250;
  sim.v3.save.startWave = 5;
  let refitsOpened = 0;
  sim.on("sfx", ({ soundId }) => {
    refitsOpened += soundId === "fieldRefit" ? 1 : 0;
  });
  sim.beginRun();
  check("a descent set to begin at wave 5 opens in a refit", state.running && state.awaitingBuffPick && state.paused && state.overlayMode === "intermission" && hostiles(state) === 0);
  check("the waves before it are passed: this is the refit before wave 5", state.wave === 4 && state.arrival.refits === 3 && state.arrival.of === 3);
  check("unfought and unpaid", state.kills === 0 && state.score === 0 && state.bankedPoints === 250);
  check("the ground is as it would be at that refit: Quench Hall opens with wave 5, not before", !new Set(state.zones).has(1) && state.arenaStageIndex > 0);
  check("the frame is as any descent starts", state.weaponInventory.join() === "rifle" && RUN_BUFF_LANES.every((lane) => state.runBuffs[lane] === null));
  check("three modules are on the table", state.intermissionChoices.length === 3 && state.intermissionChoices.every((offer) => offer.kind === "module" || offer.kind === "armament"));
  const firstOffers = state.intermissionChoices.map((offer) => offer.offerId).join();

  const offer = state.intermissionChoices.find((each) => each.kind === "module");
  sim.chooseOfferedBuff(offer.offerId);
  sim.chooseBuffSlot(sim.getRunBuff(offer.id).lane);
  check("seating a module closes the first refit and opens the second", state.awaitingBuffPick && state.arrival.refits === 2 && state.wave === 4 && hostiles(state) === 0);
  check("with new cards", state.intermissionChoices.length === 3 && state.intermissionChoices.map((each) => each.offerId).join() !== firstOffers);
  check("and the module seated", state.runBuffs[sim.getRunBuff(offer.id).lane].id === offer.id);
  sim.skipBuffDraft();
  check("skipping one closes it all the same", state.awaitingBuffPick && state.arrival.refits === 1 && state.wave === 4);
  sim.acknowledgeDirective();
  sim.skipBuffDraft();
  // An entry's wave is a capstone's (data/bosses.js): what is there is its boss, behind its gate.
  check("after the third, wave 5 is come to: its capstone waits, and nothing else", !state.awaitingBuffPick && !state.paused && state.wave === 5 && state.awaited === "riser" && state.boss === null && hostiles(state) === 0 && state.arrival.refits === 0);
  check("three refits were opened, then the wave", refitsOpened === 3 && state.overlayMode === "hidden", `${refitsOpened}`);
  check("Quench Hall is not open until the capstone is dead", !new Set(state.zones).has(1));
  check("the save's deepest wave is not lowered", state.deepestWave === 11);
  const banked = state.bankedPoints;
  clearWave(sim);
  check("its first kill pays its bounty", state.bankedPoints === banked + RC.data.bosses.BOSS_RULES.bounty.riser && state.boss === null);
  check("and opens Quench Hall, and nothing deeper", new Set(state.zones).has(1) && !new Set(state.zones).has(2));
  sim.acknowledgeDirective();
  sim.skipBuffDraft();
  check("and after it there is one refit, as ever", state.wave === 6 && !state.awaitingBuffPick && hostiles(state) > 3);

  sim.returnToMainMenu();
  check("the entry stays set for the next descent", sim.getStartWave() === 5);
  sim.beginRun();
  check("which opens the same way", state.wave === 4 && state.awaitingBuffPick && state.arrival.refits === 3);
  sim.returnToMainMenu();
  check("set back to wave 1", sim.setStartWave(1) === true);
  sim.beginRun();
  check("a descent begins with wave 1 on the floor", state.wave === 1 && !state.awaitingBuffPick && hostiles(state) > 0 && state.arrival.refits === 0);

  const classic = createSim(7, createStorage(), ["start:quenchHall"]);
  classic.v3.classic = true;
  classic.v3.save.startWave = 5;
  classic.beginRun();
  check("classic begins at wave 1 whatever is set", classic.state.wave === 1 && !classic.state.awaitingBuffPick);
}

// 4. The arrival's first refits carry no wager and no directive; its last is a refit like any
{
  const owned = ["start:slagDeep", "wagers", ...Object.keys(TWISTS).map((id) => `twist:${id}`)];
  let early = 0;
  let wagers = 0;
  let directives = 0;
  let gained = 0;
  for (let seed = 1; seed <= 40; seed += 1) {
    const sim = createSim(seed, createStorage(), owned);
    const state = sim.state;
    state.bankedPoints = 100;
    sim.v3.save.startWave = 10;
    sim.beginRun();
    for (let refit = 0; refit < 2; refit += 1) {
      early += state.refit.offer || state.twists.next.length || state.overlayMode !== "intermission" || state.refit.temperOpen ? 1 : 0;
      sim.toggleWager();
      early += state.refit.accepted ? 1 : 0;
      sim.skipBuffDraft();
    }
    wagers += state.refit.offer ? 1 : 0;
    directives += state.overlayMode === "directive" ? 1 : 0;
    gained += state.bankedPoints - 100;
    sim.acknowledgeDirective();
    sim.skipBuffDraft();
    if (state.wave !== 10 || state.awaitingBuffPick) {
      throw new Error(`Seed ${seed} did not reach wave 10.`);
    }
  }
  check("over forty descents begun at wave 10, no early refit offers a wager, a directive or a tempering", early === 0, `${early}`);
  check("the first wave is a capstone's: the last refit lays no wager on it, and it carries no directive", wagers === 0 && directives === 0, `${wagers} wagers, ${directives} directives of 40`);
  check("no marks come of arriving", gained === 0, `${gained}`);
}

// 5. A descent a test code has touched sets no record
{
  const storage = createStorage();
  const sim = createSim(5, storage);
  const state = sim.state;
  sim.beginRun();
  toWave(sim, 3);
  check("a descent fought sets the deepest wave", state.deepestWave === 3 && storage.getItem(STORAGE_KEYS.deepestWave) === "3" && state.overridden === false);
  state.score = 700;
  check("typing the warp code gives the descent under way its due", type(sim, "warp12") === true && state.bestScore === 700 && storage.getItem(STORAGE_KEYS.best) === "700");
  check("the descent it begins is marked as touched by a code", state.overridden === true);
  check("it opens with refits, as a bought entry does", state.wave === 11 && state.awaitingBuffPick && state.arrival.refits === START_RULES.refits);
  sim.skipBuffDraft();
  sim.skipBuffDraft();
  sim.acknowledgeDirective();
  sim.skipBuffDraft();
  check("and reaches its wave", state.wave === 12 && hostiles(state) > 8);
  check("the deepest wave is not moved by it", state.deepestWave === 3 && storage.getItem(STORAGE_KEYS.deepestWave) === "3");
  check("so no entry is opened by it", !sim.isStartOpen(5));
  check("nor is the note about entries said", !sim.said.includes("entry"));
  state.score = 99999;
  sim.endRun();
  check("nor the best score", state.bestScore === 700 && storage.getItem(STORAGE_KEYS.best) === "700");

  sim.beginRun();
  check("the next descent is clean", state.overridden === false && state.wave === 1);
  type(sim, "ironframe");
  toWave(sim, 5);
  check("any code marks the descent it is typed into", state.overridden === true && state.wave === 5 && state.deepestWave === 3);
  sim.returnToMainMenu();
  sim.beginRun();
  toWave(sim, 4);
  check("and a clean one sets records again", state.deepestWave === 4);
}

// 6. Being told
{
  const sim = createSim(8);
  const state = sim.state;
  sim.beginRun();
  toWave(sim, 9);
  check("nothing is said of entries short of wave 10", !sim.said.includes("entry"));
  toWave(sim, 10);
  check("at wave 10 the player is told an entry can be bought", sim.said.includes("entry") && sim.isStartOpen(5));
  toWave(sim, 15);
  check("once", sim.said.filter((id) => id === "entry").length === 1 && sim.isStartOpen(10));
  check("the note is plain and in the Archive's file", typeof FIRST_NOTES.entry === "string" && FIRST_ARCHIVE.groups.some((group) => group.ids.includes("entry")) && FIRST_ARCHIVE.titles.entry.length > 0);
}

// 7. The codes that open and wipe the save
{
  const sim = createSim(2);
  const state = sim.state;
  sim.beginRun();
  type(sim, "unlockall");
  check("unlockall owns every entry", STARTS.every((start) => sim.ownsStart(start.wave)));
  sim.returnToMainMenu();
  check("so one can be set without the waves", sim.setStartWave(15) === true);
  sim.beginRun();
  check("and a descent begins there", state.wave === 14 && state.awaitingBuffPick && state.arrival.refits === START_RULES.refits && new Set(state.zones).has(2));
  type(sim, "resetall");
  check("resetall sets the entry back to wave 1", sim.v3.save.startWave === 1 && !sim.ownsStart(15));
}

report("starts");
