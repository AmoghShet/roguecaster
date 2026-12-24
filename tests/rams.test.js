"use strict";

// The Ram and the Mite (V3): the two chassis that lead a Breach and a Swarm.
// Run: node tests/rams.test.js   (no dependencies; exits non-zero on any failure)
//
// v1 has neither, so there is no v1 side to compare with. The first block checks the other
// direction: with sim.v3.classic on, and outside their formations, neither is ever cast.

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { STEP } = RC.sim;
const { PLAYER_RADIUS, TUNING, BASE_PLAYER_STATS } = RC.data.constants;
const { HOSTILES, RAM_RULES, MITE_RULES, FORMATION_DEBUTS, FIRST_NOTES, HOSTILE_WIKI, GRENADE_RULES } = RC.data.v3;
const { ENEMY_ARCHETYPES } = RC.data.enemies;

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

// Plays to wave `wave`, casting it in `formation` if one is given. `each(sim)` at every wave's start.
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

// Steps until `event` is heard, for no longer than `seconds`.
function until(run, event, seconds) {
  for (let i = 0; i < Math.round(seconds / STEP) && !run.heard.some((entry) => entry.event === event); i += 1) {
    run.sim.step();
  }
}

// The longest straight run of open floor at least a cell from any wall, ending at a wall.
function findLane(sim, length) {
  const { map } = sim.state;
  const clear = (x, y) => sim.canOccupyPoint(x, y, 0.45);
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

// The first wave's ground with the wave taken away: a Ram at the head of a lane, the frame
// `gap` cells down it. at(d) is the point d cells along the lane from the Ram.
function laneRun(seed, gap = 5) {
  const sim = createSim(seed);
  sim.beginRun();
  const state = sim.state;
  state.enemies = [];
  const lane = findLane(sim, 8);
  const at = (along) => [lane.x + lane.dx * along, lane.y + lane.dy * along];
  const ram = sim.createEnemy("ram", lane.x, lane.y, 1);
  ram.attackTimer = 0;
  state.enemies.push(ram);
  [state.player.x, state.player.y] = at(gap);
  state.player.angle = Math.atan2(-lane.dy, -lane.dx);
  const heard = [];
  for (const event of ["ramPlanted", "ramLaunched", "ramCrashed", "ramStruck", "ramStopped", "ramSpent"]) {
    sim.on(event, (payload) => heard.push({ event, time: state.time, ...payload }));
  }
  return { sim, state, player: state.player, lane, at, ram, heard, names: () => heard.map((entry) => entry.event).join() };
}

// A place the frame can stand that the Ram cannot see.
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
  const seen = { ram: [], mite: [] };
  const tally = (sim) => {
    for (const type of ["ram", "mite"]) {
      if (sim.state.enemies.some((enemy) => enemy.type === type)) {
        seen[type].push(sim.state.wave);
      }
    }
  };
  for (const seed of [3, 8]) {
    toWave(createSim(seed), 10, null, tally);
  }
  check("no Ram before wave 7, and one in wave 7's Breach, every descent", seen.ram.filter((wave) => wave === 7).length === 2 && seen.ram.every((wave) => wave >= 7));
  check("no Mite before wave 9, and a clutch in wave 9's Swarm, every descent", seen.mite.filter((wave) => wave === 9).length === 2 && seen.mite.every((wave) => wave >= 9));
  check("those waves are fixed as theirs", FORMATION_DEBUTS[7] === "breach" && FORMATION_DEBUTS[9] === "swarm");

  const classic = createSim(3, true);
  const classicSeen = [];
  toWave(classic, 10, null, (sim) => classicSeen.push(sim.state.enemies.some((enemy) => enemy.type === "ram" || enemy.type === "mite")));
  check("with classic on neither is ever cast", classicSeen.every((any) => !any));

  for (const formation of ["siege", "gunline", "hunt", "mixed"]) {
    const sim = createSim(21);
    toWave(sim, 10, formation);
    check(`${formation}: neither is in a wave it does not lead`, sim.state.enemies.every((enemy) => enemy.type !== "ram" && enemy.type !== "mite"));
  }
  const met = createSim(5);
  toWave(met, 6);
  check("a chassis is recorded when it is first cast, not before", !met.hasRecord("hostile:ram"));
  clearWave(met);
  met.skipBuffDraft();
  check("and then it is", met.hasRecord("hostile:ram") && !met.hasRecord("hostile:mite"));
  check("each has its file and its first-time note", ["ram", "mite"].every((id) => HOSTILE_WIKI[id].summary && HOSTILE_WIKI[id].counter && FIRST_NOTES[id]));
}

