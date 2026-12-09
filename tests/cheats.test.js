"use strict";

// V3's test codes: the lance, the mortar and an unbreakable frame.
// Run: node tests/cheats.test.js   (no dependencies; exits non-zero on any failure)
//
// v1's own code ("boomstick") is compared with the old game in tests/data-parity.test.js. This
// suite checks the codes added beside it, and that v1's still does what it did.

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { CHEATS, CHEAT_COPY } = RC.data.v3;
const { CHEAT_CODES, MAX_CHEAT_SEQUENCE_LENGTH } = RC.data.cheats;

function startRun(seed = 4) {
  const sim = RC.sim.createSim({ seed, storage: createStorage() });
  // Hostiles at once: the wait while a wave is cast in is tests/arrivals.test.js's business.
  sim.v3.castIn = 0;
  sim.beginRun();
  return sim;
}

// Returns whether the last letter completed a code.
function type(sim, word) {
  let taken = false;
  for (const letter of word) {
    taken = sim.processCheatKey(letter);
  }
  return taken;
}

// 1. The table
{
  const all = [...CHEAT_CODES, ...CHEATS].map((entry) => entry.sequence);
  check("there is a code for each new weapon, the frame, and the save", CHEATS.map((entry) => entry.sequence).join() === "lance,mortar,katana,payday,ironframe,grenades,arrestor,purge,unlockall,tutorial,resetall");
  check("none is longer than the typed buffer", CHEATS.every((entry) => entry.sequence.length <= MAX_CHEAT_SEQUENCE_LENGTH));
  check("no code is the tail of another", all.every((a) => all.every((b) => a === b || !b.endsWith(a))));
}

// 2. Weapons
{
  const sim = startRun();
  const state = sim.state;
  const banners = [];
  sim.on("banner", ({ text }) => banners.push(text));
  check("typing most of a code does nothing", type(sim, "lanc") === false && state.weaponInventory.join() === "rifle");
  check("typing the code takes it", type(sim, "e") === true);
  check("the lance goes to the empty second slot, and the rifle stays in hand", state.weaponInventory.join() === "rifle,lance" && state.activeWeaponId === "rifle");
  check("it is announced", banners.join() === CHEAT_COPY.override("Lance"));
  check("no licence is needed, and none is given", !sim.hasLicence("lance"));

  sim.switchWeapon("lance");
  state.weaponSwapTimer = 0;
  state.player.fireCooldown = 0;
  sim.fireActiveWeapon();
  check("the lance works", state.activeWeaponId === "lance" && state.armament.windUp !== null);
  check("the mortar's code takes the second slot over, even mid wind-up, and is in hand because the lance was", type(sim, "mortar") && state.weaponInventory.join() === "rifle,mortar" && state.activeWeaponId === "mortar" && state.armament.windUp === null);
  state.weaponSwapTimer = 0;
  state.player.fireCooldown = 0;
  sim.fireActiveWeapon();
  check("the mortar works", state.armament.shells.length === 1);
  check("typing it again makes it ready again", type(sim, "mortar") && state.weaponInventory.join() === "rifle,mortar" && sim.getMortarReadiness() === 1);

  check("v1's code takes the slot from a V3 weapon", type(sim, "boomstick") && state.weaponInventory.join() === "rifle,shotgun" && state.activeWeaponId === "shotgun");
  check("and back", type(sim, "lance") && state.weaponInventory.join() === "rifle,lance");
  check("codes are read through other typing", type(sim, "wasdxxmortar") && state.weaponInventory.join() === "rifle,mortar");
  sim.switchWeapon("rifle");
  check("a code never takes the first slot", type(sim, "katana") && state.weaponInventory.join() === "rifle,katana" && state.activeWeaponId === "rifle");
  const marks = state.bankedPoints;
  check("payday adds 99,999 marks", type(sim, "payday") && state.bankedPoints === marks + 99999);
  sim.tell("note:slag");
  check("tutorial forgets what has been explained, and nothing else", type(sim, "tutorial") && Object.keys(sim.v3.save.told).length === 0 && state.bankedPoints === marks + 99999);
  check("every code has a note for the Archive", CHEATS.every((entry) => entry.note.length > 10) && CHEAT_COPY.boomstick.length > 10);
  const { fortyTwo } = RC.data.v3.LICENCES;
  check("the licence that opens the Archive's file of codes is 42, at 42,424 marks", fortyTwo.label === "42" && fortyTwo.cost === 42424 && !sim.hasLicence("fortyTwo"));
}

// 3. v1's code alone is as it was
{
  const sim = startRun();
  type(sim, "boomstick");
  check("boomstick on a bare frame adds the shotgun", sim.state.weaponInventory.join() === "rifle,shotgun" && sim.state.activeWeaponId === "shotgun");
  type(sim, "boomstick");
  check("twice changes nothing more", sim.state.weaponInventory.join() === "rifle,shotgun");
}

