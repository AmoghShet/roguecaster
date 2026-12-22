"use strict";

// The overhead view, as far as the sim knows of it: the code that turns it on, what "forward"
// means in it, aiming at a point, and that a descent seen that way sets no record.
// Run: node tests/overhead.test.js   (no dependencies; exits non-zero on any failure)

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { OVERHEAD_RULES, CHEATS, CHEAT_COPY, SETTINGS } = RC.data.v3;
const { normalizeAngle } = RC.core.math;

const near = (a, b, slack = 1e-6) => Math.abs(a - b) < slack;

function startRun(seed = 4) {
  const sim = RC.sim.createSim({ seed, storage: createStorage() });
  sim.v3.castIn = 0;
  sim.beginRun();
  sim.state.enemies = [];
  // The middle of the most open ground, so that a step in any direction is a step.
  const { map, player } = sim.state;
  const open = (x, y) => x >= 0 && y >= 0 && x < map.width && y < map.height && map.cells[y * map.width + x] === 1;
  let best = null;
  for (let y = 2; y < map.height - 2; y += 1) {
    for (let x = 2; x < map.width - 2; x += 1) {
      let room = 0;
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          room += open(x + dx, y + dy) ? 1 : 0;
        }
      }
      if (!best || room > best.room) {
        best = { x: x + 0.5, y: y + 0.5, room };
      }
    }
  }
  player.x = best.x;
  player.y = best.y;
  sim.rebuildFlowField();
  return sim;
}

// The way the player moved in one short step with these keys down, as an angle, or null if it did not.
function stepWith(sim, keys, stick = { move: 0, strafe: 0 }) {
  const { state } = sim;
  const from = { x: state.player.x, y: state.player.y };
  keys.forEach((key) => state.keys.add(key));
  Object.assign(state.stick, stick);
  sim.updatePlayer(0.05);
  keys.forEach((key) => state.keys.delete(key));
  Object.assign(state.stick, { move: 0, strafe: 0 });
  const dx = state.player.x - from.x;
  const dy = state.player.y - from.y;
  state.player.x = from.x;
  state.player.y = from.y;
  return Math.hypot(dx, dy) > 1e-6 ? Math.atan2(dy, dx) : null;
}
const sameWay = (a, b) => a !== null && near(normalizeAngle(a - b), 0, 1e-6);

// 1. The view is the sim's to know, and is told
{
  const sim = startRun();
  const heard = [];
  sim.on("view", ({ overhead }) => heard.push(overhead));
  check("a descent starts in the frame's own view", sim.overhead === false);
  check("the view is set and told", sim.setOverhead(true) === true && sim.overhead === true && heard.join() === "true");
  check("setting it to what it is tells no one", sim.setOverhead(true) === false && heard.length === 1);
  check("and it is set back", sim.setOverhead(false) === true && heard.join() === "true,false");
}

