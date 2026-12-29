"use strict";

// V3 foundations: the save entry, licences, records and the second random stream.
// Run: node tests/v3.test.js   (no dependencies; exits non-zero on any failure)
//
// None of this exists in v1, so there is no v1 side to compare with. What v1 does care about is
// checked from the other direction: adding V3 must not move anything the old tests compare.

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { V3_SAVE_KEY, LICENCES } = RC.data.v3;
const { STORAGE_KEYS } = RC.data.constants;

function createSim(seed, storage = createStorage()) {
  const sim = RC.sim.createSim({ seed, storage });
  sim.v3.castIn = 0;
  return sim;
}

function throws(action) {
  try {
    action();
  } catch {
    return true;
  }
  return false;
}

// A licence only this test knows, so the checks do not depend on which features exist yet.
LICENCES.sample = { label: "Sample", cost: 30 };

// 1. A new save
{
  const storage = createStorage();
  const sim = createSim(1, storage);
  check("a new save owns nothing", !sim.hasLicence("sample"));
  check("a new save has met nothing", !sim.hasRecord("quench-hall"));
  check("creating a sim writes nothing", storage.values.size === 0, [...storage.values.keys()].join(","));
  check("v1's save keys do not include V3's", !Object.values(STORAGE_KEYS).includes(V3_SAVE_KEY));
}

// 2. Licences
{
  const storage = createStorage();
  const sim = createSim(1, storage);
  check("an unknown licence is an error", throws(() => sim.hasLicence("nonsense")) && throws(() => sim.buyLicence("nonsense")));
  sim.state.bankedPoints = 29;
  check("too few marks buys nothing", sim.buyLicence("sample") === false && !sim.hasLicence("sample") && sim.state.bankedPoints === 29);
  sim.state.bankedPoints = 45;
  check("enough marks buys it", sim.buyLicence("sample") === true && sim.hasLicence("sample"));
  check("the cost is taken", sim.state.bankedPoints === 15, String(sim.state.bankedPoints));
  check("buying it again does nothing", sim.buyLicence("sample") === false && sim.state.bankedPoints === 15);
  const later = createSim(2, storage);
  check("the licence is kept in the save", later.hasLicence("sample"));
  check("the marks spent are kept in the save", later.state.bankedPoints === 15, String(later.state.bankedPoints));
}

// 3. Records
{
  const storage = createStorage();
  const sim = createSim(1, storage);
  check("meeting something the first time is news", sim.record("quench-hall") === true && sim.hasRecord("quench-hall"));
  check("meeting it again is not", sim.record("quench-hall") === false);
  check("the record is kept in the save", createSim(2, storage).hasRecord("quench-hall"));
}

// 4. A save that cannot be read
{
  for (const text of ["{not json", "[]", JSON.stringify({ version: 999, licences: { sample: true } })]) {
    const storage = createStorage();
    storage.setItem(V3_SAVE_KEY, text);
    const sim = createSim(1, storage);
    check(`an unreadable save (${text.slice(0, 12)}) starts as new`, !sim.hasLicence("sample") && !sim.hasRecord("quench-hall"));
  }
}

// 5. The second random stream
{
  const draws = (sim, count) => Array.from({ length: count }, () => sim.v3.rng.next());
  const first = draws(createSim(77), 50);
  check("the same seed gives the same V3 stream", JSON.stringify(first) === JSON.stringify(draws(createSim(77), 50)));
  check("another seed gives another", JSON.stringify(first) !== JSON.stringify(draws(createSim(78), 50)));
  check("it is not the main stream", first[0] !== createSim(77).random());

  // Drawing from V3's stream must not move the game: two runs on one seed stay identical.
  const digest = (sim) => JSON.stringify([
    sim.state.wave,
    sim.state.player.x,
    sim.state.player.y,
    sim.state.map.cells ? Array.from(sim.state.map.cells).join("") : "",
    sim.state.enemies.map((enemy) => [enemy.type, enemy.x, enemy.y, enemy.health]),
  ]);
  const plain = createSim(4242);
  const busy = createSim(4242);
  plain.beginRun();
  busy.beginRun();
  for (let tick = 0; tick < 600; tick += 1) {
    draws(busy, 3);
    plain.state.keys.add("KeyW");
    busy.state.keys.add("KeyW");
    plain.state.player.health = plain.state.player.maxHealth;
    busy.state.player.health = busy.state.player.maxHealth;
    plain.step();
    busy.step();
  }
  check("drawing from it does not move the run", digest(plain) === digest(busy));
  check("the run went somewhere", plain.state.enemies.length > 0 && plain.state.time > 9);
}

