"use strict";

// The bosses (BOSS_PLAN.md): the five capstones and the two hidden. What each is, how each is
// met (the frame walks in; it is never moved), that each fight can be fought to its end on
// several seeds with nothing left standing in a wall, how each dies, and what a kill pays.
// Run: node tests/bosses.test.js   (no dependencies; exits non-zero on any failure)

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { BOSSES, BOSS_RULES, BOSS_TICKS, SETS, MILL_RULES, ASSAY_RULES } = RC.data.bosses;
const { HOSTILES, HOSTILE_WIKI, CHEATS, DISTRICTS, HUNTER_RULES } = RC.data.v3;
const { PLAYER_RADIUS } = RC.data.constants;
const CAPSTONES = Object.keys(BOSSES).filter((id) => BOSSES[id].wave);
const HIDDEN = Object.keys(BOSSES).filter((id) => BOSSES[id].fromWave);

function createSim(seed, storage = createStorage()) {
  const sim = RC.sim.createSim({ seed, storage });
  sim.v3.castIn = 0;
  return sim;
}

function takeRefits(sim) {
  for (let guard = 0; guard < 9 && sim.state.awaitingBuffPick; guard += 1) {
    sim.skipBuffDraft();
  }
}

// A descent begun at the boss's wave, its refits taken: a capstone waits behind its open gate, a
// hidden boss behind its shut one.
function arrive(id, seed, storage) {
  const sim = createSim(seed, storage);
  if (BOSSES[id].wave) {
    sim.beginRunAt(BOSSES[id].wave);
  } else {
    sim.beginRunWithHidden(id);
  }
  takeRefits(sim);
  return sim;
}

// That descent with the boss met: the frame put through its gate.
function meet(id, seed, storage) {
  const sim = arrive(id, seed, storage);
  sim.enterGate();
  sim.step();
  sim.step();
  return sim;
}

// The boss's health gone, and the time it takes to die run out.
function kill(sim) {
  const state = sim.state;
  state.boss.health = 0;
  for (let guard = 0; guard < 600 && state.boss; guard += 1) {
    state.player.health = state.player.maxHealth;
    sim.step();
  }
}

// The fight, fought by a frame that cannot die, walks a square and fires at whatever of the boss
// there is. Returns what was seen of it.
function fight(sim, seconds) {
  const state = sim.state;
  const ground = state.boss.ground;
  const seen = { walled: 0, frameWalled: 0, hurt: 0, ticks: 0, start: state.boss.maxHealth };
  sim.on("playerDamaged", () => {
    seen.hurt += 1;
  });
  for (let tick = 0; tick < seconds * 60 && state.boss && state.boss.phase !== "dying" && state.running; tick += 1) {
    const { player } = state;
    const stage = sim.groundStage(ground);
    const [along, across] = [[1, 0], [0, 1], [-1, 0], [0, -1]][Math.floor(tick / 150) % 4];
    const x = player.x + ((stage.way.dx * along + stage.side.dx * across) * 3) / 60;
    const y = player.y + ((stage.way.dy * along + stage.side.dy * across) * 3) / 60;
    if (sim.canOccupyPoint(x, y, PLAYER_RADIUS)) {
      player.x = x;
      player.y = y;
    }
    const body = state.enemies.find((enemy) => enemy.boss);
    if (body) {
      player.angle = Math.atan2(body.y - player.y, body.x - player.x);
      sim.fireActiveWeapon();
    }
    player.health = player.maxHealth;
    sim.step();
    seen.ticks += 1;
    seen.walled += state.enemies.some((enemy) => enemy.boss && !sim.isFloorCell(Math.floor(enemy.x), Math.floor(enemy.y))) ? 1 : 0;
    seen.frameWalled += sim.isFloorCell(Math.floor(player.x), Math.floor(player.y)) ? 0 : 1;
  }
  seen.left = state.boss.health;
  return seen;
}

