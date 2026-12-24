"use strict";

// What V3 does to the hostiles: three changes to chassis of v1's, two elite modifiers, and the
// Arrestor with its ring. Each block checks one line of ENEMY_PLAN.md.
// Run: node tests/hostiles.test.js   (no dependencies; exits non-zero on any failure)

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { STEP } = RC.sim;
const { PLAYER_RADIUS, TUNING } = RC.data.constants;
const { ENEMY_ARCHETYPES, ELITE_MODS } = RC.data.enemies;
const { getEliteCount } = RC.data.waves;
const { HOSTILE_RULES, ELITE_RULES, ELITES, HOSTILES, ARRESTOR_RULES, GRENADES, RELAY_BREAK, CHEATS, TWISTS, HOSTILE_COPY, HOSTILE_WIKI, HOSTILE_NOTES, FIRST_NOTES, FIRST_ARCHIVE, FORMATIONS } = RC.data.v3;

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

function toWave(sim, wave) {
  if (!sim.state.running) {
    sim.beginRun();
  }
  while (sim.state.wave < wave) {
    clearWave(sim);
    sim.skipBuffDraft();
  }
}

function steps(sim, seconds) {
  for (let i = 0; i < Math.round(seconds / STEP); i += 1) {
    sim.state.player.health = sim.state.player.maxHealth;
    sim.step();
  }
}

// The longest straight run of open floor at least a cell from any wall: where it starts and
// which way it goes.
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

// A run on the first wave's ground with the wave taken away: the frame at the start of a lane,
// looking down it. at(d) is the point d cells along the lane.
function laneRun(seed, length = 10) {
  const sim = createSim(seed);
  sim.beginRun();
  const state = sim.state;
  state.enemies = [];
  const lane = findLane(sim, length);
  state.player.x = lane.x;
  state.player.y = lane.y;
  state.player.angle = Math.atan2(lane.dy, lane.dx);
  const at = (along) => [lane.x + lane.dx * along, lane.y + lane.dy * along];
  return { sim, state, player: state.player, lane, at };
}

function place(sim, type, x, y, wave = 1) {
  const hostile = sim.createEnemy(type, x, y, wave);
  hostile.attackTimer = 0;
  sim.state.enemies.push(hostile);
  return hostile;
}

// A hostile that stands where it is put and does nothing.
function park(sim, type, x, y, wave = 1) {
  const hostile = place(sim, type, x, y, wave);
  hostile.speed = 1e-6;
  hostile.attackRange = 0;
  hostile.health = hostile.maxHealth = 5000;
  return hostile;
}

// A place the frame can stand that `from` cannot see.
function hiddenFrom(sim, from) {
  const { map } = sim.state;
  for (let cellY = 1; cellY < map.height - 1; cellY += 1) {
    for (let cellX = 1; cellX < map.width - 1; cellX += 1) {
      const x = cellX + 0.5;
      const y = cellY + 0.5;
      if (sim.canOccupyPoint(x, y, PLAYER_RADIUS) && !sim.hasClearPath(from.x, from.y, x, y)) {
        return { x, y };
      }
    }
  }
  throw new Error("Nowhere is hidden.");
}

const away = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const dazed = (sim, hostile) => hostile.dazedUntil > sim.state.time;

// 1. Classic: none of it
{
  const sim = createSim(3, true);
  toWave(sim, 12);
  const state = sim.state;
  check("classic: no Arrestor is scheduled", !state.enemies.some((enemy) => enemy.type === "arrestor"));
  check("classic: elites carry only v1's modifiers", state.enemies.filter((enemy) => enemy.isElite).every((enemy) => ELITE_MODS[enemy.eliteMod]));
  const elites = Array.from({ length: 200 }, () => {
    const brute = sim.createEnemy("brute", 0, 0, 20);
    sim.applyEliteMod(brute, "armored");
    return brute;
  });
  state.wave = 20;
  sim.dealHostileElites(elites);
  check("classic: none is dealt one of V3's", elites.every((enemy) => enemy.eliteMod === "armored"));
  state.enemies = [];
  const seeder = sim.createEnemy("seeder", 0, 0, 1);
  const scout = park(sim, "scout", state.player.x, state.player.y);
  sim.spawnHazardPod(seeder, scout.x, scout.y);
  const spitter = place(sim, "spitter", scout.x, scout.y);
  sim.startEnemyAttack(spitter, 0);
  sim.step();
  check("classic: a pod does not slow a hostile", scout.slowUntil <= state.time);
  sim.applyAuxDamage(spitter, 1e6);
  check("classic: a Spitter killed winding up does nothing to its neighbours", !dazed(sim, scout));
}

// 2. Seeder: its pod slows hostiles as it slows the frame
{
  const { sim, state, player, at } = laneRun(5);
  const seeder = sim.createEnemy("seeder", 0, 0, 1);
  const inside = park(sim, "scout", ...at(4));
  const outside = park(sim, "scout", ...at(4 + seeder.hazardRadius + 0.3));
  sim.spawnHazardPod(seeder, inside.x, inside.y);
  const [pod] = state.hazards;
  const health = inside.health;
  steps(sim, 0.5);
  check("a hostile in a pod is slowed", inside.slowUntil > state.time && inside.slowFactor === pod.slowFactor, `${inside.slowFactor}`);
  check("by what slows the frame in it", pod.slowFactor === ENEMY_ARCHETYPES.seeder.hazardSlowFactor);
  check("one beside the pod is not", outside.slowUntil <= state.time);
  check("the pod does not burn hostiles", inside.health === health);
  const before = player.health;
  player.x = pod.x;
  player.y = pod.y;
  sim.step();
  check("it still burns the frame", player.health < before);
  player.x = at(0)[0];
  player.y = at(0)[1];
  inside.x = outside.x;
  inside.y = outside.y - 0.01;
  steps(sim, HOSTILE_RULES.podWake + 0.05);
  check("stepping out of it ends the slow", inside.slowUntil <= state.time);
  // A walking hostile covers less ground through a pod.
  const walk = (podded) => {
    const run = laneRun(5);
    const walker = place(run.sim, "brute", ...run.at(7));
    walker.attackTimer = 99;
    if (podded) {
      for (const along of [6.6, 6, 5.4, 4.8]) {
        run.sim.spawnHazardPod(seeder, ...run.at(along));
      }
    }
    steps(run.sim, 1.5);
    return 7 - away(walker, run.player);
  };
  const [free, slowed] = [walk(false), walk(true)];
  check("a pack walks slower through a pod", slowed < free * 0.85, `${free.toFixed(2)} against ${slowed.toFixed(2)}`);
}

