"use strict";

// Supplies (V3): field tools are carried into a wave by chosen hostiles, marked ones first, and
// dropped where a carrier dies. js/sim/supplies.js; where supplies are is js/sim/districts.js.
// Run: node tests/supplies.test.js   (no dependencies; exits non-zero on any failure)
//
// v1 rolls for a tool at every kill. The first block checks that it still does with
// sim.v3.classic on, and that nothing here happens there.

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { STEP } = RC.sim;
const { POWERUP_DEFS } = RC.data.powerups;
const { BASE_PLAYER_STATS } = RC.data.constants;
const { FIRST_NOTES, FIRST_ARCHIVE, TWISTS } = RC.data.v3;

function createSim(seed, { classic = false, castIn = 0 } = {}) {
  const sim = RC.sim.createSim({ seed, storage: createStorage() });
  sim.v3.classic = classic;
  sim.v3.castIn = castIn;
  return sim;
}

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

// Through the directive (if any) and the refit. `before` is called with the refit still open.
function leaveRefit(sim, before = null) {
  sim.state.twists.next = [];
  sim.acknowledgeDirective();
  before?.(sim);
  sim.skipBuffDraft();
}

function toWave(sim, wave, before = null) {
  if (!sim.state.running) {
    sim.beginRun();
  }
  while (sim.state.wave < wave) {
    clearWave(sim);
    leaveRefit(sim, before);
  }
}

// Holds the frame's drop chance at `chance` whatever its stats are worked out to be.
function force(sim, chance) {
  const recompute = sim.recomputePlayerStats;
  sim.recomputePlayerStats = function () {
    recompute.call(this);
    this.state.player.pickupDropChance = chance;
  };
  if (sim.state.running) {
    sim.recomputePlayerStats();
  }
  return sim;
}

const roster = (sim) => [...sim.state.enemies, ...sim.state.arriving.hostiles];
const carriers = (sim) => roster(sim).filter((hostile) => hostile.carries && !hostile.hunter);

// 1. The first game's own mode: a roll at every kill, and no carriers
{
  const sim = createSim(3, { classic: true });
  sim.beginRun();
  const state = sim.state;
  check("classic: no hostile carries anything", roster(sim).length > 0 && roster(sim).every((hostile) => !hostile.carries));
  state.player.pickupDropChance = 1;
  const before = state.pickups.length;
  const kills = state.enemies.length;
  for (const enemy of [...state.enemies]) {
    sim.applyAuxDamage(enemy, 1e6);
  }
  check("classic: every kill still rolls for a tool, as v1 does", state.pickups.length === before + kills && kills > 0);

  // The main stream is v1's: V3's supplies draw from a stream of their own, so what a seed's
  // waves hold does not depend on how many tools they carry.
  const shape = (chance) => {
    const run = force(createSim(8), chance);
    run.beginRun();
    return { carried: carriers(run).length, wave: JSON.stringify(roster(run).map((hostile) => [hostile.type, hostile.x, hostile.y, hostile.eliteMod || ""])) };
  };
  const few = shape(0);
  const many = shape(1);
  check("a seed's first wave is the same however many tools it carries", few.carried === 0 && many.carried > 0 && few.wave === many.wave);
}

// 2. How many: what the old chance dropped on average
{
  let carried = 0;
  let open = 0;
  let stray = false;
  let waves = 0;
  for (let seed = 1; seed <= 60; seed += 1) {
    const sim = createSim(seed);
    sim.beginRun();
    for (let wave = 1; wave <= 8; wave += 1) {
      const all = roster(sim);
      const may = all.filter((hostile) => sim.landsWithSupplies(hostile));
      const now = carriers(sim);
      carried += now.length;
      open += may.length;
      waves += 1;
      // The number is the average, rounded one way or the other.
      const wanted = may.length * sim.state.player.pickupDropChance;
      stray = stray || now.length < Math.floor(wanted) || now.length > Math.ceil(wanted) || now.some((hostile) => !may.includes(hostile) || !POWERUP_DEFS[hostile.carries]);
      clearWave(sim);
      leaveRefit(sim);
    }
  }
  const expected = open * BASE_PLAYER_STATS.pickupDropChance;
  check("a wave carries its hostiles times the drop chance, rounded up or down", !stray);
  check("over many waves that is what v1's roll dropped on average", Math.abs(carried - expected) / expected < 0.08, `${carried} carried against ${expected.toFixed(1)} over ${waves} waves`);
  check("the chance is v1's", BASE_PLAYER_STATS.pickupDropChance === 0.1);
}

