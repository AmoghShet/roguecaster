"use strict";

// First-time notes (V3): each said once per save, at the moment the thing first appears.
// Run: node tests/notes.test.js   (no dependencies; exits non-zero on any failure)

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { FIRST_NOTES, FIRST_GUIDES, FIRST_NOTE_RULES, FIRST_PROMPTS, ARMAMENTS, GRENADE_RULES, PAD_COPY, MUSTER_COPY } = RC.data.v3;
const { CONTROLS } = RC.data.copy;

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

// 1. The words
{
  const texts = (note) => (typeof note === "string" ? [note] : Object.values(note));
  const all = [...Object.values(FIRST_NOTES), ...Object.entries(FIRST_GUIDES).map(([, guide]) => guide)].flatMap(texts);
  check("every note is a few whole sentences", all.every((text) => typeof text === "string" && text.length > 40 && text.length < 290 && /[.]$/.test(text)));
  // The game's own words for things a new player has not met yet.
  const unexplained = /\b(the frame|descent|hostiles?|the Relay|lane|bias|stamp)\b/i;
  check("none leans on the game's own words for things", all.every((text) => !unexplained.test(text)), all.filter((text) => unexplained.test(text)).join(" | "));
  check("a note that names controls has words for keys, for touch and for a controller", ["keys", "touch", "pad"].every((controls) => typeof FIRST_NOTES.grenade[controls] === "string"));
  check("every armament has a note", Object.keys(ARMAMENTS).every((id) => typeof FIRST_NOTES[`weapon:${id}`] === "string"));
  check("a refit's guide says what to do before a card is chosen", FIRST_NOTE_RULES.refits.every((id) => typeof FIRST_GUIDES[id].pick === "string"));
  check("and the first one goes on to the sockets", typeof FIRST_GUIDES.sockets.seat === "string" && /socket/.test(FIRST_GUIDES.sockets.seat) && /module/.test(FIRST_GUIDES.sockets.pick));
  const labels = (list) => list.map((binding) => binding.label);
  check("every prompt is a control on the Controls screen, for keys and for touch", FIRST_PROMPTS.every(({ binding }) => labels(CONTROLS.bindings).includes(binding) && labels(CONTROLS.touchBindings).includes(binding)));
  const makes = Object.values(PAD_COPY.names);
  check("and for a controller of either make", makes.length === 2 && makes.every((names) => FIRST_PROMPTS.every(({ binding }) => labels(PAD_COPY.bindings(names)).includes(binding))));
  check("a controller's bindings are the keys' own, by label and in order", makes.every((names) => labels(PAD_COPY.bindings(names)).join() === labels(CONTROLS.bindings).join()));
  check("the countdown can be called in every kind of controls' words", typeof MUSTER_COPY.calls.keys === "string" && typeof MUSTER_COPY.calls.touch === "string" && makes.every((names) => MUSTER_COPY.calls.pad(names).includes(names.left)));
}

// 2. Classic
{
  const storage = createStorage();
  const sim = createSim(3, storage);
  sim.v3.classic = true;
  toWave(sim, 3);
  sim.spawnPickup(sim.state.player.x, sim.state.player.y + 0.4, "barrier");
  sim.step();
  check("classic: nothing is said, prompted or kept", sim.said.length === 0 && sim.state.notes.prompt === null && sim.state.notes.refit === null && Object.keys(sim.v3.save.told).length === 0);
}

// 3. The first wave's prompts
{
  const storage = createStorage();
  const sim = createSim(4, storage);
  sim.beginRun();
  const state = sim.state;
  const { notes, player } = state;
  check("a new save's first wave prompts for moving", notes.prompt === "move");
  sim.step();
  check("and goes on prompting until the frame has moved", notes.prompt === "move");
  const free = state.floorCells.find((cell) => Math.hypot(cell.x + 0.5 - player.x, cell.y + 0.5 - player.y) > 2);
  player.x = free.x + 0.5;
  player.y = free.y + 0.5;
  sim.step();
  check("then for firing", notes.prompt === "fire" && sim.isTold("prompt:move"));
  player.fireCooldown = 0;
  sim.fireActiveWeapon();
  check("then for the knife", notes.prompt === "melee" && sim.isTold("prompt:fire"));
  player.meleeCooldown = 0;
  sim.performMelee();
  check("and then for nothing", notes.prompt === null && sim.isTold("prompt:melee"));

  // Dying in the first wave and starting again: what was done is not prompted for twice.
  const half = createStorage();
  const first = createSim(5, half);
  first.beginRun();
  first.state.player.fireCooldown = 0;
  first.fireActiveWeapon();
  check("a control used out of turn is counted", first.isTold("prompt:fire") && first.state.notes.prompt === "move");
  const again = createSim(6, half);
  again.beginRun();
  const moved = again.state.floorCells.find((cell) => Math.hypot(cell.x + 0.5 - again.state.player.x, cell.y + 0.5 - again.state.player.y) > 2);
  again.state.player.x = moved.x + 0.5;
  again.state.player.y = moved.y + 0.5;
  again.step();
  check("and is skipped on the next descent", again.state.notes.prompt === "melee");
  toWave(again, 2);
  check("the second wave prompts for nothing", again.state.notes.prompt === null);
  const veteran = createSim(7, half);
  veteran.beginRun();
  check("a save that has cleared the first wave is not prompted again", veteran.isTold("prompts") && veteran.state.notes.prompt === null);
  veteran.forgetTold();
  veteran.returnToMainMenu();
  veteran.beginRun();
  check("unless it is made to forget", veteran.state.notes.prompt === "move");
}

