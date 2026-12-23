"use strict";

// A controller, driven through the real reader (js/ui/pad.js) with a stand-in for the browser's
// own: navigator.getGamepads is replaced by one that returns a pad this run moves by hand.
//   ?run=pad   checks play in both views, the menus and the page's words, and prints a report
RCDEV.runs.pad = async function (api) {
  const { RC, sim, state } = api;
  const { PAD_RULES, OVERHEAD_RULES } = RC.data.v3;
  const report = [];
  const check = (label, ok, detail = "") => report.push(`${ok ? "ok  " : "FAIL"}  ${label}${detail === "" ? "" : `   (${detail})`}`);
  const root = document.documentElement;
  const B = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, start: 9, rs: 11, up: 12, down: 13, left: 14, right: 15 };

  const pad = { id: "Xbox Wireless Controller (STANDARD GAMEPAD)", connected: true, mapping: "standard", axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
  let plugged = true;
  navigator.getGamepads = () => (plugged ? [pad] : [null]);
  const set = (button, on) => {
    pad.buttons[button] = { pressed: on, value: on ? 1 : 0 };
  };
  const tap = (button, frames = 2) => {
    set(button, true);
    api.pump(frames);
    set(button, false);
    api.pump(1);
  };
  const sticks = (lx, ly, rx, ry) => {
    pad.axes = [lx, ly, rx, ry];
  };
  const alive = (frames) => {
    for (let i = 0; i < frames; i += 1) {
      state.player.health = state.player.maxHealth;
      api.pump(1);
    }
  };
  const turned = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
  const cursorAt = () => document.querySelector("#overlay [data-cursor]");

  // 1. Not taken up until it is used; then the menus move by it.
  api.pump(3);
  check("a controller at rest is not the input in use", root.dataset.pad === undefined);
  const first = cursorAt();
  tap(B.down);
  check("its first press takes it up, by its make", root.dataset.pad === "xbox", `data-pad ${root.dataset.pad}`);
  check("the direction pad moves the menu's cursor", cursorAt() !== first && cursorAt() !== null);
  tap(B.up);
  check("and back", cursorAt() === first);
  sticks(0, 1, 0, 0);
  api.pump(2);
  check("the left stick moves it too", cursorAt() !== first);
  const second = cursorAt();
  api.pump(Math.ceil((PAD_RULES.repeat[0] + 0.05) * 60));
  check("and a direction held repeats", cursorAt() !== second);
  sticks(0, 0, 0, 0);
  api.pump(2);
  sim.showOverlay("controls");
  api.pump(2);
  const seen = (which) => [...document.querySelectorAll(`.instruction-grid[data-for="${which}"]`)].some((node) => node.offsetParent !== null);
  check("the Controls screen shows the controller's own bindings", seen("pad:xbox") && !seen("keys") && !seen("touch") && !seen("pad:playstation"));
  tap(B.b);
  check("the right face button goes back", state.overlayMode === "start", state.overlayMode);
  // The start screen's cursor begins on Start Run, or is brought to it.
  for (const way of [B.down, B.up]) {
    for (let tries = 0; tries < 8 && cursorAt()?.dataset.action !== "start-run"; tries += 1) {
      tap(way);
    }
  }
  check("the cursor can be brought to Start Run", cursorAt()?.dataset.action === "start-run", `on ${cursorAt()?.dataset.action ?? "nothing"}`);
  // A screen that has just opened ignores a confirm for a moment.
  await new Promise((resolve) => setTimeout(resolve, 700));
  tap(B.a);
  check("the bottom face button chooses: the descent begins", state.running && !state.paused, `running ${state.running}, overlay ${state.overlayMode}`);

  // 2. Play, in the frame's own view.
  sim.v3.castIn = 0;
  state.enemies = [];
  state.invincible = true;
  sim.acquireWeapon("shotgun");
  state.grenades.endless = true;
  state.grenades.belt = 2;
  alive(3);
  check("the countdown says how a controller calls the wave", document.body.textContent.includes("X to call it"));
  const mustering = sim.isMustering();
  tap(B.x);
  check("the left face button calls the wave", mustering && !sim.isMustering());
  // One hostile that stands far off and does nothing keeps the wave from being cleared, which
  // would open the refit and take the controller into its menu.
  const { player } = state;
  const far = state.floorCells.reduce((best, cell) => (Math.hypot(cell.x - player.x, cell.y - player.y) > Math.hypot(best.x - player.x, best.y - player.y) ? cell : best));
  const idle = sim.createEnemy("scout", far.x + 0.5, far.y + 0.5, 8);
  idle.health = idle.maxHealth = 1e9;
  idle.speed = 1e-6;
  idle.attackTimer = 1e9;
  state.enemies = [idle];
  state.arriving = { ...state.arriving, hostiles: [] };
  // The middle of the most open ground, so that a step in any direction is a step.
  const floor = new Set(state.floorCells.map((cell) => `${cell.x},${cell.y}`));
  const room = (cell) => {
    let count = 0;
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        count += floor.has(`${cell.x + dx},${cell.y + dy}`) ? 1 : 0;
      }
    }
    return count;
  };
  const open = state.floorCells.reduce((best, cell) => (room(cell) > room(best) ? cell : best));
  const stand = () => {
    player.x = open.x + 0.5;
    player.y = open.y + 0.5;
  };
  stand();
  let from = { x: player.x, y: player.y, angle: player.angle };
  sticks(0, -1, 0, 0);
  alive(30);
  const ahead = (player.x - from.x) * Math.cos(from.angle) + (player.y - from.y) * Math.sin(from.angle);
  check("the left stick pushed up walks the frame ahead", ahead > 0.8, `${ahead.toFixed(2)} cells in half a second`);
  from = { x: player.x, y: player.y };
  sticks(0, -0.5, 0, 0);
  alive(30);
  const walked = Math.hypot(player.x - from.x, player.y - from.y);
  check("pushed part way it walks slower", walked > 0.1 && walked < ahead * 0.7, `${walked.toFixed(2)} against ${ahead.toFixed(2)}`);
  sticks(0, 0, 0, 0);
  alive(2);
  check("let go, it stops", state.stick.move === 0 && state.stick.strafe === 0);
  from = player.angle;
  sticks(0, 0, 1, 0);
  alive(30);
  const swung = turned(from, player.angle);
  check("the right stick turns the frame, to the right for a push right", swung > 1 && swung < 2.4, `${swung.toFixed(2)} radians in half a second`);
  from = player.angle;
  sticks(0, 0, 0.5, 0);
  alive(30);
  check("a half push is a fine turn", turned(from, player.angle) > 0.05 && turned(from, player.angle) < swung * 0.4, `${turned(from, player.angle).toFixed(2)}`);
  sticks(0, 0, 0, 0);
  alive(2);

  let shots = 0;
  sim.on("shotFired", () => {
    shots += 1;
  });
  state.activeWeaponId = "rifle";
  state.weaponSwapTimer = 0;
  player.fireCooldown = 0;
  set(B.rt, true);
  alive(60);
  set(B.rt, false);
  alive(1);
  check("the right trigger held keeps the rifle firing", shots >= 2 && shots <= 4, `${shots} shots in a second`);
  tap(B.y);
  alive(40);
  check("the top face button swaps the weapon", state.activeWeaponId === "shotgun", state.activeWeaponId);
  shots = 0;
  player.fireCooldown = 0;
  set(B.rt, true);
  alive(110);
  set(B.rt, false);
  alive(1);
  check("the shotgun fires once a pull, however long it is held", shots === 1, `${shots}`);
  let swings = 0;
  sim.on("meleeSwing", () => {
    swings += 1;
  });
  player.meleeCooldown = 0;
  tap(B.rb);
  check("the right bumper is the knife", swings === 1, `${swings}`);
  let thrown = [];
  sim.on("grenadeThrown", ({ grenade }) => thrown.push(grenade.type));
  state.grenades.readyAt = 0;
  tap(B.lt);
  alive(2);
  state.grenades.readyAt = 0;
  tap(B.lb);
  check("the left trigger throws a frag and the left bumper a shock", thrown.join() === "frag,shock", thrown.join());
  tap(B.start);
  check("Start pauses", state.paused);
  await new Promise((resolve) => setTimeout(resolve, 700));
  tap(B.start);
  check("and Start again resumes", !state.paused && state.running);

  // 3. From overhead.
  sim.v3.save.licences.relaySight = true;
  tap(B.rs);
  check("pressing the right stick begins the switch of view", state.viewSwitch !== null);
  alive(45);
  check("which ends overhead", sim.overhead);
  const yaw = OVERHEAD_RULES.yaw;
  sticks(0, 0, 0, -1);
  alive(3);
  check("the right stick pushed up aims up the picture", Math.abs(turned(yaw, player.angle)) < 0.02, `${turned(yaw, player.angle).toFixed(3)}`);
  sticks(0, 0, 1, 0);
  alive(3);
  check("pushed right, to the picture's right", Math.abs(turned(yaw + Math.PI / 2, player.angle)) < 0.02, `${turned(yaw + Math.PI / 2, player.angle).toFixed(3)}`);
  sticks(0, 0, 0, 0);
  alive(3);
  check("let go, the aim stays where it was put", Math.abs(turned(yaw + Math.PI / 2, player.angle)) < 0.02);
  stand();
  from = { x: player.x, y: player.y };
  sticks(0, -1, 0, 0);
  alive(20);
  const up = (player.x - from.x) * Math.cos(yaw) + (player.y - from.y) * Math.sin(yaw);
  check("the left stick pushed up walks up the picture, whatever the aim", up > 0.5, `${up.toFixed(2)}`);
  sticks(0, 0, 0, 0);
  alive(2);
  thrown = [];
  state.grenades.readyAt = 0;
  sticks(0, 0, 0, -0.6);
  set(B.lt, true);
  alive(4);
  const reach = sim.lobReach;
  check("the left trigger held is a grenade in hand, not thrown", state.grenades.held === "frag" && thrown.length === 0, `held ${state.grenades.held}`);
  check("and the right stick's push says how far it will go", reach > 2 && reach < PAD_RULES.lob, `${reach}`);
  set(B.lt, false);
  alive(2);
  check("letting the trigger go throws it", state.grenades.held === null && thrown.join() === "frag", thrown.join());
  sticks(0, 0, 0, 0);
  alive(2);

  // 4. Given up for another way of playing, and taken up again by another make.
  window.dispatchEvent(new KeyboardEvent("keydown", { code: "ShiftLeft", key: "Shift", bubbles: true }));
  check("a key pressed gives the page back to the keys", root.dataset.pad === undefined);
  window.dispatchEvent(new KeyboardEvent("keyup", { code: "ShiftLeft", key: "Shift", bubbles: true }));
  pad.id = "DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)";
  sticks(0, -1, 0, 0);
  alive(2);
  check("a PlayStation controller is named as one", root.dataset.pad === "playstation", `data-pad ${root.dataset.pad}`);
  sticks(0, 0, 0, 0);
  alive(2);
  plugged = false;
  alive(2);
  check("unplugged, it is given up and the frame stands still", root.dataset.pad === undefined && state.stick.move === 0);
  plugged = true;
  pad.mapping = "";
  set(B.a, true);
  alive(2);
  set(B.a, false);
  check("a controller whose layout the browser does not know is left alone", root.dataset.pad === undefined);

  const failed = report.filter((line) => line.startsWith("FAIL")).length;
  report.unshift(`controller: ${failed ? `${failed} FAILED` : "all passed"}`, "");
  const pre = document.createElement("pre");
  pre.id = "padReport";
  pre.style.cssText = "position:fixed;inset:0;z-index:70;margin:0;padding:10px 14px;background:#08080c;color:#d8d2c8;font:11px/1.35 ui-monospace,Menlo,monospace;white-space:pre-wrap;overflow:auto";
  pre.textContent = report.join("\n");
  document.body.append(pre);
};