// 3. Spitter: killed winding up, its cast bursts
{
  const { sim, state, at } = laneRun(6);
  const { cookOff } = HOSTILE_RULES;
  const spitter = place(sim, "spitter", ...at(5));
  const near = park(sim, "brute", ...at(5 - (cookOff.radius - 0.2)));
  const far = park(sim, "brute", ...at(5 + cookOff.radius + 0.4));
  const events = [];
  sim.on("castCookedOff", (event) => events.push(event));
  sim.startEnemyAttack(spitter, 0);
  sim.applyAuxDamage(spitter, 1e6);
  check("a Spitter killed while winding up bursts", events.length === 1 && events[0].spitter === spitter);
  check("a hostile within reach is dazed", dazed(sim, near) && Math.abs(near.dazedUntil - state.time - cookOff.seconds) < 1e-9 && near.staggerUntil > state.time);
  check("one beyond it is not", !dazed(sim, far));
  check("the burst says who it caught", events[0].dazed.length === 1 && events[0].dazed[0] === near);
  check("it hurts nothing", near.health === near.maxHealth && far.health === far.maxHealth);
  const idle = place(sim, "spitter", ...at(5));
  far.x = idle.x;
  far.y = idle.y + 0.3;
  sim.applyAuxDamage(idle, 1e6);
  check("a Spitter killed at any other time does not", events.length === 1 && !dazed(sim, far));
  const fired = place(sim, "spitter", ...at(5));
  sim.startEnemyAttack(fired, 0);
  sim.dazeEnemy(fired, GRENADES.shock);
  sim.applyAuxDamage(fired, 1e6);
  check("nor one whose wind-up a daze had already taken", events.length === 1);
}

// 4. Bulwark: dazed, it cannot brace
{
  const { sim, state, player, at } = laneRun(7);
  const bulwark = place(sim, "bulwark", ...at(5));
  bulwark.speed = 1e-6;
  bulwark.facingAngle = Math.atan2(player.y - bulwark.y, player.x - bulwark.x);
  steps(sim, 0.6);
  const raw = 100;
  const braced = sim.getShotDamage(bulwark, "rifle", raw, {});
  check("a Bulwark facing the frame braces", bulwark.shielded && bulwark.braceStrength > 0.9 && sim.isBulwarkBraceBlocking(bulwark, player.x, player.y));
  check("and its brace turns most of a shot away", Math.abs(braced - raw * bulwark.braceDamageScale) < 1e-9 && braced < raw * 0.5, String(braced));
  sim.dazeEnemy(bulwark, GRENADES.shock);
  sim.step();
  check("dazed, it drops the brace", !bulwark.shielded && !sim.isBulwarkBraceBlocking(bulwark, player.x, player.y));
  check("and takes a shot in full from the front", sim.getShotDamage(bulwark, "rifle", raw, {}) === raw);
  steps(sim, 0.4);
  check("the brace is seen to drop", bulwark.braceStrength < 0.1, String(bulwark.braceStrength));
  steps(sim, GRENADES.shock.seconds);
  check("the daze over, it braces again", bulwark.shielded && sim.isBulwarkBraceBlocking(bulwark, player.x, player.y));
}

// 5. Elite modifiers: who gets them and when
{
  const sim = createSim(9);
  sim.beginRun();
  const state = sim.state;
  const deal = (type, wave, count = 600) => {
    state.wave = wave;
    const elites = Array.from({ length: count }, () => {
      const enemy = sim.createEnemy(type, 3, 4, wave);
      sim.applyEliteMod(enemy, sim.pick(ENEMY_ARCHETYPES[type].eliteMods));
      return enemy;
    });
    sim.dealHostileElites(elites);
    return elites;
  };
  const share = (elites, id) => elites.filter((enemy) => enemy.eliteMod === id).length / elites.length;
  const near = (value, target) => Math.abs(value - target) < 0.06;

  check("Siegebound is from wave 9 and Splitfeed from wave 17", ELITES.siegebound.fromWave === 9 && ELITES.splitfeed.fromWave === 17);
  check("Siegebound: Brute, Bulwark, Seeder", ELITES.siegebound.carriers.join() === "brute,bulwark,seeder");
  check("Splitfeed: Brute, Spitter, Skulker", ELITES.splitfeed.carriers.join() === "brute,spitter,skulker");
  check("a new modifier is taken three times in ten", ELITE_RULES.chance === 0.3);
  check("before wave 9 no elite takes one", ["brute", "bulwark", "seeder", "spitter", "skulker"].every((type) => deal(type, 8, 200).every((enemy) => ELITE_MODS[enemy.eliteMod])));
  for (const type of ["bulwark", "seeder"]) {
    const dealt = deal(type, 9);
    check(`${type}: Siegebound three times in ten from wave 9`, near(share(dealt, "siegebound"), 0.3) && share(dealt, "splitfeed") === 0, share(dealt, "siegebound").toFixed(3));
    check(`${type}: never Splitfeed, at any wave`, share(deal(type, 30), "splitfeed") === 0);
  }
  const early = deal("brute", 16);
  check("brute: only Siegebound before wave 17", near(share(early, "siegebound"), 0.3) && share(early, "splitfeed") === 0);
  const late = deal("brute", 17);
  check("brute: either from wave 17, still three in ten between them", near(share(late, "siegebound") + share(late, "splitfeed"), 0.3) && share(late, "siegebound") > 0.08 && share(late, "splitfeed") > 0.08, `${share(late, "siegebound").toFixed(3)} + ${share(late, "splitfeed").toFixed(3)}`);
  for (const type of ["spitter", "skulker"]) {
    check(`${type}: not Splitfeed before wave 17`, share(deal(type, 16), "splitfeed") === 0);
    const dealt = deal(type, 17);
    check(`${type}: Splitfeed three times in ten from wave 17`, near(share(dealt, "splitfeed"), 0.3) && share(dealt, "siegebound") === 0, share(dealt, "splitfeed").toFixed(3));
  }
  for (const type of ["scout", "relay"]) {
    check(`${type}: never one of V3's`, deal(type, 30).every((enemy) => ELITE_MODS[enemy.eliteMod]));
  }

  // What is left on a hostile that takes one.
  const plain = sim.createEnemy("brute", 3, 4, 20);
  const taken = deal("brute", 20).filter((enemy) => !ELITE_MODS[enemy.eliteMod]);
  const chassis = ENEMY_ARCHETYPES.brute;
  const [low, high] = TUNING.enemies.sizeVariance;
  check("it is still an elite, named and coloured for its modifier", taken.every((enemy) => enemy.isElite && enemy.eliteLabel === ELITES[enemy.eliteMod].label && enemy.eliteAccent === ELITES[enemy.eliteMod].accent));
  check("it pays as an elite pays, once", taken.every((enemy) => enemy.reward === Math.round(plain.reward * TUNING.enemies.eliteRewardScale) && enemy.points === plain.points + TUNING.enemies.elitePointBonus));
  check("nothing of the modifier it drew is left on it", taken.every((enemy) => enemy.attackWindup === chassis.attackWindup && enemy.attackRecovery === chassis.attackRecovery && enemy.health === enemy.maxHealth && enemy.size >= chassis.size * low && enemy.size <= chassis.size * high));
  check("it stays where it was placed", taken.every((enemy) => enemy.x === 3 && enemy.y === 4 && enemy.attackTargetX === 3 && enemy.attackTargetY === 4));
  check("and keeps its identity", new Set(taken.map((enemy) => enemy.id)).size === taken.length);
}

