"use strict";

// Measurement harness. Plays seeded runs with the scripted player and no graphics, as
// tools/balance.js does, and records where and how the fighting happened rather than how hard
// it was: where the frame stood, what hurt it and from where, which weapon killed, how each
// wave ended. One habit of the scripted player can be changed at a time, to ask what the rules
// reward.
//
//   node tools/measure.js [--label base] [--seeds 300] [--first-seed 1] [--max-wave 30] [--mortal-from 1]
//                         [--own none|all|<licence ids>] [--upgrades 0|1] [--second none|shotgun|lance|mortar]
//                         [--stall 0|1] [--heal 0|1] [--armaments 1|0] [--sockets 1|0] [--turn 7]
//                         [--ground any|foundry|newest] [--wagers 0|1] [--temper 0|1] [--seat none|<module id>]
//                         [--without none|<chassis ids, comma separated>] [--elites 1|0]
//                         [--formation drawn|<formation id>] [--start-wave 1] [--cache 0|1] [--intercept 0|1]
//                         [--module-gain <n>] [--frame-health <n>] [--slope off|<health>,<damage>]
//                         [--pace <chassis>=<n>,...] [--melee stop=<n>,apart=<n>]
//
// The last four are the difficulty pass's levers (RC.data.v3.TUNE), each as the game has it
// unless given: --module-gain 1 --frame-health 0 --slope off is the game before the pass, and
// --pace brute=1 the Brute at the first game's speed, --melee stop=0.9,apart=0.84 melee chassis
// standing as the first game's do.
//
// --upgrades 1 gives the save every Foundry calibration and lane licence. --heal 1 makes the
// frame whole at the start of every wave: what stalling on the last hostile would give a player
// who did it perfectly. --seat puts one tuned module in its own lane from the first wave; with
// --sockets 0 --armaments 0 that is what the module alone is worth. --without keeps a chassis
// out of every wave (its threat is spent on the others) and --elites 0 marks no elites: what
// each is worth to the difficulty. --formation casts every wave from the first wave of
// formations in that one. --start-wave begins the descent there, as a bought entry does, with
// its refits. The other habits are described in tools/balance/pilot.js.
//
// Writes balance/measure/<label>.json and .md. Three kinds of number come out, and they are not
// worth the same: what the rules are (true whoever plays), what a changed habit gains (what the
// rules reward), and what the scripted player happened to do (the weakest: it is not a person).

const fs = require("fs");
const path = require("path");
const { CORE_AND_DATA, SIM, loadV2, createStorage } = require("../tests/harness");
const { createPilot } = require("./balance/pilot");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { EDGE_RULES, DISTRICTS, LICENCES } = RC.data.v3;
const { RUN_BUFF_LANES } = RC.data.constants;
const { normalizeAngle } = RC.core.math;

// A cell by how many of the eight around it are floor: a passage or a doorway, the side of a
// room, or open floor.
const SHAPES = ["narrow", "side", "open"];
function shapeOf(sim, cellX, cellY) {
  let open = 0;
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      if ((dx || dy) && sim.isFloorCell(cellX + dx, cellY + dy)) {
        open += 1;
      }
    }
  }
  return open <= 2 ? 0 : open <= 5 ? 1 : 2;
}