// 4. The unbreakable frame
{
  const sim = startRun();
  const state = sim.state;
  const { player } = state;
  const hurt = [];
  sim.on("playerDamaged", (event) => hurt.push(event));
  sim.damagePlayer(10, null);
  check("a frame is mortal to begin with", !state.invincible && player.health === player.maxHealth - 10 && hurt.length === 1);
  check("the code is taken", type(sim, "ironframe") === true && state.invincible === true);
  const health = player.health;
  sim.damagePlayer(9999, null);
  check("nothing hurts it", player.health === health && state.running && hurt.length === 1);
  // A whole wave left to do its worst.
  for (let i = 0; i < 60 * 40; i += 1) {
    sim.step();
  }
  check("it stands through a wave", state.running && player.health >= health && hurt.length === 1);
  check("typed again, it is lifted", type(sim, "ironframe") === true && state.invincible === false);
  sim.damagePlayer(5, null);
  check("and the frame is mortal again", hurt.length === 2);
  type(sim, "ironframe");
  sim.beginRun();
  check("it ends with the run", sim.state.invincible === false);
  sim.returnToMainMenu();
  check("codes do nothing outside a run", type(sim, "ironframe") === false && sim.state.invincible === false);
}

// 4b. Clearing a wave
{
  const sim = startRun();
  const state = sim.state;
  const worth = state.enemies.reduce((sum, enemy) => sum + enemy.points, 0);
  const marks = state.bankedPoints;
  const hostiles = state.enemies.length;
  check("the purge code is taken", hostiles > 0 && type(sim, "purge") === true);
  check("every hostile is down", state.enemies.every((enemy) => enemy.health <= 0) && state.kills === hostiles);
  check("each paid as a kill does", state.bankedPoints - marks === worth, `${state.bankedPoints - marks} for ${worth}`);
  for (let i = 0; i < 600 && !state.awaitingBuffPick; i += 1) {
    sim.step();
  }
  check("and the wave ends as it would", state.awaitingBuffPick && state.wave === 1);
}

// 5. Unlocking and wiping the save
{
  const { LICENCES, SEALS, DISTRICTS, TWISTS, WAGERS, ARMAMENTS, V3_SAVE_KEY } = RC.data.v3;
  const { PERMANENT_UPGRADES } = RC.data.upgrades;
  const { STORAGE_KEYS, BASE_PLAYER_STATS } = RC.data.constants;
  const storage = createStorage();
  const sim = RC.sim.createSim({ seed: 4, storage });
  const state = sim.state;
  state.bankedPoints = 77;
  state.bestScore = 500;
  sim.saveMetaProgress();
  sim.saveBestScore();
  sim.beginRun();
  check("a new save owns nothing", Object.keys(LICENCES).every((id) => !sim.hasLicence(id)) && sim.getSealsOpen() === 0 && state.player.maxHealth === BASE_PLAYER_STATS.maxHealth);

  check("the unlock code is taken", type(sim, "unlockall") === true);
  check("every licence is owned", Object.keys(LICENCES).every((id) => sim.hasLicence(id)));
  check("every calibration is at its top", Object.entries(PERMANENT_UPGRADES).every(([id, upgrade]) => state.persistentUpgrades[id] === upgrade.costs.length && sim.getUpgradeCost(id) === null));
  check("the frame has them at once", state.player.maxHealth > BASE_PLAYER_STATS.maxHealth);
  check("every seal is broken open", sim.getSealsOpen() === SEALS.length);
  const cards = [
    ...DISTRICTS.filter((district) => district.wave).map((district) => `district:${district.id}`),
    ...Object.keys(TWISTS).map((id) => `twist:${id}`),
    ...Object.keys(WAGERS).map((id) => `wager:${id}`),
    ...Object.keys(ARMAMENTS).map((id) => `weapon:${id}`),
  ];
  check("every Archive card is filled in", cards.length === 13 && cards.every((id) => sim.hasRecord(id)));
  check("without the run claiming to have met them", state.newRecords.length === 0);
  check("marks are left alone", state.bankedPoints === 77);
  const reopened = RC.sim.createSim({ seed: 5, storage });
  check("it is saved", Object.keys(LICENCES).every((id) => reopened.hasLicence(id)) && reopened.getSealsOpen() === SEALS.length && reopened.state.persistentUpgrades.vitality === PERMANENT_UPGRADES.vitality.costs.length);

  sim.returnToMainMenu();
  sim.setSeal(2);
  sim.beginRun();
  check("the wipe code is taken", type(sim, "resetall") === true);
  check("no licence is owned", Object.keys(LICENCES).every((id) => !sim.hasLicence(id)));
  check("no calibration is held", Object.keys(PERMANENT_UPGRADES).every((id) => state.persistentUpgrades[id] === 0) && state.player.maxHealth === BASE_PLAYER_STATS.maxHealth);
  check("the seals are sealed and none is set", sim.getSealsOpen() === 0 && sim.v3.save.seal === 0);
  check("the Archive is blank", cards.every((id) => !sim.hasRecord(id)));
  check("marks and bests are gone", state.bankedPoints === 0 && state.bestScore === 0 && state.deepestWave === 0);
  check("the run under way carries on", state.running && state.wave === 1 && state.seal.level === 2);
  const fresh = RC.sim.createSim({ seed: 6, storage });
  check(
    "the save reads as a new one",
    fresh.state.bankedPoints === 0 && fresh.state.bestScore === 0 && fresh.state.deepestWave === 0 && fresh.v3.save.seal === 0 &&
      Object.keys(fresh.v3.save.licences).length === 0 && Object.keys(fresh.v3.save.records).length === 0 &&
      Object.values(fresh.state.persistentUpgrades).every((level) => level === 0) &&
      storage.getItem(STORAGE_KEYS.best) === "0" && JSON.parse(storage.getItem(V3_SAVE_KEY)).seal === 0,
  );
  check("and can be unlocked again", type(sim, "unlockall") && sim.getSealsOpen() === SEALS.length);
}

report("cheats");
