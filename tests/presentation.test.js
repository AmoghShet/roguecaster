"use strict";

// What the sim owes the game's presentation: the wave's call, a district walked into, the words a
// wave is cast with, and the sound of a menu's answers. The first game's mode has none of it.
// Run: node tests/presentation.test.js   (no dependencies; exits non-zero on any failure)

const fs = require("fs");
const path = require("path");
const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { CALL_RULES, SOUNDS, DISTRICTS, HOSTILES, WAVE_COPY } = RC.data.v3;
const { ENEMY_ARCHETYPES } = RC.data.enemies;
const { STATUS } = RC.data.copy;

const CALLS = new Set(Object.values(CALL_RULES.sounds));

function createSim(seed, classic = false) {
  const sim = RC.sim.createSim({ seed, storage: createStorage() });
  sim.v3.classic = classic;
  sim.heard = [];
  sim.calls = [];
  sim.entered = [];
  sim.said = [];
  sim.on("sfx", ({ soundId, source }) => {
    sim.heard.push(soundId);
    if (CALLS.has(soundId)) {
      sim.calls.push({ wave: sim.state.wave, soundId, source });
    }
  });
  sim.on("districtEntered", ({ district }) => sim.entered.push(district.id));
  sim.on("status", ({ text }) => sim.said.push(text));
  return sim;
}

function reach(sim, wave) {
  for (let guard = 0; guard < 6000 && sim.state.wave < wave; guard += 1) {
    sim.step();
  }
}

