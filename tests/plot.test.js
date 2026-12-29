"use strict";

// The chart (what the plot may draw) and the view's edge marks.
// Run: node tests/plot.test.js   (no dependencies; exits non-zero on any failure)

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { PLOT_RULES, EDGE_RULES, FIRST_NOTES, FIRST_ARCHIVE, DISTRICTS, DISTRICT_RULES } = RC.data.v3;

function createSim(seed, classic = false) {
  const sim = RC.sim.createSim({ seed, storage: createStorage() });
  sim.v3.castIn = 0;
  sim.v3.classic = classic;
  sim.said = [];
  sim.on("firstNote", ({ id }) => sim.said.push(id));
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

const floorCells = (sim) => sim.state.floorCells;
const chartedCount = (sim) => floorCells(sim).filter((cell) => sim.isCharted(cell.x, cell.y)).length;
const stepsTo = (sim, cell) => sim.state.flowField[cell.y * sim.state.mapWidth + cell.x];

// A small map of the test's own: a room (x 8-13, y 1-9), a hall west from it (y 5, x 1-7) with a
// side hall north off it (x 6, y 1-4), and a hall east (y 5, x 14-19). The wave is sent away.
const WIDTH = 21;
const HEIGHT = 11;
function ownMap(seed = 5) {
  const sim = createSim(seed);
  sim.beginRun();
  const state = sim.state;
  const cells = new Uint8Array(WIDTH * HEIGHT);
  const carve = (x, y) => {
    cells[y * WIDTH + x] = 1;
  };
  for (let y = 1; y <= 9; y += 1) {
    for (let x = 8; x <= 13; x += 1) {
      carve(x, y);
    }
  }
  for (let x = 1; x <= 19; x += 1) {
    carve(x, 5);
  }
  for (let y = 1; y <= 4; y += 1) {
    carve(6, y);
  }
  state.map = { width: WIDTH, height: HEIGHT, cells };
  state.mapWidth = WIDTH;
  state.mapHeight = HEIGHT;
  state.zones = new Uint8Array(WIDTH * HEIGHT);
  state.slag = new Uint8Array(WIDTH * HEIGHT);
  sim.refreshFloorCells();
  state.enemies = [];
  state.pickups = [];
  state.hazards = [];
  state.projectiles = [];
  state.invincible = true;
  state.chart.width = 0;
  state.chart.height = 0;
  const stand = (x, y, angle) => {
    state.player.x = x;
    state.player.y = y;
    state.player.angle = angle;
    sim.rebuildFlowField();
  };
  stand(8.5, 5.5, Math.PI);
  sim.emit("arenaChanged", { reason: "secret", offsetX: 0, offsetY: 0 });
  // A hostile that stands where it is put and does nothing.
  const park = (x, y) => {
    const hostile = sim.createEnemy("brute", x, y, 1);
    hostile.speed = 1e-6;
    hostile.attackRange = 0;
    hostile.attackTimer = 999;
    hostile.health = hostile.maxHealth = 5000;
    state.enemies.push(hostile);
    return hostile;
  };
  // The edges as they are read with only these hostiles on the floor. Enough others stand far
  // off, out of sight, that the wave is never down to its stragglers or cleared.
  const read = () => {
    sim.step();
    return state.edges;
  };
  return { sim, state, stand, park, read };
}

const EAST = 0;
const SOUTH = Math.PI / 2;
const WEST = Math.PI;
const NORTH = -Math.PI / 2;
const close = (a, b) => Math.abs(a - b) < 1e-9;
const dark = (edges) => edges.left.level === 0 && edges.right.level === 0 && edges.behind.level === 0;

// 1. What a descent starts with
{
  const sim = createSim(4);
  sim.beginRun();
  const state = sim.state;
  const { player } = state;
  const floor = floorCells(sim);
  check("the frame's own cell is charted", sim.isCharted(Math.floor(player.x), Math.floor(player.y)));
  check(`every floor cell within ${PLOT_RULES.reach} steps is charted`, floor.filter((cell) => stepsTo(sim, cell) <= PLOT_RULES.reach).every((cell) => sim.isCharted(cell.x, cell.y)));
  check("and none past that", floor.filter((cell) => stepsTo(sim, cell) > PLOT_RULES.reach).every((cell) => !sim.isCharted(cell.x, cell.y)));
  check("most of the map is not", chartedCount(sim) < floor.length * 0.25, `${chartedCount(sim)} of ${floor.length}`);
  check("no wall is charted", state.chart.cells.every((value, index) => value === 0 || state.map.cells[index] === 1));
  check("off the map is not charted", !sim.isCharted(-1, 0) && !sim.isCharted(state.mapWidth, 0) && !sim.isCharted(0, state.mapHeight));
  check("the map's first note has not been said yet", !sim.said.includes("plot"));

  const classic = createSim(4, true);
  classic.beginRun();
  check("classic has no chart: everything is plotted", floorCells(classic).every((cell) => classic.isCharted(cell.x, cell.y)) && classic.isCharted(0, 0));
}

// 2. Walking
{
  const { sim, state, stand } = ownMap();
  const charted = (x, y) => sim.isCharted(x, y);
  check("from the room's west side: four steps along the west hall", charted(4, 5) && !charted(3, 5));
  check("four steps by the way round into the side hall, not as the crow flies", charted(6, 4) && charted(6, 3) && !charted(6, 2));
  check("four steps across the room", charted(12, 5) && !charted(13, 5) && charted(10, 3) && !charted(11, 3));
  const events = [];
  sim.on("charted", ({ by }) => events.push(by));
  sim.step();
  check("standing still charts nothing", events.length === 0);
  const before = chartedCount(sim);
  stand(3.5, 5.5, WEST);
  sim.step();
  check("walking on charts more", chartedCount(sim) > before && charted(1, 5) && events.join() === "walk");
  check("what was charted stays charted, wherever the frame is", charted(12, 5) && charted(10, 3) && charted(6, 3));
  check("ground still not walked near is still not charted", !charted(6, 2) && !charted(13, 5) && !charted(15, 5));
  check("the map's first note is said once the frame has walked", sim.said.includes("plot") && typeof FIRST_NOTES.plot === "string");
  stand(4.5, 5.5, WEST);
  sim.step();
  check("walking over charted ground is not news", events.join() === "walk");
  check("the note is in the Archive's file", FIRST_ARCHIVE.groups.some((group) => group.ids.includes("plot")) && FIRST_ARCHIVE.titles.plot.length > 0);
}

// 3. What the plot shows of hostiles
{
  const { sim, state, park } = ownMap();
  for (let count = 0; count < PLOT_RULES.stragglers + 1; count += 1) {
    park(19.5 - count, 5.5);
  }
  const near = park(10.5, 5.5);
  const far = state.enemies[0];
  check("a hostile on charted ground is plotted", sim.plotsHostileAt(near.x, near.y));
  check("one on ground not charted is not", !sim.isCharted(19, 5) && !sim.plotsHostileAt(far.x, far.y));
  state.arriving = { hostiles: [sim.createEnemy("scout", 17.5, 5.5, 1)], links: [], timer: 3, seconds: 3 };
  check("a hostile being cast in is plotted where it will land, charted ground or not", !sim.isCharted(17, 5) && sim.plottedArrivals().length === 1 && sim.plottedArrivals()[0].x === 17.5 && sim.plottedArrivals()[0].shown === 1);
  sim.landArrivals();
  check("where it landed stays plotted, going out", sim.plottedArrivals().length === 1 && sim.plottedArrivals()[0].shown === 1);
  state.time += PLOT_RULES.landed / 2;
  check("half gone after half the time", close(sim.plottedArrivals()[0].shown, 0.5));
  state.time += PLOT_RULES.landed;
  check("and then it is gone", sim.plottedArrivals().length === 0);
  state.enemies.pop();
  state.enemies = state.enemies.slice(0, PLOT_RULES.stragglers);
  check(`the last ${PLOT_RULES.stragglers} are plotted wherever they are`, state.enemies.every((hostile) => !sim.isCharted(Math.floor(hostile.x), Math.floor(hostile.y)) && sim.plotsHostileAt(hostile.x, hostile.y)));
  state.arriving = { hostiles: [sim.createEnemy("scout", 2.5, 5.5, 1)], links: [], timer: 5, seconds: 5 };
  check("a hostile still being cast in counts as left", !sim.plotsHostileAt(far.x, far.y));
}

// 4. The ground changing under the chart
{
  const sim = createSim(6);
  sim.beginRun();
  const state = sim.state;
  // Walk a good part of the first stage.
  const reachable = floorCells(sim).filter((cell) => Number.isFinite(stepsTo(sim, cell)));
  for (const cell of reachable.filter((_, index) => index % 9 === 0)) {
    state.player.x = cell.x + 0.5;
    state.player.y = cell.y + 0.5;
    state.invincible = true;
    sim.step();
  }
  const world = (cell) => `${cell.x + state.arenaOriginX},${cell.y + state.arenaOriginY}`;
  const before = new Set(floorCells(sim).filter((cell) => sim.isCharted(cell.x, cell.y)).map(world));
  const floorBefore = new Set(floorCells(sim).map(world));
  check("a walk charts a good part of the first stage", before.size > floorBefore.size * 0.5, `${before.size} of ${floorBefore.size}`);
  const sizeBefore = `${state.mapWidth}x${state.mapHeight}@${state.arenaOriginX},${state.arenaOriginY}`;
  clearWave(sim);
  sim.skipBuffDraft();
  check("the next wave's stage is a different map", state.wave === 2 && `${state.mapWidth}x${state.mapHeight}@${state.arenaOriginX},${state.arenaOriginY}` !== sizeBefore);
  const after = floorCells(sim);
  const kept = after.filter((cell) => before.has(world(cell)));
  check("what was charted is still charted, where it now lies", kept.length === before.size && kept.every((cell) => sim.isCharted(cell.x, cell.y)), `${kept.filter((cell) => sim.isCharted(cell.x, cell.y)).length} of ${before.size}`);
  const fresh = after.filter((cell) => !floorBefore.has(world(cell)));
  const walked = (cell) => Math.abs(cell.x + 0.5 - state.player.x) + Math.abs(cell.y + 0.5 - state.player.y) <= PLOT_RULES.reach + 1;
  check("the floor that opened is not charted", fresh.length > 30 && fresh.filter((cell) => !walked(cell)).every((cell) => !sim.isCharted(cell.x, cell.y)), `${fresh.length} new cells`);
  check("no wall is charted", state.chart.cells.every((value, index) => value === 0 || state.map.cells[index] === 1));
}

// 5. A recast, and a wall where there was floor
{
  const { sim, state, stand } = ownMap();
  stand(3.5, 5.5, WEST);
  sim.step();
  stand(10.5, 5.5, WEST);
  sim.step();
  check("the west hall is charted and the frame is back in the room", sim.isCharted(2, 5) && sim.isCharted(1, 5) && sim.isCharted(4, 5));
  sim.emit("groundRecast", { cells: [{ x: 1, y: 5 }, { x: 2, y: 5 }, { x: 3, y: 5 }] });
  check("ground that is recast is uncharted again", !sim.isCharted(1, 5) && !sim.isCharted(2, 5) && !sim.isCharted(3, 5));
  check("and only that ground", sim.isCharted(4, 5) && sim.isCharted(10, 5));
  stand(3.5, 5.5, WEST);
  sim.step();
  check("walking it charts it again", sim.isCharted(1, 5) && sim.isCharted(2, 5));
  stand(10.5, 5.5, WEST);
  sim.step();
  state.map.cells[5 * WIDTH + 2] = 0;
  sim.refreshFloorCells();
  sim.emit("arenaChanged", { reason: "secret", offsetX: 0, offsetY: 0 });
  check("floor that becomes wall is no longer charted", !sim.isCharted(2, 5));
  state.map.cells[5 * WIDTH + 2] = 1;
  sim.refreshFloorCells();
  sim.emit("arenaChanged", { reason: "secret", offsetX: 0, offsetY: 0 });
  check("nor is it when it is floor again", !sim.isCharted(2, 5) && sim.isCharted(1, 5));
}

// 6. A descent begun deep has walked nothing
{
  const sim = createSim(9);
  sim.beginRun();
  sim.beginRunAt(12);
  const floor = floorCells(sim);
  check("a descent begun at wave 12 has only its first few steps charted", chartedCount(sim) > 0 && chartedCount(sim) < floor.length * 0.05, `${chartedCount(sim)} of ${floor.length}`);
  sim.beginRun();
  check("and a new descent starts a new chart", chartedCount(sim) > 0 && chartedCount(sim) < floorCells(sim).length * 0.25);
}

// 7. The view's edge: near and out of view
{
  const { sim, state, stand, park, read } = ownMap();
  for (let count = 0; count < 4; count += 1) {
    park(19.5 - count, 5.5);
  }
  stand(10.5, 5.5, EAST);
  check("with nothing near, no edge is marked", dark(read()));
  check("hostiles ahead and far off mark nothing", dark(read()) && state.enemies.length === 4);

  const beside = park(10.5, 7.5);
  let edges = read();
  check("a hostile two steps to the right marks the right edge", edges.right.level > 0 && edges.left.level === 0 && edges.behind.level === 0 && !edges.right.urgent);
  check("two steps is three quarters of the way to full", close(edges.right.level, 1 + ((EDGE_RULES.faint - 1) * 1) / (EDGE_RULES.near - 1)), String(edges.right.level));
  // In view is what the picture shows (sim.seenCone): 42 degrees off the line of sight is out of
  // the view the game was made with and inside a wide one.
  beside.x = 12.5;
  beside.y = 7.3;
  check("a hostile 42 degrees to the right is marked in the view the game was made with", read().right.level > 0);
  sim.seenCone = 0.87;
  check("and not in a wide view, which shows it", dark(read()));
  check("a Shade there counts as watched in the wide view", sim.isWatched(beside));
  sim.seenCone = EDGE_RULES.cone;
  check("and as unseen in the narrow one", !sim.isWatched(beside));
  beside.x = 10.5;
  beside.y = 3.5;
  edges = read();
  check("to the left, the left edge", edges.left.level > 0 && edges.right.level === 0 && edges.behind.level === 0);
  beside.x = 8.5;
  beside.y = 5.5;
  edges = read();
  check("behind, the bottom edge", edges.behind.level > 0 && edges.left.level === 0 && edges.right.level === 0);
  beside.x = 12.5;
  check("in plain view ahead, none: it can be seen", dark(read()));
  beside.health = 0;
  beside.x = 10.5;
  beside.y = 7.5;
  check("nor does a dead one", dark(read()));
  state.enemies = state.enemies.filter((hostile) => hostile !== beside);

  // Along the west hall, behind a frame that faces east from the room's west side.
  stand(8.5, 5.5, EAST);
  const behind = park(7.5, 5.5);
  check("one step away is the mark at full", close(read().behind.level, 1));
  behind.x = 3.5;
  check(`${EDGE_RULES.near} steps away is the mark at its faintest`, close(read().behind.level, EDGE_RULES.faint));
  behind.x = 2.5;
  check("a step further is no mark", dark(read()));
  state.enemies = state.enemies.filter((hostile) => hostile !== behind);

  // Up the side hall, behind a wall: five steps by the way round, and out of sight.
  const hidden = park(6.5, 2.5);
  check("the hostile up the side hall cannot be seen from the room", !sim.hasClearPath(hidden.x, hidden.y, 8.5, 5.5) && sim.getFlowValueAt(hidden.x, hidden.y) === 5);
  stand(8.5, 5.5, NORTH);
  edges = read();
  check("it is marked where it will come into view: the hall's mouth, to the left", edges.left.level > 0 && edges.right.level === 0 && edges.behind.level === 0);
  stand(8.5, 5.5, WEST);
  check("facing that mouth, nothing: the frame is looking at where it will appear", dark(read()));
  stand(8.5, 5.5, EAST);
  edges = read();
  check("with the mouth behind, the bottom edge", edges.behind.level > 0 && edges.left.level === 0 && edges.right.level === 0);
  hidden.y = 1.5;
  check("a step further up the hall, nothing", dark(read()));
}

// 8. The view's edge: winding up, and arriving
{
  const { sim, state, stand, park, read } = ownMap();
  for (let count = 0; count < 4; count += 1) {
    park(1.5 + count * 0.5, 5.5);
  }
  stand(9.5, 5.5, WEST);
  const far = park(18.5, 5.5);
  check("a hostile far behind marks nothing", dark(read()) && sim.getFlowValueAt(far.x, far.y) > EDGE_RULES.near);
  far.attackState = "windup";
  far.attackTimer = 5;
  let edges = read();
  check("winding up a strike with a clear line to the frame, it marks the bottom edge at full, urgently", close(edges.behind.level, 1) && edges.behind.urgent && !edges.left.urgent && !edges.right.urgent);
  stand(9.5, 5.5, EAST);
  check("not if the frame is facing it", dark(read()));
  stand(9.5, 5.5, WEST);
  far.attackState = "ready";
  far.attackTimer = 999;
  check("nor once the strike is over", dark(read()));
  const blind = park(6.5, 1.5);
  blind.attackState = "windup";
  blind.attackTimer = 5;
  stand(9.5, 5.5, EAST);
  check("a wind-up with a wall between marks nothing", !sim.hasClearPath(blind.x, blind.y, 9.5, 5.5) && dark(read()));
  state.enemies = state.enemies.filter((hostile) => hostile !== blind && hostile !== far);

  stand(9.5, 5.5, WEST);
  state.arriving = { hostiles: [sim.createEnemy("scout", 9.5, 7.5, 1)], links: [], timer: 5, seconds: 5 };
  edges = read();
  check("a hostile being cast in two steps to the left marks the left edge, not urgently", edges.left.level > 0 && !edges.left.urgent && edges.right.level === 0 && edges.behind.level === 0);
  state.arriving = { hostiles: [], links: [], timer: 0, seconds: 0 };
  check("and nothing once it is gone", dark(read()));
}

// 9. The edge's news, and classic
{
  const { sim, state, stand, park, read } = ownMap();
  for (let count = 0; count < 4; count += 1) {
    park(19.5 - count, 5.5);
  }
  stand(10.5, 5.5, EAST);
  const lit = [];
  sim.on("edgeLit", ({ side }) => lit.push(side));
  read();
  check("nothing is said of the edge until one is marked", !sim.said.includes("edge") && lit.length === 0);
  const beside = park(10.5, 7.5);
  read();
  read();
  check("an edge lighting is told once, not every tick", lit.join() === "right");
  check("and explained the first time", sim.said.includes("edge") && typeof FIRST_NOTES.edge === "string" && FIRST_ARCHIVE.groups.some((group) => group.ids.includes("edge")));
  beside.y = 3.5;
  read();
  check("another edge is told of in its turn", lit.join() === "right,left");
  sim.v3.classic = true;
  beside.y = 7.5;
  const frozen = state.edges;
  sim.step();
  check("classic reads no edges", state.edges === frozen);
}

// 10. The Foundry's own growth is pointed out where it meets what was there
{
  const sim = createSim(6);
  sim.beginRun();
  const state = sim.state;
  const world = (cell) => `${cell.x + state.arenaOriginX},${cell.y + state.arenaOriginY}`;
  check("nothing is pointed out as a descent begins", state.newGround === null);
  for (const wave of [2, 3]) {
    const floorBefore = new Set(floorCells(sim).map(world));
    clearWave(sim);
    sim.skipBuffDraft();
    const ground = state.newGround;
    const fresh = floorCells(sim).filter((cell) => !floorBefore.has(world(cell)));
    check(`wave ${wave}: the Foundry has grown, and its new floor is pointed out`, state.wave === wave && fresh.length > 30 && ground !== null && ground.district === DISTRICTS[0]);
    check(`wave ${wave}: all of the new floor and nothing else`, ground.cells.length === fresh.length && ground.cells.every((cell) => !floorBefore.has(world(cell)) && state.map.cells[cell.y * state.mapWidth + cell.x] === 1));
    check(`wave ${wave}: for three seconds`, DISTRICT_RULES.foundryGrown === 3 && Math.abs(ground.until - state.time - 3) < 1e-9);
    check(`wave ${wave}: it has no doors, only a seam where new floor meets old`, ground.doors.length === 0 && ground.cells.some((cell) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => floorBefore.has(world({ x: cell.x + dx, y: cell.y + dy })))));
    state.invincible = true;
    for (let tick = 0; tick < 60 * 3 - 2; tick += 1) {
      sim.step();
    }
    check(`wave ${wave}: it is still pointed out just short of three seconds`, state.newGround === ground);
    for (let tick = 0; tick < 4; tick += 1) {
      sim.step();
    }
    check(`wave ${wave}: and not after`, state.newGround === null);
  }
  clearWave(sim);
  sim.skipBuffDraft();
  check("a wave that brings no new ground points nothing out", state.wave === 4 && state.newGround === null);

  const classic = createSim(6, true);
  classic.beginRun();
  clearWave(classic);
  classic.skipBuffDraft();
  check("classic points nothing out", classic.state.wave === 2 && classic.state.newGround === null);
}