// 6. A wave has no more elites than v1 gives it
{
  for (const seed of [2, 11]) {
    const sim = createSim(seed);
    for (const wave of [9, 14, 18]) {
      toWave(sim, wave);
      const elites = sim.state.enemies.filter((enemy) => enemy.isElite && enemy.eliteLabel !== TWISTS.hunter.label);
      const hunted = sim.state.enemies.some((enemy) => enemy.eliteLabel === TWISTS.hunter.label);
      check(`seed ${seed}, wave ${wave}: as many elites as v1 deals`, elites.length + (hunted ? 1 : 0) >= getEliteCount(wave) && elites.length <= getEliteCount(wave), `${elites.length} of ${getEliteCount(wave)}`);
      const own = sim.state.enemies.filter((enemy) => ENEMY_ARCHETYPES[enemy.type]);
      // A formation's lead may hold more of a chassis than v1 would cast (tests/formations.test.js).
      const most = (type) => sim.state.formation.active.reduce((sum, id) => sum + FORMATIONS[id].lead.filter((entry) => entry[0] === type).reduce((held, entry) => held + entry[2], 0), 0);
      check(`seed ${seed}, wave ${wave}: no chassis of v1's is over its cap, or over what its formation's lead may hold`, Object.entries(ENEMY_ARCHETYPES).every(([type, chassis]) => own.filter((enemy) => enemy.type === type).length <= Math.max(chassis.maxPerWave ?? Infinity, most(type))));
    }
  }
}

// 7. Siegebound
{
  const { sim, state, at } = laneRun(8);
  state.grenades.endless = true;
  state.grenades.belt = 2;
  const make = (type, x, y) => {
    const enemy = park(sim, type, x, y);
    return enemy;
  };
  const speedOf = (modId) => {
    const run = createSim(21);
    run.beginRun();
    const enemy = run.createEnemy("brute", 0, 0, 9);
    const before = enemy.speed;
    run.applyEliteMod(enemy, modId);
    return enemy.speed / before;
  };
  check("it is 12% slower", Math.abs(speedOf("siegebound") - 0.88) < 1e-9);
  const steady = make("brute", ...at(4));
  sim.applyEliteMod(steady, "siegebound");
  const plain = make("brute", ...at(4.6));
  check("it cannot be dazed", sim.dazeEnemy(steady, GRENADES.shock) === false && !dazed(sim, steady) && !steady.staggerUntil);
  check("where a plain one can", sim.dazeEnemy(plain, GRENADES.shock) === true && dazed(sim, plain));
  sim.startEnemyAttack(steady, 0);
  sim.dazeEnemy(steady, RELAY_BREAK);
  check("a strike it is winding up is not lost", steady.attackState === "windup");

  // A shock grenade and a frag, each with one of either kind in reach.
  const run = laneRun(8);
  run.state.grenades.endless = true;
  run.state.grenades.belt = 2;
  check("a shock is thrown", run.sim.throwGrenade("shock") === true);
  const [shock] = run.state.grenades.flying;
  const held = park(run.sim, "bulwark", shock.x - run.lane.dx * 0.5, shock.y - run.lane.dy * 0.5);
  run.sim.applyEliteMod(held, "siegebound");
  const caught = park(run.sim, "brute", shock.x - run.lane.dx * 1, shock.y - run.lane.dy * 1);
  let burst = null;
  run.sim.on("grenadeBurst", (event) => { burst = event; });
  steps(run.sim, shock.flight + 0.05);
  check("a shock grenade dazes the plain one and not the Siegebound", dazed(run.sim, caught) && !dazed(run.sim, held));
  check("and counts only what it dazed", burst && shock.caught.length === 1 && shock.caught[0] === caught);
  steps(run.sim, GRENADES.cooldown + 0.1);
  check("a frag is thrown", run.sim.throwGrenade("frag") === true);
  const [frag] = run.state.grenades.flying;
  held.x = frag.x - run.lane.dx * 0.7;
  held.y = frag.y - run.lane.dy * 0.7;
  caught.x = frag.x - run.lane.dx * 1.3;
  caught.y = frag.y - run.lane.dy * 1.3;
  const from = { held: { x: held.x, y: held.y }, caught: { x: caught.x, y: caught.y } };
  const health = held.health;
  steps(run.sim, frag.flight + 0.05);
  check("a frag hurts it", held.health < health);
  check("and does not throw it back", away(held, from.held) < 0.02, away(held, from.held).toFixed(3));
  check("where it throws a plain one back", away(caught, from.caught) > 0.05, away(caught, from.caught).toFixed(3));

  // Slows are not dazes.
  const seeder = sim.createEnemy("seeder", 0, 0, 1);
  sim.spawnHazardPod(seeder, steady.x, steady.y);
  sim.step();
  check("a pod still slows it", steady.slowUntil > state.time);
}