// 3. Who: marked hostiles first, never a Mite, nothing that joins later
{
  let unmarkedFirst = false;
  let withMarked = 0;
  for (let seed = 1; seed <= 20; seed += 1) {
    const sim = createSim(seed);
    toWave(sim, 11);
    const may = roster(sim).filter((hostile) => !hostile.hunter && sim.landsWithSupplies(hostile));
    const marked = may.filter((hostile) => hostile.isElite);
    const now = carriers(sim);
    withMarked += marked.length ? 1 : 0;
    // An unmarked hostile carries only once every marked one does.
    unmarkedFirst = unmarkedFirst || (now.some((hostile) => !hostile.isElite) && marked.some((hostile) => !hostile.carries));
  }
  check("marked hostiles are chosen before any other", !unmarkedFirst && withMarked >= 15, `${withMarked} of 20 waves had a marked hostile`);

  // Everything that may carry does, at a chance of 1; a Mite never.
  // The first wave from 15 on that holds Mites.
  const full = force(createSim(4), 1);
  toWave(full, 15);
  while (!roster(full).some((hostile) => hostile.type === "mite") && full.state.wave < 40) {
    clearWave(full);
    leaveRefit(full);
  }
  const all = roster(full);
  const mites = all.filter((hostile) => hostile.type === "mite");
  check("at a chance of 1 every hostile that may carry does", all.filter((hostile) => full.landsWithSupplies(hostile)).length > 0 && all.every((hostile) => Boolean(hostile.carries) === (full.landsWithSupplies(hostile) || Boolean(hostile.hunter))));
  check("a Mite never does", mites.length > 0 && mites.every((mite) => !mite.carries));

  // What joins a wave after it has started carries nothing.
  const late = full.castHostile("brute", full.state.player.x + 3, full.state.player.y, 0);
  full.landArrivals();
  check("a hostile cast in after the wave has started carries nothing", full.state.enemies.includes(late) && !late.carries);
}

// 4. Where: supplies are out in the districts once there are any
{
  const sim = force(createSim(6), 1);
  toWave(sim, 3);
  check("while the map is the Foundry alone, hostiles landing there carry", roster(sim).length > 0 && roster(sim).every((hostile) => Boolean(hostile.carries)));

  // The frame deep in the Foundry as wave 7 is drawn, and then out in the hall.
  const stand = (zone) => {
    const run = force(createSim(6), 1);
    toWave(run, 6);
    clearWave(run);
    leaveRefit(run, (each) => {
      const state = each.state;
      const cells = state.floorCells.filter((cell) => each.zoneAt(cell.x + 0.5, cell.y + 0.5) === zone);
      // The cell of that zone furthest from every other zone's floor.
      const others = state.floorCells.filter((cell) => each.zoneAt(cell.x + 0.5, cell.y + 0.5) !== zone);
      const far = cells
        .map((cell) => ({ cell, clear: Math.min(...others.map((other) => Math.hypot(other.x - cell.x, other.y - cell.y))) }))
        .sort((a, b) => b.clear - a.clear)[0].cell;
      state.player.x = far.x + 0.5;
      state.player.y = far.y + 0.5;
    });
    return run;
  };
  const home = stand(0);
  const inFoundry = roster(home).filter((hostile) => home.zoneAt(hostile.x, hostile.y) === 0);
  const outside = roster(home).filter((hostile) => home.zoneAt(hostile.x, hostile.y) !== 0 && hostile.type !== "mite");
  check("once the hall is open, a hostile that lands in the Foundry carries nothing", home.state.wave === 7 && inFoundry.length > 0 && inFoundry.every((hostile) => !hostile.carries), `${inFoundry.length} in the Foundry`);
  check("and one that lands outside it does", outside.every((hostile) => Boolean(hostile.carries)));
  const away = stand(1);
  const inHall = roster(away).filter((hostile) => away.zoneAt(hostile.x, hostile.y) === 1 && hostile.type !== "mite");
  check("a wave that lands in the hall carries", inHall.length > 0 && inHall.every((hostile) => Boolean(hostile.carries)), `${inHall.length} in the hall`);
}