// 11. The Foundry grows by the same on every side
{
  // What each of the Foundry's stages adds to the one before, on each side.
  const growths = (classic) => {
    const all = [];
    for (let seed = 1; seed <= 60; seed += 1) {
      const sim = createSim(seed, classic);
      sim.beginRun();
      const stages = sim.state.arenaStages.filter((stage) => !stage.district && !stage.base);
      const frame = sim.state.player;
      all.push({ stages: stages.length, inside: frame.x > 1 && frame.y > 1 && frame.x < stages[0].width - 1 && frame.y < stages[0].height - 1 && sim.canOccupyPoint(frame.x, frame.y, 0.2), sides: [] });
      for (let i = 1; i < stages.length; i += 1) {
        const left = stages[i - 1].originX - stages[i].originX;
        const top = stages[i - 1].originY - stages[i].originY;
        all[all.length - 1].sides.push([left, stages[i].width - stages[i - 1].width - left, top, stages[i].height - stages[i - 1].height - top]);
      }
    }
    return all;
  };
  const now = growths(false);
  check("over sixty seeds the Foundry has three stages", now.every((run) => run.stages === 3));
  check("each grows by two cells on every side", now.every((run) => run.sides.every((sides) => sides.join() === "2,2,2,2")), now.find((run) => run.sides.some((sides) => sides.join() !== "2,2,2,2"))?.sides.join(" | "));
  check("the frame starts on floor inside the first of them", now.every((run) => run.inside));
  const before = growths(true);
  check("classic keeps the first game's stages, which mostly grew on one side", before.filter((run) => run.sides.some((sides) => sides.includes(4))).length > 30 && before.every((run) => run.sides.every((sides) => sides[0] + sides[1] === 4 && sides[2] + sides[3] === 4)));
}

report("plot");