// 1. What they are
{
  check("five capstones, every fifth wave to 25", CAPSTONES.map((id) => `${id}:${BOSSES[id].wave}`).join() === "riser:5,blackheat:10,salamander:15,assay:20,die:25");
  check("two hidden, one to a descent", HIDDEN.slice().sort().join() === "mill,swarf" && BOSS_RULES.hidden === 1);
  check("each has rules, a set with its door in the edge, a body, a file, a death and a first-kill bounty", Object.keys(BOSSES).every((id) => {
    const rules = RC.sim.bosses[id];
    const set = SETS[BOSSES[id].set];
    const [doorX, doorY] = BOSSES[id].door;
    const edge = doorX === 0 || doorY === 0 || doorX === set[0].length - 1 || doorY === set.length - 1;
    return rules && rules.begin && rules.update && edge && HOSTILES[id].boss && HOSTILE_WIKI[id] && BOSS_RULES.bounty[id] > 0 && BOSSES[id].death >= 2;
  }));
  check("each capstone is the last thing in a district, in the order the districts open, and the last district has two", CAPSTONES.map((id) => BOSSES[id].zone).join() === "foundry,quenchHall,slagDeep,synodVault,synodVault");
  check("a district opens on the wave of the capstone before it", DISTRICTS.filter((district) => district.wave).every((district, i) => BOSSES[CAPSTONES[i]].wave === district.wave));
  const sim = createSim(3);
  sim.beginRun();
  check("a capstone's wave is its own and no other", sim.capstoneAt(5) === "riser" && sim.capstoneAt(6) === null && sim.capstoneAt(15) === "salamander" && sim.capstoneAt(25) === "die" && sim.capstoneAt(30) === null);
  check("the Hunter's own waves begin past the last capstone", HUNTER_RULES.firstWave > Math.max(...CAPSTONES.map((id) => BOSSES[id].wave)));
  const classic = createSim(3);
  classic.v3.classic = true;
  classic.beginRun();
  check("the first game's own mode has none", CAPSTONES.every((id) => classic.capstoneAt(BOSSES[id].wave) === null) && classic.groundsDue(5).length === 0);
  check("the katana and the lance strike a boss, and do not fell it", sim.getBossBlow("katana") === sim.state.player.damage * BOSS_RULES.katana && sim.getBossBlow("lance") === sim.state.player.damage * BOSS_RULES.lance && BOSS_RULES.lance === 8 && BOSS_RULES.katana === 6);
  check("there is a code for each hidden boss, and one for a gate", ["themill", "theswarf", "opengate"].every((code) => CHEATS.some((entry) => entry.sequence === code)));
  check("a bar's marks are shares of its health, where something about the boss changes", BOSS_TICKS.mill.length === 2 && BOSS_TICKS.assay.join() === ASSAY_RULES.joins.slice(1).join() && Object.values(BOSS_TICKS).flat().every((share) => share > 0 && share < 1));
  const deep = createSim(3);
  deep.beginRunAt(10);
  takeRefits(deep);
  check("a descent begun past a capstone's wave never meets it, and has none of its ground", deep.capstoneAt(5) === null && deep.capstoneAt(10) === "blackheat" && !deep.state.grounds.some((ground) => ground.boss === "riser") && deep.state.awaited === "blackheat");
}

