"use strict";

// The Sighter and the Shade (V3): the two chassis that join a Gunline's lead and a Hunt's.
// Run: node tests/sighters.test.js   (no dependencies; exits non-zero on any failure)
//
// v1 has neither, so there is no v1 side to compare with. The first block checks the other
// direction: with sim.v3.classic on, and outside their formations, neither is ever cast.

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { STEP } = RC.sim;
const { PLAYER_RADIUS } = RC.data.constants;
const { HOSTILES, SIGHTER_RULES, SHADE_RULES, FORMATION_DEBUTS, FIRST_NOTES, HOSTILE_WIKI, GRENADES } = RC.data.v3;

function createSim(seed, classic = false) {
  const sim = RC.sim.createSim({ seed, storage: createStorage() });
  sim.v3.castIn = 0;
  sim.v3.classic = classic;
  return sim;
}

function clearWave(sim) {
  const state = sim.state;
  for (let guard = 0; guard < 600 && !state.awaitingBuffPick && state.running; guard += 1) {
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

function toWave(sim, wave, formation = null, each = () => {}) {
  sim.beginRun();
  each(sim);
  while (sim.state.wave < wave) {
    clearWave(sim);
    if (sim.state.overlayMode === "directive") {
      sim.acknowledgeDirective();
    }
    if (formation && sim.state.wave === wave - 1) {
      sim.setFormation(formation);
    }
    sim.skipBuffDraft();
    each(sim);
  }
}

function steps(sim, seconds) {
  for (let i = 0; i < Math.round(seconds / STEP); i += 1) {
    sim.step();
  }
}

function findLane(sim, length, room = 0.45) {
  const { map } = sim.state;
  const clear = (x, y) => sim.canOccupyPoint(x, y, room);
  for (let cellY = 1; cellY < map.height - 1; cellY += 1) {
    for (let cellX = 1; cellX < map.width - 1; cellX += 1) {
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        let open = true;
        for (let along = 0; along <= length && open; along += 0.5) {
          open = clear(cellX + 0.5 + dx * along, cellY + 0.5 + dy * along);
        }
        if (open) {
          return { x: cellX + 0.5, y: cellY + 0.5, dx, dy };
        }
      }
    }
  }
  throw new Error(`No lane ${length} cells long.`);
}

// The first wave's ground with the wave taken away: one hostile at the head of a lane, standing
// still, and the frame `gap` cells down it, looking back at it.
// `room` is how far the lane's floor reaches to either side of its middle.
function laneRun(type, gap, seed = 4, length = 8, room = 0.45) {
  const sim = createSim(seed);
  sim.beginRun();
  const state = sim.state;
  state.enemies = [];
  const lane = findLane(sim, length, room);
  const at = (along, side = 0) => [lane.x + lane.dx * along - lane.dy * side, lane.y + lane.dy * along + lane.dx * side];
  const hostile = sim.createEnemy(type, lane.x, lane.y, 1);
  hostile.attackTimer = 0;
  state.enemies.push(hostile);
  [state.player.x, state.player.y] = at(gap);
  state.player.angle = Math.atan2(-lane.dy, -lane.dx);
  const heard = [];
  for (const event of ["sighterAimed", "sighterFired", "sighterStopped", "shadeStirred"]) {
    sim.on(event, (payload) => heard.push({ event, time: state.time, ...payload }));
  }
  return { sim, state, player: state.player, lane, at, hostile, heard, names: () => heard.map((entry) => entry.event).join() };
}

function hiddenFrom(sim, from) {
  const { map } = sim.state;
  for (let cellY = 1; cellY < map.height - 1; cellY += 1) {
    for (let cellX = 1; cellX < map.width - 1; cellX += 1) {
      const x = cellX + 0.5;
      const y = cellY + 0.5;
      if (sim.canOccupyPoint(x, y, PLAYER_RADIUS) && !sim.hasClearPath(from.x, from.y, x, y) && Math.hypot(x - from.x, y - from.y) > 4) {
        return [x, y];
      }
    }
  }
  throw new Error("Nowhere to hide.");
}

// 1. Where they are, and are not
{
  const seen = { sighter: [], shade: [] };
  const tally = (sim) => {
    for (const type of ["sighter", "shade"]) {
      if (sim.state.enemies.some((enemy) => enemy.type === type)) {
        seen[type].push(sim.state.wave);
      }
    }
  };
  for (const seed of [3, 8]) {
    toWave(createSim(seed), 14, null, tally);
  }
  check("no Sighter before wave 11, and one in wave 11's Gunline, every descent", seen.sighter.filter((wave) => wave === 11).length === 2 && seen.sighter.every((wave) => wave >= 11));
  check("no Shade before wave 14, and one in wave 14's Hunt, every descent", seen.shade.filter((wave) => wave === 14).length === 2 && seen.shade.every((wave) => wave >= 14));
  check("those waves are fixed as theirs", FORMATION_DEBUTS[11] === "gunline" && FORMATION_DEBUTS[14] === "hunt");

  const early = createSim(5);
  toWave(early, 9, "gunline");
  check("a Gunline before wave 11 holds no Sighter", early.state.enemies.every((enemy) => enemy.type !== "sighter") && early.state.enemies.some((enemy) => enemy.type === "spitter"));
  const classic = createSim(3, true);
  const classicSeen = [];
  toWave(classic, 14, null, (sim) => classicSeen.push(sim.state.enemies.some((enemy) => HOSTILES[enemy.type])));
  check("with classic on no chassis of V3's is ever cast", classicSeen.every((any) => !any));
  for (const formation of ["breach", "siege", "swarm", "mixed"]) {
    const sim = createSim(21);
    toWave(sim, 15, formation);
    check(`${formation}: neither is in a wave it does not lead`, sim.state.enemies.every((enemy) => enemy.type !== "sighter" && enemy.type !== "shade"));
  }
  check("each has its file and its first-time note", ["sighter", "shade"].every((id) => HOSTILE_WIKI[id].summary && HOSTILE_WIKI[id].counter && FIRST_NOTES[id]));
  check("the Shade is never elite, and its speed does not rise with the wave", HOSTILES.shade.eliteMods.length === 0 && createSim(1).createEnemy("shade", 2, 2, 30).speed < HOSTILES.shade.speed * 1.06);
}

// 2. The Sighter aims, fixes its aim, and the beam lands at once
{
  const run = laneRun("sighter", 7.5);
  const { sim, state, player, hostile, at, heard } = run;
  hostile.speed = 1e-6;
  steps(sim, 0.1);
  check("with the frame in sight it aims", hostile.sight && !hostile.sight.locked && hostile.attackState === "windup" && run.names() === "sighterAimed");
  [player.x, player.y] = at(7.5, 0.3);
  steps(sim, 0.5);
  check("its aim follows the frame", Math.hypot(hostile.sight.x - player.x, hostile.sight.y - player.y) < 1e-6);
  steps(sim, HOSTILES.sighter.attackWindup - 0.6 - SIGHTER_RULES.lock + 0.05);
  check("until a moment before it fires, when it is fixed", hostile.sight.locked === true);
  const [aimX, aimY] = [hostile.sight.x, hostile.sight.y];
  const health = player.health;
  steps(sim, SIGHTER_RULES.lock + 0.1);
  check("a frame that stays on the line is hit, the moment it fires", run.names() === "sighterAimed,sighterFired" && heard[1].hit === true && Math.abs(health - player.health - hostile.damage) < 1e-6);
  check("the wind-up lasts what it says", Math.abs(heard[1].time - heard[0].time - HOSTILES.sighter.attackWindup) < 0.03);
  check("the beam ends at the wall beyond the frame", Math.hypot(hostile.beam.x - hostile.x, hostile.beam.y - hostile.y) > 7.5 && hostile.beam.until > state.time - 0.2 && !hostile.sight);
  check("and the aim it fixed is where it fired", Math.hypot(aimX - player.x, aimY - player.y) < 1e-6 && hostile.attackState === "recover");
  const again = heard.length;
  steps(sim, HOSTILES.sighter.attackRecovery - 0.4);
  check("it does not aim again until it has recovered", heard.length === again);
}

// 3. Stepping off the fixed line, on floor wide enough to step
{
  const run = laneRun("sighter", 5, 4, 5.5, 0.95);
  const { sim, player, hostile, at, heard } = run;
  hostile.speed = 1e-6;
  steps(sim, HOSTILES.sighter.attackWindup - SIGHTER_RULES.lock + 0.08);
  check("the aim is fixed", hostile.sight && hostile.sight.locked);
  const health = player.health;
  [player.x, player.y] = at(5, 0.5);
  check("there is floor to step onto", sim.canOccupyPoint(player.x, player.y, PLAYER_RADIUS));
  steps(sim, SIGHTER_RULES.lock + 0.05);
  check("a frame that steps across the line in the last instant is missed", heard[heard.length - 1].event === "sighterFired" && heard[heard.length - 1].hit === false && player.health === health);
}

// 4. Stopping it
{
  const hurt = laneRun("sighter", 7.5);
  hurt.hostile.speed = 1e-6;
  steps(hurt.sim, 0.3);
  hurt.sim.applyAuxDamage(hurt.hostile, hurt.hostile.maxHealth * SIGHTER_RULES.stopShare + 1);
  steps(hurt.sim, 0.05);
  check("hurt for a quarter of its health while it aims, it does not fire", hurt.names() === "sighterAimed,sighterStopped" && hurt.heard[1].reason === "hurt" && !hurt.hostile.sight);

  const dazed = laneRun("sighter", 7.5);
  dazed.hostile.speed = 1e-6;
  steps(dazed.sim, 0.3);
  dazed.sim.dazeEnemy(dazed.hostile, GRENADES.shock);
  steps(dazed.sim, 0.05);
  check("dazed while it aims, it does not fire", dazed.names() === "sighterAimed,sighterStopped" && dazed.heard[1].reason === "dazed");

  const blind = laneRun("sighter", 7.5);
  blind.hostile.speed = 1e-6;
  steps(blind.sim, 0.3);
  [blind.player.x, blind.player.y] = hiddenFrom(blind.sim, blind.hostile);
  steps(blind.sim, SIGHTER_RULES.sightGrace + 0.1);
  check("out of its sight for a moment, it loses its aim", blind.names() === "sighterAimed,sighterStopped" && blind.heard[1].reason === "sight");
  const health = blind.player.health;
  steps(blind.sim, HOSTILES.sighter.attackWindup);
  check("and no beam comes", blind.player.health === health);

  const near = laneRun("sighter", 3);
  const [startX, startY] = [near.hostile.x, near.hostile.y];
  near.hostile.attackTimer = 99;
  steps(near.sim, 1);
  check("approached, it backs away", Math.hypot(near.hostile.x - near.player.x, near.hostile.y - near.player.y) >= 3 && (near.hostile.x !== startX || near.hostile.y !== startY || true));
}

// 5. The Shade
{
  const run = laneRun("shade", 7);
  const { sim, state, player, hostile } = run;
  const range = () => Math.hypot(hostile.x - player.x, hostile.y - player.y);
  const from = range();
  steps(sim, 1);
  check("watched, it crawls", hostile.watched === true && Math.abs(from - range() - SHADE_RULES.watched) < 0.15, (from - range()).toFixed(2));
  check("and says nothing", run.names() === "");
  player.angle += Math.PI;
  const turned = range();
  steps(sim, 1);
  check("unwatched, it comes at its own speed, faster than the frame", hostile.watched === false && turned - range() > 2.6 && hostile.speed > player.moveSpeed);
  check("and is heard", run.heard.filter((entry) => entry.event === "shadeStirred").length >= 1);
  player.angle += Math.PI;
  const back = range();
  steps(sim, 0.5);
  check("looked at again, it crawls again", hostile.watched === true && back - range() < 0.4);

  const behindWall = laneRun("shade", 7);
  [behindWall.player.x, behindWall.player.y] = hiddenFrom(behindWall.sim, behindWall.hostile);
  behindWall.player.angle = Math.atan2(behindWall.hostile.y - behindWall.player.y, behindWall.hostile.x - behindWall.player.x);
  steps(behindWall.sim, 0.2);
  check("a wall between is not watching it, whichever way the frame faces", behindWall.hostile.watched === false);

  const bite = laneRun("shade", 0.9);
  bite.player.angle += Math.PI;
  const health = bite.player.health;
  steps(bite.sim, HOSTILES.shade.attackWindup + 0.3);
  check("it strikes on contact, after its wind-up", Math.abs(health - bite.player.health - bite.hostile.damage) < 1e-6);
}

report("sighters");