// 2. The Ram plants, and runs the line it fixed
{
  const run = laneRun(4);
  const { sim, state, player, ram, at, heard } = run;
  steps(sim, 0.1);
  check("with a straight way to the frame it plants", ram.charge && ram.charge.phase === "planted" && ram.attackState === "windup" && run.names() === "ramPlanted");
  const line = ram.charge.angle;
  check("its line is at the frame", Math.abs(Math.atan2(Math.sin(line - Math.atan2(player.y - ram.y, player.x - ram.x)), Math.cos(line - Math.atan2(player.y - ram.y, player.x - ram.x)))) < 0.05);
  check("and reaches as far as there is floor", ram.charge.reach >= 7.5 && ram.charge.reach <= RAM_RULES.run);
  const [startX, startY] = [ram.x, ram.y];
  // The frame leaves: somewhere the Ram cannot see.
  [player.x, player.y] = hiddenFrom(sim, ram);
  steps(sim, HOSTILES.ram.attackWindup - 0.2);
  check("it stands for its plant", ram.x === startX && ram.y === startY && ram.charge.phase === "planted");
  steps(sim, 0.25);
  check("then runs", run.names() === "ramPlanted,ramLaunched" && ram.charge.phase === "running");
  check("the plant lasts its wind-up", Math.abs(heard[1].time - heard[0].time - HOSTILES.ram.attackWindup) < 0.03);
  const health = player.health;
  until(run, "ramCrashed", RAM_RULES.run / RAM_RULES.speed + 0.2);
  const ended = heard[heard.length - 1];
  check("down the line it fixed, though the frame has gone", Math.abs((ram.y - startY) * Math.cos(line) - (ram.x - startX) * Math.sin(line)) < 0.05 && Math.hypot(ram.x - startX, ram.y - startY) > 6);
  check("into the wall", ended.event === "ramCrashed" && !ram.charge);
  check("at its speed", Math.abs(Math.hypot(ram.x - startX, ram.y - startY) / (ended.time - heard[1].time) - RAM_RULES.speed) < 0.6);
  check("which stuns it", sim.isDazed(ram) && ram.attackState === "recover" && ram.dazedUntil - state.time > RAM_RULES.stun.seconds - 0.3);
  check("and the frame is not touched", player.health === health);
  const [stunX, stunY] = [ram.x, ram.y];
  steps(sim, RAM_RULES.stun.seconds - 0.4);
  check("it does not move while stunned", Math.hypot(ram.x - stunX, ram.y - stunY) < 0.1);
}

// 3. The frame on the line
{
  const run = laneRun(4, 5);
  const { sim, state, player, ram, at, names } = run;
  const [fromX, fromY] = [player.x, player.y];
  const health = player.health;
  until(run, "ramStruck", HOSTILES.ram.attackWindup + 5 / RAM_RULES.speed + 0.3);
  check("a frame that stays on the line is struck once", names() === "ramPlanted,ramLaunched,ramStruck" && Math.abs(health - player.health - ram.damage) < 1e-6);
  const thrown = Math.hypot(player.x - fromX, player.y - fromY);
  check("and thrown along it, no farther than the rule", thrown > 0.3 && thrown <= RAM_RULES.shove + 0.11);
  check("onto floor", sim.canOccupyPoint(player.x, player.y, PLAYER_RADIUS));
  check("the Ram stops there and recovers", !ram.charge && ram.attackState === "recover");
  const planted = names().split(",").length;
  steps(sim, HOSTILES.ram.attackRecovery - 0.3);
  check("it does not plant again until it has", names().split(",").length === planted);
}