// 8. Splitfeed
{
  const { sim, state, at } = laneRun(10);
  const keeper = park(sim, "scout", ...at(8));
  const elite = park(sim, "brute", ...at(4), 17);
  sim.applyEliteMod(elite, "splitfeed");
  const spot = { x: elite.x, y: elite.y };
  const score = state.score;
  const events = [];
  sim.on("arrivalsCast", (event) => events.push(event));
  sim.applyAuxDamage(elite, 1e6);
  const [cast] = state.arriving.hostiles;
  check("when it dies a Scout is being cast in", state.arriving.hostiles.length === 1 && cast.type === "scout" && events.length === 1);
  check("where it stood", cast.x === spot.x && cast.y === spot.y);
  check("after a short cast-in", state.arriving.timer === ELITE_RULES.splitCastIn && state.arriving.seconds === ELITE_RULES.splitCastIn && ELITE_RULES.splitCastIn < 1.5);
  check("a plain Scout: no modifier, and nothing to split into", !cast.isElite && !cast.splits);
  steps(sim, ELITE_RULES.splitCastIn - 0.1);
  check("it is not on the floor before then", !state.enemies.includes(cast));
  steps(sim, 0.2);
  check("then it lands and fights", state.enemies.includes(cast) && state.arriving.hostiles.length === 0);
  const paid = state.score;
  const kills = state.kills;
  sim.applyAuxDamage(cast, 1e6);
  check("it pays and counts as any Scout", state.score > paid && state.kills === kills + 1 && paid > score);
  check("and leaves nothing behind", state.arriving.hostiles.length === 0);

  // The wave is not over while one is still being cast.
  const last = park(sim, "skulker", ...at(5), 17);
  sim.applyEliteMod(last, "splitfeed");
  sim.applyAuxDamage(keeper, 1e6);
  sim.applyAuxDamage(last, 1e6);
  steps(sim, ELITE_RULES.splitCastIn - 0.1);
  check("the wave does not end while a Scout is being cast in", state.enemies.length === 0 && !state.awaitingBuffPick && state.waveDelay === 0);
  steps(sim, 0.3);
  check("the Scout it leaves has to be killed too", state.enemies.length === 1 && state.enemies[0].type === "scout" && !state.awaitingBuffPick);

  // Two dying close together land together.
  const pair = [park(sim, "brute", ...at(3), 17), park(sim, "brute", ...at(6), 17)];
  pair.forEach((enemy) => sim.applyEliteMod(enemy, "splitfeed"));
  sim.applyAuxDamage(pair[0], 1e6);
  steps(sim, 0.5);
  sim.applyAuxDamage(pair[1], 1e6);
  check("a second split joins the first's cast", state.arriving.hostiles.length === 2 && Math.abs(state.arriving.timer - ELITE_RULES.splitCastIn) < 1e-9);

  // The purge code ends the wave all the same.
  const purge = CHEATS.find((cheat) => cheat.sequence === "purge");
  const doomed = park(sim, "brute", ...at(4), 17);
  sim.applyEliteMod(doomed, "splitfeed");
  purge.apply(sim);
  sim.step();
  check("the purge code takes what a Splitfeed leaves", state.enemies.length === 0 && state.arriving.hostiles.length === 0);
}

// 9. The Arrestor: what it is and when it comes
{
  const chassis = HOSTILES.arrestor;
  check("health 58, speed 1.5, no damage", chassis.health === 58 && chassis.speed === 1.5 && chassis.damage === 0);
  check("it is never elite", chassis.eliteMods.length === 0);
  // Wave 20 is a capstone's (data/bosses.js): the pair comes the wave after.
  check("one from wave 12, two from wave 21", JSON.stringify(chassis.schedule) === "[[12,1],[21,2]]");
  check("its throw takes 1.2 s and a failed one costs it 6", chassis.attackWindup === 1.2 && chassis.projectileTelegraph === 1.2 && chassis.attackRecovery === 6);
  check("the ring: three cells closing to two, held four seconds, three before another", ARRESTOR_RULES.throwRadius === 3 && ARRESTOR_RULES.radius === 2 && ARRESTOR_RULES.hold === 4 && ARRESTOR_RULES.immunity === 3);
  check("a quarter of its health stops the throw", ARRESTOR_RULES.stopShare === 0.25);
  check("it keeps five to seven cells off", ARRESTOR_RULES.near === 5 && ARRESTOR_RULES.far === 7);
  check("its discharge dazes for 2.5 s", ARRESTOR_RULES.discharge.seconds === 2.5);

  const sim = createSim(4);
  const count = () => sim.state.enemies.filter((enemy) => enemy.type === "arrestor").length;
  const statuses = [];
  const banners = [];
  sim.on("status", ({ text }) => statuses.push(text));
  sim.on("banner", ({ text }) => banners.push(text));
  toWave(sim, 11);
  check("wave 11: none", count() === 0 && !sim.state.seenEnemyTypes.has("arrestor"));
  statuses.length = 0;
  banners.length = 0;
  toWave(sim, 12);
  const [first] = sim.state.enemies.filter((enemy) => enemy.type === "arrestor");
  check("wave 12: one", count() === 1);
  check("announced as a new hostile, by name", sim.state.seenEnemyTypes.has("arrestor") && statuses.some((text) => text.includes("Arrestor")) && banners.some((text) => text === RC.data.copy.BANNERS.waveNewHostile(12)), statuses.join(" | "));
  check("at the wave's strength", Math.abs(first.maxHealth / (58 * (1 + 11 * TUNING.enemies.healthPerWave)) - 1) < 0.2 && first.damage === 0 && !first.isElite);
  check("placed on open floor, away from the frame", sim.canOccupyPoint(first.x, first.y, first.size) && away(first, sim.state.player) > 3);
  toWave(sim, 19);
  check("wave 19: still one", count() === 1);
  toWave(sim, 21);
  check("wave 21: two", count() === 2);
  check("never elite", sim.state.enemies.filter((enemy) => enemy.type === "arrestor").every((enemy) => !enemy.isElite));
  toWave(sim, 26);
  check("wave 26: two, and the rest of the wave is within the roster's limit", count() === 2 && sim.state.enemies.length - count() <= TUNING.waves.rosterLimit, String(sim.state.enemies.length));

  // Never the Hunter, though nothing in a wave costs more to field.
  const hunt = createSim(4);
  hunt.beginRun();
  hunt.state.enemies = [];
  place(hunt, "scout", hunt.state.player.x, hunt.state.player.y);
  place(hunt, "arrestor", hunt.state.player.x, hunt.state.player.y);
  hunt.state.twists.next = ["hunter"];
  hunt.emit("waveStarted", { wave: 1 });
  check("it is never the Hunter", hunt.state.twists.hunter && hunt.state.twists.hunter.type === "scout");
}

