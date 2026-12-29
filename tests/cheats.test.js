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
  check("there is a code for each new weapon, the frame, the view, and the save", CHEATS.map((entry) => entry.sequence).join() === "lance,mortar,katana,payday,ironframe,rapidfire,overhead,grenades,arrestor,ramrod,sighter,shade,mites,purge,warp,demo,nofog,breach,siege,gunline,hunt,swarm,mixed,unlockall,tutorial,resetall,themill,theswarf,opengate");
  check("none is longer than the typed buffer, digits and all", CHEATS.every((entry) => entry.sequence.length + (entry.digits || 0) <= MAX_CHEAT_SEQUENCE_LENGTH));
  check("no code is part of another", all.every((a) => all.every((b) => a === b || !b.includes(a))));
  // The keys a descent is played on (js/main.js): move, turn, call, grenades, knife, view, and
  // the two weapons. Each is also a letter or digit typed into the code buffer, so a code made
  // of nothing else would sooner or later be typed by play itself.
  const playKeys = new Set([..."wasdqerfgvc12"]);
  const typedByPlay = [...CHEAT_CODES, ...CHEATS].filter((entry) => [...entry.sequence].every((letter) => playKeys.has(letter)));
  check("none can be typed on the keys a descent is played on", typedByPlay.length === 0, typedByPlay.map((entry) => entry.sequence).join());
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
  sim.damagePlayer(10, null, "slagFloor");
  check("a frame is mortal to begin with", !state.invincible && player.health === player.maxHealth - 10 && hurt.length === 1);
  check("the code is taken", type(sim, "ironframe") === true && state.invincible === true);
  const health = player.health;
  sim.damagePlayer(9999, null, "slagFloor");
  check("nothing hurts it", player.health === health && state.running && hurt.length === 1);
  // A whole wave left to do its worst.
  for (let i = 0; i < 60 * 40; i += 1) {
    sim.step();
  }
  check("it stands through a wave", state.running && player.health >= health && hurt.length === 1);
  check("typed again, it is lifted", type(sim, "ironframe") === true && state.invincible === false);
  sim.damagePlayer(5, null, "slagFloor");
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

// 4c. Rapid fire
{
  const { CHEAT_CYCLE } = RC.data.v3;
  const sim = startRun();
  const state = sim.state;
  const built = { rifle: sim.getWeaponCycleTime("rifle"), shotgun: sim.getWeaponCycleTime("shotgun"), lance: sim.getWeaponCycleTime("lance") };
  check("the code is taken", type(sim, "rapidfire") === true && state.rapidFire === true);
  check(
    "every weapon cycles four times as fast",
    CHEAT_CYCLE === 0.25 && ["rifle", "shotgun", "lance"].every((id) => Math.abs(sim.getWeaponCycleTime(id) - built[id] * CHEAT_CYCLE) < 1e-9),
  );
  let shots = 0;
  sim.on("shotFired", () => {
    shots += 1;
  });
  state.invincible = true;
  for (let i = 0; i < 60; i += 1) {
    state.player.fireCooldown = Math.max(0, state.player.fireCooldown);
    sim.fireActiveWeapon();
    sim.step();
  }
  check("and does: the rifle fires ten times or more in a second", shots >= 10, `${shots} shots`);
  for (let i = 0; i < 30; i += 1) {
    sim.step();
  }
  check("it lasts: the frame's stats are worked out again every tick", Math.abs(state.player.fireRate - built.rifle * CHEAT_CYCLE) < 1e-9);
  check("typed again, it is lifted", type(sim, "rapidfire") === true && state.rapidFire === false && Math.abs(sim.getWeaponCycleTime("rifle") - built.rifle) < 1e-9);
  type(sim, "rapidfire");
  sim.beginRun();
  check("it ends with the run", sim.state.rapidFire === false && Math.abs(sim.getWeaponCycleTime("rifle") - built.rifle) < 1e-9);
}