// 2. Every fight, on three seeds: it can be fought, and nothing of it is ever in a wall
{
  for (const id of Object.keys(BOSSES)) {
    let met = true;
    let placed = true;
    let sound = true;
    let hurtIt = true;
    let fell = true;
    let died = true;
    let cleared = true;
    const detail = [];
    for (const seed of [3, 7, 11]) {
      const sim = meet(id, seed);
      const state = sim.state;
      met = met && state.boss !== null && state.boss.id === id && state.boss.ground.shut;
      if (!state.boss) {
        continue;
      }
      const ground = state.boss.ground;
      const zone = DISTRICTS.findIndex((district) => district.id === BOSSES[id].zone);
      const host = [...state.growth.blocks, { id: "foundry", zone: 0 }, ...DISTRICTS.map((district, i) => ({ id: district.id, zone: i }))].find((block) => block.id === ground.block.doors[0].to);
      // A capstone's is against its own district; a hidden boss's against one that was whole by its wave.
      const whole = host.zone === 0 || DISTRICTS[host.zone].wave + DISTRICTS[host.zone].stages - 1 <= BOSSES[id].fromWave;
      placed = placed && ground.block.zone === zone && (BOSSES[id].wave ? host.zone === zone : whole);
      // The Die is hurt only from in front, as its mould stands open: this frame's square does
      // not put it there often. It is fought for a while and then finished.
      const seen = fight(sim, id === "die" ? 90 : 300);
      sound = sound && seen.walled === 0 && seen.frameWalled === 0;
      hurtIt = hurtIt && seen.left < seen.start;
      detail.push(`seed ${seed}: ${(seen.ticks / 60).toFixed(0)} s, ${Math.round(seen.left)} left, ${seen.walled} ticks in a wall`);
      if (state.boss && state.boss.phase !== "dying") {
        fell = fell && id === "die";
        state.boss.health = 0;
        sim.step();
      }
      // Dying: for as long as it takes, nothing of it is there to hit, it hurts nothing, and its door stays shut.
      let hurt = 0;
      sim.on("playerDamaged", ({ source }) => {
        hurt += source && source.kind === "slagFloor" ? 0 : 1;
      });
      const dying = state.boss && state.boss.phase === "dying" && !state.enemies.some((enemy) => enemy.boss) && ground.shut;
      let ticks = 0;
      for (; ticks < 600 && state.boss; ticks += 1) {
        state.player.health = state.player.maxHealth;
        sim.step();
      }
      died = died && dying && hurt === 0 && Math.abs(ticks / 60 - BOSSES[id].death) < 0.2;
      cleared = cleared && state.boss === null && !ground.shut && state.blocks.length === 0 && state.bites.length === 0 && state.metBosses.includes(id) && !state.enemies.some((enemy) => enemy.boss) && state.player.health === state.player.maxHealth;
    }
    const label = BOSSES[id].label;
    check(`${label}: it is met in its own ground, with the door shut`, met);
    check(`${label}: its ground wears its own district, and is built against it (a hidden boss's, against one whole by its wave)`, placed);
    check(`${label}: nothing of it, and not the frame, is ever in a wall`, sound, detail.join("; "));
    check(`${label}: it can be hurt`, hurtIt, detail.join("; "));
    check(`${label}: a frame that keeps firing fells it`, fell, detail.join("; "));
    check(`${label}: it takes its time dying, and hurts nothing while it does`, died);
    check(`${label}: dead, its door is open, the ground is as it was, and the frame is whole`, cleared);
  }
}

// 3. A capstone: it waits behind its gate, the frame walks in, and its death opens the next district
{
  const storage = createStorage();
  const sim = arrive("riser", 5, storage);
  const state = sim.state;
  const ground = sim.groundOf("riser");
  const opened = [];
  sim.on("districtOpened", ({ district }) => opened.push(district.id));
  check("on its wave it waits: its gate is open and pointed out, and nothing is cast", state.awaited === "riser" && !ground.shut && state.boss === null && state.enemies.length === 0 && state.newGround.doors.length === 2 && !sim.isMustering());
  const quench = DISTRICTS.findIndex((district) => district.id === "quenchHall");
  const quenchFloor = () => state.floorCells.filter((cell) => state.zones[cell.y * state.mapWidth + cell.x] === quench).length;
  check("the next district is not open yet", quenchFloor() === 0 && !state.arenaStages[state.arenaStageIndex].district);
  for (let i = 0; i < 900; i += 1) {
    sim.step();
  }
  check("it waits for as long as the frame stays out: the wave neither begins nor ends, and cannot be called", state.awaited === "riser" && state.boss === null && !state.awaitingBuffPick && sim.callWave() === false);
  // Walked in: one cell past the gate, as feet would take it.
  const [outer, inner] = ground.block.gate;
  const within = { x: 2 * inner.x - outer.x - state.arenaOriginX + 0.5, y: 2 * inner.y - outer.y - state.arenaOriginY + 0.5 };
  state.player.x = within.x;
  state.player.y = within.y;
  sim.step();
  check("walking through the gate begins it, and the frame is left where it walked to", state.boss !== null && state.boss.id === "riser" && state.awaited === null && ground.shut && state.player.x === within.x && state.player.y === within.y && state.newGround === null);
  check("its wave is the boss and nothing else: no formation, no directive, no cache", state.enemies.every((enemy) => enemy.boss) && state.formation.active.length === 0 && state.twists.active.length === 0 && state.cache.ring === null);
  for (let i = 0; i < 120 && state.boss.phase !== "fight"; i += 1) {
    sim.step();
  }
  check("under the floor it cannot be hurt, and says so", sim.isBossOpen() === false && state.boss.own.mode !== "up");
  const banked = state.bankedPoints;
  state.player.health = 12;
  state.boss.health = 0;
  sim.step();
  check("its district still waits while it dies", state.boss.phase === "dying" && quenchFloor() === 0 && opened.length === 0);
  for (let guard = 0; guard < 600 && !state.awaitingBuffPick; guard += 1) {
    sim.step();
  }
  check("its death opens the next district, once", opened.join() === "quenchHall" && quenchFloor() > 0 && state.arenaStages[state.arenaStageIndex].district === "quenchHall" && !ground.shut);
  check("its death ends the wave", state.awaitingBuffPick && state.boss === null);
  check("the first kill on a save banks its bounty", state.bankedPoints >= banked + BOSS_RULES.bounty.riser);
  const modules = state.intermissionChoices.filter((offer) => offer.kind === "module");
  check("the refit after it is all overclocked", modules.length > 0 && modules.every((offer) => offer.variantId === "overclocked"));
  takeRefits(sim);
  for (let guard = 0; guard < 600 && state.wave < 6; guard += 1) {
    sim.step();
  }
  const wide = quenchFloor();
  check("the wave after, the district widens as it always did", state.wave === 6 && wide > 0 && state.arenaStages[state.arenaStageIndex].district === "quenchHall");
  const again = meet("riser", 6, storage);
  const before = again.state.bankedPoints;
  kill(again);
  check("a later kill on that save banks none", again.state.boss === null && again.state.bankedPoints === before);
}

