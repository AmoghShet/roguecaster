"use strict";

// How a wave arrives, and what a Relay's death does (V3).
// Run: node tests/arrivals.test.js   (no dependencies; exits non-zero on any failure)
//
// v1 puts a wave on the floor at once and has no daze. The comparison suites run with
// sim.v3.classic set; the first block checks that this is still v1's behaviour.

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { STEP } = RC.sim;
const { ARRIVAL_RULES, RELAY_BREAK } = RC.data.v3;

function createSim(seed) {
  return RC.sim.createSim({ seed, storage: createStorage() });
}

// The Relay holds a wave back before it casts it in (tests/muster.test.js): here it is called in
// at once, so that what is timed is the cast.
function begin(sim) {
  sim.beginRun();
  sim.callWave();
}

function nextWave(sim) {
  sim.skipBuffDraft();
  sim.callWave();
}

function steps(sim, seconds) {
  for (let i = 0; i < Math.round(seconds / STEP); i += 1) {
    sim.state.player.health = sim.state.player.maxHealth;
    sim.step();
  }
}

// 1. Classic
{
  const sim = createSim(8);
  sim.v3.classic = true;
  sim.beginRun();
  check("classic: the wave is on the floor at once", sim.state.enemies.length > 0 && sim.state.arriving.hostiles.length === 0);
}

// 2. Cast in
{
  const sim = createSim(8);
  // The same descent with no cast: its wave stands on the floor at once.
  const plain = createSim(8);
  plain.v3.castIn = 0;
  const events = [];
  sim.on("arrivalsCast", (event) => events.push({ name: "cast", ...event }));
  sim.on("arrivalsLanded", (event) => events.push({ name: "landed", time: sim.state.time, ...event }));
  begin(sim);
  plain.beginRun();
  const state = sim.state;
  const expected = plain.state.enemies.map((enemy) => `${enemy.type}@${enemy.x},${enemy.y}`).join();
  check("a wave is held aside while it is cast in", state.enemies.length === 0 && state.arriving.hostiles.length === plain.state.enemies.length);
  check("placed exactly where it would have stood with no cast", state.arriving.hostiles.map((enemy) => `${enemy.type}@${enemy.x},${enemy.y}`).join() === expected);
  check("the cast is announced with its length", events.length === 1 && events[0].name === "cast" && events[0].seconds === ARRIVAL_RULES.castIn);
  const held = state.arriving.hostiles[0];
  const from = { x: held.x, y: held.y, health: held.health };
  steps(sim, ARRIVAL_RULES.castIn - 0.1);
  check("nothing moves, and the wave is not taken for cleared", state.enemies.length === 0 && !state.awaitingBuffPick && held.x === from.x && held.y === from.y);
  check("the frame is left alone meanwhile", state.projectiles.length === 0 && state.hazards.length === 0);
  steps(sim, 0.2);
  const landed = events.find((event) => event.name === "landed");
  check("then it lands, all together", state.arriving.hostiles.length === 0 && state.enemies.length === plain.state.enemies.length && Boolean(landed));
  check("after the cast-in time", landed && Math.abs(landed.time - ARRIVAL_RULES.castIn) < STEP * 2, String(landed?.time));
  steps(sim, 2);
  check("and fights", Math.hypot(held.x - from.x, held.y - from.y) > 0.5 || state.enemies.some((enemy) => enemy.x !== from.x));

  // Every wave, not only the first.
  for (const enemy of [...state.enemies]) {
    sim.applyAuxDamage(enemy, 1e6);
  }
  for (let guard = 0; guard < 600 && !state.awaitingBuffPick; guard += 1) {
    sim.step();
  }
  nextWave(sim);
  check("the wave after a refit is cast in too", state.wave === 2 && state.enemies.length === 0 && state.arriving.hostiles.length > 0 && state.arriving.timer === ARRIVAL_RULES.castIn);
  sim.landArrivals();
  check("it can be landed early", state.enemies.length > 0 && state.arriving.hostiles.length === 0);
  begin(sim);
  check("a new run starts its own cast", sim.state.arriving.hostiles.length > 0 && sim.state.arriving.timer === ARRIVAL_RULES.castIn);
}

