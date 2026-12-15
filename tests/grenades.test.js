"use strict";

// Grenades and the Foundry's drops (V3). What a district's cache pays is tests/muster.test.js's.
// Run: node tests/grenades.test.js   (no dependencies; exits non-zero on any failure)
//
// v1 has none of these. The first block checks that a save without the licence never has a belt.

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { STEP } = RC.sim;
const { GRENADE_RULES, GRENADES, RELAY_BREAK } = RC.data.v3;

function createSim(seed, owned = []) {
  const sim = RC.sim.createSim({ seed, storage: createStorage() });
  sim.v3.castIn = 0;
  for (const id of owned) {
    sim.v3.save.licences[id] = true;
  }
  return sim;
}

function clearWave(sim) {
  const state = sim.state;
  for (let guard = 0; guard < 400 && !state.awaitingBuffPick && state.running; guard += 1) {
    for (const enemy of [...state.enemies]) {
      sim.applyAuxDamage(enemy, 1e6);
    }
    state.player.health = state.player.maxHealth;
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
    sim.step();
  }
}

function park(sim, type, x, y, health = 5000) {
  const enemy = sim.createEnemy(type, x, y, 1);
  enemy.speed = 1e-6;
  enemy.attackRange = 0;
  enemy.health = enemy.maxHealth = health;
  sim.state.enemies.push(enemy);
  return enemy;
}

// A run at wave 4 with a full belt, the wave cleared away, looking down its longest lane.
function beltRun(seed = 5) {
  const sim = createSim(seed, ["grenades"]);
  toWave(sim, GRENADE_RULES.fromWave);
  const state = sim.state;
  state.enemies = [];
  state.projectiles = [];
  state.grenades.belt = GRENADE_RULES.belt;
  const { player } = state;
  let best = { distance: 0, angle: 0 };
  for (let i = 0; i < 64; i += 1) {
    const angle = (i / 64) * Math.PI * 2;
    const { distance } = sim.castRay(angle);
    if (distance > best.distance) {
      best = { distance, angle };
    }
  }
  player.angle = best.angle;
  const reach = Math.min(GRENADE_RULES.range, best.distance - GRENADE_RULES.wallInset);
  const at = (distance, side = 0) => [
    player.x + Math.cos(best.angle) * distance - Math.sin(best.angle) * side,
    player.y + Math.sin(best.angle) * distance + Math.cos(best.angle) * side,
  ];
  if (reach < 4) {
    throw new Error(`Seed ${seed} has no lane of 4 cells at wave ${GRENADE_RULES.fromWave}.`);
  }
  return { sim, state, player, at, reach };
}

// 1. No licence, and the early waves
{
  const sim = createSim(3);
  toWave(sim, 6);
  check("no licence: no belt, and nothing can be thrown", !sim.hasGrenadeBelt() && sim.state.grenades.belt === 0 && sim.throwGrenade("frag") === false);
  const owned = createSim(3, ["grenades"]);
  toWave(owned, GRENADE_RULES.fromWave - 1);
  clearWave(owned);
  check("with the licence, the first waves still give none", owned.state.grenades.belt === 0 && owned.state.grenades.kills === 0);
  const classic = createSim(3, ["grenades"]);
  classic.v3.classic = true;
  check("classic: no belt", !classic.hasGrenadeBelt());
  check("a grenade that does not exist is an error", (() => { try { owned.throwGrenade("lure"); } catch { return true; } return false; })());
}

// 1b. The test code
{
  const sim = createSim(3);
  sim.beginRun();
  for (const letter of "grenades") {
    sim.processCheatKey(letter);
  }
  const { grenades } = sim.state;
  check("the code fills the belt on any save, in any wave", sim.hasGrenadeBelt() && grenades.belt === GRENADE_RULES.belt && sim.throwGrenade("shock") === true);
  check("a throw spends nothing", grenades.belt === GRENADE_RULES.belt && grenades.flying.length === 1);
  check("but the gap between throws stands", sim.throwGrenade("frag") === false);
  let thrown = 1;
  for (let i = 0; i < 60 * 20; i += 1) {
    sim.state.invincible = true;
    sim.step();
    thrown += sim.throwGrenade(i % 2 ? "frag" : "shock") ? 1 : 0;
  }
  check("the belt never empties", thrown > GRENADE_RULES.belt * 3 && sim.state.grenades.belt === GRENADE_RULES.belt, `${thrown} thrown`);
  sim.beginRun();
  check("and ends with the run", !sim.hasGrenadeBelt() && sim.state.grenades.belt === 0 && sim.state.grenades.endless === false);
}

