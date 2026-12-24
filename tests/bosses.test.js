"use strict";

// The bosses (BOSS_PLAN.md): the four capstones and the three hidden. What each is, that each
// fight can be fought to its end on several seeds with nothing left standing in a wall, and
// what a kill pays.
// Run: node tests/bosses.test.js   (no dependencies; exits non-zero on any failure)

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { BOSSES, BOSS_RULES, SETS } = RC.data.bosses;
const { HOSTILES, HOSTILE_WIKI, CHEATS } = RC.data.v3;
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

// A descent with the boss met: a capstone by beginning at its wave, a hidden one through its gate.
function meet(id, seed, storage) {
  const sim = createSim(seed, storage);
  const state = sim.state;
  if (BOSSES[id].wave) {
    sim.beginRunAt(BOSSES[id].wave);
    takeRefits(sim);
    for (let guard = 0; guard < 600 && !state.boss; guard += 1) {
      if (sim.isMustering()) {
        sim.callWave();
      } else {
        sim.step();
      }
    }
  } else {
    sim.beginRunWithHidden(id);
    takeRefits(sim);
    sim.enterHiddenGround();
    sim.step();
    sim.step();
  }
  return sim;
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
  for (let tick = 0; tick < seconds * 60 && state.boss && state.running; tick += 1) {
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
  seen.left = state.boss ? state.boss.health : 0;
  return seen;
}

// 1. What they are
{
  check("four capstones, on waves 5, 10, 15 and 20", CAPSTONES.map((id) => `${id}:${BOSSES[id].wave}`).join() === "riser:5,blackheat:10,assay:15,die:20");
  check("three hidden, one to a descent", HIDDEN.slice().sort().join() === "mill,salamander,swarf" && BOSS_RULES.hidden === 1);
  check("each has rules, a set with its door in the edge, a body, a file and a first-kill bounty", Object.keys(BOSSES).every((id) => {
    const rules = RC.sim.bosses[id];
    const set = SETS[BOSSES[id].set];
    const [doorX, doorY] = BOSSES[id].door;
    const edge = doorX === 0 || doorY === 0 || doorX === set[0].length - 1 || doorY === set.length - 1;
    return rules && rules.begin && rules.update && edge && HOSTILES[id].boss && HOSTILE_WIKI[id] && BOSS_RULES.bounty[id] > 0;
  }));
  const sim = createSim(3);
  sim.beginRun();
  check("a capstone's wave is its own and no other", sim.capstoneAt(5) === "riser" && sim.capstoneAt(6) === null && sim.capstoneAt(20) === "die" && sim.capstoneAt(25) === null);
  const classic = createSim(3);
  classic.v3.classic = true;
  classic.beginRun();
  check("the first game's own mode has none", CAPSTONES.every((id) => classic.capstoneAt(BOSSES[id].wave) === null) && classic.groundsDue(5).length === 0);
  check("the katana and the lance strike a boss, and do not fell it", sim.getBossBlow("katana") === sim.state.player.damage * BOSS_RULES.katana && sim.getBossBlow("lance") === sim.state.player.damage * BOSS_RULES.lance && BOSS_RULES.lance === 8 && BOSS_RULES.katana === 6);
  check("there is a code for each hidden boss, and one for its gate", ["themill", "theswarf", "thesala", "opengate"].every((code) => CHEATS.some((entry) => entry.sequence === code)));
}

// 2. Every fight, on three seeds: it can be fought, and nothing of it is ever in a wall
{
  for (const id of Object.keys(BOSSES)) {
    let met = true;
    let sound = true;
    let hurtIt = true;
    let fell = true;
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
      // The Die is hurt only from in front, as its mould stands open: this frame's square does
      // not put it there often. It is fought for a while and then finished.
      const seen = fight(sim, id === "die" ? 90 : 300);
      sound = sound && seen.walled === 0 && seen.frameWalled === 0;
      hurtIt = hurtIt && seen.left < seen.start;
      detail.push(`seed ${seed}: ${(seen.ticks / 60).toFixed(0)} s, ${Math.round(seen.left)} left, ${seen.walled} ticks in a wall`);
      if (state.boss) {
        fell = fell && id === "die";
        state.boss.health = 0;
        sim.step();
      }
      cleared = cleared && state.boss === null && !ground.shut && state.blocks.length === 0 && state.bites.length === 0 && state.metBosses.includes(id) && !state.enemies.some((enemy) => enemy.boss) && state.player.health === state.player.maxHealth;
    }
    const label = BOSSES[id].label;
    check(`${label}: it is met in its own ground, with the door shut`, met);
    check(`${label}: nothing of it, and not the frame, is ever in a wall`, sound, detail.join("; "));
    check(`${label}: it can be hurt`, hurtIt, detail.join("; "));
    check(`${label}: a frame that keeps firing fells it`, fell, detail.join("; "));
    check(`${label}: dead, its door is open, the ground is as it was, and the frame is whole`, cleared);
  }
}

// 3. A capstone: its wave, and what its death pays
{
  const storage = createStorage();
  const sim = meet("riser", 5, storage);
  const state = sim.state;
  check("its wave is the boss and nothing else: no formation, no directive, no cache", state.enemies.every((enemy) => enemy.boss) && state.formation.active.length === 0 && state.twists.active.length === 0 && state.cache.ring === null);
  const banked = state.bankedPoints;
  state.player.health = 12;
  state.boss.health = 0;
  for (let guard = 0; guard < 400 && !state.awaitingBuffPick; guard += 1) {
    sim.step();
  }
  check("its death ends the wave", state.awaitingBuffPick && state.boss === null);
  check("the first kill on a save banks its bounty", state.bankedPoints >= banked + BOSS_RULES.bounty.riser);
  const modules = state.intermissionChoices.filter((offer) => offer.kind === "module");
  check("the refit after it is all overclocked", modules.length > 0 && modules.every((offer) => offer.variantId === "overclocked"));
  const again = meet("riser", 6, storage);
  const before = again.state.bankedPoints;
  again.state.boss.health = 0;
  again.step();
  check("a later kill on that save banks none", again.state.bankedPoints === before);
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
  check("the code puts the frame through it, and the fight begins", sim.enterHiddenGround() === true && (sim.step(), state.boss !== null && state.boss.id === "mill" && ground.shut));
  const timer = state.muster.timer;
  for (let i = 0; i < 120; i += 1) {
    state.player.health = state.player.maxHealth;
    sim.step();
  }
  check("the wave's clock stands while it lives", state.muster.timer === timer && sim.callWave() === false);
  state.boss.health = 0;
  sim.step();
  check("dead, it is not met again that descent", state.boss === null && sim.enterHiddenGround() === false);
  const demo = createSim(9);
  demo.beginDemo();
  check("the demo descent has no bosses", demo.capstoneAt(5) === null && demo.groundsDue(8).length === 0);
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
  sim.raiseBlock(cell.x, cell.y, 0.5, 45);
  check("a block raised is wall", !sim.isFloorCell(cell.x, cell.y) && state.blocks.length === 1);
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