// 2. Forward is the way the player faces, or seen from overhead the way the lens looks
{
  const sim = startRun();
  const { player } = sim.state;
  player.angle = 0.4;
  check("in the frame's view, W goes the way it faces", sameWay(stepWith(sim, ["KeyW"]), 0.4));
  check("and D to its right", sameWay(stepWith(sim, ["KeyD"]), 0.4 + Math.PI / 2));
  const before = player.angle;
  stepWith(sim, ["KeyE"]);
  check("and E turns it", player.angle > before);

  sim.setOverhead(true);
  for (const facing of [0.4, 2.2, -1.9]) {
    player.angle = facing;
    check(`from overhead, facing ${facing}, W goes up the picture`, sameWay(stepWith(sim, ["KeyW"]), OVERHEAD_RULES.yaw));
    check(`and D to the picture's right`, sameWay(stepWith(sim, ["KeyD"]), OVERHEAD_RULES.yaw + Math.PI / 2));
  }
  check("S and A go the other ways", sameWay(stepWith(sim, ["KeyS"]), OVERHEAD_RULES.yaw + Math.PI) && sameWay(stepWith(sim, ["KeyA"]), OVERHEAD_RULES.yaw - Math.PI / 2));
  check("the up and down arrows move as W and S do", sameWay(stepWith(sim, ["ArrowUp"]), OVERHEAD_RULES.yaw) && sameWay(stepWith(sim, ["ArrowDown"]), OVERHEAD_RULES.yaw + Math.PI));
  // The view can be played on keys alone: the keys that turn the frame's own view aim it here.
  const turned = (key) => {
    player.angle = 1;
    const moved = stepWith(sim, [key]);
    return { by: normalizeAngle(player.angle - 1), moved };
  };
  const step = 0.05 * RC.data.constants.TUNING.player.keyTurnRate;
  check("E and the right arrow turn the frame one way, and move it nowhere", ["KeyE", "ArrowRight"].every((key) => near(turned(key).by, step) && turned(key).moved === null));
  check("Q and the left arrow turn it the other", ["KeyQ", "ArrowLeft"].every((key) => near(turned(key).by, -step) && turned(key).moved === null));
  sim.turnScale = 2;
  check("and turn sensitivity scales them, as in the frame's own view", near(turned("KeyE").by, step * 2));
  sim.turnScale = 1;
  player.angle = 1;
  check("a stick pushed up goes up the picture too", sameWay(stepWith(sim, [], { move: 1, strafe: 0 }), OVERHEAD_RULES.yaw));
  check("and pushed right, to the picture's right", sameWay(stepWith(sim, [], { move: 0, strafe: 1 }), OVERHEAD_RULES.yaw + Math.PI / 2));
  sim.state.mouseDelta = 50;
  sim.updatePlayer(0);
  check("a thumb's turn still turns it", near(normalizeAngle(player.angle - 1), sim.pendingTurn() + 50 * RC.data.constants.TUNING.player.mouseTurnRate));
}

// 3. Aiming at a point of the floor
{
  const sim = startRun();
  const { player } = sim.state;
  sim.aimAt(player.x + 2, player.y + 2);
  check("the frame faces the point", near(player.angle, Math.PI / 4));
  sim.aimAt(player.x - 3, player.y);
  check("wherever it is", near(Math.abs(player.angle), Math.PI));
  sim.aimAt(player.x, player.y);
  check("a point under its own feet turns nothing", near(Math.abs(player.angle), Math.PI));
  sim.pauseRun();
  sim.aimAt(player.x, player.y + 5);
  check("and nothing turns it while the descent is on hold", near(Math.abs(player.angle), Math.PI));
}

// 4. The code, which needs no licence and sets no record
{
  const entry = CHEATS.find((cheat) => cheat.sequence === "overhead");
  check("the code is in the table, with a line saying what it does", Boolean(entry) && entry.note.length > 20);
  const sim = startRun();
  const banners = [];
  sim.on("banner", ({ text }) => banners.push(text));
  const type = (word) => [...word].map((letter) => sim.processCheatKey(letter)).pop();
  const settle = () => {
    for (let guard = 0; guard < 400 && sim.state.viewSwitch; guard += 1) {
      sim.step();
    }
  };
  check("typed, it begins the switch and says so", type("overhead") === true && sim.state.viewSwitch.to === true && banners.pop() === CHEAT_COPY.overhead);
  settle();
  check("and the view is overhead once the switch is done", sim.overhead === true && sim.state.viewSwitch === null);
  check("and the descent sets no record from then", sim.state.overridden === true);
  type("overhead");
  settle();
  check("typed again, it turns the view back", sim.overhead === false && banners.pop() === CHEAT_COPY.eye);
  sim.setOverhead(true);
  sim.beginRun();
  check("a descent begun from overhead without the licence sets no record either", sim.state.overridden === true && sim.state.viewed === "overhead");
  sim.setOverhead(false);
  sim.beginRun();
  check("and one begun in the frame's view does", sim.state.overridden === false && sim.state.viewed === "eye");
  sim.pauseRun();
  check("typed on the pause screen, where a phone types it, the view turns at once", type("overhead") === true && sim.overhead === true && sim.state.viewSwitch === null);
  sim.setOverhead(false);
  const kept = SETTINGS.find((setting) => setting.id === "overhead");
  check("it is kept with the settings, as on or off, and not shown with them", kept.hidden === true && kept.steps === 1 && kept.initial === 0);
}

