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
  check("there is a code for each new weapon and one for the frame", CHEATS.map((entry) => entry.sequence).join() === "lance,mortar,ironframe");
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
  check("the lance is in the second slot and in hand", state.weaponInventory.join() === "rifle,lance" && state.activeWeaponId === "lance");
  check("ready to fire", state.weaponSwapTimer === 0 && state.player.fireCooldown === 0);
  check("it is announced", banners.join() === CHEAT_COPY.override("Lance"));
  check("no licence is needed, and none is given", !sim.hasLicence("lance"));

  sim.fireActiveWeapon();
  check("the lance works", state.armament.windUp !== null);
  check("the mortar's code takes the slot over, even mid wind-up", type(sim, "mortar") && state.weaponInventory.join() === "rifle,mortar" && state.activeWeaponId === "mortar" && state.armament.windUp === null);
  sim.fireActiveWeapon();
  check("the mortar works", state.armament.shells.length === 1);
  check("typing it again makes it ready again", type(sim, "mortar") && state.weaponInventory.join() === "rifle,mortar" && sim.getMortarReadiness() === 1);

  check("v1's code takes the slot from a V3 weapon", type(sim, "boomstick") && state.weaponInventory.join() === "rifle,shotgun" && state.activeWeaponId === "shotgun");
  check("and back", type(sim, "lance") && state.weaponInventory.join() === "rifle,lance");
  check("codes are read through other typing", type(sim, "wasdxxmortar") && state.activeWeaponId === "mortar");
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

report("cheats");