// 5. The Scavenger Protocol carries more
{
  const total = (seat) => {
    let sum = 0;
    for (let seed = 1; seed <= 30; seed += 1) {
      const sim = createSim(seed);
      sim.beginRun();
      if (seat) {
        sim.equipRunBuff("utility", { kind: "module", offerId: "test", id: "scavenger", powerScale: 1, variantId: "tuned", variantLabel: "Tuned" });
      }
      for (let wave = 1; wave <= 4; wave += 1) {
        clearWave(sim);
        leaveRefit(sim);
        sum += carriers(sim).length;
      }
    }
    return sum;
  };
  const plain = total(false);
  const scavenging = total(true);
  check("with the Scavenger Protocol seated more hostiles carry", scavenging > plain * 2.5, `${scavenging} against ${plain}`);
}

// 6. The drop
{
  const sim = force(createSim(4), 0.5);
  toWave(sim, 2);
  const state = sim.state;
  const carrier = carriers(sim)[0];
  const bare = roster(sim).find((hostile) => !hostile.carries);
  check("the wave has a carrier and a hostile that carries nothing", Boolean(carrier) && Boolean(bare));
  let before = state.pickups.length;
  sim.applyAuxDamage(bare, 1e6);
  check("a hostile that carries nothing drops nothing", state.pickups.length === before);
  const where = { x: carrier.x, y: carrier.y, type: carrier.carries };
  sim.applyAuxDamage(carrier, 1e6);
  const dropped = state.pickups[state.pickups.length - 1];
  check("a carrier drops its tool where it dies", state.pickups.length === before + 1 && dropped.x === where.x && dropped.y === where.y && dropped.type === where.type);
  before = state.pickups.length;
  sim.applyAuxDamage(carrier, 1e6);
  sim.removeEnemy(carrier);
  check("and only once", state.pickups.length === before);

  // The Hunter's is its own, whatever the ground and whatever the wave carries.
  const hunted = force(createSim(9), 0);
  toWave(hunted, 6);
  clearWave(hunted);
  hunted.acknowledgeDirective();
  hunted.state.twists.next = ["hunter"];
  hunted.skipBuffDraft();
  const { hunter } = hunted.state.twists;
  check("the Hunter carries a tool of its own, on top of the wave's", Boolean(hunter) && Boolean(POWERUP_DEFS[hunter.carries]) && carriers(hunted).length === 0 && TWISTS.hunter.label === "Hunter");
  const tools = hunted.state.pickups.length;
  hunted.applyAuxDamage(hunter, 1e6);
  check("and drops that one tool", hunted.state.pickups.length === tools + 1 && hunted.state.pickups[tools].type === hunter.carries);
}

// 7. What is said
{
  const sim = force(createSim(4, { castIn: 3 }), 1);
  const said = [];
  sim.on("firstNote", ({ id }) => said.push(id));
  sim.beginRun();
  const state = sim.state;
  let guard = 0;
  while (!said.includes("carrier") && guard < 4000 && state.running) {
    guard += 1;
    state.player.health = state.player.maxHealth;
    if (state.awaitingBuffPick) {
      leaveRefit(sim);
    } else if (state.enemies.length) {
      for (const enemy of [...state.enemies]) {
        sim.applyAuxDamage(enemy, 1e6);
      }
    }
    sim.callWave();
    sim.step();
  }
  check("the first carrier to land is explained, once it is on the floor", said.filter((id) => id === "carrier").length === 1);
  check("in plain words, with a file in the Archive", FIRST_NOTES.carrier.includes("power-up") && FIRST_ARCHIVE.titles.carrier.length > 0 && FIRST_ARCHIVE.groups.some((group) => group.ids.includes("carrier")));
  check("and the note on new areas says who carries now", FIRST_NOTES.district.includes("carry") && !FIRST_NOTES.district.includes("killed"));
}

report("supplies");
