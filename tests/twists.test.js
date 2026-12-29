"use strict";

// Wave twists (V3): which wave gets one, what each does, what it pays.
// Run: node tests/twists.test.js   (no dependencies; exits non-zero on any failure)
//
// v1 has no twists, so there is no v1 side to compare with. The first block checks the other
// direction: on a save that owns none, nothing here ever happens.

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { STEP } = RC.sim;
const { TWISTS, TWIST_RULES, HUNTER_RULES, LICENCES, FIRST_NOTES } = RC.data.v3;
const { BASE_PLAYER_STATS } = RC.data.constants;
const IDS = Object.keys(TWISTS);

function createSim(seed, owned = IDS) {
  const sim = RC.sim.createSim({ seed, storage: createStorage() });
  // Hostiles at once: the wait while a wave is cast in is tests/arrivals.test.js's business.
  sim.v3.castIn = 0;
  for (const id of owned) {
    sim.v3.save.licences[`twist:${id}`] = true;
  }
  return sim;
}

function steps(sim, seconds) {
  for (let i = 0; i < Math.round(seconds / STEP); i += 1) {
    sim.state.player.health = sim.state.player.maxHealth;
    sim.step();
  }
}

// Kills whatever is left and waits for the wave to be called cleared.
function clearWave(sim) {
  const state = sim.state;
  for (let guard = 0; guard < 400 && !state.awaitingBuffPick; guard += 1) {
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

// Through the directive (if any) and the refit, into the next wave. `force` replaces the draw.
function nextWave(sim, force = null) {
  if (force) {
    sim.state.twists.next = force;
  }
  sim.acknowledgeDirective();
  sim.skipBuffDraft();
}

// A run standing at the start of `wave` with `force` in force.
function runAt(wave, force, seed = 9) {
  const sim = createSim(seed);
  sim.beginRun();
  while (sim.state.wave < wave - 1) {
    clearWave(sim);
    nextWave(sim, []);
  }
  clearWave(sim);
  nextWave(sim, force);
  return sim;
}

function park(sim, x, y, health = 500, type = "brute") {
  const enemy = sim.createEnemy(type, x, y, sim.state.wave);
  enemy.speed = 1e-6;
  enemy.health = enemy.maxHealth = health;
  sim.state.enemies.push(enemy);
  return enemy;
}

// 1. A save that owns no twist never sees one, but for the Hunter on its own waves (block 9)
{
  const sim = createSim(3, []);
  sim.beginRun();
  let seen = false;
  for (let wave = 1; wave <= 14; wave += 1) {
    clearWave(sim);
    const hunted = sim.isHunterWave(wave + 1);
    seen = seen || (!hunted && (sim.state.overlayMode !== "intermission" || sim.state.twists.next.length > 0)) || (!sim.isHunterWave(wave) && sim.state.twists.paid !== 0);
    nextWave(sim);
    seen = seen || (!hunted && sim.state.twists.active.length > 0) || sim.state.groundEffects.length > 0;
  }
  check("no licence, no twist but the Hunter on its own wave, in fourteen waves", !seen);
}

// 2. When they come, with every twist owned
{
  const sim = createSim(4);
  sim.beginRun();
  const byWave = {};
  let early = false;
  let repeated = false;
  let shownFirst = true;
  let previous = [];
  for (let wave = 1; wave <= 18; wave += 1) {
    clearWave(sim);
    const planned = [...sim.state.twists.next];
    if (wave + 1 < TWIST_RULES.firstWave) {
      early = early || planned.length > 0 || sim.state.overlayMode !== "intermission";
    } else {
      // A wave with a directive shows it first; one without goes straight to the refit.
      shownFirst = shownFirst && sim.state.overlayMode === (planned.length ? "directive" : "intermission");
      sim.acknowledgeDirective();
      shownFirst = shownFirst && sim.state.overlayMode === "intermission";
    }
    repeated = repeated || planned.some((id) => previous.includes(id));
    previous = planned;
    nextWave(sim);
    byWave[sim.state.wave] = [...sim.state.twists.active];
  }
  check(`none before wave ${TWIST_RULES.firstWave}`, !early);
  check("the directive is shown before the refit", shownFirst);
  check("at most one twist a wave before they stack", [7, 8, 9, 10, 11, 12, 13, 14].every((wave) => byWave[wave].length <= 1), JSON.stringify(byWave));
  check("a capstone's wave carries none", byWave[10].length === 0 && byWave[15].length === 0);
  check(`one or two, different, from wave ${TWIST_RULES.stackFromWave}`, [16, 17, 18].every((wave) => byWave[wave].length >= 1 && byWave[wave].length <= 2 && new Set(byWave[wave]).size === byWave[wave].length), JSON.stringify(byWave));
  check("never the same twist two waves running", !repeated);

  // How often, over many seeds.
  let withOne = 0;
  let waves = 0;
  let threeRunning = false;
  let stackedBare = 0;
  let stackedTwo = 0;
  const turnedUp = new Set();
  for (let seed = 1; seed <= 30; seed += 1) {
    const many = createSim(seed);
    many.beginRun();
    let run = 0;
    for (let wave = 1; wave <= 18; wave += 1) {
      clearWave(many);
      nextWave(many);
      const active = many.state.twists.active;
      active.forEach((id) => turnedUp.add(id));
      // A capstone's wave carries no directive, and so ends a run of them (sim/bosses.js).
      if (many.capstoneAt(many.state.wave)) {
        run = 0;
        continue;
      }
      if (many.state.wave >= TWIST_RULES.firstWave && many.state.wave < TWIST_RULES.stackFromWave) {
        waves += 1;
        withOne += active.length ? 1 : 0;
        run = active.length ? run + 1 : 0;
        threeRunning = threeRunning || run > TWIST_RULES.maxRun;
      } else if (many.state.wave >= TWIST_RULES.stackFromWave) {
        stackedBare += active.length === 0 ? 1 : 0;
        stackedTwo += active.length === 2 ? 1 : 0;
      }
    }
  }
  check("before they stack, about half the waves have a directive", withOne / waves > 0.4 && withOne / waves < 0.62, `${withOne} of ${waves}`);
  check("and never three waves running", !threeRunning && TWIST_RULES.maxRun === 2);
  check("once they stack, every wave has one and some have two", stackedBare === 0 && stackedTwo > 20 && stackedTwo < 90, `${stackedTwo} of 90 with two`);
  check("every twist turned up", IDS.every((id) => turnedUp.has(id)));
  const again = createSim(4);
  again.beginRun();
  for (let wave = 1; wave <= 8; wave += 1) {
    clearWave(again);
    nextWave(again);
  }
  check("the same seed draws the same twists", JSON.stringify(again.state.twists.active) === JSON.stringify(byWave[9]));
}

// 3. Pay
{
  const sim = runAt(7, ["blackout"]);
  const state = sim.state;
  check("blackout is in force and changes no rule", state.twists.active.join() === "blackout" && state.groundEffects.length === 0);
  const before = state.bankedPoints;
  clearWave(sim);
  const earned = state.bankedPoints - before - state.twists.paid;
  check("it pays its share of the wave's marks", earned > 0 && state.twists.paid === Math.round(earned * TWISTS.blackout.pay), `${earned} earned, ${state.twists.paid} added`);

  const both = runAt(7, ["blackout", "hunter"]);
  const start = both.state.bankedPoints;
  clearWave(both);
  const made = both.state.bankedPoints - start - both.state.twists.paid;
  check("two twists add their shares", both.state.twists.paid === Math.round(made * (TWISTS.blackout.pay + TWISTS.hunter.pay)), `${made} earned, ${both.state.twists.paid} added`);

  const lost = runAt(7, ["blackout"]);
  for (const enemy of [...lost.state.enemies].slice(0, 3)) {
    lost.applyAuxDamage(enemy, 1e6);
  }
  const held = lost.state.bankedPoints;
  lost.damagePlayer(1e6, null, "slagFloor");
  check("a death pays nothing extra", !lost.state.running && lost.state.bankedPoints === held);
}

// 4. Vent cycle
{
  const sim = runAt(7, ["ventCycle"]);
  const state = sim.state;
  const rules = TWISTS.ventCycle.vents;
  const vents = state.twists.vents;
  const spawn = { x: state.player.x, y: state.player.y };
  check("it places its vents", vents.length >= rules.least && vents.length <= rules.most, String(vents.length));
  check("on floor", vents.every((vent) => sim.isFloorCell(Math.floor(vent.x), Math.floor(vent.y))));
  check("clear of where the frame stands", vents.every((vent) => Math.hypot(vent.x - spawn.x, vent.y - spawn.y) >= rules.clearOfFrame - 0.71));
  check("apart from each other", vents.every((a) => vents.every((b) => a === b || Math.hypot(a.x - b.x, a.y - b.y) >= rules.spacing)));
  state.enemies = [];
  const [vent] = vents;
  const cooked = park(sim, vent.x, vent.y);
  const hits = [];
  sim.on("playerDamaged", ({ amount, source }) => hits.push({ amount, source }));
  const phases = new Set();
  for (let i = 0; i < Math.round((rules.period * 2) / STEP); i += 1) {
    state.player.health = state.player.maxHealth;
    // A capstone waits for the frame to walk in, and its wave is over when it is dead (sim/bosses.js).
    if (state.awaited) {
      sim.enterGate();
    }
    if (state.boss) {
      state.boss.health = 0;
    }
    sim.step();
    phases.add(vent.phase);
  }
  check("a vent goes cold, warns, burns", ["cold", "warn", "burn"].every((phase) => phases.has(phase)), [...phases].join(","));
  check("a hostile standing on one is burnt once a burst", cooked.health === 500 - rules.hostileDamage * 2, String(cooked.health));
  check("the frame is untouched off the vents", hits.length === 0);
  // The parked hostile would strike the frame once it stands beside it, so it is moved off to
  // where the frame started (it has to stay somewhere, or the wave is called cleared).
  cooked.x = spawn.x;
  cooked.y = spawn.y;
  state.player.x = vent.x;
  state.player.y = vent.y;
  for (let i = 0; i < Math.round(rules.period / STEP); i += 1) {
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
  check("and burnt once a burst on one", hits.length === 1 && hits[0].amount === rules.frameDamage && hits[0].source === vent, JSON.stringify(hits.map((hit) => hit.amount)));
  clearWave(sim);
  check("the vents go with the wave", state.groundEffects.length === 0 && state.twists.vents.length === 0);
}

// 5. Killbox
{
  const sim = runAt(7, ["killbox"]);
  const state = sim.state;
  const { killbox } = state.twists;
  check("a room is marked on floor, away from the frame", Boolean(killbox) && sim.isFloorCell(Math.floor(killbox.x), Math.floor(killbox.y)) && Math.hypot(killbox.x - state.player.x, killbox.y - state.player.y) >= TWISTS.killbox.clearOfFrame - 0.71);
  check("its floor is all floor, in one piece, within the radius", killbox.cells.length >= 4 && killbox.cells.every((cell) => sim.isFloorCell(cell.x, cell.y) && Math.hypot(cell.x + 0.5 - killbox.x, cell.y + 0.5 - killbox.y) <= killbox.radius));
  check("the frame starts outside it", !sim.isInKillbox());
  state.enemies = [];
  const outside = park(sim, state.player.x, state.player.y, 5);
  let before = state.bankedPoints;
  sim.applyAuxDamage(outside, 50);
  const single = state.bankedPoints - before;
  state.player.x = killbox.x;
  state.player.y = killbox.y;
  const inside = park(sim, killbox.x, killbox.y, 5);
  before = state.bankedPoints;
  sim.applyAuxDamage(inside, 50);
  check("a kill made from inside pays double", sim.isInKillbox() && single > 0 && state.bankedPoints - before === single * 2, `${single} outside, ${state.bankedPoints - before} inside`);
  clearWave(sim);
  check("the mark goes with the wave", state.twists.killbox === null);
}

// 6. Hunter
{
  const sim = runAt(7, ["hunter"]);
  const state = sim.state;
  const { hunter } = state.twists;
  check("one hostile is the hunter", Boolean(hunter) && state.enemies.filter((enemy) => enemy.hunter).length === 1 && hunter.eliteLabel === TWISTS.hunter.label);
  // Wave 7 is a Breach: the wave holds chassis of V3's, and one that is never elite is never the Hunter.
  const { getChassis } = RC.data.v3;
  const heaviest = Math.max(...state.enemies.filter((enemy) => getChassis(enemy.type).eliteMods.length).map((enemy) => getChassis(enemy.type).threatCost));
  check("it is the heaviest chassis in the wave that can be elite", getChassis(hunter.type).threatCost === heaviest);
  for (const enemy of state.enemies) {
    enemy.speed = 1e-6;
  }
  const count = state.enemies.length;
  steps(sim, TWISTS.hunter.every + 0.2);
  check("a scout joins while it lives", state.enemies.length === count + 1 && state.enemies[state.enemies.length - 1].type === "scout", `${count} -> ${state.enemies.length}`);
  const pickups = state.pickups.length;
  const where = { x: hunter.x, y: hunter.y };
  sim.applyAuxDamage(hunter, 1e6);
  check("it drops a field tool where it falls", state.pickups.length === pickups + 1 && state.pickups[state.pickups.length - 1].x === where.x && state.pickups[state.pickups.length - 1].y === where.y);
  check("which is the tool it was carrying", Boolean(hunter.carries) && state.pickups[state.pickups.length - 1].type === hunter.carries);
  const after = state.enemies.filter((enemy) => enemy.health > 0).length;
  for (const enemy of state.enemies) {
    enemy.speed = 1e-6;
  }
  steps(sim, TWISTS.hunter.every * 2 + 0.5);
  check("no more scouts once it is dead", state.enemies.length === after, `${after} -> ${state.enemies.length}`);
}

// 7. Dry cycle
{
  const sim = runAt(7, ["dryCycle"]);
  const { player } = sim.state;
  sim.step();
  check("regen is off and kills heal", player.regenRate === 0 && player.killHeal === BASE_PLAYER_STATS.killHeal + TWISTS.dryCycle.killHeal);
  clearWave(sim);
  nextWave(sim, []);
  sim.step();
  check("both are back the wave after", player.regenRate === BASE_PLAYER_STATS.regenRate && player.killHeal === BASE_PLAYER_STATS.killHeal);
}

// 8. A new run starts clean
{
  const sim = runAt(7, ["ventCycle", "killbox"]);
  sim.beginRun();
  const { twists } = sim.state;
  check("a new run carries no twist over", twists.active.length === 0 && twists.next.length === 0 && twists.killbox === null && sim.state.groundEffects.length === 0);
}

// 9. The Hunter's own waves: it comes unbidden, its directive owned or not
{
  const { firstWave, every } = HUNTER_RULES;
  const own = (wave) => wave >= firstWave && (wave - firstWave) % every === 0;
  // Past the last capstone (data/bosses.js): every fifth wave to 25 is a boss's.
  check("on wave 30 and every fifth after", firstWave === 30 && every === 5 && [30, 35, 40].every(own) && ![5, 10, 15, 20, 25, 29, 31].some(own));
  check("as its words say", TWISTS.hunter.change.includes("wave 30") && TWISTS.hunter.change.includes("fifth") && LICENCES["twist:hunter"].description.includes("wave 30") && LICENCES["twist:hunter"].description.includes("fifth"));
  check("its licence says what it still buys", LICENCES["twist:hunter"].description !== TWISTS.hunter.change && LICENCES["twist:hunter"].description.includes("other waves"));
  check("the other directives' licences read as the directive does", ["blackout", "ventCycle", "killbox", "dryCycle"].every((id) => LICENCES[`twist:${id}`].description === TWISTS[id].change));

  // No licence at all: the Hunter and nothing else, on its waves and no others.
  const bare = createSim(5, []);
  bare.beginRun();
  const said = [];
  bare.on("firstNote", ({ id }) => said.push(id));
  const seen = {};
  let shown = true;
  let paidRight = true;
  let landed = 0;
  bare.on("hunterLanded", () => {
    landed += 1;
  });
  for (let wave = 1; wave <= 35; wave += 1) {
    const marks = bare.state.bankedPoints;
    const ran = [...bare.state.twists.active];
    clearWave(bare);
    const earned = bare.state.bankedPoints - marks - bare.state.twists.paid;
    paidRight = paidRight && bare.state.twists.paid === (ran.includes("hunter") ? Math.round(earned * TWISTS.hunter.pay) : 0);
    shown = shown && bare.state.overlayMode === (own(wave + 1) ? "directive" : "intermission");
    nextWave(bare);
    steps(bare, 0.05);
    seen[bare.state.wave] = { active: [...bare.state.twists.active], hunters: bare.state.enemies.filter((enemy) => enemy.hunter).length };
  }
  const waves = Object.keys(seen).map(Number);
  check("with no licence the Hunter comes on 30 and 35", [30, 35].every((wave) => seen[wave].active.join() === "hunter" && seen[wave].hunters === 1), JSON.stringify(seen));
  check("and nothing comes on any other wave", waves.filter((wave) => !own(wave)).every((wave) => seen[wave].active.length === 0 && seen[wave].hunters === 0));
  check("its directive is shown before the refit, as any is", shown);
  check("it pays its share once, and only on its waves", paidRight && TWISTS.hunter.pay === 0.3);
  check("it is announced as it lands, each time", landed === 2);
  check("and explained the first time, in plain words", said.filter((id) => id === "hunter").length === 1 && FIRST_NOTES.hunter.includes("Hunter") && FIRST_NOTES.hunter.includes("power-up"));

  // Every directive owned: one Hunter, never two, never the wave before one of its own.
  let two = false;
  let before = false;
  let missing = false;
  let running = false;
  let tooMany = false;
  let overpaid = false;
  for (let seed = 1; seed <= 24; seed += 1) {
    const sim = createSim(seed);
    sim.beginRun();
    let run = 0;
    for (let wave = 1; wave <= 25; wave += 1) {
      const marks = sim.state.bankedPoints;
      const ran = [...sim.state.twists.active];
      clearWave(sim);
      const earned = sim.state.bankedPoints - marks - sim.state.twists.paid;
      overpaid = overpaid || sim.state.twists.paid !== Math.round(earned * ran.reduce((sum, id) => sum + TWISTS[id].pay, 0));
      nextWave(sim);
      const { active } = sim.state.twists;
      const now = sim.state.wave;
      two = two || active.filter((id) => id === "hunter").length > 1 || sim.state.enemies.filter((enemy) => enemy.hunter).length > 1;
      missing = missing || (own(now) && (active[0] !== "hunter" || sim.state.enemies.filter((enemy) => enemy.hunter).length !== 1));
      before = before || (own(now + 1) && active.includes("hunter"));
      tooMany = tooMany || active.length > (now >= TWIST_RULES.stackFromWave ? 2 : 1) || new Set(active).size !== active.length;
      if (now >= TWIST_RULES.firstWave && now < TWIST_RULES.stackFromWave) {
        run = active.length ? run + 1 : 0;
        running = running || run > TWIST_RULES.maxRun;
      }
    }
  }
  check("with every directive owned there is one Hunter on its waves, first among the wave's directives", !missing);
  check("never two, and its pay is counted once", !two && !overpaid);
  check("it is never drawn for the wave before one of its own", !before);
  check("a wave has no more directives than it could before", !tooMany);
  check("and its own wave never makes a third running", !running);

  // The first game's own mode, and the demo, have none.
  const classic = createSim(5, []);
  classic.v3.classic = true;
  classic.beginRun();
  let any = false;
  for (let wave = 1; wave <= 11; wave += 1) {
    clearWave(classic);
    any = any || classic.state.twists.next.length > 0 || classic.state.overlayMode !== "intermission";
    nextWave(classic);
    any = any || classic.state.twists.active.length > 0 || classic.state.enemies.some((enemy) => enemy.hunter || enemy.carries);
  }
  check("with classic on there is no Hunter, on wave 30 or any other", !any && classic.state.wave === 12 && !classic.isHunterWave(30));

  // The code that begins a descent at a wave: wave 30 has its Hunter.
  const warped = createSim(6, []);
  warped.beginRun();
  for (const letter of "warp30") {
    warped.processCheatKey(letter);
  }
  for (let refit = 0; refit < 3; refit += 1) {
    nextWave(warped);
  }
  steps(warped, 0.05);
  check("a descent begun at wave 30 by its code meets the Hunter there", warped.state.wave === 30 && warped.state.twists.active.join() === "hunter" && warped.state.enemies.filter((enemy) => enemy.hunter).length === 1, `wave ${warped.state.wave}, ${warped.state.twists.active}`);
}

report("twists");
