"use strict";

// Touch play on a phone held upright (the handheld: js/ui/hold.js, js/ui/deck.js), driven through
// the real handlers with made-up touch pointers. Prints a report over the page.
//   SHOT_PAGE=phone.html dev/shot.sh "size=390x664&hold=portrait&run=upright" out.png 390 664
//   &show=1 leaves a fight on screen with the stick and Fire held, for a picture
RCDEV.runs.upright = async function (api, params) {
  const { sim, state, RC } = api;
  const report = [];
  const check = (label, ok, detail = "") => report.push(`${ok ? "ok  " : "FAIL"}  ${label}${detail === "" ? "" : `   (${detail})`}`);
  Element.prototype.requestPointerLock = undefined;
  Document.prototype.exitPointerLock = undefined;

  const width = window.innerWidth;
  const height = window.innerHeight;
  const node = (selector) => document.querySelector(selector);
  const box = (selector) => node(selector).getBoundingClientRect();
  const centre = (element) => {
    const rect = element.getBoundingClientRect();
    return [rect.left + rect.width / 2, rect.top + rect.height / 2];
  };
  const overlap = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  const within = (inner, outer) => inner.left >= outer.left - 0.5 && inner.right <= outer.right + 0.5 && inner.top >= outer.top - 0.5 && inner.bottom <= outer.bottom + 0.5;
  const page = { left: 0, top: 0, right: width, bottom: height };
  const lit = (selector) => getComputedStyle(node(selector)).visibility === "visible" && box(selector).height > 0;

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
      shots += state.player.fireCooldown > cooldown ? 1 : 0;
      cooldown = state.player.fireCooldown;
    }
    return shots;
  }
  const turnBetween = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

  api.pump(30);
  check("the page knows it is held upright", RC.ui.hold.portrait && document.documentElement.hasAttribute("data-portrait"));
  const start = node('button[data-action="start-run"]');
  check("the start menu is on the page", within(box("#overlayCard"), page), `${box("#overlayCard").width.toFixed(0)}x${box("#overlayCard").height.toFixed(0)}`);
  check("the base stands down under a menu", !lit("#deck"));
  down(1, ...centre(start));
  up(1);
  check("the first touch switches touch play on", document.documentElement.dataset.input === "touch");
  start.click();
  pump(5);
  check("the run starts", state.running && document.title !== "failed");

  const stage = box("#stage");
  check("the picture is 16:9 and inside the page", Math.abs(stage.width / stage.height - 16 / 9) < 0.01 && within(stage, page), `${stage.width.toFixed(0)}x${stage.height.toFixed(0)}`);
  check("the lens matches the picture", Math.abs(RC.debug.renderer.lens.aspect - 16 / 9) < 0.01, RC.debug.renderer.lens.aspect.toFixed(3));
  check("the base is up and ends on the page", lit("#deck") && box("#deck").bottom <= height + 0.5 && box("#deck").top >= box(".hinge").bottom - 0.5);
  check("the floating controls are off", getComputedStyle(node("#touch")).display === "none");
  check(
    "wave, hostiles and health are on the rail",
    ["#waveLabel", "#enemyLabel", "#vitals"].every((selector) => node("#deckRail").contains(node(selector)) && within(box(selector), box("#deckRail"))),
    `health ${box("#vitals").width.toFixed(0)} px wide`,
  );
  check("the plot is on the second screen", within(box("#minimapFrame"), box(".deck-screen")), `${box("#minimapFrame").width.toFixed(0)}x${box("#minimapFrame").height.toFixed(0)}`);
  const plotCanvas = node("#minimap");
  check(
    "the plot is drawn at the size it shows",
    Math.abs(plotCanvas.width / (plotCanvas.clientWidth * window.devicePixelRatio) - 1) < 0.05,
    `${plotCanvas.width} px for ${plotCanvas.clientWidth} css px at x${window.devicePixelRatio}`,
  );

  const pad = box("#deckPad");
  const controls = ["#deckStick", '.deck-button[data-touch="frag"]', '.deck-button[data-touch="shock"]', '.deck-button[data-touch="fire"]', '.deck-button[data-touch="melee"]', '.deck-key[data-touch="swap"]', '.deck-key[data-touch="pause"]'];
  check("every control is on the pad", controls.every((selector) => within(box(selector), pad)), `pad ${pad.width.toFixed(0)}x${pad.height.toFixed(0)}`);
  // The stick and the four buttons are round, and are what a finger lands on only inside the round.
  const round = (selector) => getComputedStyle(node(selector)).borderRadius === "50%";
  const touching = (a, b) => {
    if (!round(a) && !round(b)) {
      return overlap(box(a), box(b));
    }
    if (!round(a)) {
      return touching(b, a);
    }
    const [ax, ay] = centre(node(a));
    const other = box(b);
    if (round(b)) {
      const [bx, by] = centre(node(b));
      return Math.hypot(ax - bx, ay - by) < (box(a).width + other.width) / 2;
    }
    const nearX = Math.max(other.left, Math.min(ax, other.right));
    const nearY = Math.max(other.top, Math.min(ay, other.bottom));
    return Math.hypot(ax - nearX, ay - nearY) < box(a).width / 2;
  };
  const clashes = [];
  controls.forEach((a, i) => controls.slice(i + 1).forEach((b) => touching(a, b) && clashes.push(`${a} + ${b}`)));
  check("no two controls touch", clashes.length === 0, clashes.join("; "));

  const fireNode = node('.deck-button[data-touch="fire"]');
  const knifeNode = node('.deck-button[data-touch="melee"]');
  const stickNode = node("#deckStick");
  const cap = stickNode.firstElementChild;
  // A thumb well off the well itself, low on the pad's left.
  const stickX = pad.left + 34;
  const stickY = pad.bottom - 30;

  if (params.show) {
    state.grenades.endless = true;
    state.grenades.belt = 2;
    state.weaponInventory.push("shotgun");
    down(1, stickX, stickY);
    move(1, stickX + 14, stickY - 30);
    down(2, ...centre(fireNode));
    pump(Number(params.frames || 150));
    return;
  }

  const reach = stickNode.offsetWidth * 0.4;
  const home = cap.getBoundingClientRect();
  down(1, stickX, stickY);
  check("a thumb anywhere on the pad's left takes the stick", stickNode.classList.contains("held") && state.stick.move === 0 && state.stick.strafe === 0);
  move(1, stickX, stickY - reach * 2);
  check("a full push runs forward", Math.abs(state.stick.move - 1) < 1e-9 && Math.abs(state.stick.strafe) < 1e-9, JSON.stringify(state.stick));
  const tilted = cap.getBoundingClientRect();
  check(
    "the stick's cap tilts in its well and stays inside it",
    home.top - tilted.top > 10 && within(tilted, stickNode.getBoundingClientRect()),
    `${(home.top - tilted.top).toFixed(0)} px up`,
  );
  const from = { x: state.player.x, y: state.player.y };
  pump(20);
  const walked = Math.hypot(state.player.x - from.x, state.player.y - from.y);
  check("the player walks", walked > 0.2, `${walked.toFixed(2)} cells in 20 frames`);
  move(1, stickX + reach * 0.58, stickY);
  check("a part push strafes at part speed", Math.abs(state.stick.strafe - 0.5) < 0.01 && Math.abs(state.stick.move) < 1e-9, JSON.stringify(state.stick));

  // A drag turns as it does with the same phone on its side: by its share of a 16:9 stage as
  // tall as this page is wide.
  const span = (width * 16) / 9;
  let angle = state.player.angle;
  const [plotX, plotY] = centre(node("#deckPlot"));
  down(2, plotX, plotY);
  move(2, plotX + 100, plotY);
  pump(1);
  let turned = turnBetween(angle, state.player.angle);
  check("a drag on the second screen turns", Math.abs(turned - (100 / span) * 3.6) < 1e-3, `${turned.toFixed(3)} rad for 100 px`);
  check("the stick still holds while the other thumb turns", Math.abs(state.stick.strafe - 0.5) < 0.01);
  up(2);
  angle = state.player.angle;
  down(2, stage.left + stage.width / 2, stage.top + stage.height / 2);
  move(2, stage.left + stage.width / 2 - 60, stage.top + stage.height / 2);
  pump(1);
  turned = turnBetween(angle, state.player.angle);
  check("a drag on the picture turns too", Math.abs(turned + (60 / span) * 3.6) < 1e-3, `${turned.toFixed(3)} rad`);
  up(2);
  up(1);
  check("lifting the thumb rests the stick", state.stick.move === 0 && state.stick.strafe === 0 && !stickNode.classList.contains("held"));
  down(1, pad.left + pad.width * 0.75, pad.top + 6);
  check("the pad's right does not take the stick", !stickNode.classList.contains("held"));
  up(1);

  pump(30);
  check("Fire is what a finger there lands on", down(3, ...centre(fireNode)) === fireNode);
  check("a press fires at once", state.player.fireCooldown > 0 && fireNode.classList.contains("held"));
  const heldShots = pump(120);
  check("held, Fire keeps firing", heldShots >= 3, `${heldShots} more shots in 2 s`);
  angle = state.player.angle;
  move(3, centre(fireNode)[0] - 50, centre(fireNode)[1]);
  pump(1);
  turned = turnBetween(angle, state.player.angle);
  check("a drag from Fire turns the view", Math.abs(turned + (50 / span) * 3.6) < 1e-3, `${turned.toFixed(3)} rad`);
  up(3);
  check("lifting off Fire stops it", pump(60) === 0 && !fireNode.classList.contains("held"));

  check("Knife is what a finger there lands on", down(4, ...centre(knifeNode)) === knifeNode);
  check("Knife strikes", state.player.meleeCooldown > 0);
  up(4);

  const frag = node('.deck-button[data-touch="frag"]');
  const shock = node('.deck-button[data-touch="shock"]');
  const faint = getComputedStyle(frag).color;
  check("with no belt the grenade buttons are dark", frag.dataset.belt !== "ready" && shock.dataset.belt !== "ready" && lit('.deck-button[data-touch="frag"]'), `data-belt="${frag.dataset.belt}"`);
  state.grenades.endless = true;
  state.grenades.belt = 2;
  pump(2);
  check("with a grenade on the belt they light", frag.dataset.belt === "ready" && shock.dataset.belt === "ready" && getComputedStyle(frag).color !== faint);
  check("the belt shows on the second screen", within(box("#beltRow"), box("#deckKit")));
  const before = state.grenades.readyAt;
  check("Frag is what a finger there lands on", down(5, ...centre(frag)) === frag);
  up(5);
  check("Frag throws", state.grenades.readyAt > before);
  state.grenades.belt = 0;
  pump(2);
  check("with the belt empty they go dark again", frag.dataset.belt === "empty" && getComputedStyle(frag).color === faint);

  state.weaponInventory.push("shotgun");
  pump(2);
  check("the weapon rack is on the second screen", within(box("#weaponReadoutTouch"), box("#deckKit")));
  const swapKey = node('.deck-key[data-touch="swap"]');
  check("Swap is what a finger there lands on", swapKey.contains(down(6, ...centre(swapKey))));
  up(6);
  check("Swap changes weapon", state.activeWeaponId === "shotgun", state.activeWeaponId);
  state.twists.active = ["blackout"];
  pump(2);
  const kit = box("#deckKit");
  const shown = [...node("#deckKit").children].filter((part) => part.getBoundingClientRect().height > 0 && within(part.getBoundingClientRect(), kit));
  check("what the kit shows is whole, and the rack comes first", shown[0]?.id === "weaponReadoutTouch", shown.map((part) => part.id).join(", "));
  const sizes = [fireNode, knifeNode, frag, swapKey].map((element) => `${element.offsetWidth}x${element.offsetHeight}`);
  report.push(`      Fire, Knife, Frag, Swap in px: ${sizes.join("  ")}`);

  const inPlay = new Event("touchstart", { bubbles: true, cancelable: true });
  node("#deckPad").dispatchEvent(inPlay);
  check("browser gestures are cancelled during play", inPlay.defaultPrevented);

  down(1, stickX, stickY);
  move(1, stickX, stickY - reach);
  const pauseKey = node('.deck-key[data-touch="pause"]');
  check("Pause is what a finger there lands on", pauseKey.contains(down(7, ...centre(pauseKey))));
  up(7);
  check("Pause opens the hold", state.paused && state.overlayMode === "pause");
  check("a held stick is let go", state.stick.move === 0 && !stickNode.classList.contains("held"));
  up(1);
  check("the hold is a sheet on the page, over a base that has stood down", within(box("#overlayCard"), page) && !lit("#deck"), `${box("#overlayCard").height.toFixed(0)} px tall`);
  node('button[data-action="resume-run"]').click();
  pump(3);
  check("Resume brings the base back", !state.paused && lit("#deck"));

  RC.ui.hold.set(false);
  pump(2);
  const strip = node(".hud-strip");
  check("turned on its side, the run is paused", state.paused);
  check(
    "and every part of the HUD is back where it was built",
    strip.children[0].contains(node("#waveLabel")) &&
      strip.children[1].contains(node("#enemyLabel")) &&
      node("#vitals").parentNode.id === "hud" &&
      node("#minimapFrame").parentNode.id === "stage" &&
      node("#weaponReadoutTouch").previousElementSibling.id === "vitals" &&
      node("#twistTag").previousElementSibling === strip &&
      node("#relayTag").previousElementSibling.id === "twistTag" &&
      node("#powerups").parentNode === node(".hud-rig") &&
      node("#beltRow").nextElementSibling.id === "sockets",
  );
  check("with nothing left on the second screen", node("#deckRail").children.length + node("#deckPlot").children.length + node("#deckKit").children.length === 0);

  const failed = report.filter((line) => line.startsWith("FAIL")).length;
  // Failures first: the report is longer than a phone's page.
  report.sort((a, b) => b.startsWith("FAIL") - a.startsWith("FAIL"));
  report.unshift(`upright at ${width}x${height}: ${failed ? `${failed} FAILED` : `all ${report.length} passed`}`, "");
  const outer = window.parent.document.getElementById("phoneReport");
  if (outer) {
    outer.textContent = report.join("\n");
  }
  const pre = document.createElement("pre");
  pre.style.cssText =
    "position:fixed;inset:0;z-index:70;margin:0;padding:8px 10px;background:#08080c;color:#d8d2c8;font:8.5px/1.3 ui-monospace,Menlo,monospace;white-space:pre-wrap;overflow:auto";
  pre.textContent = report.join("\n");
  document.body.append(pre);
};