// 4b. A bought licence can be switched off and on
{
  const storage = createStorage();
  const sim = createSim(3, storage);
  sim.state.bankedPoints = 100;
  check("a licence not bought cannot be switched", sim.setLicenceEnabled("sample", false) === false);
  sim.buyLicence("sample");
  check("bought, it is owned and in force", sim.ownsLicence("sample") && sim.hasLicence("sample"));
  check("switching it off takes it out of force, not out of the save", sim.setLicenceEnabled("sample", false) === true && sim.ownsLicence("sample") && !sim.hasLicence("sample"));
  check("switching it off twice changes nothing", sim.setLicenceEnabled("sample", false) === false);
  check("it cannot be bought again while off", sim.buyLicence("sample") === false && sim.state.bankedPoints === 100 - LICENCES.sample.cost);
  const later = createSim(4, storage);
  check("off is kept in the save", later.ownsLicence("sample") && !later.hasLicence("sample"));
  check("and it can be switched back on", later.setLicenceEnabled("sample", true) === true && later.hasLicence("sample") && Object.keys(later.v3.save.disabled).length === 0);
  later.setLicenceEnabled("sample", false);
  later.beginRun();
  check("not during a descent", later.setLicenceEnabled("sample", true) === false && !later.hasLicence("sample"));
  later.unlockEverything();
  check("unlockall switches everything on", later.hasLicence("sample"));

  // What a licence gives is gone while it is off.
  const { TWISTS } = RC.data.v3;
  const run = createSim(5);
  for (const id of ["grenades", "unbreakableEdge", "katana", "openRack", ...Object.keys(TWISTS).map((twist) => `twist:${twist}`)]) {
    run.v3.save.licences[id] = true;
  }
  check("the belt is there while its licence is on", run.hasGrenadeBelt());
  run.setLicenceEnabled("grenades", false);
  run.setLicenceEnabled("openRack", false);
  for (const twist of Object.keys(TWISTS)) {
    run.setLicenceEnabled(`twist:${twist}`, false);
  }
  check("and gone while it is off", !run.hasGrenadeBelt());
  check("a starting weapon needs the Open Rack switched on", run.getStartWeaponNeed("shotgun") === "openRack");
  run.beginRun();
  let directives = 0;
  for (let wave = 1; wave < 12; wave += 1) {
    for (let guard = 0; guard < 400 && !run.state.awaitingBuffPick; guard += 1) {
      for (const enemy of [...run.state.enemies]) {
        run.applyAuxDamage(enemy, 1e6);
      }
      run.state.player.health = run.state.player.maxHealth;
      run.step();
    }
    // The Hunter comes on its own waves whatever is owned or switched off (tests/twists.test.js).
    directives += run.state.twists.next.filter((id) => !(id === "hunter" && run.isHunterWave(run.state.wave + 1))).length;
    run.skipBuffDraft();
  }
  check("directives switched off are never issued", directives === 0);
}

// 4c. A bought calibration can be switched off and on
{
  const { PERMANENT_UPGRADES } = RC.data.upgrades;
  const { getAvailableRunBuffIdsForLane } = RC.data.modules;
  const storage = createStorage();
  const sim = createSim(6, storage);
  const base = sim.state.player.maxHealth;
  check("one not bought cannot be switched", sim.setCalibrationEnabled("vitality", false) === false);
  check("an unknown one is an error", throws(() => sim.setCalibrationEnabled("nonsense", false)) && throws(() => sim.isCalibrationOn("nonsense")));
  sim.state.bankedPoints = 500;
  sim.purchaseUpgrade("vitality");
  sim.purchaseUpgrade("aggressionLicense");
  const raised = sim.state.player.maxHealth;
  check("bought, a calibration does its work", raised > base && sim.getUpgradeLevelInForce("vitality") === 1);
  check("switched off it does nothing, and is still bought", sim.setCalibrationEnabled("vitality", false) === true && sim.state.player.maxHealth === base && sim.state.persistentUpgrades.vitality === 1 && sim.getUpgradeLevelInForce("vitality") === 0);
  check("its next level can still be bought", sim.getUpgradeCost("vitality") === PERMANENT_UPGRADES.vitality.costs[1]);
  const later = createSim(7, storage);
  check("off is kept in the save", !later.isCalibrationOn("vitality") && later.state.player.maxHealth === base);
  check("switched back on it works again", later.setCalibrationEnabled("vitality", true) === true && later.state.player.maxHealth === raised);
  const unlocked = getAvailableRunBuffIdsForLane("aggression", later.getUpgradesInForce()).length;
  later.setCalibrationEnabled("aggressionLicense", false);
  check("a lane's licence switched off takes its advanced modules out of the refits", getAvailableRunBuffIdsForLane("aggression", later.getUpgradesInForce()).length < unlocked);
  later.beginRun();
  check("not during a descent", later.setCalibrationEnabled("aggressionLicense", true) === false);
  later.setCalibrationEnabled("vitality", false);
  const classic = createSim(8, storage);
  classic.v3.classic = true;
  classic.recomputePlayerStats();
  check("classic: a calibration bought always counts", classic.getUpgradeLevelInForce("aggressionLicense") === 1);
}

