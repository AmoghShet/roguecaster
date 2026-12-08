"use strict";

// Balance harness. Plays seeded runs with a scripted player and no graphics, and reports what
// happened wave by wave, so one set of rules can be compared with another.
//
//   node tools/balance.js [--seeds 60] [--first-seed 1] [--max-wave 30] [--label v2-baseline] [--mortal-from 1]
//                         [--own none|all|<licence ids, comma separated>] [--seal 0] [--second none|shotgun|lance|mortar]
//                         [--wagers 0|1] [--temper 0|1] [--districts 1|0] [--start rifle|shotgun|lance|mortar]
//
// --own is what the save holds (V3 licences). --second puts that weapon in the frame's second
// slot from the first wave. --wagers and --temper are habits of the scripted player.
// --districts 0 with nothing owned is V2 as it was.
//
// --mortal-from W keeps the frame at full health until wave W. The scripted player rarely gets
// past wave 6 on its own, so this is how later waves are measured: with a large W every run
// reaches the cap and "damage taken" is the pressure each wave puts on a frame that never breaks;
// with W = 7, say, runs arrive at wave 7 with a full build and are mortal from there.
//
// Writes balance/<label>.json (the numbers) and balance/<label>.md (the table to read).
// The scripted player is described in tools/balance/pilot.js. It is a yardstick, not a person.

const fs = require("fs");
const path = require("path");
const { CORE_AND_DATA, SIM, loadV2, createStorage } = require("../tests/harness");
const { createPilot } = require("./balance/pilot");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { getWaveThreatBudget } = RC.data.waves;

function readArguments() {
  const options = {
    seeds: 60, "first-seed": 1, "max-wave": 30, label: "v2-baseline", "mortal-from": 1,
    own: "none", seal: 0, second: "none", start: "rifle", wagers: 0, temper: 0, districts: 1,
  };
  const given = process.argv.slice(2);
  for (let i = 0; i < given.length; i += 2) {
    const name = given[i].replace(/^--/, "");
    if (!(name in options) || given[i + 1] === undefined) {
      throw new Error(`Unknown or incomplete option "${given[i]}".`);
    }
    options[name] = typeof options[name] === "number" ? Number(given[i + 1]) : given[i + 1];
  }
  return options;
}

// One run. Returns a record per wave entered: how long it took, what it cost, what it paid.
function playRun(seed, options) {
  const maxWave = options["max-wave"];
  const mortalFrom = options["mortal-from"];
  const sim = RC.sim.createSim({ seed, storage: createStorage() });
  const state = sim.state;
  const owned = options.own === "all" ? Object.keys(RC.data.v3.LICENCES) : options.own === "none" ? [] : options.own.split(",");
  for (const id of owned) {
    sim.hasLicence(id);
    sim.v3.save.licences[id] = true;
  }
  sim.v3.save.seal = options.seal;
  // --start gives the save the Open Rack and that weapon's licence, and sets it.
  if (options.start !== "rifle") {
    sim.v3.save.licences.openRack = true;
    if (RC.data.v3.ARMAMENTS[options.start]) {
      sim.v3.save.licences[options.start] = true;
    }
    sim.v3.save.startWeapon = options.start;
  }
  sim.v3.classic = !options.districts;
  const pilot = createPilot(sim, RC, { wagers: Boolean(options.wagers), temper: Boolean(options.temper) });
  const waves = [];
  let current = null;

  sim.on("waveStarted", ({ wave }) => {
    current = {
      wave,
      hostiles: state.enemies.length + state.arriving.hostiles.length,
      startedAt: state.time,
      marksAt: state.bankedPoints,
      healthIn: state.player.health,
      maxHealth: state.player.maxHealth,
      damage: 0,
      kills: 0,
      seconds: null,
      marks: null,
      healthOut: null,
      died: false,
    };
    waves.push(current);
  });
  sim.on("playerDamaged", ({ amount }) => {
    current.damage += amount;
  });
  sim.on("enemyKilled", () => {
    current.kills += 1;
  });

  function close(died) {
    current.seconds = state.time - current.startedAt;
    current.marks = state.bankedPoints - current.marksAt;
    current.healthOut = state.player.health;
    current.died = died;
  }

  sim.beginRun();
  if (options.second !== "none" && !sim.rigArmament(options.second)) {
    throw new Error(`Could not rig "${options.second}".`);
  }
  for (let tick = 0; state.running; tick += 1) {
    if (state.awaitingBuffPick) {
      close(false);
      if (current.wave >= maxWave) {
        return { seed, waves, ended: "cap" };
      }
      pilot.refit();
      continue;
    }
    // A wave that runs past ten minutes of game time is a stuck pilot, not a result.
    if (state.time - current.startedAt > 600) {
      throw new Error(`Seed ${seed} is stuck in wave ${current.wave} with ${state.enemies.length} hostiles left.`);
    }
    pilot.tick(tick);
    if (current.wave < mortalFrom) {
      state.player.health = state.player.maxHealth;
    }
    sim.step();
  }
  close(true);
  return { seed, waves, ended: "death" };
}