// 4d. Beginning at a wave
{
  const { DISTRICTS, CHEAT_COPY: COPY } = RC.data.v3;
  const sim = startRun(7);
  const state = sim.state;
  const statuses = [];
  sim.on("status", ({ text }) => statuses.push(text));
  check("the letters alone are not the code", type(sim, "warp") === false && state.wave === 1);
  check("nor with one digit", type(sim, "1") === false && state.wave === 1);
  check("with two, it is", type(sim, "2") === true);
  check("a new descent is under way, at the refit before that wave", state.running && state.wave === 11 && state.time === 0 && state.awaitingBuffPick && state.arrival.refits === 3);
  check("and says so", statuses[statuses.length - 1] === COPY.waveStatus(12));
  check("the frame is as any descent starts", state.weaponInventory.join() === "rifle" && Object.values(state.runBuffs).every((entry) => entry === null) && state.score === 0 && state.kills === 0);
  sim.skipBuffDraft();
  sim.skipBuffDraft();
  sim.acknowledgeDirective();
  sim.skipBuffDraft();
  check("three refits later its wave is drawn up", state.wave === 12 && !state.awaitingBuffPick && state.enemies.length + state.arriving.hostiles.length > 8, `${state.enemies.length + state.arriving.hostiles.length} hostiles`);
  check("with what wave 12 schedules", state.enemies.some((enemy) => enemy.type === "arrestor"));
  const open = DISTRICTS.filter((district) => district.wave && district.wave <= 12);
  const zonesOpen = new Set(state.zones);
  check("the ground is as deep as the wave: every district due by then is open", open.length === 2 && open.every((district) => zonesOpen.has(DISTRICTS.indexOf(district))));
  check("and the annexes due by then are cast", state.growth.blocks.length > 0, `${state.growth.blocks.length} annexes`);
  check("the frame stands on floor", sim.canOccupyPoint(state.player.x, state.player.y, RC.data.constants.PLAYER_RADIUS));
  check("the save's deepest wave does not follow a code", state.deepestWave === 1);

  // The same ground as a descent that fought its way there. A boss's ground is kept with the
  // annexes (sim/grounds.js); which hidden boss a descent has is its own draw, and a descent
  // has no ground for a capstone whose wave it began past.
  const annexesOf = (each) => each.growth.blocks.filter((block) => !block.ground).length;
  const capstoneGroundsOf = (each) => each.growth.blocks.filter((block) => block.ground && RC.data.bosses.BOSSES[block.ground].wave >= 12).map((block) => block.ground).join();
  const fought = startRun(7);
  fought.state.invincible = true;
  for (let i = 0; i < 60 * 600 && fought.state.wave < 12; i += 1) {
    fought.state.invincible = true;
    type(fought, "purge");
    for (let n = 0; n < 400 && !fought.state.awaitingBuffPick; n += 1) {
      // A capstone waits for the frame to walk in, and its wave is over when it is dead.
      if (fought.state.awaited) {
        fought.enterGate();
      }
      if (fought.state.boss) {
        fought.state.boss.health = 0;
      }
      fought.step();
    }
    fought.skipBuffDraft();
  }
  check(
    "the same districts and as many annexes as a descent that fought its way to that wave",
    fought.state.wave === 12 && fought.state.arenaStages[fought.state.arenaStageIndex].district === state.arenaStages[state.arenaStageIndex].district &&
      annexesOf(fought.state) === annexesOf(state) && capstoneGroundsOf(fought.state) === capstoneGroundsOf(state),
    `fought ${annexesOf(fought.state)} annexes, begun ${annexesOf(state)}`,
  );

  type(sim, "ironframe");
  type(sim, "payday");
  const marks = state.bankedPoints;
  check("typed in a descent, it gives that one up", type(sim, "warp03") === true && state.wave === 2 && state.awaitingBuffPick && state.invincible === false);
  check("keeping the save", state.bankedPoints === marks);
  sim.skipBuffDraft();
  sim.skipBuffDraft();
  sim.acknowledgeDirective();
  sim.skipBuffDraft();
  for (let i = 0; i < 60 * 8; i += 1) {
    state.invincible = true;
    sim.step();
  }
  check("the wave plays", state.running && state.wave === 3 && state.enemies.length > 0);
  check("warp00 is not a wave: it is turned down in words", type(sim, "warp00") === true && state.wave === 3 && statuses[statuses.length - 1] === COPY.noWave);
  check("warp01 is the start: wave 1 on the floor, no refits first", type(sim, "warp01") === true && state.wave === 1 && state.arenaStageIndex === 0 && !state.awaitingBuffPick);
  type(sim, "warp09");
  sim.beginRun();
  check("a descent begun the usual way afterwards starts at wave 1", state.wave === 1 && state.arenaStageIndex === 0 && sim.v3.startAt === null && !state.awaitingBuffPick);
  check("the deepest a code reaches is wave 99", type(sim, "warp99") === true && state.wave === 98 && state.awaitingBuffPick);
  sim.skipBuffDraft();
  sim.skipBuffDraft();
  sim.acknowledgeDirective();
  sim.skipBuffDraft();
  check("which is drawn up like any other", state.wave === 99 && state.enemies.length + state.arriving.hostiles.length > 0);
  check("a wave that is not a whole number at least 1 is an error", [0, 1.5, -2, NaN].every((wave) => { try { sim.beginRunAt(wave); } catch { return true; } return false; }));
  check("digits typed through other codes do not break them", type(sim, "12lance") === true && type(sim, "iron1frame") === false && state.invincible === false);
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
  check("a new save owns nothing", Object.keys(LICENCES).every((id) => !sim.hasLicence(id)) && sim.getSealsOpen() === 0 && state.player.maxHealth === BASE_PLAYER_STATS.maxHealth + RC.data.v3.TUNE.frameHealth);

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
  check("no calibration is held", Object.keys(PERMANENT_UPGRADES).every((id) => state.persistentUpgrades[id] === 0) && state.player.maxHealth === BASE_PLAYER_STATS.maxHealth + RC.data.v3.TUNE.frameHealth);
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

// The save wiped: the view's licence goes, and the view goes back with it
{
  const sim = RC.sim.createSim({ seed: 4, storage: createStorage() });
  sim.v3.castIn = 0;
  sim.beginRun();
  sim.v3.save.licences.relaySight = true;
  sim.setOverhead(true);
  type(sim, "resetall");
  check("resetall takes the view back to the frame's own, with the license that allowed another", sim.overhead === false && sim.ownsOverhead() === false && sim.state.viewSwitch === null);
  type(sim, "unlockall");
  check("unlockall opens the view's license with the rest", sim.ownsOverhead() === true);
}

report("cheats");