function readArguments() {
  const options = {
    label: "base", seeds: 300, "first-seed": 1, "max-wave": 30, "mortal-from": 1,
    own: "none", upgrades: 0, second: "none", stall: 0, heal: 0, armaments: 1, sockets: 1, turn: 7,
    ground: "any", wagers: 0, temper: 0, seat: "none", without: "none", elites: 1, formation: "drawn", "start-wave": 1, cache: 0, intercept: 0,
    "module-gain": "game", "frame-health": "game", slope: "game", pace: "game", melee: "game",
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

function bump(tally, key, by = 1) {
  tally[key] = (tally[key] || 0) + by;
}

function playRun(seed, options) {
  const sim = RC.sim.createSim({ seed, storage: createStorage() });
  const state = sim.state;
  const owned = options.own === "all" ? Object.keys(LICENCES) : options.own === "none" ? [] : options.own.split(",");
  for (const id of owned) {
    sim.hasLicence(id);
    sim.v3.save.licences[id] = true;
  }
  if (options.upgrades) {
    for (const [id, upgrade] of Object.entries(RC.data.upgrades.PERMANENT_UPGRADES)) {
      state.persistentUpgrades[id] = upgrade.costs.length;
    }
  }
  const pilot = createPilot(sim, RC, {
    wagers: Boolean(options.wagers), temper: Boolean(options.temper), stall: Boolean(options.stall),
    armaments: Boolean(options.armaments), sockets: Boolean(options.sockets), turnRate: options.turn, ground: options.ground,
    cache: Boolean(options.cache), intercept: Boolean(options.intercept),
  });
  const waves = [];
  const offered = new Set();
  let current = null;
  let fresh = new Set();
  let seenGround = null;
  let weaponHeld = null;
  let pendingRefit = null;
  let lastHurt = null;
  const firedBy = new Map();
  const lastHitWith = new Map();

  const cellKey = (x, y) => Math.floor(y) * state.mapWidth + Math.floor(x);
  const sockets = () => RUN_BUFF_LANES.map((lane) => (state.runBuffs[lane] ? state.runBuffs[lane].id : "-"));

  const openWave = ({ wave }) => {
    if (options.heal) {
      state.player.health = state.player.maxHealth;
    }
    if (pendingRefit) {
      const now = sockets();
      const record = waves[waves.length - 1].refit;
      record.offers = pendingRefit.offers;
      record.seated = now.filter((id, lane) => id !== pendingRefit.sockets[lane]);
      record.displaced = pendingRefit.sockets.filter((id, lane) => id !== "-" && id !== now[lane]);
      pendingRefit = null;
    }
    fresh = new Set();
    if (state.newGround && state.newGround !== seenGround) {
      seenGround = state.newGround;
      fresh = new Set(state.newGround.cells.map((cell) => cell.y * state.mapWidth + cell.x));
    }
    const floorShape = [0, 0, 0];
    const floorZone = {};
    for (const cell of state.floorCells) {
      floorShape[shapeOf(sim, cell.x, cell.y)] += 1;
      bump(floorZone, sim.zoneAt(cell.x, cell.y));
    }
    const roster = {};
    let elites = 0;
    for (const hostile of [...state.enemies, ...state.arriving.hostiles]) {
      bump(roster, hostile.type);
      elites += hostile.isElite ? 1 : 0;
    }
    current = {
      wave,
      startedAt: state.time,
      healthIn: state.player.health,
      maxHealth: state.player.maxHealth,
      roster,
      elites,
      floor: state.floorCells.length,
      floorShape,
      floorZone,
      floorFresh: fresh.size,
      ticks: 0,
      empty: 0,
      calm: 0,
      retreat: 0,
      stalled: 0,
      standShape: [0, 0, 0],
      standZone: {},
      standFresh: 0,
      cells: new Set(),
      edgesLit: [0, 0, 0, 0],
      inReach: 0,
      inReachTicks: 0,
      mostInReach: 0,
      switches: 0,
      shots: {},
      kills: 0,
      killTimes: [],
      killsBy: {},
      killsOf: {},
      killsByOf: {},
      killStandShape: [0, 0, 0],
      killFallShape: [0, 0, 0],
      killStandZone: {},
      killStandFresh: 0,
      killFallFresh: 0,
      killRange: 0,
      healthAtLastKill: null,
      hurt: 0,
      hurtKind: {},
      hurtBy: {},
      hurtSeen: 0,
      hurtUnseen: 0,
      hurtUnseenBy: {},
      hurtUnmarked: 0,
      refit: { offers: [], seated: [], displaced: [] },
      cacheOpened: 0,
      seconds: null,
      healthOut: null,
      died: false,
    };
    waves.push(current);
  };
  sim.on("waveStarted", (event) => {
    if (!current || current.wave !== event.wave) {
      openWave(event);
    }
  });
  // A capstone's wave is come to before it begins (sim/bosses.js): what the frame takes on its
  // way to the gate is that wave's.
  sim.on("bossAwaits", () => openWave({ wave: state.wave }));
  sim.on("cacheOpened", () => {
    current.cacheOpened = 1;
  });
  sim.on("projectileSpawned", ({ projectile, enemy }) => {
    firedBy.set(projectile.id, enemy.type);
  });
  sim.on("hazardSpawned", ({ hazard, enemy }) => {
    firedBy.set(hazard, enemy.type);
  });
  sim.on("enemyHit", ({ enemy, weaponId }) => {
    lastHitWith.set(enemy.id, weaponId || "other");
  });
  sim.on("shotFired", ({ weaponId }) => {
    bump(current.shots, weaponId);
  });
  sim.on("enemyKilled", ({ enemy }) => {
    const { player } = state;
    const weapon = lastHitWith.get(enemy.id) || "other";
    current.kills += 1;
    current.killTimes.push(state.time);
    bump(current.killsBy, weapon);
    bump(current.killsOf, enemy.type);
    bump(current.killsByOf, `${weapon}>${enemy.type}`);
    current.killStandShape[shapeOf(sim, Math.floor(player.x), Math.floor(player.y))] += 1;
    current.killFallShape[shapeOf(sim, Math.floor(enemy.x), Math.floor(enemy.y))] += 1;
    bump(current.killStandZone, sim.zoneAt(player.x, player.y));
    current.killStandFresh += fresh.has(cellKey(player.x, player.y)) ? 1 : 0;
    current.killFallFresh += fresh.has(cellKey(enemy.x, enemy.y)) ? 1 : 0;
    current.killRange += Math.hypot(enemy.x - player.x, enemy.y - player.y);
    current.healthAtLastKill = player.health;
  });
  sim.on("playerDamaged", ({ amount, source }) => {
    const { player } = state;
    // What hurt, and the bearing it came from: a strike by a hostile, a shot (the way it flew
    // in), or something underfoot or of the frame's own, which has no side to come from.
    let kind = "other";
    let type = "other";
    let bearing = null;
    if (source && source.kind === "slagFloor") {
      kind = "floor";
      type = "slag";
    } else if (source && "vx" in source && firedBy.has(source.id)) {
      kind = "shot";
      type = firedBy.get(source.id);
      bearing = Math.atan2(-source.vy, -source.vx);
    } else if (source && "behavior" in source) {
      kind = "strike";
      type = source.type;
      bearing = Math.atan2(source.y - player.y, source.x - player.x);
    } else if (source && firedBy.has(source)) {
      kind = "floor";
      type = `pod:${firedBy.get(source)}`;
    } else if (source) {
      type = Object.keys(source).slice(0, 4).join(",");
    }
    current.hurt += amount;
    bump(current.hurtKind, kind, amount);
    bump(current.hurtBy, type, amount);
    lastHurt = { kind, type, seen: null, marked: null };
    if (bearing === null) {
      return;
    }
    const off = normalizeAngle(bearing - player.angle);
    if (Math.abs(off) <= EDGE_RULES.cone) {
      current.hurtSeen += amount;
      lastHurt.seen = true;
      return;
    }
    const side = Math.abs(off) > EDGE_RULES.behind ? "behind" : off > 0 ? "right" : "left";
    const marked = state.edges[side].level > 0;
    current.hurtUnseen += amount;
    bump(current.hurtUnseenBy, type, amount);
    current.hurtUnmarked += marked ? 0 : amount;
    lastHurt.seen = false;
    lastHurt.marked = marked;
  });

  function close(died) {
    current.seconds = state.time - current.startedAt;
    current.healthOut = state.player.health;
    current.died = died;
  }

  // Once a tick while a wave is being fought: where the frame is and what it can see.
  function sample() {
    const { player } = state;
    const key = cellKey(player.x, player.y);
    current.ticks += 1;
    current.standShape[shapeOf(sim, Math.floor(player.x), Math.floor(player.y))] += 1;
    bump(current.standZone, sim.zoneAt(player.x, player.y));
    current.standFresh += fresh.has(key) ? 1 : 0;
    current.cells.add(key);
    current.edgesLit[["left", "right", "behind"].filter((side) => state.edges[side].level > 0).length] += 1;
    // Melee chassis close enough to begin a strike, counted while any is.
    const inReach = state.enemies.filter((enemy) => !enemy.ranged && !enemy.boss && Math.hypot(enemy.x - player.x, enemy.y - player.y) <= enemy.attackRange + 0.14).length;
    current.inReach += inReach;
    current.inReachTicks += inReach ? 1 : 0;
    current.mostInReach = Math.max(current.mostInReach, inReach);
    if (state.activeWeaponId !== weaponHeld) {
      current.switches += weaponHeld === null ? 0 : 1;
      weaponHeld = state.activeWeaponId;
    }
    if (!state.enemies.length) {
      current.empty += 1;
      return;
    }
    const hurt = player.health < player.maxHealth;
    if (options.stall && state.enemies.length === 1 && !state.arriving.hostiles.length && hurt && player.regenRate > 0) {
      current.stalled += 1;
    }
    if (!state.enemies.some((enemy) => sim.hasClearPath(player.x, player.y, enemy.x, enemy.y))) {
      current.calm += 1;
      current.retreat += hurt ? 1 : 0;
    }
  }

  if (options["start-wave"] > 1) {
    sim.beginRunAt(options["start-wave"]);
  } else {
    sim.beginRun();
  }
  if (options.second !== "none" && !sim.rigArmament(options.second)) {
    throw new Error(`Could not rig "${options.second}".`);
  }
  if (options.seat !== "none") {
    const buff = sim.getRunBuff(options.seat);
    if (!buff) {
      throw new Error(`No module "${options.seat}".`);
    }
    sim.equipRunBuff(buff.lane, { kind: "module", offerId: "seated", id: options.seat, powerScale: 1, variantId: "tuned", variantLabel: "Tuned" });
    state.player.health = state.player.maxHealth;
  }
  for (let tick = 0; state.running; tick += 1) {
    if (state.awaitingBuffPick) {
      if (options.formation !== "drawn" && state.wave + 1 >= RC.data.v3.FORMATION_RULES.firstWave) {
        sim.setFormation(options.formation);
      }
      // A descent begun past wave 1 opens with refits, before any wave.
      if (!current) {
        pilot.refit();
        continue;
      }
      close(false);
      if (current.wave >= options["max-wave"]) {
        return { seed, waves, ended: "cap", killer: null, sockets: sockets(), offered: offered.size };
      }
      if (!pendingRefit) {
        pendingRefit = { offers: state.intermissionChoices.map((offer) => `${offer.kind}:${offer.id}`), sockets: sockets() };
        for (const offer of state.intermissionChoices) {
          offered.add(offer.id);
        }
      }
      pilot.refit();
      continue;
    }
    // A descent begun past wave 1 musters before its first wave: there is no wave to time yet.
    if (current && state.time - current.startedAt > 600) {
      throw new Error(`Seed ${seed} is stuck in wave ${current.wave} with ${state.enemies.length} hostiles left.`);
    }
    pilot.tick(tick);
    if (state.wave < options["mortal-from"]) {
      state.player.health = state.player.maxHealth;
    }
    sim.step();
    // A muster belongs to no wave's record: the wave before it is closed, the next not begun.
    if (state.running && !state.awaitingBuffPick && !sim.isMustering() && current && current.wave === state.wave) {
      sample();
    }
  }
  close(true);
  return { seed, waves, ended: "death", killer: lastHurt, sockets: sockets(), offered: offered.size };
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

function mean(values) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}

function addInto(total, tally) {
  for (const [key, value] of Object.entries(tally)) {
    bump(total, key, value);
  }
}

function shares(tally) {
  const total = Object.values(tally).reduce((sum, value) => sum + value, 0);
  return Object.fromEntries(Object.entries(tally).sort((a, b) => b[1] - a[1]).map(([key, value]) => [key, total ? value / total : 0]));
}

function summarise(runs, maxWave) {
  const byWave = [];
  const firstWave = Math.min(...runs.map((run) => run.waves[0].wave));
  for (let wave = firstWave; wave <= maxWave; wave += 1) {
    const entered = runs.map((run) => run.waves.find((record) => record.wave === wave)).filter(Boolean);
    if (!entered.length) {
      break;
    }
    const cleared = entered.filter((record) => !record.died);
    const sum = (read) => entered.reduce((total, record) => total + read(record), 0);
    const sumOf = (read) => {
      const total = {};
      for (const record of entered) {
        addInto(total, read(record));
      }
      return total;
    };
    const sumList = (read) => [0, 1, 2].map((at) => sum((record) => read(record)[at]));
    const ticks = sum((record) => record.ticks);
    const kills = sum((record) => record.kills);
    const fromHostiles = sum((record) => record.hurtSeen + record.hurtUnseen);
    const lastGaps = cleared.filter((record) => record.killTimes.length >= 2).map((record) => record.killTimes[record.killTimes.length - 1] - record.killTimes[record.killTimes.length - 2]);
    byWave.push({
      wave,
      entered: entered.length,
      endedHere: entered.length - cleared.length,
      cachesOpened: mean(entered.map((record) => record.cacheOpened)),
      hostiles: quantile(entered.map((record) => Object.values(record.roster).reduce((a, b) => a + b, 0)), 0.5),
      kinds: quantile(entered.map((record) => Object.keys(record.roster).length), 0.5),
      roster: shares(sumOf((record) => record.roster)),
      elites: mean(entered.map((record) => record.elites)),
      seconds: quantile(cleared.map((record) => record.seconds), 0.5),
      healthIn: quantile(entered.map((record) => record.healthIn / record.maxHealth), 0.5),
      healthAtLastKill: quantile(cleared.map((record) => record.healthAtLastKill / record.maxHealth), 0.5),
      healthAtLastKillQuartiles: [0.25, 0.75].map((share) => quantile(cleared.map((record) => record.healthAtLastKill / record.maxHealth), share)),
      lastGap: quantile(lastGaps, 0.5),
      lastGapUpper: quantile(lastGaps, 0.9),
      stalledSeconds: mean(entered.map((record) => record.stalled / 60)),
      time: { empty: sum((record) => record.empty) / ticks, calm: sum((record) => record.calm) / ticks, retreat: sum((record) => record.retreat) / ticks },
      retreatSeconds: quantile(entered.map((record) => record.retreat / 60), 0.5),
      floor: quantile(entered.map((record) => record.floor), 0.5),
      visited: quantile(entered.map((record) => record.cells.size / record.floor), 0.5),
      shape: {
        floor: sumList((record) => record.floorShape).map((value, _, all) => value / all.reduce((a, b) => a + b, 0)),
        stand: sumList((record) => record.standShape).map((value) => value / ticks),
        killStand: sumList((record) => record.killStandShape).map((value) => value / kills),
        killFall: sumList((record) => record.killFallShape).map((value) => value / kills),
      },
      fresh: {
        floor: sum((record) => record.floorFresh) / sum((record) => record.floor),
        stand: sum((record) => record.standFresh) / ticks,
        killStand: sum((record) => record.killStandFresh) / kills,
        killFall: sum((record) => record.killFallFresh) / kills,
      },
      zone: {
        floor: shares(sumOf((record) => record.floorZone)),
        stand: shares(sumOf((record) => record.standZone)),
        killStand: shares(sumOf((record) => record.killStandZone)),
      },
      edgesLit: [0, 1, 2, 3].map((at) => sum((record) => record.edgesLit[at]) / ticks),
      inReach: sum((record) => record.inReach) / Math.max(1, sum((record) => record.inReachTicks)),
      mostInReach: mean(entered.map((record) => record.mostInReach)),
      killRange: sum((record) => record.killRange) / kills,
      switches: mean(entered.map((record) => record.switches)),
      shots: shares(sumOf((record) => record.shots)),
      killsBy: shares(sumOf((record) => record.killsBy)),
      killsByOf: sumOf((record) => record.killsByOf),
      hurt: quantile(entered.map((record) => record.hurt), 0.5),
      hurtKind: shares(sumOf((record) => record.hurtKind)),
      hurtBy: shares(sumOf((record) => record.hurtBy)),
      unseen: fromHostiles ? sum((record) => record.hurtUnseen) / fromHostiles : null,
      unseenBy: shares(sumOf((record) => record.hurtUnseenBy)),
      unmarked: fromHostiles ? sum((record) => record.hurtUnmarked) / fromHostiles : null,
    });
  }
  const lastWave = runs.map((run) => run.waves[run.waves.length - 1].wave);
  const spread = Math.sqrt(mean(lastWave.map((value) => (value - mean(lastWave)) ** 2)) / runs.length);
  const seconds = runs.map((run) => run.waves.reduce((total, record) => total + record.seconds, 0));
  const deaths = runs.filter((run) => run.ended === "death");
  const killers = {};
  const killerKinds = {};
  for (const run of deaths) {
    bump(killers, run.killer ? run.killer.type : "none");
    bump(killerKinds, !run.killer ? "none" : run.killer.seen === null ? "underfoot" : run.killer.seen ? "in view" : run.killer.marked ? "out of view, marked" : "out of view, unmarked");
  }
  const refits = runs.flatMap((run) => run.waves.map((record) => record.refit).filter((refit) => refit.offers.length));
  const offeredCount = {};
  const seatedCount = {};
  const displacedCount = {};
  for (const refit of refits) {
    for (const offer of refit.offers) {
      bump(offeredCount, offer.replace(/^[a-z]+:/, ""));
    }
    for (const id of refit.seated) {
      bump(seatedCount, id);
    }
    for (const id of refit.displaced) {
      bump(displacedCount, id);
    }
  }
  return {
    runs: runs.length,
    lastWave: { mean: mean(lastWave), error: spread, median: quantile(lastWave, 0.5), quartiles: [quantile(lastWave, 0.25), quantile(lastWave, 0.75)], least: Math.min(...lastWave), most: Math.max(...lastWave) },
    entered: Object.fromEntries([2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20].map((wave) => [wave, runs.filter((run) => run.waves[run.waves.length - 1].wave >= wave).length / runs.length])),
    runSeconds: { median: quantile(seconds, 0.5), quartiles: [quantile(seconds, 0.25), quantile(seconds, 0.75)] },
    timeInFirstTwoWaves: runs.reduce((total, run) => total + run.waves.filter((record) => record.wave <= 2).reduce((a, record) => a + record.seconds, 0), 0) / seconds.reduce((a, b) => a + b, 0),
    killers: shares(killers),
    killerKinds: shares(killerKinds),
    refitsPerRun: quantile(runs.map((run) => run.waves.filter((record) => record.refit.offers.length).length), 0.5),
    modulesOfferedPerRun: quantile(runs.map((run) => run.offered), 0.5),
    socketSets: new Set(runs.map((run) => run.sockets.join("+"))).size,
    fullSocketRuns: runs.filter((run) => !run.sockets.includes("-")).length / runs.length,
    offered: offeredCount,
    seated: seatedCount,
    displaced: displacedCount,
    byWave,
  };
}

function fixed(value, digits = 1) {
  return value === null || value === undefined || Number.isNaN(value) ? "-" : value.toFixed(digits);
}

function percent(value) {
  return value === null || value === undefined || Number.isNaN(value) ? "-" : `${Math.round(value * 100)}%`;
}

function tallyLine(tally, most = 6) {
  return Object.entries(tally).slice(0, most).map(([key, value]) => `${key} ${percent(value)}`).join(", ") || "-";
}

function table(head, rows) {
  return [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((row) => `| ${row.join(" | ")} |`), ""];
}

function report(label, options, summary) {
  const zoneName = (tally) => tallyLine(Object.fromEntries(Object.entries(tally).map(([zone, value]) => [DISTRICTS[zone].label, value])));
  const triple = (list) => list.map(percent).join(" / ");
  const set = Object.entries(options).filter(([name]) => !["label", "seeds", "first-seed"].includes(name)).map(([name, value]) => `${name} ${value}`).join(", ");
  const rows = summary.byWave;
  return [
    `# Measurement: ${label}`,
    "",
    `${summary.runs} seeded runs from seed ${options["first-seed"]}. Options: ${set}. Scripted player: tools/balance/pilot.js.`,
    "",
    `- Last wave: mean ${fixed(summary.lastWave.mean, 2)} (standard error ${fixed(summary.lastWave.error, 2)}), median ${fixed(summary.lastWave.median, 0)}, middle half ${fixed(summary.lastWave.quartiles[0], 0)} to ${fixed(summary.lastWave.quartiles[1], 0)}, range ${summary.lastWave.least} to ${summary.lastWave.most}.`,
    `- Share of runs entering wave: ${Object.entries(summary.entered).map(([wave, share]) => `${wave}: ${percent(share)}`).join(", ")}.`,
    `- Run length: median ${fixed(summary.runSeconds.median, 0)} s, middle half ${fixed(summary.runSeconds.quartiles[0], 0)} to ${fixed(summary.runSeconds.quartiles[1], 0)} s. Share of all play time spent in waves 1 and 2: ${percent(summary.timeInFirstTwoWaves)}.`,
    `- What dealt the last blow: ${tallyLine(summary.killers, 8)}.`,
    `- Where the last blow came from: ${tallyLine(summary.killerKinds)}.`,
    `- Refits per run: median ${fixed(summary.refitsPerRun, 0)}. Different modules offered in a run: median ${fixed(summary.modulesOfferedPerRun, 0)}. Runs ending with three sockets full: ${percent(summary.fullSocketRuns)}. Different socket sets at the end: ${summary.socketSets} in ${summary.runs} runs.`,
    "",
    "## How each wave ends",
    "",
    "Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).",
    "",
    ...table(
      ["Wave", "Runs in", "Ended here", "Hostiles", "Kinds", "Elites", "Seconds", "Health in", "Health at last kill (middle half)", "Gap before last kill, median / 90th", "Stalled s"],
      rows.map((row) => [
        row.wave, row.entered, row.endedHere, fixed(row.hostiles, 0), fixed(row.kinds, 0), fixed(row.elites, 1), fixed(row.seconds), percent(row.healthIn),
        `${percent(row.healthAtLastKill)} (${percent(row.healthAtLastKillQuartiles[0])} to ${percent(row.healthAtLastKillQuartiles[1])})`,
        `${fixed(row.lastGap)} / ${fixed(row.lastGapUpper)}`, fixed(row.stalledSeconds),
      ]),
    ),
    "## Where the frame stands",
    "",
    "Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.",
    "",
    ...table(
      ["Wave", "Floor cells", "Floor", "Time", "Kills from", "Kills at", "Share of floor walked", "Kill range"],
      rows.map((row) => [row.wave, fixed(row.floor, 0), triple(row.shape.floor), triple(row.shape.stand), triple(row.shape.killStand), triple(row.shape.killFall), percent(row.visited), fixed(row.killRange)]),
    ),
    "## New ground and districts",
    "",
    "New ground is floor that opened at the start of the wave.",
    "",
    ...table(
      ["Wave", "New ground: of floor", "of time", "of kills from", "of kills at", "Floor by district", "Time by district", "Kills from, by district"],
      rows.map((row) => [row.wave, percent(row.fresh.floor), percent(row.fresh.stand), percent(row.fresh.killStand), percent(row.fresh.killFall), zoneName(row.zone.floor), zoneName(row.zone.stand), zoneName(row.zone.killStand)]),
    ),
    "## What hurts and from where",
    "",
    "Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.",
    "",
    ...table(
      ["Wave", "Damage taken", "By kind", "By source", "Out of view", "Out of view and unmarked", "Out of view, by source", "Edge marks lit: 0 / 1 / 2 / 3", "Melee in reach: while any / most in the wave (mean)"],
      rows.map((row) => [row.wave, fixed(row.hurt, 0), tallyLine(row.hurtKind), tallyLine(row.hurtBy, 5), percent(row.unseen), percent(row.unmarked), tallyLine(row.unseenBy, 4), row.edgesLit.map(percent).join(" / "), `${fixed(row.inReach)} / ${fixed(row.mostInReach)}`]),
    ),
    "## Pace",
    "",
    "Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.",
    "",
    ...table(
      ["Wave", "Empty", "Calm", "Retreat", "Retreat seconds (median)"],
      rows.map((row) => [row.wave, percent(row.time.empty), percent(row.time.calm), percent(row.time.retreat), fixed(row.retreatSeconds)]),
    ),
    "## Weapons",
    "",
    ...table(
      ["Wave", "Switches a wave", "Shots by weapon", "Kills by weapon"],
      rows.map((row) => [row.wave, fixed(row.switches, 1), tallyLine(row.shots), tallyLine(row.killsBy)]),
    ),
    "## Who a wave is made of",
    "",
    ...table(["Wave", "Roster"], rows.map((row) => [row.wave, tallyLine(row.roster, 9)])),
    "## Modules",
    "",
    ...table(
      ["Module", "Offered", "Seated", "Displaced"],
      Object.keys(summary.offered).sort((a, b) => summary.offered[b] - summary.offered[a]).map((id) => [id, summary.offered[id], summary.seated[id] || 0, summary.displaced[id] || 0]),
    ),
  ].join("\n");
}

const options = readArguments();
// The game's own tables are changed in place: this process plays nothing else.
for (const id of options.without === "none" ? [] : options.without.split(",")) {
  RC.data.v3.getChassis(id).introWave = Infinity;
}
if (!options.elites) {
  for (const chassis of Object.values(RC.data.enemies.ENEMY_ARCHETYPES)) {
    chassis.eliteMods = [];
  }
}
const { TUNE, MODULE_GAINS } = RC.data.v3;
if (options["module-gain"] !== "game") {
  TUNE.moduleGain = Number(options["module-gain"]);
  for (const id of Object.keys(MODULE_GAINS)) {
    delete MODULE_GAINS[id];
  }
}
if (options["frame-health"] !== "game") {
  TUNE.frameHealth = Number(options["frame-health"]);
}
if (options.pace !== "game") {
  for (const each of options.pace.split(",")) {
    const [chassis, share] = each.split("=");
    TUNE.pace[chassis] = Number(share);
  }
}
if (options.melee !== "game") {
  for (const each of options.melee.split(",")) {
    const [lever, share] = each.split("=");
    TUNE.melee[lever] = Number(share);
  }
}
if (options.slope !== "game") {
  const [healthPerWave, damagePerWave] = options.slope.split(",").map(Number);
  TUNE.slope = options.slope === "off" ? null : { ...TUNE.slope, healthPerWave, damagePerWave };
}
const started = Date.now();
const runs = [];
for (let i = 0; i < options.seeds; i += 1) {
  runs.push(playRun(options["first-seed"] + i, options));
}
const summary = summarise(runs, options["max-wave"]);
const folder = path.join(__dirname, "..", "balance", "measure");
fs.mkdirSync(folder, { recursive: true });
fs.writeFileSync(path.join(folder, `${options.label}.json`), `${JSON.stringify({ options, summary }, null, 2)}\n`);
const text = report(options.label, options, summary);
fs.writeFileSync(path.join(folder, `${options.label}.md`), text);
process.stdout.write(text);
process.stderr.write(`${runs.length} runs in ${((Date.now() - started) / 1000).toFixed(1)} s\n`);