// 3. The purge code reaches a wave still being cast in
{
  const sim = createSim(9);
  begin(sim);
  const state = sim.state;
  const count = state.arriving.hostiles.length;
  for (const letter of "purge") {
    sim.processCheatKey(letter);
  }
  check("purge kills a wave that has not landed yet", count > 0 && state.kills === count && state.arriving.hostiles.length === 0);
}

// 4. A Relay's death
{
  const place = (sim, type, x, y) => {
    const enemy = sim.createEnemy(type, x, y, 6);
    enemy.speed = 1e-6;
    sim.state.enemies.push(enemy);
    return enemy;
  };
  const build = (classic) => {
    const sim = createSim(10);
    sim.v3.classic = classic;
    sim.v3.castIn = 0;
    sim.beginRun();
    const state = sim.state;
    state.enemies = [];
    const { x, y } = state.player;
    const relay = place(sim, "relay", x + 6, y);
    const fed = place(sim, "scout", x + 6.6, y + 0.4);
    const far = place(sim, "scout", x - 30, y);
    sim.applyRelaySupportLinks();
    return { sim, state, relay, fed, far };
  };
  const { sim, state, relay, fed, far } = build(false);
  check("the Relay is feeding the scout beside it", state.relayLinks.some((link) => link.from === relay && link.to === fed) && !state.relayLinks.some((link) => link.to === far));
  fed.attackState = "windup";
  fed.attackTimer = 0.4;
  const broken = [];
  sim.on("relayBroken", (event) => broken.push(event));
  sim.applyAuxDamage(relay, 1e6);
  check("its death is told, with who it dazed", broken.length === 1 && broken[0].dazed.length === 1 && broken[0].dazed[0] === fed);
  check("what it fed is stopped in its tracks", fed.slowFactor < 0.05 && Math.abs(fed.staggerUntil - state.time - RELAY_BREAK.stagger) < 1e-9);
  check("and loses the strike it was winding up", fed.attackState === "recover" && fed.attackTimer === RELAY_BREAK.seconds);
  check("what it did not feed is untouched", !(far.slowUntil > state.time));
  steps(sim, RELAY_BREAK.stagger + 0.1);
  check("after the stagger it crawls", fed.slowFactor === RELAY_BREAK.slow && fed.slowUntil > state.time && fed.dazedUntil > state.time);
  steps(sim, RELAY_BREAK.seconds - RELAY_BREAK.stagger + 0.2);
  check("the daze wears off after four seconds", !(fed.slowUntil > state.time) && RELAY_BREAK.seconds === 4);

  const old = build(true);
  old.fed.attackState = "windup";
  old.sim.applyAuxDamage(old.relay, 1e6);
  check("classic: no daze", !(old.fed.slowUntil > old.state.time) && old.fed.attackState === "windup");
}

// 5. The back arrow
{
  const sim = createSim(11);
  sim.v3.castIn = 0;
  sim.beginRun();
  const state = sim.state;
  state.enemies = [];
  const travel = (key) => {
    const from = { x: state.player.x, y: state.player.y };
    state.keys.clear();
    state.keys.add(key);
    for (let i = 0; i < 12; i += 1) {
      sim.updatePlayer(STEP);
    }
    state.keys.clear();
    const { angle } = state.player;
    return (state.player.x - from.x) * Math.cos(angle) + (state.player.y - from.y) * Math.sin(angle);
  };
  const forward = travel("ArrowUp");
  const back = travel("ArrowDown");
  check("the up arrow walks forward", forward > 0.05, String(forward));
  check("the down arrow walks back", back < -0.05, String(back));
  check("as S does", Math.abs(travel("KeyS") - back) < 0.2);
}

report("arrivals");