// The wave on the floor is broken, and the refit that follows is left open.
function clearWave(sim) {
  const state = sim.state;
  for (let guard = 0; guard < 6000 && !state.awaitingBuffPick && state.running; guard += 1) {
    for (const enemy of [...state.enemies]) {
      sim.applyAuxDamage(enemy, 1e6);
    }
    state.player.health = state.player.maxHealth;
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

// The wave that is on the floor, or the next to land: left standing for `seconds` with the frame
// unhurt, then cleared.
function playWave(sim, seconds) {
  const state = sim.state;
  for (let guard = 0; guard < 6000 && state.enemies.length === 0 && !state.boss && !state.awaited; guard += 1) {
    state.player.health = state.player.maxHealth;
    sim.step();
  }
  for (let i = 0; i < seconds * 60; i += 1) {
    state.player.health = state.player.maxHealth;
    sim.step();
  }
  clearWave(sim);
}

function skipRefit(sim) {
  if (sim.state.overlayMode === "directive") {
    sim.acknowledgeDirective();
  }
  sim.skipBuffDraft();
}

// ---- The call's rules name real chassis and real sounds.
{
  const chassis = new Set([...Object.keys(ENEMY_ARCHETYPES), ...Object.keys(HOSTILES)]);
  for (const [type, soundId] of Object.entries(CALL_RULES.sounds)) {
    check(`the call's chassis "${type}" is one the game has`, chassis.has(type));
    check(`the call "${soundId}" is a sound the game has`, Boolean(SOUNDS[soundId]));
    check(`the call "${soundId}" has its file`, fs.existsSync(path.join(__dirname, "..", SOUNDS[soundId].src)));
  }
  check("a Shade has no call: it stalks", !CALL_RULES.sounds.shade);
  check("a Mite has no call: it is one of a swarm", !CALL_RULES.sounds.mite);
}

// ---- One call a wave, from a hostile that can see the frame, and none in the first game's mode.
{
  const sim = createSim(21);
  sim.beginRun();
  for (let wave = 1; wave <= 7; wave += 1) {
    const state = sim.state;
    const before = sim.calls.length;
    reach(sim, wave);
    for (let guard = 0; guard < 6000 && state.enemies.length === 0 && !state.boss && !state.awaited; guard += 1) {
      state.player.health = state.player.maxHealth;
      sim.step();
    }
    let seen = null;
    for (let i = 0; i < 900 && state.running; i += 1) {
      state.player.health = state.player.maxHealth;
      const had = sim.calls.length;
      sim.step();
      if (sim.calls.length > had && !seen) {
        const { source } = sim.calls[sim.calls.length - 1];
        seen = {
          away: Math.hypot(source.x - state.player.x, source.y - state.player.y),
          clear: sim.hasClearPath(source.x, source.y, state.player.x, state.player.y),
        };
      }
    }
    const given = sim.calls.length - before;
    const capstone = Boolean(state.boss || state.awaited || sim.capstoneAt(wave));
    check(`wave ${wave}: at most one call`, given <= 1, `${given} calls`);
    if (!capstone) {
      check(`wave ${wave}: a call is given within fifteen seconds of the wave landing round a frame that stands still`, given === 1);
    } else {
      check(`wave ${wave}: a capstone's wave has no call`, given === 0);
    }
    if (seen) {
      check(`wave ${wave}: the caller was within reach`, seen.away <= CALL_RULES.within + 0.5, `${seen.away.toFixed(1)} cells`);
      check(`wave ${wave}: the caller had a clear line to the frame`, seen.clear);
    }
    clearWave(sim);
    skipRefit(sim);
  }
  check("a call is one of the calls' sounds, placed where its hostile stands", sim.calls.every((call) => call.source && CALLS.has(call.soundId)));

  const classic = createSim(21, true);
  classic.beginRun();
  for (let wave = 1; wave <= 4; wave += 1) {
    playWave(classic, 6);
    skipRefit(classic);
  }
  check("the first game's mode has no call", classic.calls.length === 0);
}

// ---- A district is told the first time the frame crosses into it, and only then.
{
  const sim = createSim(21);
  sim.beginRun();
  const state = sim.state;
  sim.step();
  check("the district a descent begins in is stood in, not crossed into", sim.entered.length === 0 && state.entered.size === 1);
  for (let wave = 1; wave <= 6; wave += 1) {
    playWave(sim, 0);
    if (wave < 6) {
      skipRefit(sim);
    }
  }
  check("nothing is told while the frame stays in the Foundry", sim.entered.length === 0, sim.entered.join());
  skipRefit(sim);
  reach(sim, 7);
  const zone = DISTRICTS.findIndex((district) => district.id === "quenchHall");
  const cells = state.floorCells.filter((cell) => state.zones[cell.y * state.mapWidth + cell.x] === zone);
  check("Quench Hall is on the map by wave 7", cells.length > 0);
  const stand = (cell) => {
    state.player.x = cell.x + 0.5;
    state.player.y = cell.y + 0.5;
    state.player.health = state.player.maxHealth;
    sim.step();
  };
  const back = state.floorCells.find((cell) => state.zones[cell.y * state.mapWidth + cell.x] === 0);
  stand(cells[0]);
  check("walking into Quench Hall is told", sim.entered.join() === "quenchHall", sim.entered.join());
  stand(back);
  stand(cells[Math.min(5, cells.length - 1)]);
  check("walking into it again is not", sim.entered.join() === "quenchHall", sim.entered.join());
  sim.returnToMainMenu();
  sim.beginRun();
  sim.step();
  check("a new descent has entered nothing", sim.state.entered.size === 1 && sim.entered.join() === "quenchHall");
}

// ---- The words a wave is cast with: no tuning figure in this game, the first game's own in its mode.
{
  const cast = (said) => said.filter((text) => /hostiles? (is|are) live|is live/.test(text));
  const sim = createSim(11);
  sim.beginRun();
  for (let wave = 1; wave <= 4; wave += 1) {
    playWave(sim, 0);
    skipRefit(sim);
  }
  const lines = cast(sim.said);
  check("each wave is cast with a line", lines.length >= 4, `${lines.length} lines`);
  check("no line speaks the wave's threat", lines.every((text) => !/Threat/.test(text)), lines.find((text) => /Threat/.test(text)));
  check("no line speaks the ground's size in cells", lines.every((text) => !/\d+x\d+/.test(text)), lines.find((text) => /\d+x\d+/.test(text)));
  check("the first wave's line says how many hostiles are live", /^Ground is hot\. \d+ hostiles? (is|are) live\./.test(lines[0]), lines[0]);
  check("a later wave's line names the wave and its hostiles", /^Wave 2: \d+ hostiles? (is|are) live\./.test(lines[1]), lines[1]);
  check("one hostile is 'is', not 'are'", WAVE_COPY.cast(3, 1, false, "", "") === "Wave 3: 1 hostile is live.");
  check("ground that widened is said without its size", WAVE_COPY.cast(3, 9, true, "", "") === "Wave 3: 9 hostiles are live. Cast-space widened.");
  check(
    "the first game's clauses follow unchanged",
    WAVE_COPY.cast(4, 9, false, STATUS.eliteSummary([{ eliteLabel: "Armored", typeLabel: "Brute" }]), STATUS.firstContactSummary(["Relay"])) ===
      "Wave 4: 9 hostiles are live. Elite pressure from Armored Brute. First sighting: Relay.",
  );

  const classic = createSim(11, true);
  classic.beginRun();
  for (let wave = 1; wave <= 3; wave += 1) {
    playWave(classic, 0);
    skipRefit(classic);
  }
  check("the first game's mode still speaks the first game's lines", cast(classic.said).some((text) => /Threat \d/.test(text)));
}

// ---- A menu's answers: this game's own sounds, and the first game's one click in its mode.
{
  for (const soundId of ["uiMove", "uiConfirm", "uiBack", "uiPurchase", "uiRefuse", "frameStrain1", "frameStrain2", "frameStrain3"]) {
    check(`"${soundId}" is a sound the game has, with its file`, Boolean(SOUNDS[soundId]) && fs.existsSync(path.join(__dirname, "..", SOUNDS[soundId].src)));
  }
  check("the refusal is the quietest answer a press can get", SOUNDS.uiRefuse.volume < Math.min(SOUNDS.uiConfirm.volume, SOUNDS.uiBack.volume, SOUNDS.uiPurchase.volume));

  const sim = createSim(5);
  sim.playMenuSfx("uiConfirm");
  const classic = createSim(5, true);
  classic.playMenuSfx("uiConfirm");
  check("a menu's answer is this game's own sound", sim.heard.join() === "uiConfirm");
  check("and the first game's click in its mode", classic.heard.join() === "moduleSelect");

  const buyer = createSim(5);
  buyer.state.bankedPoints = 1e6;
  const [id] = Object.keys(RC.data.upgrades.PERMANENT_UPGRADES);
  buyer.heard.length = 0;
  buyer.purchaseUpgrade(id);
  check("a purchase has the purchase's sound", buyer.heard.includes("uiPurchase") && !buyer.heard.includes("moduleSelect"), buyer.heard.join());

  const refitter = createSim(5);
  refitter.beginRun();
  playWave(refitter, 0);
  refitter.heard.length = 0;
  refitter.chooseOfferedBuff(refitter.state.intermissionChoices[0].offerId, "card");
  check("priming a card has the confirm's sound", refitter.heard.includes("uiConfirm") && !refitter.heard.includes("moduleSelect"), refitter.heard.join());
}

report("presentation");
