"use strict";

// Touch play, driven through the real handlers with made-up touch pointers.
//   ?run=touch          checks every control and prints a report over the page
//   ?run=touch&show=1   leaves a fight on screen with the stick and Fire held, for a picture
// Shoot it at a phone's size: dev/shot.sh "run=touch" out.png 844 390
RCDEV.runs.touch = async function (api, params) {
  const { sim, state } = api;
  const report = [];
  const check = (label, ok, detail = "") => report.push(`${ok ? "ok  " : "FAIL"}  ${label}${detail === "" ? "" : `   (${detail})`}`);

  // An iPhone has no pointer lock at all: asking for it there is a crash, so it is one here too.
  Element.prototype.requestPointerLock = undefined;
  Document.prototype.exitPointerLock = undefined;
  // Nor can its media volume be set (it always reads 1), and it refuses music asked for as a
  // finger goes down.
  Object.defineProperty(HTMLMediaElement.prototype, "volume", { get: () => 1, set() {}, configurable: true });
  let plays = 0;
  HTMLMediaElement.prototype.play = function () {
    plays += 1;
    return plays === 1 ? Promise.reject(new DOMException("refused", "NotAllowedError")) : Promise.resolve();
  };
  let routed = 0;
  const createSource = AudioContext.prototype.createMediaElementSource;
  AudioContext.prototype.createMediaElementSource = function (element) {
    routed += 1;
    return createSource.call(this, element);
  };

  const layer = document.getElementById("touch");
  const root = document.documentElement;
  const shown = () => !layer.classList.contains("hidden");
  const centre = (node) => {
    const box = node.getBoundingClientRect();
    return [box.left + box.width / 2, box.top + box.height / 2];
  };
  const box = (selector) => document.querySelector(selector).getBoundingClientRect();
  const overlap = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

  // A real finger's later events go to whatever it first landed on.
  const landed = new Map();
  function send(type, id, x, y) {
    landed.get(id).dispatchEvent(
      new PointerEvent(type, { pointerId: id, pointerType: "touch", clientX: x, clientY: y, bubbles: true, cancelable: true }),
    );
  }
  function down(id, x, y) {
    const target = document.elementFromPoint(x, y);
    landed.set(id, target);
    send("pointerdown", id, x, y);
    return target;
  }
  const move = (id, x, y) => send("pointermove", id, x, y);
  const up = (id) => send("pointerup", id, 0, 0);

  function pump(frames) {
    let shots = 0;
    let cooldown = state.player.fireCooldown;
    for (let i = 0; i < frames; i += 1) {
      state.player.health = state.player.maxHealth;
      api.pump(1);
      if (state.player.fireCooldown > cooldown) {
        shots += 1;
      }
      cooldown = state.player.fireCooldown;
    }
    return shots;
  }
  const turnBetween = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

  api.pump(30);
  check("a mouse page until the first touch", root.dataset.input === undefined && !shown());
  const start = document.querySelector('button[data-action="start-run"]');
  down(1, ...centre(start));
  up(1);
  check("the first touch switches touch play on", root.dataset.input === "touch");
  check("music is levelled through WebAudio where its own volume is fixed", routed === 1, `${routed} routed`);
  check("music refused as the finger went down is asked for again as it lifts", plays === 2, `${plays} asks`);
  check("controls stay off the menu", !shown());
  start.click();
  pump(5);
  check("the run starts with no pointer lock to ask for", state.running && document.title !== "failed");
  check("controls show during play", shown());

  const width = window.innerWidth;
  const height = window.innerHeight;
  const stickX = width * 0.14;
  const stickY = height * 0.68;
  const stickNode = document.getElementById("touchStick");
  const fireNode = layer.querySelector('[data-touch="fire"]');
  const knifeNode = layer.querySelector('[data-touch="melee"]');

  if (params.show) {
    down(1, stickX, stickY);
    move(1, stickX + 14, stickY - 30);
    down(2, ...centre(fireNode));
    pump(Number(params.frames || 150));
    return;
  }

  down(1, stickX, stickY);
  const reach = stickNode.offsetWidth / 2;
  const [seenX, seenY] = centre(stickNode);
  check(
    "the stick appears under the thumb",
    !stickNode.classList.contains("hidden") && Math.abs(seenX - stickX) < 1 && Math.abs(seenY - stickY) < 1,
    `${seenX.toFixed(0)},${seenY.toFixed(0)} for a touch at ${stickX.toFixed(0)},${stickY.toFixed(0)}, reach ${reach.toFixed(0)} px`,
  );
  check("a resting thumb moves nothing", state.stick.move === 0 && state.stick.strafe === 0);
  move(1, stickX, stickY - reach * 2);
  check("a full push runs forward", Math.abs(state.stick.move - 1) < 1e-9 && Math.abs(state.stick.strafe) < 1e-9, JSON.stringify(state.stick));
  const from = { x: state.player.x, y: state.player.y };
  pump(20);
  const walked = Math.hypot(state.player.x - from.x, state.player.y - from.y);
  check("the player walks", walked > 0.2, `${walked.toFixed(2)} cells in 20 frames`);
  move(1, stickX + reach * 0.58, stickY);
  check("a part push strafes at part speed", Math.abs(state.stick.strafe - 0.5) < 0.01 && Math.abs(state.stick.move) < 1e-9, JSON.stringify(state.stick));

  const stageNode = document.getElementById("stage");
  // A drag turns by its share of a 16:9 stage's width, however wide the stage really is.
  const stageWidth = (stageNode.clientHeight * 16) / 9;
  const shape = Math.min(21 / 9, Math.max(16 / 9, width / height));
  check(
    "the stage fills a wide screen, up to 21:9",
    Math.abs(stageNode.clientWidth / stageNode.clientHeight - shape) < 0.01,
    `${stageNode.clientWidth}x${stageNode.clientHeight} on a ${width}x${height} screen`,
  );
  check(
    "the lens matches the stage",
    Math.abs(api.RC.debug.renderer.lens.aspect - stageNode.clientWidth / stageNode.clientHeight) < 0.01,
    api.RC.debug.renderer.lens.aspect.toFixed(3),
  );
  const lookX = width * 0.62;
  const lookY = height * 0.3;
  let angle = state.player.angle;
  check("a look touch lands on the view", down(2, lookX, lookY).id === "game");
  move(2, lookX + 100, lookY);
  pump(1);
  let turned = turnBetween(angle, state.player.angle);
  check("a drag to the right turns right", Math.abs(turned - (100 / stageWidth) * 3.6) < 1e-3, `${turned.toFixed(3)} rad for 100 px`);
  check("the stick still holds while the other thumb turns", Math.abs(state.stick.strafe - 0.5) < 0.01);
  up(2);
  up(1);
  check("lifting the thumb stops the player", state.stick.move === 0 && state.stick.strafe === 0 && stickNode.classList.contains("hidden"));

  pump(30);
  check("Fire is what a finger there lands on", down(3, ...centre(fireNode)) === fireNode);
  check("a press fires at once", state.player.fireCooldown > 0);
  const heldShots = pump(120);
  check("held, Fire keeps firing", heldShots >= 3, `${heldShots} more shots in 2 s`);
  angle = state.player.angle;
  move(3, centre(fireNode)[0] - 50, centre(fireNode)[1]);
  pump(1);
  turned = turnBetween(angle, state.player.angle);
  check("a drag from Fire turns the view", Math.abs(turned + (50 / stageWidth) * 3.6) < 1e-3, `${turned.toFixed(3)} rad`);
  up(3);
  const looseShots = pump(60);
  check("lifting off Fire stops it", looseShots === 0, `${looseShots} shots in the next second`);

  check("Knife is what a finger there lands on", down(4, ...centre(knifeNode)) === knifeNode);
  check("Knife strikes", state.player.meleeCooldown > 0);
  up(4);

  if (!state.weaponInventory.includes("shotgun")) {
    state.weaponInventory.push("shotgun");
  }
  pump(2);
  const rack = document.getElementById("weaponReadoutTouch");
  check("the weapon rack takes a tap", rack.contains(down(5, ...centre(rack))));
  up(5);
  check("a tap on it swaps weapon", state.activeWeaponId === "shotgun", state.activeWeaponId);
  sim.collectPickup({ type: "overdrive" });
  pump(2);

  const hud = [".hud-strip", ".hud-vitals", ".hud-rig", "#minimapFrame", "#twistTag"];
  state.twists.active = ["blackout"];
  pump(1);
  check("the twist tag sits under the health plate", box("#twistTag").top >= box(".hud-vitals").bottom && box("#twistTag").bottom <= box("#stage").bottom);
  check("health sits under the strip", box(".hud-vitals").top >= box(".hud-strip").bottom);
  check("the rig sits under the map", box(".hud-rig").top >= box("#minimapFrame").bottom);
  check("the rig stays on the stage", box(".hud-rig").bottom <= box("#stage").bottom, `${(box("#stage").bottom - box(".hud-rig").bottom).toFixed(0)} px to spare`);
  check(
    "no plate under Fire or Knife",
    !hud.some((selector) => [fireNode, knifeNode].some((node) => overlap(box(selector), node.getBoundingClientRect()))),
  );
  check("Fire and Knife do not touch", !overlap(fireNode.getBoundingClientRect(), knifeNode.getBoundingClientRect()));
  check(
    "Fire and Knife are on the glass",
    [fireNode, knifeNode].every((node) => node.getBoundingClientRect().right <= width && node.getBoundingClientRect().bottom <= height),
  );
  const sizes = [fireNode, knifeNode, document.querySelector('[data-touch="pause"]'), rack].map((node) => {
    const size = node.getBoundingClientRect();
    return `${size.width.toFixed(0)}x${size.height.toFixed(0)}`;
  });
  report.push(`      Fire, Knife, Pause, rack in px: ${sizes.join("  ")}`);

  const inPlay = new Event("touchstart", { bubbles: true, cancelable: true });
  document.getElementById("game").dispatchEvent(inPlay);
  check("browser gestures are cancelled during play", inPlay.defaultPrevented);

  down(1, stickX, stickY);
  move(1, stickX, stickY - reach);
  const pauseKey = document.querySelector('[data-touch="pause"]');
  check("the Pause key takes a tap", pauseKey.contains(down(6, ...centre(pauseKey))));
  up(6);
  check("Pause opens the hold", state.paused && state.overlayMode === "pause");
  check("controls leave with it", !shown());
  check("a held stick is let go", state.stick.move === 0 && state.stick.strafe === 0);
  move(1, stickX, stickY - reach * 2);
  check("a finger left down through the pause steers nothing", state.stick.move === 0);
  up(1);

  const code = document.getElementById("overlayCode");
  const hint = document.getElementById("overlayHint");
  check("the pause hold shows a code line in place of its hint", getComputedStyle(code).display === "block" && getComputedStyle(hint).display === "none");
  const type = (text) => {
    for (const letter of text) {
      code.value += letter;
      code.dispatchEvent(new InputEvent("input", { data: letter, bubbles: true }));
    }
  };
  const letter = new KeyboardEvent("keydown", { code: "KeyS", key: "s", bubbles: true, cancelable: true });
  code.dispatchEvent(letter);
  check("a letter typed there is not taken as a menu key", !letter.defaultPrevented);
  state.activeWeaponId = "rifle";
  type("xboomstick");
  check("typing the override applies it", state.activeWeaponId === "shotgun" && code.value === "", `${state.activeWeaponId}, placeholder "${code.placeholder}"`);
  const readout = document.getElementById("debug");
  type("stats");
  check("typing stats shows the frame readout", !readout.classList.contains("hidden"));
  const inMenu = new Event("touchstart", { bubbles: true, cancelable: true });
  document.getElementById("overlay").dispatchEvent(inMenu);
  check("menu taps are left to the browser", !inMenu.defaultPrevented);
  api.click('button[data-action="resume-run"]');
  pump(2);
  check("Resume brings the controls back", !state.paused && shown());

  Object.defineProperty(document, "hidden", { value: true, configurable: true });
  document.dispatchEvent(new Event("visibilitychange"));
  check("hiding the page pauses", state.paused);
  delete document.hidden;

  const failed = report.filter((line) => line.startsWith("FAIL")).length;
  report.unshift(`touch at ${width}x${height}: ${failed ? `${failed} FAILED` : "all passed"}`, "");
  const pre = document.createElement("pre");
  pre.style.cssText =
    "position:fixed;inset:0;z-index:70;margin:0;padding:10px 14px;background:#08080c;color:#d8d2c8;font:11px/1.35 ui-monospace,Menlo,monospace;white-space:pre-wrap;overflow:auto";
  pre.textContent = report.join("\n");
  document.body.append(pre);
};
