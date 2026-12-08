"use strict";

// Ground effects: floor that hurts the frame, hostiles, or both (V3).
// Run: node tests/ground.test.js   (no dependencies; exits non-zero on any failure)
//
// v1 has only the Seeder's pod, which touches the frame alone. These are V3's own rules, so there
// is no v1 side to compare with.

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { STEP } = RC.sim;

const BOTH = {
  kind: "test",
  radius: 1,
  color: "#ffaa33",
  life: Infinity,
  frame: { damage: 5, interval: 0.5, slow: 0.7 },
  hostiles: { damage: 10, interval: 0.5, slow: 0.6, slowFor: 1.5 },
};

// A run with the wave cleared away, so nothing but the test's own pieces acts.
function emptyRun(seed = 5) {
  const sim = RC.sim.createSim({ seed, storage: createStorage() });
  // Hostiles at once: the wait while a wave is cast in is tests/arrivals.test.js's business.
  sim.v3.castIn = 0;
  sim.beginRun();
  sim.state.enemies = [];
  sim.state.player.health = sim.state.player.maxHealth;
  return sim;
}

function effectAt(sim, x, y, overrides = {}) {
  return sim.spawnGroundEffect({ ...BOTH, x, y, ...overrides });
}

// A hostile that stays where it is put.
function park(sim, x, y, health = 500) {
  const enemy = sim.createEnemy("brute", x, y, 1);
  enemy.speed = 1e-6;
  enemy.health = enemy.maxHealth = health;
  sim.state.enemies.push(enemy);
  return enemy;
}

function steps(sim, seconds) {
  for (let i = 0; i < Math.round(seconds / STEP); i += 1) {
    sim.step();
  }
}

function throws(action) {
  try {
    action();
  } catch {
    return true;
  }
  return false;
}

// 1. The frame
{
  const sim = emptyRun();
  const { player } = sim.state;
  const hits = [];
  sim.on("playerDamaged", ({ amount, source }) => hits.push({ amount, source }));
  const effect = effectAt(sim, player.x, player.y, { hostiles: null });
  check("the frame is slowed while standing in it", sim.getPlayerHazardSlowMultiplier() === 0.7);
  sim.step();
  check("it burns at once", hits.length === 1 && hits[0].amount === 5 && hits[0].source === effect);
  steps(sim, 1.2);
  check("then once per interval", hits.length === 3, `${hits.length} hits in 1.2 s`);
  check("health went down by what landed", Math.abs(player.maxHealth - player.health - 15) < 1e-6 || player.health > player.maxHealth - 15, String(player.health));
  player.x += 3;
  const before = hits.length;
  steps(sim, 1.5);
  check("stepping out stops it", hits.length === before && sim.getPlayerHazardSlowMultiplier() === 1);
  check("nothing went into v1's hazard list", sim.state.hazards.length === 0);
}

// 2. Hostiles
{
  const sim = emptyRun();
  const { player } = sim.state;
  const inside = park(sim, player.x + 2, player.y);
  const outside = park(sim, player.x + 2, player.y + 3);
  effectAt(sim, inside.x, inside.y, { frame: null });
  sim.step();
  check("a hostile in it is hurt at once", inside.health === 490, String(inside.health));
  check("and slowed", inside.slowFactor === 0.6 && inside.slowUntil > sim.state.time);
  steps(sim, 1.2);
  check("then once per interval", inside.health === 470, String(inside.health));
  check("a hostile outside is untouched", outside.health === 500 && !(outside.slowUntil > sim.state.time));
  check("the frame is untouched by a hostiles-only effect", player.health === player.maxHealth && sim.getPlayerHazardSlowMultiplier() === 1);
}

// 3. A kill by the floor counts as a kill
{
  const sim = emptyRun();
  const { player, kills, bankedPoints } = sim.state;
  const victim = park(sim, player.x + 2, player.y, 8);
  const bystander = park(sim, player.x + 2, player.y + 3);
  effectAt(sim, victim.x, victim.y, { frame: null });
  sim.step();
  check("it can kill", !sim.state.enemies.includes(victim) && sim.state.enemies.includes(bystander));
  check("the kill is counted and paid", sim.state.kills === kills + 1 && sim.state.bankedPoints > bankedPoints);
}

// 4. Lifetime
{
  const sim = emptyRun();
  const { player } = sim.state;
  const ended = [];
  sim.on("groundEffectEnded", ({ effect }) => ended.push(effect));
  const brief = effectAt(sim, player.x + 4, player.y, { life: 1 });
  const lasting = effectAt(sim, player.x - 4, player.y);
  steps(sim, 0.9);
  check("a timed effect is still there before its time", sim.state.groundEffects.includes(brief));
  steps(sim, 0.2);
  check("and gone after it", !sim.state.groundEffects.includes(brief) && ended.length === 1 && ended[0] === brief);
  steps(sim, 5);
  check("one with no end stays", sim.state.groundEffects.includes(lasting));
  sim.removeGroundEffect(lasting);
  check("until it is removed", sim.state.groundEffects.length === 0 && ended.length === 2);
  sim.removeGroundEffect(lasting);
  check("removing it twice says so once", ended.length === 2);
}

// 5. A new run starts clean
{
  const sim = emptyRun();
  effectAt(sim, sim.state.player.x, sim.state.player.y);
  sim.beginRun();
  check("a new run has no ground effects", sim.state.groundEffects.length === 0);
}

// 6. A badly described effect is refused
{
  const sim = emptyRun();
  const at = { x: sim.state.player.x, y: sim.state.player.y };
  check("no kind", throws(() => sim.spawnGroundEffect({ ...BOTH, ...at, kind: "" })));
  check("no radius", throws(() => sim.spawnGroundEffect({ ...BOTH, ...at, radius: 0 })));
  check("a side left out", throws(() => sim.spawnGroundEffect({ ...BOTH, ...at, frame: undefined })));
  check("a slow above 1", throws(() => sim.spawnGroundEffect({ ...BOTH, ...at, frame: { damage: 1, interval: 1, slow: 1.4 } })));
  check("no interval", throws(() => sim.spawnGroundEffect({ ...BOTH, ...at, hostiles: { damage: 1, interval: 0, slow: 1, slowFor: 1 } })));
  check("nothing was added by the refused ones", sim.state.groundEffects.length === 0);
}

report("ground");