function quantile(values, share) {
  if (!values.length) {
    return null;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const at = (sorted.length - 1) * share;
  const low = Math.floor(at);
  const high = Math.ceil(at);
  return sorted[low] + (sorted[high] - sorted[low]) * (at - low);
}

function summarise(runs, maxWave) {
  const byWave = [];
  for (let wave = 1; wave <= maxWave; wave += 1) {
    const entered = runs.map((run) => run.waves[wave - 1]).filter(Boolean);
    if (!entered.length) {
      break;
    }
    const cleared = entered.filter((record) => !record.died);
    const marksSoFar = runs
      .filter((run) => run.waves.length >= wave)
      .map((run) => run.waves.slice(0, wave).reduce((sum, record) => sum + record.marks, 0));
    byWave.push({
      wave,
      threat: getWaveThreatBudget(wave),
      entered: entered.length,
      endedHere: entered.length - cleared.length,
      hostiles: quantile(entered.map((record) => record.hostiles), 0.5),
      secondsToClear: quantile(cleared.map((record) => record.seconds), 0.5),
      damageTaken: quantile(entered.map((record) => record.damage), 0.5),
      damageTakenQuartiles: [0.25, 0.75].map((share) => quantile(entered.map((record) => record.damage), share)),
      healthLeft: quantile(cleared.map((record) => record.healthOut / record.maxHealth), 0.5),
      killsPerSecond: quantile(entered.map((record) => record.kills / Math.max(record.seconds, 1e-6)), 0.5),
      marks: quantile(entered.map((record) => record.marks), 0.5),
      marksSoFar: quantile(marksSoFar, 0.5),
    });
  }
  const lastWave = runs.map((run) => run.waves.length);
  const marksPerRun = runs.map((run) => run.waves.reduce((sum, record) => sum + record.marks, 0));
  return {
    runs: runs.length,
    reachedCap: runs.filter((run) => run.ended === "cap").length,
    lastWave: { median: quantile(lastWave, 0.5), quartiles: [quantile(lastWave, 0.25), quantile(lastWave, 0.75)], least: Math.min(...lastWave), most: Math.max(...lastWave) },
    marksPerRun: { median: quantile(marksPerRun, 0.5), quartiles: [quantile(marksPerRun, 0.25), quantile(marksPerRun, 0.75)] },
    reached: Object.fromEntries([5, 10, 15, 20].map((wave) => [wave, runs.filter((run) => run.waves.length >= wave).length])),
    byWave,
  };
}

function fixed(value, digits = 1) {
  return value === null ? "-" : value.toFixed(digits);
}

function report(label, options, summary) {
  const lines = [
    `# Balance report: ${label}`,
    "",
    `${summary.runs} seeded runs (seeds ${options["first-seed"]} to ${options["first-seed"] + summary.runs - 1}), stopped at wave ${options["max-wave"]} if still alive. Scripted player: tools/balance/pilot.js. Save owns: ${options.own}. Seal: ${options.seal}. Starting weapon: ${options.start}. Second weapon from the start: ${options.second}. Takes wagers: ${options.wagers ? "yes" : "no"}. Tempers: ${options.temper ? "yes" : "no"}. Districts: ${options.districts ? "on" : "off"}.${options["mortal-from"] > 1 ? ` The frame is kept at full health until wave ${options["mortal-from"]}: before that, damage taken is pressure, not survival.` : ""}`,
    "",
    `- Runs ended in wave: median ${fixed(summary.lastWave.median, 0)}, middle half ${fixed(summary.lastWave.quartiles[0], 0)} to ${fixed(summary.lastWave.quartiles[1], 0)}, range ${summary.lastWave.least} to ${summary.lastWave.most}.`,
    `- Runs that reached wave 5: ${summary.reached[5]}; wave 10: ${summary.reached[10]}; wave 15: ${summary.reached[15]}; wave 20: ${summary.reached[20]}. Still alive at the cap: ${summary.reachedCap}.`,
    `- Marks per run: median ${fixed(summary.marksPerRun.median, 0)}, middle half ${fixed(summary.marksPerRun.quartiles[0], 0)} to ${fixed(summary.marksPerRun.quartiles[1], 0)}.`,
    "",
    "Every figure below is a median over the runs that entered that wave.",
    "",
    "| Wave | Threat | Runs in | Ended here | Hostiles | Seconds to clear | Damage taken | Health left | Kills a second | Marks | Marks so far |",
    "|---|---|---|---|---|---|---|---|---|---|---|",
  ];
  for (const row of summary.byWave) {
    lines.push(
      `| ${row.wave} | ${fixed(row.threat)} | ${row.entered} | ${row.endedHere} | ${fixed(row.hostiles, 0)} | ${fixed(row.secondsToClear)} | ` +
        `${fixed(row.damageTaken, 0)} | ${row.healthLeft === null ? "-" : `${fixed(row.healthLeft * 100, 0)}%`} | ${fixed(row.killsPerSecond, 2)} | ` +
        `${fixed(row.marks, 0)} | ${fixed(row.marksSoFar, 0)} |`,
    );
  }
  return `${lines.join("\n")}\n`;
}

const options = readArguments();
const started = Date.now();
const runs = [];
for (let i = 0; i < options.seeds; i += 1) {
  runs.push(playRun(options["first-seed"] + i, options));
}
const summary = summarise(runs, options["max-wave"]);
const folder = path.join(__dirname, "..", "balance");
fs.mkdirSync(folder, { recursive: true });
fs.writeFileSync(path.join(folder, `${options.label}.json`), `${JSON.stringify({ options, summary }, null, 2)}\n`);
const text = report(options.label, options, summary);
fs.writeFileSync(path.join(folder, `${options.label}.md`), text);
process.stdout.write(text);
process.stderr.write(`${runs.length} runs in ${((Date.now() - started) / 1000).toFixed(1)} s\n`);