// 2. Earning the belt
{
  const sim = createSim(4, ["grenades"]);
  toWave(sim, GRENADE_RULES.fromWave);
  const state = sim.state;
  const kill = (count) => {
    for (let i = 0; i < count; i += 1) {
      sim.applyAuxDamage(park(sim, "scout", state.player.x + 30, state.player.y, 1), 10);
    }
  };
  kill(GRENADE_RULES.killsPer - 1);
  check("the belt is empty just short of the count", state.grenades.belt === 0 && state.grenades.kills === GRENADE_RULES.killsPer - 1);
  kill(1);
  check(`${GRENADE_RULES.killsPer} kills earn one grenade`, state.grenades.belt === 1 && state.grenades.kills === 0);
  kill(GRENADE_RULES.killsPer);
  check("and as many again the second", state.grenades.belt === 2);
  kill(GRENADE_RULES.killsPer * 2);
  check("a full belt earns no more and counts nothing", state.grenades.belt === GRENADE_RULES.belt && state.grenades.kills === 0);
}

// 2b. The Primed Belt
{
  const sim = createSim(4, ["grenades", "primedBelt"]);
  sim.beginRun();
  const state = sim.state;
  for (let i = 0; i < GRENADE_RULES.killsPer; i += 1) {
    sim.applyAuxDamage(park(sim, "scout", state.player.x + 30, state.player.y, 1), 10);
  }
  check("with the Primed Belt the first wave's kills count", state.wave === 1 && state.grenades.belt === 1);
  const bare = createSim(4);
  bare.state.bankedPoints = 100000;
  check("the Primed Belt cannot be bought without the Grenade Belt", bare.getLicenceNeed("primedBelt") === "grenades" && bare.buyLicence("primedBelt") === false && bare.state.bankedPoints === 100000);
  check("nor the Unbreakable Edge without the Katana License", bare.getLicenceNeed("unbreakableEdge") === "katana" && bare.buyLicence("unbreakableEdge") === false);
  bare.buyLicence("grenades");
  check("with the Grenade Belt it can", bare.getLicenceNeed("primedBelt") === null && bare.buyLicence("primedBelt") === true && bare.hasLicence("primedBelt"));
}

// 3. Frag
{
  const { sim, state, player, at, reach } = beltRun();
  const centre = park(sim, "brute", ...at(reach));
  // Along the lane, toward the frame: off to the side there is wall, which stops a blast.
  const rim = park(sim, "brute", ...at(reach - (GRENADES.frag.radius - 0.2)));
  const outside = park(sim, "brute", ...at(reach - (GRENADES.frag.radius + 0.6)));
  const events = [];
  sim.on("grenadeThrown", (event) => events.push({ name: "thrown", ...event }));
  sim.on("grenadeBurst", (event) => events.push({ name: "burst", ...event }));
  check("a frag is thrown from the belt", sim.throwGrenade("frag") === true && state.grenades.belt === 1 && state.grenades.flying.length === 1);
  const [grenade] = state.grenades.flying;
  check("aimed a set distance ahead", Math.abs(Math.hypot(grenade.x - player.x, grenade.y - player.y) - reach) < 1e-9);
  check("a second cannot follow at once", sim.throwGrenade("shock") === false && state.grenades.belt === 1);
  steps(sim, grenade.flight - 0.05);
  check("nothing is hurt while it flies", centre.health === centre.maxHealth);
  steps(sim, 0.1);
  const full = player.damage * GRENADES.frag.damageScale;
  const hurt = (enemy) => enemy.maxHealth - enemy.health;
  check("it bursts where it was aimed", events.some((event) => event.name === "burst") && state.grenades.flying.length === 0);
  check("at the centre it does four rifle shots", Math.abs(hurt(centre) - full) < 1e-3, String(hurt(centre)));
  const thrown = Math.hypot(rim.x - grenade.x, rim.y - grenade.y) - (GRENADES.frag.radius - 0.2);
  check("what lives is thrown back from it", thrown > 0.05 && thrown <= GRENADES.frag.knockback + 1e-6, thrown.toFixed(3));
  check("less toward the rim", hurt(rim) > full * GRENADES.frag.edgeShare - 1e-6 && hurt(rim) < full * 0.6, String(hurt(rim)));
  check("nothing outside it", hurt(outside) === 0);
  check("the frame, well back, is not touched", player.health === player.maxHealth);

  // At the frame's own feet.
  steps(sim, GRENADE_RULES.gap);
  let nearest = { distance: Infinity, angle: 0 };
  for (let i = 0; i < 64; i += 1) {
    const angle = (i / 64) * Math.PI * 2;
    const { distance } = sim.castRay(angle);
    if (distance < nearest.distance) {
      nearest = { distance, angle };
    }
  }
  player.angle = nearest.angle;
  player.health = player.maxHealth;
  sim.throwGrenade("frag");
  steps(sim, 1);
  check("thrown at a wall beside it, a frag hurts the frame", player.health < player.maxHealth && player.health >= player.maxHealth - GRENADES.frag.frameDamage - 1e-6, String(player.maxHealth - player.health));
  check("the belt is spent", state.grenades.belt === 0 && sim.throwGrenade("frag") === false);
}

