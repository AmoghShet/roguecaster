"use strict";

// Traffic test: enemies must reach the player through one-wide passages, alone and in groups.
// Run: node tests/traffic.test.js   (no dependencies; exits non-zero on any failure)
//
// v1 fails this: a lone scout never arrives on about one map in ten, and two bodies converging on
// a door hold each other at the jambs. The rules it covers (body-width chase, right of way,
// wall-aware separation) are v2's own, so there is no v1 side to compare with.

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { STEP } = RC.sim;
const { check, report } = createChecker();

const SEEDS = 24;
const CLOSING = new Set(["melee_chaser", "shield_advancer", "flanker_lunge"]);
// A closing chassis has arrived once it is this far inside its own reach.
const ARRIVAL_MARGIN = 0.5;
// Time allowed, as a multiple of an unobstructed walk of the route, plus room to queue at doors.
const WALK_FACTOR = 1.5;
const QUEUE_ALLOWANCE = 10;
const LONGEST_STALL = 8;

const GROUPS = [
  ["scout"],
  ["brute"],
  ["bulwark"],
  ["skulker"],
  ["brute", "brute", "brute", "brute"],
  ["bulwark", "bulwark", "bulwark"],
  ["scout", "scout", "scout", "scout", "scout", "scout", "scout", "scout"],
  ["scout", "scout", "brute", "scout", "brute", "scout"],
  ["brute", "bulwark", "brute", "bulwark"],
  ["scout", "skulker", "brute", "spitter", "seeder", "bulwark", "scout", "relay"],
];

function farthestCells(sim, count) {
  const state = sim.state;
  const cells = [];
  let farthest = null;
  for (let y = 0; y < state.mapHeight; y += 1) {
    for (let x = 0; x < state.mapWidth; x += 1) {
      const flow = state.flowField[y * state.mapWidth + x];
      if (!Number.isFinite(flow) || !sim.canOccupyPoint(x + 0.5, y + 0.5, 0.34)) {
        continue;
      }
      cells.push({ x, y, flow });
      if (!farthest || flow > farthest.flow) {
        farthest = { x, y, flow };
      }
    }
  }
  cells.sort((a, b) => Math.hypot(a.x - farthest.x, a.y - farthest.y) - Math.hypot(b.x - farthest.x, b.y - farthest.y));
  return cells.slice(0, count);
}

function walkSpeed(enemy) {
  return enemy.speed * (enemy.braceMoveScale || 1);
}

function arrivalDistance(enemy) {
  return (enemy.lungeRange || enemy.attackRange) + ARRIVAL_MARGIN;
}

function runGroup(types, seed) {
  const sim = RC.sim.createSim({ seed, storage: createStorage() });
  sim.v3.classic = true;
  sim.beginRun();
  const state = sim.state;
  state.enemies = [];
  sim.rebuildFlowField();

  const cells = farthestCells(sim, types.length);
  const enemies = types.map((type, index) => {
    const enemy = sim.createEnemy(type, cells[index].x + 0.5, cells[index].y + 0.5, 3);
    state.enemies.push(enemy);
    return enemy;
  });
  let teleports = 0;
  sim.on("enemyTeleported", () => {
    teleports += 1;
  });

  const tracked = enemies
    .filter((enemy) => CLOSING.has(enemy.behavior))
    .map((enemy) => ({
      enemy,
      route: sim.getFlowValueAt(enemy.x, enemy.y),
      bestFlow: Infinity,
      progressAt: 0,
      longestStall: 0,
      arrivedAt: null,
    }));
  const slowest = Math.min(...tracked.map((entry) => walkSpeed(entry.enemy)));
  const longestRoute = Math.max(...tracked.map((entry) => entry.route));
  const limit = (longestRoute / slowest) * WALK_FACTOR + QUEUE_ALLOWANCE;

  for (let time = 0; time < limit; time += STEP) {
    state.player.health = state.player.maxHealth;
    // A capstone waits for the frame to walk in, and its wave is over when it is dead (sim/bosses.js).
    if (state.awaited) {
      sim.enterGate();
    }
    if (state.boss) {
      state.boss.health = 0;
    }
    sim.step();
    for (const entry of tracked) {
      if (entry.arrivedAt !== null) {
        continue;
      }
      const { enemy } = entry;
      if (Math.hypot(enemy.x - state.player.x, enemy.y - state.player.y) <= arrivalDistance(enemy)) {
        entry.arrivedAt = time;
        continue;
      }
      const flow = sim.getFlowValueAt(enemy.x, enemy.y);
      if (flow < entry.bestFlow) {
        entry.bestFlow = flow;
        entry.progressAt = time;
      } else if (enemy.attackState === "ready") {
        entry.longestStall = Math.max(entry.longestStall, time - entry.progressAt);
      }
    }
    if (tracked.every((entry) => entry.arrivedAt !== null)) {
      break;
    }
  }
  return { tracked, teleports, limit };
}

const summary = [];
for (const types of GROUPS) {
  const name = types.length > 4 ? `${types.length} mixed (${[...new Set(types)].join(", ")})` : types.join(" + ");
  let lost = 0;
  let worstStall = 0;
  let teleports = 0;
  let tracked = 0;
  for (let seed = 1; seed <= SEEDS; seed += 1) {
    const result = runGroup(types, seed);
    teleports += result.teleports;
    for (const entry of result.tracked) {
      tracked += 1;
      worstStall = Math.max(worstStall, entry.longestStall);
      const label = `${name}, seed ${seed}: ${entry.enemy.type} reaches the player`;
      if (
        !check(
          label,
          entry.arrivedAt !== null,
          `still ${entry.bestFlow} cells out of ${entry.route} after ${result.limit.toFixed(0)} s`,
        )
      ) {
        lost += 1;
      }
      check(
        `${name}, seed ${seed}: ${entry.enemy.type} keeps moving`,
        entry.longestStall <= LONGEST_STALL,
        `${entry.longestStall.toFixed(1)} s without progress`,
      );
    }
  }
  summary.push(
    `traffic: ${name}: ${tracked - lost}/${tracked} arrived, longest stall ${worstStall.toFixed(1)} s, ${(teleports / SEEDS).toFixed(2)} teleports per run`,
  );
}

console.log(summary.join("\n"));
report("traffic");
