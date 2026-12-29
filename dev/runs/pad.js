"use strict";

// A controller, driven through the real reader (js/ui/pad.js) with a stand-in for the browser's
// own: navigator.getGamepads is replaced by one that returns a pad this run moves by hand.
//   ?run=pad             checks play in both views, the menus, the page's words and the
//                        hand-over to and from keys, mouse and touch, and prints a report
//   ?run=pad&hold=side   a phone played on a controller from its first press, never touched
RCDEV.runs.pad = async function (api, params) {
  const { RC, sim, state } = api;
  const { PAD_RULES, OVERHEAD_RULES } = RC.data.v3;
  const report = [];
  const check = (label, ok, detail = "") => report.push(`${ok ? "ok  " : "FAIL"}  ${label}${detail === "" ? "" : `   (${detail})`}`);
  const root = document.documentElement;
  const B = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, start: 9, ls: 10, rs: 11, up: 12, down: 13, left: 14, right: 15 };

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
  // How many times the menu's cursor moves over these frames.
  const moves = (frames) => {
    let count = 0;
    for (let i = 0; i < frames; i += 1) {
      const before = cursorAt();
      api.pump(1);
      count += cursorAt() !== before ? 1 : 0;
    }
    return count;
  };
  const seconds = (time) => Math.round(time * 60);
  const shown = (which) => [...document.querySelectorAll(`.instruction-grid[data-for="${which}"]`)].some((node) => node.offsetParent !== null);
  const setsShown = () => ["keys", "touch", "pad:xbox", "pad:playstation"].filter(shown).join();
  const point = (type, x, y, kind = "mouse") => document.body.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerType: kind, pointerId: kind === "touch" ? 7 : 1 }));

  const finish = () => {
    const failed = report.filter((line) => line.startsWith("FAIL")).length;
    report.unshift(`controller${params.hold ? " on a phone" : ""}: ${failed ? `${failed} FAILED` : "all passed"}`, "");
    const pre = document.createElement("pre");
    pre.id = "padReport";
    pre.style.cssText = "position:fixed;inset:0;z-index:70;margin:0;padding:10px 14px;background:#08080c;color:#d8d2c8;font:11px/1.35 ui-monospace,Menlo,monospace;white-space:pre-wrap;overflow:auto";
    pre.textContent = report.join("\n");
    document.body.append(pre);
  };
  const toStartRun = () => {
    for (const way of [B.down, B.up]) {
      for (let tries = 0; tries < 8 && cursorAt()?.dataset.action !== "start-run"; tries += 1) {
        tap(way);
      }
    }
  };

  // A phone with a controller paired, played from its first press and never touched.
  if (params.hold) {
    api.pump(3);
    check("a phone is a touch page before it has been touched", root.dataset.input === "touch" && root.dataset.pad === undefined, `data-input ${root.dataset.input}`);
    tap(B.down);
    check("the controller's first press takes it", root.dataset.pad === "xbox");
    toStartRun();
    await new Promise((resolve) => setTimeout(resolve, 700));
    tap(B.a);
    check("the descent begins on the controller", state.running && !state.paused);
    sim.v3.castIn = 0;
    state.invincible = true;
    alive(3);
    const fire = document.querySelector('#touch [data-touch="fire"]');
    check("the touch controls are off the picture", getComputedStyle(fire).visibility === "hidden");
    check("the countdown speaks the controller's words", document.body.textContent.includes("X to call it"));
    tap(B.start);
    const line = document.getElementById("overlayCode");
    check("Start pauses, and the pause hold has its line for typing a code", state.paused && line.offsetParent !== null && getComputedStyle(line).display === "block", `display ${getComputedStyle(line).display}`);
    sim.showOverlay("controls");
    api.pump(2);
    check("the Controls screen's own tab is Touch", document.querySelector('[data-control-set="own"]').innerText.trim().toLowerCase() === "touch", setsShown());
    sim.showOverlay("pause");
    api.pump(2);
    line.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "touch", pointerId: 9, clientX: 200, clientY: 200 }));
    api.pump(2);
    check("a finger on the line takes the page for touch, and the line stays", root.dataset.pad === undefined && line.offsetParent !== null);
    tap(B.start);
    check("the controller's Start resumes", !state.paused && root.dataset.pad === "xbox");
    finish();
    return;
  }

  // 1. Not taken up until it is used; then a menu moves by it, one step a press.
  api.pump(3);
  check("a controller at rest is not the input in use", root.dataset.pad === undefined);
  const first = cursorAt();
  set(B.down, true);
  const pressedOnce = moves(seconds(0.3));
  check("its first press takes it up, by its make", root.dataset.pad === "xbox" && root.dataset.padMake === "xbox", `data-pad ${root.dataset.pad}`);
  check("a direction pressed moves the menu's cursor one step, however many frames it is down", pressedOnce === 1, `${pressedOnce} moves in 0.3 s`);
  const [wait, every] = PAD_RULES.repeat;
  const repeated = moves(seconds(wait + every + 0.05 - 0.3));
  set(B.down, false);
  api.pump(1);
  check("held, it repeats: after a wait, then at a steady pace", repeated === 2, `${repeated} more by ${(wait + every + 0.05).toFixed(2)} s`);
  set(B.up, true);
  const back = moves(seconds(wait + every + 0.05));
  set(B.up, false);
  api.pump(1);
  check("and the other way the same, back to where it began", back === 3 && cursorAt() === first, `${back} moves`);
  sticks(0, 0.5, 0, 0);
  check("the left stick half over moves nothing", moves(20) === 0);
  // All of this inside the wait before a held direction repeats.
  sticks(0, 1, 0, 0);
  const pushed = moves(6);
  check("pushed over, it moves the cursor one step", pushed === 1, `${pushed}`);
  sticks(0.75, 0.7, 0, 0);
  const wobble = moves(4);
  sticks(0.7, 0.75, 0, 0);
  check("a wobble across the diagonal is not another step", wobble + moves(4) === 0);
  sticks(0, 0.55, 0, 0);
  check("eased part way back it is still the same push", moves(4) === 0);
  sticks(0, 0, 0, 0);
  api.pump(2);
  sticks(0, -1, 0, 0);
  const again = moves(6);
  sticks(0, 0, 0, 0);
  api.pump(2);
  check("let go and pushed again, it steps again", again === 1 && cursorAt() === first, `${again}`);

  // A mouse lying still under a page that changes sends moves of its own.
  point("pointermove", 300, 300);
  check("a mouse moved takes the page back", root.dataset.pad === undefined);
  tap(B.down);
  tap(B.up);
  point("pointermove", 300, 300);
  check("a move that goes nowhere does not", root.dataset.pad === "xbox");

  sim.showOverlay("controls");
  api.pump(2);
  check("the Controls screen opens on the controller's bindings when it is in use", setsShown() === "pad:xbox", setsShown());
  document.querySelector('[data-control-set="own"]').click();
  api.pump(1);
  check("and its other tab shows the keyboard's", setsShown() === "keys", setsShown());
  tap(B.b);
  check("the right face button goes back", state.overlayMode === "start", state.overlayMode);
  window.dispatchEvent(new KeyboardEvent("keydown", { code: "ShiftLeft", key: "Shift", bubbles: true }));
  window.dispatchEvent(new KeyboardEvent("keyup", { code: "ShiftLeft", key: "Shift", bubbles: true }));
  sim.showOverlay("controls");
  api.pump(2);
  check("opened from the keyboard, it shows the keyboard's", root.dataset.pad === undefined && setsShown() === "keys", setsShown());
  const tab = document.querySelector('[data-control-set="pad"]');
  check("with a Controller tab in sight", tab.offsetParent !== null && tab.textContent.trim() === "Controller", tab.textContent.trim());
  tab.click();
  api.pump(1);
  check("which shows the controller's bindings without one in use", setsShown() === "pad:xbox", setsShown());
  const words = [...document.querySelectorAll('.instruction-grid[data-for="pad:xbox"] .binding')].map((node) => node.textContent.replace(/\s+/g, " ").trim());
  const says = (label, ...needs) => needs.every((need) => words.some((line) => line.startsWith(label) && line.includes(need)));
  check("and they are the layout played on", says("Fire", "RB") && says("Melee", "LB", "RS") && says("Grenades", "LT", "RT") && says("Switch View", "LS") && says("Call The Wave", "X"), words.join(" | "));
  sim.showOverlay("start");
  api.pump(2);

  // The start screen's cursor begins on Start Run, or is brought to it.
  toStartRun();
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
  // Facing the longest clear way from there: a step ahead must be a step, whatever way the
  // descent began facing.
  let clear = 0;
  for (let i = 0; i < 32; i += 1) {
    const { distance } = sim.castRay((i / 32) * Math.PI * 2);
    if (distance > clear) {
      clear = distance;
      player.angle = (i / 32) * Math.PI * 2;
    }
  }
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
  // A desk bumped in the middle of a walk: the mouse moves, the controller is still in hand.
  sticks(0, -1, 0, 0);
  alive(4);
  point("pointermove", 420, 260);
  alive(2);
  check("a mouse that moves while the stick is held does not take the game or stop the walk", root.dataset.pad === "xbox" && state.stick.move > 0.9, `data-pad ${root.dataset.pad}, move ${state.stick.move}`);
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
  let swings = 0;
  sim.on("meleeSwing", () => {
    swings += 1;
  });
  state.activeWeaponId = "rifle";
  state.weaponSwapTimer = 0;
  player.fireCooldown = 0;
  set(B.rb, true);
  alive(60);
  set(B.rb, false);
  alive(1);
  check("the right bumper held keeps the rifle firing", shots >= 2 && shots <= 4 && swings === 0, `${shots} shots in a second`);
  tap(B.y);
  alive(40);
  check("the top face button swaps the weapon", state.activeWeaponId === "shotgun", state.activeWeaponId);
  const rack = document.getElementById("weaponReadout");
  check("and the weapon rack is still on the page", rack.offsetParent !== null && rack.getBoundingClientRect().width > 0);
  shots = 0;
  player.fireCooldown = 0;
  set(B.rb, true);
  alive(110);
  set(B.rb, false);
  alive(1);
  check("the shotgun fires once a press, however long it is held", shots === 1, `${shots}`);
  shots = 0;
  player.meleeCooldown = 0;
  tap(B.lb);
  check("the left bumper is the knife", swings === 1 && shots === 0, `${swings}`);
  player.meleeCooldown = 0;
  tap(B.rs);
  check("and so is a press of the right stick", swings === 2 && state.viewSwitch === null, `${swings}`);
  let thrown = [];
  sim.on("grenadeThrown", ({ grenade }) => thrown.push(grenade.type));
  state.grenades.readyAt = 0;
  tap(B.lt);
  alive(2);
  state.grenades.readyAt = 0;
  tap(B.rt);
  check("the left trigger throws a frag and the right trigger a shock", thrown.join() === "frag,shock", thrown.join());

  // Walking back when the pause comes up: the stick must come home before it moves the menu.
  sticks(0, 1, 0, 0);
  alive(6);
  tap(B.start);
  check("Start pauses", state.paused);
  check("a stick still held from the walk moves nothing in the menu", moves(seconds(0.8)) === 0);
  sticks(0, 0, 0, 0);
  api.pump(2);
  sticks(0, 1, 0, 0);
  const afterHome = moves(4);
  sticks(0, 0, 0, 0);
  api.pump(2);
  check("brought home and pushed again, it does", afterHome === 1, `${afterHome}`);
  tap(B.start);
  check("and Start again resumes", !state.paused && state.running);

  // 3. From overhead.
  sim.v3.save.licences.relaySight = true;
  tap(B.ls);
  check("pressing the left stick begins the switch of view", state.viewSwitch !== null);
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
  check("and the right stick's push says how far it will go", reach > 2 && reach < PAD_RULES.lob, `${reach.toFixed(1)}`);
  set(B.lt, false);
  alive(2);
  check("letting the trigger go throws it", state.grenades.held === null && thrown.join() === "frag", thrown.join());
  sticks(0, 0, 0, 0);
  alive(2);

  // 4. Given up for another way of playing, lost in the middle of a fight, and taken up again.
  window.dispatchEvent(new KeyboardEvent("keydown", { code: "ShiftLeft", key: "Shift", bubbles: true }));
  check("a key pressed gives the page back to the keys", root.dataset.pad === undefined);
  window.dispatchEvent(new KeyboardEvent("keyup", { code: "ShiftLeft", key: "Shift", bubbles: true }));
  sticks(0, -1, 0, 0);
  alive(4);
  plugged = false;
  alive(2);
  check("a controller lost in a fight pauses it, and the frame stands still", state.paused && root.dataset.pad === undefined && state.stick.move === 0, `paused ${state.paused}`);
  sticks(0, 0, 0, 0);
  plugged = true;
  pad.id = "DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)";
  api.pump(2);
  check("back in reach it is not in use until it is pressed", root.dataset.pad === undefined && state.paused);
  tap(B.start);
  check("its Start resumes the fight, and a PlayStation controller is named as one", !state.paused && root.dataset.pad === "playstation", `data-pad ${root.dataset.pad}`);
  alive(2);
  check("the countdown's and prompts' words follow the make", RC.data.v3.MUSTER_COPY.calls.pad(RC.data.v3.PAD_COPY.names[root.dataset.pad]) === "Square to call it");

  // 5. On a phone: the touch controls stand down while the controller is used.
  const layer = document.getElementById("touch");
  const frame = document.getElementById("frame");
  const finger = (type, x, y) => frame.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerType: "touch", pointerId: 9 }));
  finger("pointerdown", 1000, 300);
  finger("pointerup", 1000, 300);
  alive(2);
  const fire = layer.querySelector('[data-touch="fire"]');
  const visible = (node) => getComputedStyle(node).visibility === "visible";
  check("a touch gives the page to touch, and its controls are up", root.dataset.input === "touch" && root.dataset.pad === undefined && visible(fire));
  tap(B.rb);
  check("a controller's press takes it back and clears them off the picture", root.dataset.pad === "playstation" && !visible(fire));
  const box = fire.getBoundingClientRect();
  check("a touch where Fire was lands on the page, not on Fire", document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2) !== fire);
  shots = 0;
  player.fireCooldown = 0;
  finger("pointerdown", box.left + box.width / 2, box.top + box.height / 2);
  alive(2);
  check("it fires nothing, and brings the controls back", shots === 0 && root.dataset.pad === undefined && visible(fire), `${shots} shots`);
  finger("pointerup", box.left + box.width / 2, box.top + box.height / 2);
  alive(2);
  // A stick that rests off its centre is taken up once, as it leaves rest, and never again
  // until something on the controller changes: touch can keep the game.
  sticks(0.3, 0, 0, 0);
  alive(2);
  finger("pointerdown", 1000, 300);
  finger("pointerup", 1000, 300);
  alive(8);
  check("a stick resting off its centre does not take the game back from touch", root.dataset.pad === undefined && visible(fire) && state.stick.strafe === 0, `data-pad ${root.dataset.pad}, strafe ${state.stick.strafe}`);
  tap(B.rb);
  check("a press on that controller does", root.dataset.pad === "playstation");
  sticks(0, 0, 0, 0);
  finger("pointerdown", 1000, 300);
  finger("pointerup", 1000, 300);
  alive(2);
  sim.showOverlay("controls");
  api.pump(2);
  check("on a phone the Controls screen's own tab is Touch", setsShown() === "touch" && document.querySelector('[data-control-set="own"]').innerText.trim().toLowerCase() === "touch", setsShown());
  document.querySelector('[data-control-set="pad"]').click();
  api.pump(1);
  check("and its Controller tab names the buttons of the make last used", setsShown() === "pad:playstation", setsShown());
  sim.showOverlay("hidden");

  plugged = true;
  pad.mapping = "";
  set(B.a, true);
  api.pump(2);
  set(B.a, false);
  check("a controller whose layout the browser does not know is left alone", root.dataset.pad === undefined);

  finish();
};