// 10. The Arrestor keeps its distance
{
  const { sim, state, player, at } = laneRun(12, 11);
  state.ring.immuneUntil = 1e9;
  const close = place(sim, "arrestor", ...at(2.5), 12);
  steps(sim, 2.5);
  check("approached, it backs off", away(close, player) > 4.5, away(close, player).toFixed(2));
  check("it never strikes", state.projectiles.length === 0 && player.health === player.maxHealth);
  state.enemies = [];
  const far = place(sim, "arrestor", ...at(10.5), 12);
  steps(sim, 3.5);
  check("too far off, it closes in", away(far, player) < ARRESTOR_RULES.far + 0.3, away(far, player).toFixed(2));
  steps(sim, 3);
  check("and settles between five and seven cells", away(far, player) > ARRESTOR_RULES.near - 0.3 && away(far, player) < ARRESTOR_RULES.far + 0.3, away(far, player).toFixed(2));
  check("no ring while the frame cannot be ringed", state.ring.phase === "none");
}

// A lane with one Arrestor six cells down it, about to throw.
function ringRun(seed = 12, wave = 12) {
  const run = laneRun(seed, 11);
  run.arrestor = place(run.sim, "arrestor", ...run.at(6), wave);
  run.events = [];
  for (const name of ["ringThrown", "ringFailed", "ringClosed", "ringEnded", "ringDischarged"]) {
    run.sim.on(name, (event) => run.events.push({ name, time: run.state.time, ...event }));
  }
  run.names = () => run.events.map((event) => event.name).join();
  return run;
}

// 11. The throw
{
  const { sim, state, player, arrestor, names, at } = ringRun();
  const ring = state.ring;
  sim.step();
  check("with the frame in sight it throws", ring.phase === "closing" && ring.thrower === arrestor && names() === "ringThrown");
  check("it plants: the throw is its wind-up", arrestor.attackState === "windup" && arrestor.attackKind === "ring" && Math.abs(arrestor.attackDuration - 1.2) < 1e-9);
  check("the ring starts three cells out, round the frame", Math.abs(ring.radius - 3) < 0.05 && away(ring, player) < 1e-9, String(ring.radius));
  const stood = { x: arrestor.x, y: arrestor.y };
  player.x = at(1)[0];
  player.y = at(1)[1];
  steps(sim, 0.6);
  check("it closes as the throw runs", Math.abs(ring.radius - 2.5) < 0.05, String(ring.radius));
  check("and follows the frame while it closes", away(ring, player) < 1e-9);
  check("the frame is not held yet", state.ring.phase === "closing");
  check("the Arrestor barely moves while it throws", away(arrestor, stood) < 0.2, away(arrestor, stood).toFixed(3));
  steps(sim, 0.6 + STEP);
  check("after 1.2 s it closes", ring.phase === "holding" && names() === "ringThrown,ringClosed");
  check("two cells in radius, where the frame stood", ring.radius === 2 && away(ring, player) < 1e-9);
}

// 12. Four ways to stop the throw
{
  // Out of its sight.
  let run = ringRun();
  run.sim.step();
  const hidden = hiddenFrom(run.sim, run.arrestor);
  run.player.x = hidden.x;
  run.player.y = hidden.y;
  steps(run.sim, ARRESTOR_RULES.sightGrace - 2 * STEP);
  check("a blink out of sight does not stop it", run.state.ring.phase === "closing");
  steps(run.sim, 3 * STEP);
  check("out of its sight, the throw fails", run.state.ring.phase === "none" && run.events.at(-1).name === "ringFailed" && run.events.at(-1).reason === "sight");
  check("a failed throw costs it six seconds", run.arrestor.attackState === "recover" && Math.abs(run.arrestor.attackTimer - 6) < 0.05, String(run.arrestor.attackTimer));
  check("a throw that never closed leaves no immunity", run.state.ring.immuneUntil === 0);
  run.player.x = run.at(0)[0];
  run.player.y = run.at(0)[1];
  steps(run.sim, 5.5);
  check("it does not throw again inside those six seconds", run.state.ring.phase === "none" && run.events.filter((event) => event.name === "ringThrown").length === 1);
  steps(run.sim, 2);
  check("and does after them", run.events.filter((event) => event.name === "ringThrown").length === 2);

  // Hurt for a quarter of its health.
  run = ringRun();
  run.sim.step();
  run.sim.applyAuxDamage(run.arrestor, run.arrestor.maxHealth * 0.2);
  run.sim.step();
  check("hurt for less than a quarter, it keeps throwing", run.state.ring.phase === "closing");
  run.sim.applyAuxDamage(run.arrestor, run.arrestor.maxHealth * 0.06);
  run.sim.step();
  check("hurt for a quarter of its health, the throw fails", run.state.ring.phase === "none" && run.events.at(-1).reason === "hurt" && run.arrestor.attackState === "recover");
  const shots = (wave) => {
    const probe = ringRun(12, wave);
    return Math.ceil((probe.arrestor.maxHealth * ARRESTOR_RULES.stopShare) / probe.player.damage);
  };
  check("that is two or three rifle shots at wave 12, and no more than four at wave 20", shots(12) >= 2 && shots(12) <= 3 && shots(20) <= 4, `${shots(12)} and ${shots(20)}`);

  // Hurt before the throw does not count toward it.
  run = ringRun();
  run.arrestor.attackTimer = 99;
  run.sim.applyAuxDamage(run.arrestor, run.arrestor.maxHealth * 0.5);
  run.arrestor.attackTimer = 0;
  steps(run.sim, 0.5);
  check("only what it takes during the throw counts", run.state.ring.phase === "closing");

  // Dazed.
  run = ringRun();
  run.sim.step();
  run.sim.dazeEnemy(run.arrestor, GRENADES.shock);
  run.sim.step();
  check("dazed, the throw fails", run.state.ring.phase === "none" && run.events.at(-1).reason === "dazed");
  check("and it waits its six seconds", run.arrestor.attackState === "recover" && run.arrestor.attackTimer > 5.9);

  // Killed.
  run = ringRun();
  run.sim.step();
  const keeper = park(run.sim, "scout", ...run.at(9));
  run.sim.applyAuxDamage(run.arrestor, 1e6);
  check("killed, the ring is gone at once", run.state.ring.phase === "none" && run.events.at(-1).reason === "killed" && keeper.health > 0);
  check("with nothing discharged", !run.events.some((event) => event.name === "ringDischarged"));
}