// 4b. Once typed, the code leaves the switch open: what C and the View key ask for
{
  const sim = startRun();
  const type = (word) => [...word].map((letter) => sim.processCheatKey(letter)).pop();
  const settle = () => {
    for (let guard = 0; guard < 400 && sim.state.viewSwitch; guard += 1) {
      sim.step();
    }
  };
  check("before the code, with no licence, the switch is closed", sim.canSwitchView() === false);
  type("overhead");
  settle();
  check("the code opens the switch with no licence", sim.overhead === true && sim.ownsOverhead() === false && sim.canSwitchView() === true);
  check("so the switch begins when asked for", sim.switchView() === true && sim.state.viewSwitch.to === false);
  settle();
  check("and takes the view back, in a descent that sets no record", sim.overhead === false && sim.state.viewSwitch === null && sim.state.overridden === true);
  check("a page loaded afresh has the switch closed: nothing of the code is kept", RC.sim.createSim({ seed: 4, storage: sim.storage }).canSwitchView() === false);
}

// 4a. The licence: the view switched at will, in a descent that counts
{
  const { LICENCES } = RC.data.v3;
  const { time } = OVERHEAD_RULES.switch;
  check("Relay Sight is a licence on the Licenses shelf, mid-way in price", LICENCES.relaySight.cost === 1500 && !LICENCES.relaySight.shelf);
  check("which says how the view is switched", /\bC\b/.test(LICENCES.relaySight.description) && LICENCES.relaySight.description.includes("View"));
  const sim = startRun();
  const { state } = sim;
  check("without it the view does not switch", sim.canSwitchView() === false && sim.switchView() === false && state.viewSwitch === null);
  sim.v3.save.licences.relaySight = true;
  const told = [];
  sim.on("viewSwitch", ({ to, seconds }) => told.push([to, seconds]));
  state.player.fireCooldown = 0;
  state.player.meleeCooldown = 0;
  check("with it the switch begins, and is told", sim.switchView() === true && state.viewSwitch.to === true && told.length === 1 && told[0][0] === true && told[0][1] === time);
  check("the frame cannot fire or cut until it is over", near(state.player.fireCooldown, time) && near(state.player.meleeCooldown, time));
  check("a second switch waits for the first", sim.switchView() === false);
  let steps = 0;
  while (!sim.overhead && steps < 400) {
    sim.step();
    steps += 1;
  }
  check("steering changes half way", sim.overhead === true && state.viewSwitch !== null && state.viewSwitch.left <= time / 2 + 1e-9 && state.viewSwitch.left > time / 2 - 0.05, `${state.viewSwitch?.left}`);
  while (state.viewSwitch && steps < 800) {
    sim.step();
    steps += 1;
  }
  check("and the switch ends", state.viewSwitch === null && sim.overhead === true);
  check("the descent still counts, on the overhead table", state.overridden === false && state.viewed === "overhead");
  sim.switchView();
  while (state.viewSwitch && steps < 1200) {
    sim.step();
    steps += 1;
  }
  check("back in the frame's own view, it stays on the overhead table", sim.overhead === false && state.viewed === "overhead");

  // Bests by view
  const bests = sim.v3.save.bests;
  const firstPersonBest = state.bestScore;
  state.score = firstPersonBest + 500;
  sim.saveBestScore();
  check("its score goes to the overhead table, and first person's stands", bests.overhead.score === firstPersonBest + 500 && state.bestScore === firstPersonBest && sim.getStandingBest() === firstPersonBest + 500);
  const eyeWave = bests.eye.wave;
  state.wave = 30;
  sim.noteViewWave();
  check("and so does its deepest wave", bests.overhead.wave === 30 && bests.eye.wave === eyeWave);
  sim.beginRun();
  state.score = 77;
  state.wave = 3;
  sim.saveBestScore();
  sim.noteViewWave();
  check("a descent that never leaves first person goes on first person's table", state.viewed === "eye" && state.bestScore === Math.max(firstPersonBest, 77) && bests.eye.wave === Math.max(eyeWave, 3) && bests.overhead.wave === 30);
  const again = RC.sim.createSim({ seed: 4, storage: sim.storage });
  check("the bests are kept with the save", again.v3.save.bests.overhead.score === firstPersonBest + 500 && again.v3.save.bests.overhead.wave === 30);
}

