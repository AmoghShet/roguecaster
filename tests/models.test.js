"use strict";

// The hostiles' models: every chassis has one, and one that strikes from close can be seen
// when it does. Run: node tests/models.test.js   (no dependencies; exits non-zero on any failure)
//
// The view cannot look down. At a reach of r cells it shows the heights within
// r * tan(half its vertical field) of the eye, so a body low to the floor is off the bottom of
// the screen at close range: the first Mite crawled, and was unseen exactly when it bit.

const { CORE_AND_DATA, SIM, loadV2, createChecker } = require("./harness.js");

const RIGS = ["scout", "brute", "spitter", "skulker", "relay", "bulwark", "seeder", "arrestor", "ram", "mite", "sighter", "shade"];
const RC = loadV2([...CORE_AND_DATA, ...SIM, "render/primitives.js", "render/rig.js", "render/rigs/kit.js", ...RIGS.map((id) => `render/rigs/${id}.js`)]);
const { check, report } = createChecker();
const { HALF_FOV, VIEW_WIDTH, VIEW_HEIGHT } = RC.data.constants;
const { VIEW_RULES, HOSTILES } = RC.data.v3;
const { ENEMY_ARCHETYPES } = RC.data.enemies;

// Half the height of the view at one cell's reach: v1's horizontal field on a 16:9 screen.
const RISE = Math.tan(HALF_FOV) / (VIEW_WIDTH / VIEW_HEIGHT);
// How much of a body must clear the screen's edge to be worth calling seen.
const MARGIN = 0.1;
const chassis = { ...ENEMY_ARCHETYPES, ...HOSTILES };

check("the view is 16:9 off v1's field, with the eye above a Mite's old back", Math.abs(VIEW_WIDTH / VIEW_HEIGHT - 16 / 9) < 1e-9 && VIEW_RULES.eye === 0.6);
// A boss is not one rig: its model is with its film (render/bosses/<id>.js), and its fight is not
// a strike at a reach.
check("every chassis but a boss's has a model, and every model a chassis", Object.keys(chassis).every((id) => chassis[id].boss || RC.render.rigs[id]) && RIGS.every((id) => chassis[id]));
for (const [id, each] of Object.entries(chassis)) {
  const model = RC.render.rigs[id];
  // A chassis that keeps its distance is seen from afar; one that strikes is judged at its reach.
  if (each.ranged || each.boss) {
    continue;
  }
  const low = VIEW_RULES.eye - each.attackRange * RISE;
  const high = VIEW_RULES.eye + each.attackRange * RISE;
  check(`${id}: its body is on screen at its reach of ${each.attackRange}`, model.core >= low + MARGIN && model.core <= high - MARGIN, `core ${model.core}, the view shows ${low.toFixed(2)} to ${high.toFixed(2)}`);
  check(`${id}: and its top is above the screen's lower edge there`, model.height >= low + MARGIN, `height ${model.height}`);
}
check("a body on the floor the height of the first Mite would fail this", 0.15 < VIEW_RULES.eye - HOSTILES.mite.attackRange * RISE + MARGIN);

report("models");