// 4. The refit and the directive
{
  const storage = createStorage();
  const sim = createSim(8, storage, ["wagers", "twist:blackout"]);
  sim.beginRun();
  const state = sim.state;
  clearWave(sim);
  check("the first refit explains modules and sockets", state.notes.refit === "sockets" && sim.isTold("note:sockets"));
  check("which is not said on the status line", !sim.said.includes("sockets"));
  sim.skipBuffDraft();
  check("and it is gone when the wave starts", state.notes.refit === null);
  clearWave(sim);
  // One guide a refit, in the rules' order, each only at a refit it applies to.
  const guides = [];
  let directiveAt = null;
  let extraDirectives = 0;
  let misplaced = 0;
  while (state.wave < 26) {
    const guide = state.notes.refit;
    if (guide) {
      guides.push(guide);
      misplaced += guide === "wager" && !state.refit.offer ? 1 : 0;
      misplaced += guide === "armamentOffer" && !state.intermissionChoices.some((offer) => offer.kind === "armament") ? 1 : 0;
    }
    if (state.twists.next.length) {
      directiveAt === null ? (directiveAt = state.notes.directive) : (extraDirectives += state.notes.directive === null ? 0 : 1);
    } else if (state.notes.directive !== null) {
      extraDirectives += 1;
    }
    sim.skipBuffDraft();
    clearWave(sim);
  }
  check("the refits after it explain the rest, one a refit", ["variants", "wager"].every((id) => guides.includes(id)), guides.join());
  check("each once", new Set(guides).size === guides.length && !guides.includes("sockets"), guides.join());
  check("a guide about a card is shown only at a refit that has the card", misplaced === 0);
  check("the first directive carries its guide", directiveAt === "directive");
  check("later ones carry none", extraDirectives === 0);
  const later = createSim(9, storage, ["wagers", "twist:blackout"]);
  later.beginRun();
  clearWave(later);
  check("a later run on the same save is shown nothing again", later.state.notes.refit === null);
}

// 5. In the run
{
  const storage = createStorage();
  const sim = createSim(10, storage, ["grenades", "katana"]);
  sim.beginRun();
  const state = sim.state;
  const { player } = state;
  sim.step();
  check("nothing is said for the tool the wave set down out of sight", state.pickups.length > 0 && sim.said.length === 0);
  const inSight = (from) => state.floorCells.find((cell) => {
    const away = Math.hypot(cell.x + 0.5 - from.x, cell.y + 0.5 - from.y);
    return away > 1.5 && away < 4 && sim.hasClearPath(from.x, from.y, cell.x + 0.5, cell.y + 0.5);
  });
  const near = inSight(player);
  sim.spawnPickup(near.x + 0.5, near.y + 0.5, "barrier");
  sim.step();
  sim.step();
  check("the first field tool in plain sight is explained, once", sim.said.join() === "fieldTool");
  toWave(sim, GRENADE_RULES.fromWave);
  for (let i = 0; i < GRENADE_RULES.killsPer; i += 1) {
    const enemy = sim.createEnemy("scout", player.x + 30, player.y, 1);
    state.enemies.push(enemy);
    sim.applyAuxDamage(enemy, 1e6);
  }
  check("the first grenade earned is explained", sim.said.filter((id) => id === "grenade").length === 1);
  // Its wave is a capstone's: the district is told of once that is dead (sim/districts.js).
  toWave(sim, 6);
  check("the first district to open is explained", sim.said.filter((id) => id === "district").length === 1);
  sim.rigArmament("katana");
  check("an armament is not explained at the refit it is rigged at", !sim.said.includes("weapon:katana"));
  toWave(sim, 7);
  check("but as the next wave starts", sim.said.filter((id) => id === "weapon:katana").length === 1);
  toWave(sim, 8);
  check("the first annex is explained", sim.said.filter((id) => id === "annex").length === 1);
  toWave(sim, 11);
  const slag = state.floorCells.find((cell) => sim.isSlagCell(cell.x, cell.y));
  player.x = slag.x + 0.5;
  player.y = slag.y + 0.5;
  sim.step();
  check("the first step into slag is explained", sim.said.filter((id) => id === "slag").length === 1);
  toWave(sim, 16);
  check("each was said once", new Set(sim.said).size === sim.said.length, sim.said.join());
  check("and every one has words", sim.said.every((id) => FIRST_NOTES[id]));

  const later = createSim(11, storage, ["grenades", "katana"]);
  later.beginRun();
  later.spawnPickup(later.state.player.x, later.state.player.y + 0.4, "barrier");
  later.rigArmament("katana");
  toWave(later, 6);
  check("a later descent on the same save is told none of it again", later.said.length === 0, later.said.join());
}

report("notes");