// 4. Stopping it
{
  const hurt = laneRun(4);
  steps(hurt.sim, 0.2);
  hurt.sim.applyAuxDamage(hurt.ram, hurt.ram.maxHealth * RAM_RULES.stopShare - 1);
  steps(hurt.sim, 0.1);
  check("hurt for less than its share, it stays planted", hurt.ram.charge && hurt.ram.charge.phase === "planted");
  hurt.sim.applyAuxDamage(hurt.ram, 2);
  steps(hurt.sim, 0.05);
  check("hurt for a quarter of its health while planted, it does not run", hurt.names() === "ramPlanted,ramStopped" && !hurt.ram.charge && hurt.ram.attackState === "recover");

  const dazed = laneRun(4);
  steps(dazed.sim, 0.2);
  dazed.sim.dazeEnemy(dazed.ram, { seconds: 2, stagger: 1, slow: 0.3 });
  steps(dazed.sim, 0.05);
  check("dazed while planted, it does not run", dazed.names() === "ramPlanted,ramStopped" && !dazed.ram.charge);

  const blind = laneRun(4);
  [blind.player.x, blind.player.y] = hiddenFrom(blind.sim, blind.ram);
  steps(blind.sim, 0.5);
  check("with no straight way to the frame it does not plant", blind.names() === "" && !blind.ram.charge);
}

// 5. What stands in its way
{
  const { sim, state, player, ram, at, names } = laneRun(4, 6);
  const other = sim.createEnemy("brute", ...at(3), 1);
  other.speed = 1e-6;
  other.attackRange = 0;
  state.enemies.push(other);
  steps(sim, 0.1);
  [player.x, player.y] = hiddenFrom(sim, ram);
  steps(sim, HOSTILES.ram.attackWindup + 3 / RAM_RULES.speed + 0.15);
  check("a hostile on the line is knocked down as the Ram passes", sim.isDazed(other) && other.dazedUntil - state.time > RAM_RULES.knock.seconds - 0.6);
  check("and the Ram runs on", Boolean(ram.charge) || names().endsWith("ramCrashed"));
}

// 6. Mites
{
  const sim = createSim(13);
  const late = sim.createEnemy("mite", 2, 2, 30);
  const early = sim.createEnemy("mite", 2, 2, 1);
  const [low, high] = TUNING.enemies.healthVariance;
  check("a Mite's health does not rise with the wave", late.maxHealth <= HOSTILES.mite.health * high && early.maxHealth >= HOSTILES.mite.health * low);
  check("so one rifle shot kills one at any wave", HOSTILES.mite.health * high < BASE_PLAYER_STATS.damage * 0.8);
  check("its bite does", late.damage > early.damage * 3);
  check("never elite", HOSTILES.mite.eliteMods.length === 0);

  toWave(sim, 9);
  const mites = sim.state.enemies.filter((enemy) => enemy.type === "mite");
  check("wave 9 holds two clutches", mites.length === 2 * MITE_RULES.clutch, String(mites.length));
  const clutches = [mites.slice(0, MITE_RULES.clutch), mites.slice(MITE_RULES.clutch)];
  check("each clutch lands together", clutches.every((clutch) => clutch.every((mite) => Math.hypot(mite.x - clutch[0].x, mite.y - clutch[0].y) <= MITE_RULES.spread + 1.5)));
  check("on floor it can stand on", mites.every((mite) => sim.canOccupyPoint(mite.x, mite.y, mite.size)));
  check("a clutch pays the marks of a Brute", clutches.every((clutch) => clutch.reduce((sum, mite) => sum + mite.points, 0) === ENEMY_ARCHETYPES.brute.points));
  check("no Mite of a wave is elite", mites.every((mite) => !mite.isElite));
  check("none carries a field tool", mites.every((mite) => !sim.landsWithSupplies(mite)));

  // Three Mites are one kill toward a grenade.
  const belt = createSim(14);
  belt.v3.save.licences.grenades = true;
  toWave(belt, 9);
  const state = belt.state;
  state.grenades.belt = 0;
  state.grenades.kills = 0;
  const three = state.enemies.filter((enemy) => enemy.type === "mite").slice(0, 3);
  three.forEach((mite) => belt.applyAuxDamage(mite, 1e6));
  check("three Mites count as one kill toward a grenade", Math.abs(state.grenades.kills - 1) < 1e-6, String(state.grenades.kills));
  check("a full belt's worth of kills still earns one", GRENADE_RULES.killsPer > 1);

  const code = createSim(15);
  code.beginRun();
  const before = code.state.enemies.length;
  const clutch = code.castMiteClutch();
  check("the code's clutch is six, cast together", clutch.length === MITE_RULES.clutch && code.state.enemies.length + code.state.arriving.hostiles.length === before + MITE_RULES.clutch && clutch.every((mite) => Math.hypot(mite.x - clutch[0].x, mite.y - clutch[0].y) <= MITE_RULES.spread + 1.5));
}

report("rams");