// 4d. The menus: one way back, Settings in the corner, no Quit (the settings themselves: tests/settings.test.js)
{
  const { SCREEN_ADDITIONS, BACK_COPY, PAUSE_ARCHIVE } = RC.data.v3;
  const { OVERLAY_MODES } = RC.data.copy;
  // What a screen lists once its way back and the buttons V3 leaves out are taken off, as js/ui/overlay.js does it.
  const listed = (mode, buttons = OVERLAY_MODES[mode].buttons) => {
    const added = SCREEN_ADDITIONS[mode] || {};
    return [...buttons, ...(added.buttons || [])].filter((button) => !BACK_COPY.actions.includes(button.action) && !added.without?.includes(button.action));
  };
  const actions = (mode) => listed(mode).map((button) => button.action);
  check("v1's start screen still lists Quit, and V3 does not draw it", OVERLAY_MODES.start.buttons.some((button) => button.action === "quit") && !actions("start").includes("quit"));
  check("the start screen lists four ways on", actions("start").join() === "start-run,open-foundry,open-wiki,open-controls");
  check("Settings is no line of any menu", Object.keys(OVERLAY_MODES).every((mode) => !actions(mode).includes("open-settings")));
  check("its corner control shows on the start and pause screens", Object.keys(SCREEN_ADDITIONS).filter((mode) => SCREEN_ADDITIONS[mode].settings).join() === "start,pause");
  for (const mode of ["foundry", "wiki", "controls"]) {
    const back = OVERLAY_MODES[mode].buttons.filter((button) => BACK_COPY.actions.includes(button.action));
    check(`${mode}: one way back, and nothing else in its list`, back.length === 1 && listed(mode).length === 0);
  }
  check("the Archive opened from a pause leads back to it by the same control", PAUSE_ARCHIVE.buttons.length === 1 && BACK_COPY.actions.includes(PAUSE_ARCHIVE.buttons[0].action) && listed("wiki", PAUSE_ARCHIVE.buttons).length === 0);
  check("leaving a run is a choice in its list, not a way back", actions("pause").includes("main-menu") && actions("gameover").includes("main-menu"));
  check("a screen with no way back has something to choose", ["start", "pause", "gameover", "intermission"].every((mode) => listed(mode).length > 0));
}

// 5. The introduction to the Foundry
{
  const { INTRO_RULES, INTRO_COPY } = RC.data.v3;
  const price = LICENCES[INTRO_RULES.licence].cost;
  const storage = createStorage();
  const sim = createSim(6, storage);
  check("the licence it is introduced with is the Wager Protocol, at a price a first descent can earn", INTRO_RULES.licence === "wagers" && price === 30);
  check("a new save is not pointed at the Foundry", sim.isFoundryDue() === false);
  const told = [];
  sim.on("status", ({ text }) => told.push(text));
  sim.beginRun();
  const kill = () => {
    const enemy = sim.createEnemy("scout", sim.state.player.x + 30, sim.state.player.y, 1);
    sim.state.enemies.push(enemy);
    sim.applyAuxDamage(enemy, 1e6);
  };
  sim.state.bankedPoints = price - 1;
  check("nor one a mark short", sim.isFoundryDue() === false);
  kill();
  check("with the marks for it, it is", sim.state.bankedPoints >= price && sim.isFoundryDue() === true);
  check("and is told so in the run, once", told.filter((text) => text === INTRO_COPY.earned).length === 1);
  kill();
  check("only once", told.filter((text) => text === INTRO_COPY.earned).length === 1);
  check("what it has been told is kept in the save", createSim(7, storage).isTold("marks") && !createSim(7, storage).isTold("foundry"));
  check("the first visit ends the pointing", sim.tell("foundry") === true && sim.tell("foundry") === false && sim.isFoundryDue() === false);

  const buyer = createSim(8);
  buyer.state.bankedPoints = 500;
  check("a save with marks that has bought nothing is pointed there", buyer.isFoundryDue() === true);
  buyer.buyLicence(INTRO_RULES.licence);
  check("one that has bought a licence is not", buyer.isFoundryDue() === false && buyer.state.bankedPoints === 500 - price);
  const calibrated = createSim(9);
  calibrated.state.bankedPoints = 500;
  calibrated.purchaseUpgrade(Object.keys(RC.data.upgrades.PERMANENT_UPGRADES)[0]);
  check("nor one that has bought a calibration", calibrated.isFoundryDue() === false);
  const classic = createSim(10);
  classic.v3.classic = true;
  classic.state.bankedPoints = 500;
  check("classic: never", classic.isFoundryDue() === false);
  buyer.tell("foundry");
  buyer.resetEverything();
  check("a reset save forgets what it was told", !buyer.isTold("foundry") && Object.keys(buyer.v3.save.told).length === 0);
}