// 5. Out of view: the frame's sides are not the picture's
{
  const sim = startRun();
  const { state } = sim;
  const hostile = sim.createEnemy("brute", state.player.x - 1.2, state.player.y, 1);
  hostile.speed = 1e-6;
  hostile.attackRange = 0;
  hostile.attackTimer = 999;
  hostile.health = hostile.maxHealth = 5000;
  state.enemies.push(hostile);
  state.player.angle = 0;
  const lit = [];
  sim.on("edgeLit", ({ side }) => lit.push(side));
  sim.step();
  check("in the frame's view, a hostile at its back lights that side", state.edges.behind.level > 0 && lit.join() === "behind");
  check("and is listed as a threat", state.threats.length === 1 && state.threats[0].at === hostile && state.threats[0].level > 0);
  sim.setOverhead(true);
  sim.step();
  check("from overhead the frame has no back: none of its sides is lit", ["left", "right", "behind"].every((side) => state.edges[side].level === 0));
  check("but the threat is still listed, for the picture's own edges", state.threats.length === 1 && state.threats[0].at === hostile);
  sim.setOverhead(false);
  sim.step();
  check("and back in the frame's view its side lights again", state.edges.behind.level > 0 && lit.join() === "behind,behind");
}

// 6. Where a lobbed weapon lands
{
  const { GRENADE_RULES, ARMAMENTS } = RC.data.v3;
  const sim = startRun();
  const { state } = sim;
  state.grenades.endless = true;
  state.grenades.belt = 2;
  state.player.angle = 0;
  const wall = sim.castRay(0).distance;
  const whole = Math.max(0, Math.min(GRENADE_RULES.range, wall - GRENADE_RULES.wallInset));
  const landed = () => {
    const thrown = state.grenades.flying.at(-1);
    return Math.hypot(thrown.x - thrown.fromX, thrown.y - thrown.fromY);
  };
  const throwOne = () => {
    state.time += 1;
    return sim.throwGrenade("frag");
  };
  sim.lobReach = 2.5;
  check("in the frame's own view a grenade flies its whole range, cursor or no cursor", throwOne() && near(landed(), whole));
  sim.setOverhead(true);
  sim.lobReach = null;
  check("from overhead with no cursor it does the same", throwOne() && near(landed(), whole));
  const closer = Math.min(2.5, whole);
  sim.lobReach = 2.5;
  check("with a cursor it lands at the cursor's distance", throwOne() && near(landed(), closer), `${landed()} against ${closer}`);
  sim.lobReach = 0.3;
  check("but no nearer than the least a throw goes", throwOne() && near(landed(), Math.min(OVERHEAD_RULES.lob.least, whole)));
  sim.lobReach = 40;
  check("and no farther than it flies", throwOne() && near(landed(), whole));
  check("a mortar shell follows the same rule", near(sim.getLobReach(ARMAMENTS.mortar.range, ARMAMENTS.mortar.wallInset), Math.max(0, Math.min(ARMAMENTS.mortar.range, wall - ARMAMENTS.mortar.wallInset))));

  // Held, then thrown
  state.time += 1;
  const before = state.grenades.flying.length;
  check("a grenade can be held", sim.holdGrenade("shock") === true && state.grenades.held === "shock" && state.grenades.flying.length === before);
  check("and is thrown when let go", sim.releaseGrenade() === true && state.grenades.held === null && state.grenades.flying.length === before + 1 && state.grenades.flying.at(-1).type === "shock");
  check("letting go of nothing throws nothing", sim.releaseGrenade() === false && state.grenades.flying.length === before + 1);
  state.time += 1;
  sim.holdGrenade("frag");
  sim.pauseRun();
  check("a screen coming up takes it out of hand", state.grenades.held === null);
  sim.resumeRun();
  state.grenades.belt = 0;
  state.grenades.endless = false;
  check("with none on the belt there is none to hold", sim.holdGrenade("frag") === false && state.grenades.held === null);
}

report("overhead");