// 4. A hidden boss: shut away until its gate is opened
{
  const sim = createSim(9);
  sim.beginRunWithHidden("mill");
  takeRefits(sim);
  const state = sim.state;
  const ground = sim.groundOf("mill");
  check("its ground is laid shut, and is not floor a wave can be cast on", ground.shut && state.floorCells.every((cell) => !sim.inShutGround(cell.x, cell.y)) && state.boss === null);
  const gate = ground.block.gate[0];
  check("its gate is a secret wall", sim.isHiddenSecretGate(gate.x - state.arenaOriginX, gate.y - state.arenaOriginY));
  check("found, it opens", sim.revealSecretRoute(gate.x - state.arenaOriginX, gate.y - state.arenaOriginY) === true && !ground.shut && state.boss === null);
  sim.shutGround(ground, true);
  check("the code puts the frame through it, and the fight begins", sim.enterGate() === true && (sim.step(), state.boss !== null && state.boss.id === "mill" && ground.shut));
  const timer = state.muster.timer;
  for (let i = 0; i < 120; i += 1) {
    state.player.health = state.player.maxHealth;
    sim.step();
  }
  check("the wave's clock stands while it lives", state.muster.timer === timer && sim.callWave() === false);
  // A lamp out: it is thrown back down its gallery, and is seen to go.
  const own = state.boss.own;
  own.f = 8;
  const body = own.body;
  sim.hurt(body, MILL_RULES.lamp, "rifle");
  sim.step();
  const first = own.f;
  for (let i = 0; i < 60; i += 1) {
    state.player.health = state.player.maxHealth;
    sim.step();
  }
  check("a lamp shot out throws it back over a moment, not at once", own.lamps === 2 && first < 8 && first > 8 - MILL_RULES.thrown && Math.abs(own.f - (8 - MILL_RULES.thrown)) < 0.5 && Math.abs(state.boss.health - MILL_RULES.lamp * 2) < 1e-6);
  kill(sim);
  check("dead, it is not met again that descent", state.boss === null && sim.enterGate() === false);
  const demo = createSim(9);
  demo.beginDemo();
  check("the demo descent has no bosses", demo.capstoneAt(5) === null && demo.groundsDue(8).length === 0);
}