// 13. The hold
{
  const run = ringRun();
  const { sim, state, player, arrestor, names, at, lane } = run;
  const ring = state.ring;
  steps(sim, 1.2 + 2 * STEP);
  check("the ring has closed", ring.phase === "holding");
  const closedAt = run.events.at(-1).time;
  const centre = { x: ring.x, y: ring.y };
  const stood = { x: arrestor.x, y: arrestor.y };
  const health = player.health;
  const reach = ARRESTOR_RULES.radius - PLAYER_RADIUS;
  // Walk down the lane, toward the Arrestor.
  player.angle = Math.atan2(lane.dy, lane.dx);
  state.keys.add("KeyW");
  let furthest = 0;
  let inside = 0;
  for (let i = 0; i < Math.round(1.5 / STEP); i += 1) {
    sim.step();
    furthest = Math.max(furthest, away(player, centre));
    inside = Math.max(inside, away(player, centre) < reach - 0.5 ? away(player, centre) : inside);
  }
  check("the frame walks freely inside it", inside > 1, inside.toFixed(2));
  check("and cannot cross its edge", furthest <= reach + 1e-9 && Math.abs(away(player, centre) - reach) < 1e-6, furthest.toFixed(4));
  check("the wall says where it was pushed", ring.pressedAt === state.time && Math.abs(Math.cos(ring.pressAngle) - lane.dx) < 1e-6 && Math.abs(Math.sin(ring.pressAngle) - lane.dy) < 1e-6);
  check("the ring does not move with it", ring.x === centre.x && ring.y === centre.y && ring.radius === ARRESTOR_RULES.radius);
  check("the wall does no damage", player.health === health);
  state.keys.delete("KeyW");
  state.keys.add("KeyS");
  steps(sim, 0.5);
  state.keys.delete("KeyS");
  check("it can walk back in", away(player, centre) < reach - 1);
  check("the Arrestor stands still while it holds", away(arrestor, stood) < 0.01 && arrestor.attackState === "burst_pause");
  check("the hold counts down", Math.abs(ring.timer - (ARRESTOR_RULES.hold - 2)) < 0.1, String(ring.timer));
  // The frame keeps its weapons.
  const shotsBefore = state.shotsFired ?? 0;
  player.angle = Math.atan2(arrestor.y - player.y, arrestor.x - player.x);
  const before = arrestor.health;
  sim.fireActiveWeapon();
  check("the frame can fire out of it", arrestor.health < before || (state.shotsFired ?? 0) > shotsBefore, `${before} to ${arrestor.health}`);
  // Hostiles cross it.
  const scout = place(sim, "scout", ...at(4));
  steps(sim, 1.2);
  check("hostiles cross the edge freely", away(scout, centre) < ARRESTOR_RULES.radius - 0.3, away(scout, centre).toFixed(2));
  state.enemies = state.enemies.filter((enemy) => enemy !== scout);
  steps(sim, ARRESTOR_RULES.hold - 3.2 - 0.05);
  check("it holds for four seconds", ring.phase === "holding");
  steps(sim, 0.2);
  check("then lets go", ring.phase === "none" && names().endsWith("ringEnded") && state.ring.thrower === null);
  check("with nothing discharged", !names().includes("ringDischarged"));
  const ended = run.events.at(-1);
  check("after four seconds exactly", Math.abs(ended.time - closedAt - ARRESTOR_RULES.hold) < 2 * STEP, String(ended.time - closedAt));
  check("the frame cannot be ringed for three seconds", Math.abs(ring.immuneUntil - ended.time - ARRESTOR_RULES.immunity) < 1e-9 && !sim.canThrowRing());
  check("and the Arrestor waits out its six", arrestor.attackState === "recover" && arrestor.attackTimer > 5.8);
  state.keys.add("KeyW");
  player.angle = Math.atan2(lane.dy, lane.dx);
  steps(sim, 1.2);
  state.keys.delete("KeyW");
  check("the frame walks out once it has ended", away(player, centre) > ARRESTOR_RULES.radius + 0.5, away(player, centre).toFixed(2));
}