delete LICENCES.sample;
// What broke the frame is named
{
  const fs = require("fs");
  const path = require("path");
  const { DEATH_CAUSES, DEATH_COPY, HOSTILES } = RC.data.v3;
  const chassis = [...Object.keys(RC.data.enemies.ENEMY_ARCHETYPES), ...Object.keys(HOSTILES).filter((id) => !HOSTILES[id].boss)];
  check("every chassis has a name for what it does to the frame", chassis.length >= 12 && chassis.every((id) => id in DEATH_CAUSES), chassis.filter((id) => !(id in DEATH_CAUSES)).join());
  const named = [];
  const read = (folder) => {
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        read(path.join(folder, entry.name));
      } else {
        const source = fs.readFileSync(path.join(folder, entry.name), "utf8");
        named.push(...[...source.matchAll(/damagePlayer\([^;\n]*, "(\w+)"\);/g), ...source.matchAll(/kind: "(beam|slagFloor|vent|slag)"/g)].map((match) => match[1]));
      }
    }
  };
  read(path.join(__dirname, "../js/sim"));
  check("and so has every blow that names itself in the code", named.length >= 16 && named.every((id) => id in DEATH_CAUSES), named.filter((id) => !(id in DEATH_CAUSES)).join());

  const sim = createSim(3);
  sim.beginRun();
  sim.damagePlayer(5, { type: "scout", x: 1.5, y: 2.5 });
  check("a hostile's blow is kept by its chassis and where it stood", sim.state.lastHurt.cause === "scout" && sim.state.lastHurt.x === 1.5 && sim.state.lastHurt.y === 2.5);
  sim.damagePlayer(5, { by: "spitter", vx: 1, vy: 0, x: 0, y: 0 });
  check("a shot by the chassis that fired it", sim.state.lastHurt.cause === "spitter");
  check("a blow nothing names stops the game", throws(() => sim.damagePlayer(5, null)) && throws(() => sim.damagePlayer(5, { x: 0, y: 0 })));
  sim.damagePlayer(1e6, null, "diePour");
  check("the run is over, and what broke the frame is the game-over screen's headline", sim.state.gameOver && DEATH_COPY.eyebrow.endsWith("Broken by") && DEATH_COPY.title(sim.state.lastHurt.cause) === "The Die's pour" && DEATH_COPY.body === "Your marks remain.");
  sim.beginRun();
  check("a new descent has been hurt by nothing", sim.state.lastHurt === null);
}

// A first sighting is said once to a save; a skipped refit says what is true
{
  const { BANNERS } = RC.data.copy;
  const storage = createStorage();
  const heard = (sim) => {
    const said = { banners: [], statuses: [] };
    sim.on("banner", ({ text }) => said.banners.push(text));
    sim.on("status", ({ text }) => said.statuses.push(text));
    return said;
  };
  const first = createSim(11, storage);
  const once = heard(first);
  first.beginRun();
  check("a save's first wave is a first sighting", once.banners.includes(BANNERS.waveNewHostile(1)) && once.statuses.some((text) => text.includes("First sighting: ")));
  once.banners.length = 0;
  once.statuses.length = 0;
  first.beginRun();
  check("its next descent's is not", !once.banners.includes(BANNERS.waveNewHostile(1)) && !once.statuses.some((text) => text.includes("First sighting")), once.banners.join(" | "));
  const later = createSim(12, storage);
  const again = heard(later);
  later.beginRun();
  check("nor is one after the page is loaded again", !again.banners.includes(BANNERS.waveNewHostile(1)) && !again.statuses.some((text) => text.includes("First sighting")));
  const classic = createSim(11, createStorage());
  classic.v3.classic = true;
  const old = heard(classic);
  classic.beginRun();
  old.banners.length = 0;
  classic.beginRun();
  check("the first game says it every descent", old.banners.includes(BANNERS.waveNewHostile(1)));

  for (const enemy of [...later.state.enemies]) {
    later.applyAuxDamage(enemy, 1e6);
  }
  for (let guard = 0; guard < 400 && !later.state.awaitingBuffPick; guard += 1) {
    later.step();
  }
  again.statuses.length = 0;
  later.skipBuffDraft();
  check("a skipped refit says the next wave is next, not that it is moving", again.statuses.includes(RC.data.v3.REFIT_COPY.skipped(2)) && RC.data.v3.REFIT_COPY.skipped(2) === "Refit skipped. Wave 2 is next.", again.statuses.join(" | "));
}

report("v3");