// 4b. A body that has left the fight is nothing to whatever still holds it
{
  const sim = meet("assay", 4);
  const state = sim.state;
  for (let i = 0; i < 600 && !state.enemies.some((enemy) => enemy.boss); i += 1) {
    state.player.health = state.player.maxHealth;
    sim.step();
  }
  const body = state.enemies.find((enemy) => enemy.boss);
  const before = state.boss.health;
  const taken = sim.hurt(body, ASSAY_RULES.castHealth, "rifle");
  check("a cast that has taken its fill falls", taken === ASSAY_RULES.castHealth && !state.enemies.includes(body) && body.gone === true);
  let threw = false;
  let echo = -1;
  try {
    echo = sim.hurt(body, 40, "aux");
    sim.applyAuxDamage(body, 40);
  } catch (error) {
    threw = true;
  }
  check("a second hit on it in the same instant, as a module's echo makes, is nothing (it was a fatal error)", !threw && echo === 0 && state.boss.health === before - ASSAY_RULES.castHealth);
}

// 4c. The Black Heat is long: its head and its tail can be hit, not only its middle
{
  const { BLACKHEAT_RULES } = RC.data.bosses;
  const sim = meet("blackheat", 4);
  const state = sim.state;
  for (let i = 0; i < 200 && state.boss.phase !== "fight"; i += 1) {
    sim.step();
  }
  const own = state.boss.own;
  const along = (body) => (body.x - own.body.x) * Math.cos(own.angle) + (body.y - own.body.y) * Math.sin(own.angle);
  const across = (body) => Math.abs(-(body.x - own.body.x) * Math.sin(own.angle) + (body.y - own.body.y) * Math.cos(own.angle));
  check("it has a body at its head and one at its tail, along the way it faces", own.ends.length === 2 && state.enemies.filter((enemy) => enemy.boss).length === 3 && along(own.ends[0]) > 0.3 && along(own.ends[1]) < -0.3 && own.ends.every((end) => across(end) < 1e-6 && end.size === BLACKHEAT_RULES.endSize));
  const before = state.boss.health;
  const taken = sim.hurt(own.ends[0], 25, "rifle") + sim.hurt(own.ends[1], 25, "rifle");
  check("a hit on either is a hit on it", taken === 50 && state.boss.health === before - 50);
}

// 5. Ground that changes in a fight is the fight's own, and is put back
{
  const sim = meet("die", 4);
  const state = sim.state;
  // A cell of the ground's own floor, away from the frame and from the Die. (state.floorCells
  // holds none of a shut ground's.)
  const at = sim.groundPoint(state.boss.ground, 4, 4);
  const cell = { x: Math.floor(at.x), y: Math.floor(at.y) };
  if (!sim.isFloorCell(cell.x, cell.y) || sim.isSlagCell(cell.x, cell.y)) {
    throw new Error("The cell picked in the Die's hall is not dry floor.");
  }
  sim.raiseBlocks([cell], 0.5, 45, "dieBlock");
  check("a block raised is wall", !sim.isFloorCell(cell.x, cell.y) && state.blocks.length === 1);
  sim.clearBlocks();
  // Two blocks side by side, the frame on one: it is crushed once, and put out of both.
  const beside = [cell, { x: cell.x + 1, y: cell.y }].filter((each) => sim.isFloorCell(each.x, each.y));
  state.player.x = cell.x + 0.5;
  state.player.y = cell.y + 0.5;
  state.player.health = state.player.maxHealth;
  let crushed = 0;
  sim.on("playerDamaged", () => {
    crushed += 1;
  });
  sim.raiseBlocks(beside, 0.5, 45, "dieBlock");
  check("blocks that come up together crush a frame once, and put it out of all of them", beside.length === 2 && crushed === 1 && sim.isFloorCell(Math.floor(state.player.x), Math.floor(state.player.y)));
  sim.clearBlocks();
  check("and floor again when it is cleared", sim.isFloorCell(cell.x, cell.y) && state.blocks.length === 0);
  sim.biteCell(cell.x, cell.y);
  check("a cell taken is slag", sim.isSlagCell(cell.x, cell.y) && state.bites.length === 1);
  sim.clearBites();
  check("and dry again when it is cleared", !sim.isSlagCell(cell.x, cell.y) && state.bites.length === 0);
  const far = sim.clearRun(state.player.x, state.player.y, 0, 0.5, 30);
  check("a boss that runs a line stops where its whole body can still stand", far < 30 && sim.canOccupyPoint(state.player.x + far, state.player.y, 0.5) && !sim.canOccupyPoint(state.player.x + far + 0.2, state.player.y, 0.5));
}

report("bosses");