// 14. Ending the hold early
{
  // Dazed: the ring drops.
  let run = ringRun();
  steps(run.sim, 1.2 + 2 * STEP);
  const bystander = park(run.sim, "brute", run.state.ring.x + 0.6, run.state.ring.y);
  run.sim.dazeEnemy(run.arrestor, GRENADES.shock);
  run.sim.step();
  check("dazed while it holds, the ring drops", run.state.ring.phase === "none" && run.events.at(-1).name === "ringEnded" && run.events.at(-1).reason === "dazed");
  check("and nothing is discharged", !dazed(run.sim, bystander));
  check("immunity follows a ring however it ends", run.state.ring.immuneUntil > run.state.time + 2.9);

  // Killed: the ring discharges inward.
  run = ringRun();
  steps(run.sim, 1.2 + 2 * STEP);
  const ring = run.state.ring;
  const inside = park(run.sim, "brute", ring.x + 1.2, ring.y);
  const edge = park(run.sim, "scout", ring.x, ring.y + 1.9);
  const outside = park(run.sim, "brute", ring.x + run.lane.dx * 2.6, ring.y + run.lane.dy * 2.6);
  const steady = park(run.sim, "bulwark", ring.x - 0.8, ring.y);
  run.sim.applyEliteMod(steady, "siegebound");
  const health = run.player.health;
  run.sim.applyAuxDamage(run.arrestor, 1e6);
  const discharge = run.events.find((event) => event.name === "ringDischarged");
  check("killed while it holds, the ring discharges", ring.phase === "none" && Boolean(discharge) && run.events.some((event) => event.name === "ringEnded" && event.reason === "killed"));
  check("every hostile inside it is dazed for 2.5 s", [inside, edge].every((hostile) => Math.abs(hostile.dazedUntil - run.state.time - 2.5) < 1e-9));
  check("one outside it is not", !dazed(run.sim, outside));
  check("nor a Siegebound inside it", !dazed(run.sim, steady));
  check("the discharge names who it caught", discharge.dazed.length === 2 && discharge.radius === 2);
  check("it does not hurt the frame or the hostiles", run.player.health === health && inside.health === inside.maxHealth);
  run.state.keys.add("KeyW");
  run.player.angle = Math.atan2(run.lane.dy, run.lane.dx) + Math.PI / 2;
  const start = { x: run.player.x, y: run.player.y };
  steps(run.sim, 0.3);
  run.state.keys.delete("KeyW");
  check("the frame is free at once", away(run.player, start) > 0.3 || run.state.ring.phase === "none");
}

// 15. One ring at a time, and never in slag
{
  const run = ringRun(12, 20);
  const second = place(run.sim, "arrestor", ...run.at(5), 20);
  run.sim.step();
  check("two Arrestors: one throws, the other waits", run.state.ring.phase === "closing" && [run.arrestor, second].filter((enemy) => enemy.attackState === "windup").length === 1);
  const thrower = run.state.ring.thrower;
  const waiting = thrower === run.arrestor ? second : run.arrestor;
  steps(run.sim, 1.2 + 2 * STEP);
  check("nor does the other throw while the first holds", run.state.ring.phase === "holding" && waiting.attackState === "ready");
  steps(run.sim, ARRESTOR_RULES.hold + 0.1);
  check("nor for three seconds after", run.state.ring.phase === "none" && waiting.attackState === "ready");
  steps(run.sim, ARRESTOR_RULES.immunity - 0.3);
  check("still not, just before the three are up", run.state.ring.phase === "none");
  steps(run.sim, 0.5);
  check("then the other may", run.state.ring.phase === "closing" && run.state.ring.thrower === waiting);

  // Slag.
  const slag = ringRun();
  let molten = true;
  const isSlagAt = slag.sim.isSlagAt;
  slag.sim.isSlagAt = function (x, y) {
    return (x === slag.player.x && y === slag.player.y && molten) || isSlagAt.call(this, x, y);
  };
  steps(slag.sim, 1);
  check("no ring is thrown while the frame stands in slag", slag.state.ring.phase === "none" && slag.arrestor.attackState === "ready" && slag.events.length === 0);
  molten = false;
  // Within a moment: while it waited the Arrestor kept moving, and may have a step to take back
  // into sight of the frame.
  for (let guard = 0; guard < 90 && slag.state.ring.phase !== "closing"; guard += 1) {
    slag.sim.step();
  }
  check("it is thrown once the frame steps out", slag.state.ring.phase === "closing");
  molten = true;
  steps(slag.sim, 1.2 + 2 * STEP);
  check("and does not close on a frame standing in slag", slag.state.ring.phase === "none" && slag.events.at(-1).name === "ringFailed" && slag.events.at(-1).reason === "slag");
  check("that costs the Arrestor its six seconds too", slag.arrestor.attackState === "recover" && slag.arrestor.attackTimer > 5.9);
}

// 16. Runs and the code
{
  const run = ringRun();
  steps(run.sim, 1.2 + 2 * STEP);
  check("a ring is holding", run.state.ring.phase === "holding");
  run.sim.beginRun();
  check("a new run starts with no ring", run.sim.state.ring.phase === "none" && run.sim.state.ring.thrower === null && run.sim.state.ring.immuneUntil === 0);

  const sim = createSim(15);
  sim.beginRun();
  const code = CHEATS.find((cheat) => cheat.sequence === "arrestor");
  let taken = false;
  for (const letter of "arrestor") {
    taken = sim.processCheatKey(letter);
  }
  check("the code arrestor is taken", taken && Boolean(code));
  sim.step();
  const cast = sim.state.enemies.filter((enemy) => enemy.type === "arrestor");
  check("and casts one into the first wave", cast.length === 1 && sim.state.wave === 1);
  check("on floor it can stand on, away from the frame", sim.canOccupyPoint(cast[0].x, cast[0].y, cast[0].size) && away(cast[0], sim.state.player) > 2);
  const slow = createSim(15);
  slow.v3.castIn = 3;
  slow.beginRun();
  slow.landArrivals();
  code.apply(slow);
  check("it is cast in like a wave, not dropped", slow.state.arriving.hostiles.length === 1 && slow.state.arriving.timer === 3 && slow.state.arriving.seconds === 3 && !slow.state.enemies.some((enemy) => enemy.type === "arrestor"));
}