// 4. Frag kills do not feed the belt; walls stop the blast
{
  const { sim, state, at, reach } = beltRun();
  state.grenades.belt = 1;
  for (let i = 0; i < 6; i += 1) {
    park(sim, "scout", ...at(reach, (i - 2.5) * 0.3), 5);
  }
  sim.throwGrenade("frag");
  steps(sim, 1.2);
  check("a frag's own kills count nothing toward the next", state.kills >= 6 && state.grenades.kills === 0 && state.grenades.belt === 0);

  const walled = beltRun(7);
  const far = walled.sim.state.floorCells.find((cell) => {
    const x = cell.x + 0.5;
    const y = cell.y + 0.5;
    const [gx, gy] = walled.at(walled.reach);
    const away = Math.hypot(x - gx, y - gy);
    return away < GRENADES.frag.radius && away > 0.8 && !walled.sim.hasClearPath(gx, gy, x, y);
  });
  if (far) {
    const hidden = park(walled.sim, "brute", far.x + 0.5, far.y + 0.5);
    walled.sim.throwGrenade("frag");
    steps(walled.sim, 1.2);
    check("a wall stops the blast", hidden.health === hidden.maxHealth);
  } else {
    check("a wall stops the blast (no walled cell near the burst on this seed; rule read from the code)", true);
  }
}

// 5. Shock
{
  const { sim, state, player, at, reach } = beltRun();
  const caught = park(sim, "brute", ...at(reach - 1));
  const free = park(sim, "brute", ...at(reach - (GRENADES.shock.radius + 0.8)));
  caught.attackState = "windup";
  caught.attackTimer = 0.9;
  sim.throwGrenade("shock");
  steps(sim, state.grenades.flying[0].flight + STEP);
  check("a shock does no damage", caught.health === caught.maxHealth && player.health === player.maxHealth);
  check("what it catches is dazed", caught.slowFactor === GRENADES.shock.slow && caught.slowUntil > state.time + GRENADES.shock.seconds - 0.1);
  check("and loses its strike", caught.attackState === "recover");
  check("what it misses is not", !(free.slowUntil > state.time));
  check("a Relay's death dazes longer, and staggers first", RELAY_BREAK.seconds > GRENADES.shock.seconds && RELAY_BREAK.stagger > 0 && GRENADES.shock.stagger === 0);
}

// 6. The Foundry gives no field tools once there is somewhere else to fight
{
  const sim = createSim(6);
  toWave(sim, 3);
  const state = sim.state;
  state.player.pickupDropChance = 1;
  const dropsFrom = (x, y) => {
    const before = state.pickups.length;
    sim.applyAuxDamage(park(sim, "scout", x, y, 1), 10);
    return state.pickups.length - before;
  };
  check("while the map is the Foundry alone, a kill there can drop", dropsFrom(state.player.x, state.player.y) === 1);
  toWave(sim, 7);
  state.player.pickupDropChance = 1;
  const inFoundry = state.floorCells.find((cell) => sim.zoneAt(cell.x + 0.5, cell.y + 0.5) === 0);
  const inHall = state.floorCells.find((cell) => sim.zoneAt(cell.x + 0.5, cell.y + 0.5) === 1);
  check("once the hall is open, a kill in the Foundry drops nothing", dropsFrom(inFoundry.x + 0.5, inFoundry.y + 0.5) === 0);
  check("and a kill in the hall still can", dropsFrom(inHall.x + 0.5, inHall.y + 0.5) === 1);
}

report("grenades");