// 17. A whole wave with one in it ends
{
  for (const seed of [1, 7]) {
    const sim = createSim(seed);
    sim.beginRun();
    const state = sim.state;
    const start = { x: state.player.x + state.arenaOriginX, y: state.player.y + state.arenaOriginY };
    toWave(sim, 12);
    // The last capstone's fight left the frame deep in that boss's hall. It is put back where
    // the descent began before the wave is cast, so that the wave lands round it there.
    state.player.x = start.x - state.arenaOriginX;
    state.player.y = start.y - state.arenaOriginY;
    toWave(sim, 13);
    state.invincible = true;
    let thrown = 0;
    let closed = 0;
    sim.on("ringThrown", () => { thrown += 1; });
    sim.on("ringClosed", () => { closed += 1; });
    let worst = 0;
    for (let i = 0; i < Math.round(40 / STEP) && state.running; i += 1) {
      state.player.health = state.player.maxHealth;
      sim.step();
      if (state.ring.phase === "holding") {
        worst = Math.max(worst, away(state.player, state.ring) - (ARRESTOR_RULES.radius - PLAYER_RADIUS));
      }
    }
    check(`seed ${seed}: left alone for forty seconds, the Arrestor throws`, thrown > 0, `${thrown} thrown, ${closed} closed`);
    check(`seed ${seed}: and the frame is never outside a ring that holds`, worst <= 1e-9, String(worst));
    check(`seed ${seed}: the frame is always on floor`, sim.canOccupyPoint(state.player.x, state.player.y, PLAYER_RADIUS * 0.9));
    clearWave(sim);
    check(`seed ${seed}: the wave ends and the ring with it`, state.awaitingBuffPick && state.ring.phase === "none");
  }
}

// 18. What the player is told, and what the Archive keeps
{
  const run = ringRun();
  const { sim, state } = run;
  // The ring's own notes: others (the map's, the view's edge) may be said in the same moments.
  const said = [];
  const statuses = [];
  sim.on("firstNote", ({ id }) => {
    if (id === "arrestor" || id === "ring") {
      said.push(id);
    }
  });
  sim.on("status", ({ text }) => statuses.push(text));
  sim.step();
  check("the first ring thrown is explained", said.join() === "arrestor");
  steps(sim, 1.2 + 2 * STEP);
  check("and the first to close", said.join() === "arrestor,ring");
  check("the status line says the frame is held", statuses.includes(HOSTILE_COPY.ringClosed));
  steps(sim, ARRESTOR_RULES.hold + 0.1);
  for (let guard = 0; guard < 600 && state.ring.phase !== "closing"; guard += 1) {
    sim.step();
  }
  check("a second ring is thrown", run.events.filter((event) => event.name === "ringThrown").length === 2 && state.ring.phase === "closing");
  check("and neither note is said again", said.join() === "arrestor,ring");
  sim.dazeEnemy(run.arrestor, GRENADES.shock);
  sim.step();
  check("a throw that is broken says so", statuses.at(-1) === HOSTILE_COPY.ringFailed);
  for (const id of ["arrestor", "ring", "elite:siegebound", "elite:splitfeed"]) {
    check(`${id}: the note is in How To Play, with a title`, FIRST_ARCHIVE.groups.some((group) => group.ids.includes(id)) && typeof FIRST_ARCHIVE.titles[id] === "string" && typeof FIRST_NOTES[id] === "string");
  }

  // The elite modifiers: one note a wave, each once.
  const elites = createSim(33);
  elites.beginRun();
  const heard = [];
  elites.on("firstNote", ({ id }) => heard.push(id));
  const wave = (mods) => {
    elites.state.enemies = mods.map((modId) => {
      const brute = elites.createEnemy("brute", elites.state.player.x, elites.state.player.y, 17);
      elites.applyEliteMod(brute, modId);
      return brute;
    });
    elites.emit("waveStarted", { wave: 17 });
  };
  wave(["armored"]);
  check("one of v1's modifiers is not explained", heard.filter((id) => id.startsWith("elite:")).length === 0);
  wave(["siegebound", "splitfeed"]);
  check("the first wave with both explains one", heard.filter((id) => id.startsWith("elite:")).join() === "elite:siegebound");
  wave(["siegebound", "splitfeed"]);
  check("the next explains the other", heard.filter((id) => id.startsWith("elite:")).join() === "elite:siegebound,elite:splitfeed");
  wave(["siegebound", "splitfeed"]);
  check("and neither again", heard.filter((id) => id.startsWith("elite:")).length === 2);

  // Records.
  const records = createSim(4);
  toWave(records, 11);
  check("the Arrestor's file is closed before it is met", !records.hasRecord("hostile:arrestor"));
  toWave(records, 12);
  check("and open once one has been in a wave", records.hasRecord("hostile:arrestor"));
  const coded = createSim(4);
  coded.beginRun();
  CHEATS.find((cheat) => cheat.sequence === "arrestor").apply(coded);
  check("the code opens it too", coded.hasRecord("hostile:arrestor"));
  const dealt = createSim(5);
  dealt.beginRun();
  dealt.state.wave = 17;
  check("an elite modifier's file is closed until it is dealt", !dealt.hasRecord("elite:siegebound") && !dealt.hasRecord("elite:splitfeed"));
  dealt.dealHostileElites(Array.from({ length: 80 }, () => {
    const brute = dealt.createEnemy("brute", 0, 0, 17);
    dealt.applyEliteMod(brute, "armored");
    return brute;
  }));
  check("and open once it has been", dealt.hasRecord("elite:siegebound") && dealt.hasRecord("elite:splitfeed"));
  const opened = createSim(6);
  opened.unlockEverything();
  check("the unlock code opens all three", ["hostile:arrestor", "elite:siegebound", "elite:splitfeed"].every((id) => opened.hasRecord(id)));
  check("every chassis and modifier of V3's has its Archive words", Object.keys(HOSTILES).every((id) => HOSTILE_WIKI[id]?.summary && HOSTILE_WIKI[id]?.counter) && [...Object.keys(ELITE_MODS), ...Object.keys(ELITES)].every((id) => typeof HOSTILE_COPY.elites[id] === "string"));
  check("the three changed chassis say so in their files", ["spitter", "bulwark", "seeder"].every((id) => typeof HOSTILE_NOTES[id] === "string"));
}

// The frame falls on the very tick a throw comes due
{
  const { sim, state, arrestor } = ringRun();
  sim.step();
  const thrown = state.ring.thrower === arrestor && state.ring.phase === "closing";
  // What a blow that kills does, earlier in the tick than the Arrestor's turn.
  sim.endRun();
  let fine = true;
  try {
    sim.resolveRingThrow(arrestor);
  } catch (error) {
    fine = false;
  }
  check("a throw that comes due once the frame has fallen that tick is nothing, and no error", thrown && !state.running && fine && state.ring.phase === "none");
}

report("hostiles");
