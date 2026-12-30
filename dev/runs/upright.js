"use strict";

// Touch play on a phone held upright (the handheld: js/ui/hold.js, js/ui/deck.js), driven through
// the real handlers with made-up touch pointers. Prints a report over the page.
//   SHOT_PAGE=phone.html dev/shot.sh "size=390x664&hold=portrait&run=upright" out.png 390 664
//   &show=1 leaves a fight on screen with the stick, Fire and the turn wheel held, for a picture
//           (&spare=0 without the second weapon it otherwise gives)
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

  // What is wrong with the menu now open. The handheld shows a menu on itself: the title on the
  // picture, and the readouts, the breakers and what goes with them on the second screen, which
  // has the whole base while the pad is away.
  function menuFaults() {
    const faults = [];
    // A menu's parts slide in over a few frames; they are measured where they come to rest.
    for (const animation of node("#overlayCard").getAnimations({ subtree: true })) {
      if (Number.isFinite(animation.effect.getComputedTiming().endTime)) {
        animation.finish();
      }
    }
    const shown = (element) => element.getClientRects().length > 0 && getComputedStyle(element).visibility === "visible";
    const called = (element) => element.id || element.textContent.trim();
    const head = box("#overlayCard .console-head");
    const picture = box("#stage");
    // The menu's glass: from where the second screen starts in play, down to the base's foot.
    const glass = { left: box(".deck-screen").left, right: box(".deck-screen").right, top: box(".deck-screen").top, bottom: box("#deck").bottom - 16 };
    const sheet = [node("#overlayGuide"), node("#overlayContent"), node("#overlayRail")].filter(shown);
    if (getComputedStyle(node("#deck")).visibility !== "visible" || !lit(".hinge")) {
      faults.push("the shell is down");
    }
    if (lit("#deckPad") || lit("#deckRail")) {
      faults.push("the pad or the fight's rail shows under the menu");
    }
    if (Math.abs(sheet[0].getBoundingClientRect().top - glass.top) > 6.5 || Math.abs(box("#overlayRail").bottom - glass.bottom) > 0.5) {
      faults.push(`the menu's screen is not the base's (${sheet[0].getBoundingClientRect().top.toFixed(1)} to ${box("#overlayRail").bottom.toFixed(1)}, for ${glass.top.toFixed(1)} to ${glass.bottom.toFixed(1)})`);
    }
    if (!within(head, picture)) {
      faults.push(`the title is off the picture (${[head.left, head.top, head.right, head.bottom].map((n) => n.toFixed(1))} in ${[picture.left, picture.top, picture.right, picture.bottom].map((n) => n.toFixed(1))})`);
    }
    const buttons = [...document.querySelectorAll("#overlayActions button")];
    const settingRows = [...document.querySelectorAll("#settingsSection .setting")];
    const rows = ["#startRecord", "#overlayStats", "#overlayGuide"].map(node).concat(settingRows, node("#overlayHint"), buttons, node("#overlayCode")).filter(shown);
    for (const row of [node("#overlayRail"), ...rows]) {
      if (!within(row.getBoundingClientRect(), glass)) {
        faults.push(`${called(row)} is off the second screen`);
      }
    }
    // Each row clear of the next: below it, or beside it (on the shortest phones Back and Reset
    // stand side by side).
    rows.forEach((upper, index) => {
      const lower = rows[index + 1];
      if (!lower) {
        return;
      }
      const a = upper.getBoundingClientRect();
      const b = lower.getBoundingClientRect();
      const beside = a.right <= b.left + 0.5 || b.right <= a.left + 0.5;
      if (!beside && a.bottom > b.top + 0.5) {
        faults.push(`${called(upper)} runs into ${called(lower)}`);
      }
    });
    const finger = 2.9 * parseFloat(getComputedStyle(node("#overlay")).fontSize) - 0.5;
    for (const row of settingRows.filter(shown)) {
      const bar = row.querySelector(".setting-bar");
      if (bar.offsetHeight < 16 || row.scrollWidth > row.clientWidth || row.querySelector(".setting-name").scrollWidth > row.querySelector(".setting-name").clientWidth) {
        faults.push(`${called(row)} has a bar ${bar.offsetHeight} px tall or is cut`);
      }
    }
    for (const button of buttons) {
      if (button.offsetHeight < finger) {
        faults.push(`${called(button)} is ${button.offsetHeight} px tall`);
      }
      if (button.scrollWidth > button.clientWidth) {
        faults.push(`${called(button)} is cut`);
      }
      if (document.elementFromPoint(...centre(button))?.closest("button") !== button) {
        faults.push(`${called(button)} is covered`);
      }
    }
    return faults.join("; ");
  }
  const tallest = () => `breakers ${[...document.querySelectorAll("#overlayActions button")].map((button) => button.offsetHeight).join(", ")} px`;

  api.pump(30);
  check("the page knows it is held upright", RC.ui.hold.portrait && document.documentElement.hasAttribute("data-portrait"));
  const start = node('button[data-action="start-run"]');
  check("the start menu is on the handheld", menuFaults() === "", menuFaults() || tallest());
  check("Start Run is what a finger there lands on", start.contains(down(1, ...centre(start))));
  up(1);
  check("the first touch switches touch play on", document.documentElement.dataset.input === "touch");

  // Settings, from the gear in the corner: on the handheld, each bar worked by a finger.
  const { settings } = RC.debug;
  const gear = node('button[data-action="open-settings"]');
  check("the gear is on the picture's corner", within(gear.getBoundingClientRect(), box("#stage")) && gear.contains(document.elementFromPoint(...centre(gear))));
  gear.click();
  check("Settings is on the handheld", state.overlayMode === "settings" && menuFaults() === "", menuFaults() || `${document.querySelectorAll("#settingsSection .setting").length} rows, ${tallest()}`);
  const musicBar = node('[data-setting="music"] .setting-bar').getBoundingClientRect();
  down(8, musicBar.left + musicBar.width * 0.25, musicBar.top + musicBar.height / 2);
  check("a finger on a bar sets it there", settings.position("music") === 5 && Math.abs(settings.value("music") - 0.25) < 1e-9, `music at ${settings.value("music")}`);
  move(8, musicBar.left + musicBar.width * 0.6, musicBar.top + 60);
  window.dispatchEvent(new PointerEvent("pointermove", { pointerId: 8, pointerType: "touch", clientX: musicBar.left + musicBar.width * 0.6, clientY: musicBar.top + 60, bubbles: true }));
  check("and a drag carries it on, off the bar too", settings.position("music") === 12, `position ${settings.position("music")}`);
  window.dispatchEvent(new PointerEvent("pointerup", { pointerId: 8, pointerType: "touch", bubbles: true }));
  check("the row reads what it is set to", node('[data-setting="music"] .setting-value').textContent === "60%" && node('[data-setting="music"]').querySelectorAll(".setting-bar .on").length === 12);
  down(8, ...centre(node('[data-setting="turn"] .setting-name')));
  window.dispatchEvent(new PointerEvent("pointerup", { pointerId: 8, pointerType: "touch", bubbles: true }));
  check("a press on a row's name changes nothing", settings.position("turn") === 5);
  // The levels must reach what is heard by the one way an iPhone honours, a WebAudio gain: it
  // ignores a music element's own volume, and reads back whatever was set there.
  {
    const { audio } = RC.debug;
    const close = (a, b) => Math.abs(a - b) < 1e-4;
    settings.place("music", 20);
    settings.place("sounds", 20);
    settings.place("master", 20);
    check("the music is levelled through WebAudio, not on its element", audio.describe().route === "gain", audio.describe().route);
    // The menu's theme fades in over its first moments; the checks below need it up.
    for (let guard = 0; guard < 600 && audio.describe().level < 0.05; guard += 1) {
      pump(1);
    }
    const full = audio.describe();
    check("the music is up, and at full bars plays at the level the game has it", full.level >= 0.05 && close(full.music, full.level), `${full.music} of ${full.level}`);
    settings.place("master", 10);
    const half = audio.describe();
    check("Master at half takes the effects to a quarter", close(half.effects, 0.25), `${half.effects}`);
    check("and the music to a quarter of where it was", close(half.music, half.level * 0.25) && half.level === full.level, `${half.music} of ${half.level}`);
    settings.place("music", 10);
    check("Music at half takes the music down again, and leaves the effects", close(audio.describe().music, half.level * 0.0625) && close(audio.describe().effects, 0.25));
    settings.place("master", 0);
    check("Master at nothing silences both", audio.describe().music === 0 && audio.describe().effects === 0);
  }
  node('button[data-action="reset-settings"]').click();
  check("Reset puts every bar back", settings.definitions.every(({ id, initial }) => Math.abs(settings.value(id) - initial) < 1e-9));
  node('button[data-action="back-menu"]').click();
  check("Back returns to the start menu", state.overlayMode === "start" && menuFaults() === "", menuFaults());
  // The start menu was drawn again on the way back from Settings: its buttons are new nodes.
  node('button[data-action="start-run"]').click();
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
  const controls = ["#deckWheel", "#deckStick", '.deck-button[data-touch="frag"]', '.deck-button[data-touch="shock"]', '.deck-button[data-touch="fire"]', '.deck-button[data-touch="melee"]', '.deck-key[data-touch="swap"]', '.deck-key[data-touch="pause"]'];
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
    if (params.spare !== "0") {
      state.weaponInventory.push("shotgun");
    }
    down(1, stickX, stickY);
    move(1, stickX + 14, stickY - 30);
    down(2, ...centre(fireNode));
    pump(Number(params.frames || 150));
    const [wheelX, wheelY] = centre(node("#deckWheel i"));
    down(3, wheelX + 40, wheelY);
    move(3, wheelX + 86, wheelY);
    pump(2);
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

  // The wheel turns the view: a roll from one of its ends to the other is half a turn.
  const wheelNode = node("#deckWheel");
  const dial = box("#deckWheel i");
  const span = dial.width;
  const wheelY = dial.top + dial.height / 2;
  let angle = state.player.angle;
  check("the wheel is what a finger there lands on", wheelNode.contains(down(2, dial.left + dial.width * 0.6, wheelY)));
  move(2, dial.left + dial.width * 0.6 + 100, wheelY);
  pump(1);
  let turned = turnBetween(angle, state.player.angle);
  check("a roll of the wheel turns the view", Math.abs(turned - (100 / span) * Math.PI) < 1e-3, `${((turned * 180) / Math.PI).toFixed(1)} degrees for 100 px of a ${span.toFixed(0)} px wheel`);
  const rolled = () => parseFloat(wheelNode.style.getPropertyValue("--roll"));
  check("its ridges roll with the thumb", wheelNode.classList.contains("held") && Math.abs(rolled() - 100) < 0.01, `${rolled().toFixed(1)} px`);
  check("the stick still holds while the other thumb turns", Math.abs(state.stick.strafe - 0.5) < 0.01);
  move(2, dial.left + dial.width * 0.6 + 100, wheelY + 90);
  move(2, dial.left + dial.width * 0.6 + 60, wheelY + 90);
  pump(1);
  check("a roll that slides off the wheel keeps turning", Math.abs(turnBetween(angle, state.player.angle) - (60 / span) * Math.PI) < 1e-3);
  up(2);
  check("lifting the thumb lets the wheel go", !wheelNode.classList.contains("held"));
  up(1);
  check("lifting the thumb rests the stick", state.stick.move === 0 && state.stick.strafe === 0 && !stickNode.classList.contains("held"));
  down(1, dial.left + 30, wheelY);
  check("the wheel's left end is the wheel, not the stick", wheelNode.classList.contains("held") && !stickNode.classList.contains("held"));
  up(1);
  // Nothing else turns: the wheel is where turning is, and a drag from Fire.
  for (const [where, x, y] of [["the second screen", ...centre(node("#deckPlot"))], ["the picture", stage.left + stage.width / 2, stage.top + stage.height / 2], ["the pad's right, between its buttons", pad.right - 8, pad.bottom - 40]]) {
    angle = state.player.angle;
    down(2, x, y);
    move(2, x - 60, y);
    pump(1);
    check(`a drag on ${where} does not turn`, turnBetween(angle, state.player.angle) === 0 && !stickNode.classList.contains("held"));
    up(2);
  }

  pump(30);
  check("Fire is what a finger there lands on", down(3, ...centre(fireNode)) === fireNode);
  check("a press fires at once", state.player.fireCooldown > 0 && fireNode.classList.contains("held"));
  const heldShots = pump(120);
  check("held, Fire keeps firing", heldShots >= 3, `${heldShots} more shots in 2 s`);
  angle = state.player.angle;
  move(3, centre(fireNode)[0] - 50, centre(fireNode)[1]);
  pump(1);
  turned = turnBetween(angle, state.player.angle);
  check("a drag from Fire turns the view, and rolls the wheel", Math.abs(turned + (50 / span) * Math.PI) < 1e-3 && Math.abs(rolled() - 10) < 0.01, `${turned.toFixed(3)} rad`);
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

  const swapKey = node('.deck-key[data-touch="swap"]');
  const pauseLabel = getComputedStyle(node('.deck-key[data-touch="pause"]')).color;
  check("with one weapon, Swap is dark", swapKey.dataset.spare === "none" && getComputedStyle(swapKey).color === faint && getComputedStyle(swapKey).color !== pauseLabel);
  state.weaponInventory.push("shotgun");
  pump(2);
  check("with a second weapon it is lit like Pause", swapKey.dataset.spare === "ready" && getComputedStyle(swapKey).color === pauseLabel);
  check("the weapon rack is on the second screen", within(box("#weaponReadoutTouch"), box("#deckKit")));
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
  check("the hold is on the handheld", menuFaults() === "", menuFaults() || tallest());
  // A code is typed into the hold's line, a letter at a time. The view's code is one that reaches
  // for the pointer, which a phone has no lock on.
  const typeCode = (word) => {
    const line = node("#overlayCode");
    for (const letter of word) {
      line.value += letter;
      line.dispatchEvent(new InputEvent("input", { data: letter, bubbles: true }));
    }
  };
  typeCode("overhead");
  check("the overhead view's code, typed in the hold, turns the view on", sim.overhead && document.documentElement.dataset.view === "overhead");
  check("and without the licence the view is not kept on the device", settings.position("overhead") === 0);
  typeCode("overhead");
  check("and typed again turns it back", !sim.overhead && document.documentElement.dataset.view === "eye" && settings.position("overhead") === 0);
  node('button[data-action="resume-run"]').click();
  pump(3);
  check("Resume brings the pad back", !state.paused && lit("#deckPad") && lit("#deckRail"));

  // Seen from overhead, Fire aims: the frame points the way the thumb goes from where it landed.
  {
    const { yaw } = RC.data.v3.OVERHEAD_RULES;
    const turnFrom = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
    const [fx, fy] = centre(fireNode);
    sim.setOverhead(true);
    state.activeWeaponId = "rifle";
    state.player.angle = yaw + 2;
    down(11, fx, fy);
    move(11, fx, fy - 40);
    pump(1);
    check("from overhead, a thumb pushed up from Fire points the frame up the picture", turnFrom(state.player.angle, yaw) < 0.02, `off by ${turnFrom(state.player.angle, yaw).toFixed(3)}`);
    move(11, fx + 40, fy);
    pump(1);
    check("and pushed right, to the picture's right", turnFrom(state.player.angle, yaw + Math.PI / 2) < 0.02);
    move(11, fx + 5, fy + 4);
    pump(1);
    check("back near where it landed, it leaves the aim alone", turnFrom(state.player.angle, yaw + Math.PI / 2) < 0.02);
    up(11);
    const shots = [];
    sim.on("shotFired", ({ weaponId }) => shots.push(weaponId));
    state.weaponInventory = ["rifle", "shotgun"];
    state.activeWeaponId = "shotgun";
    state.weaponSwapTimer = 0;
    state.player.fireCooldown = 0;
    down(12, fx, fy);
    pump(2);
    check("a weapon that fires once does not fire at the press", shots.length === 0, shots.join());
    move(12, fx - 40, fy);
    pump(1);
    up(12);
    pump(1);
    check("it fires when the thumb lifts, the way it was pointed", shots.join() === "shotgun" && turnFrom(state.player.angle, yaw - Math.PI / 2) < 0.02, shots.join());
    // And a grenade's button holds it, which shows where it will land, until the thumb lifts.
    // Throws are counted as the sim tells them: what is in the air changes by itself as it lands.
    state.grenades.endless = true;
    state.grenades.belt = 2;
    let thrown = 0;
    sim.on("grenadeThrown", () => {
      thrown += 1;
    });
    const fragNode = node('.deck-button[data-touch="frag"]');
    state.time += 2;
    down(14, ...centre(fragNode));
    pump(2);
    check("from overhead, Frag held is a grenade in hand, not yet thrown", state.grenades.held === "frag" && thrown === 0, `held ${state.grenades.held}, thrown ${thrown}`);
    up(14);
    pump(1);
    check("and the thumb lifting throws it", state.grenades.held === null && thrown === 1, `thrown ${thrown}`);
    sim.setOverhead(false);
    // The view's own key: there once the view's code has been typed, or for a save that holds
    // the licence for it.
    const viewSelector = '.deck-key[data-touch="view"]';
    check("the view's code, typed earlier, has opened the key for it with no licence", lit(viewSelector) && sim.ownsOverhead() === false);
    sim.v3.viewOpened = false;
    pump(2);
    check("with neither the code nor the licence, there is no key for it", !lit(viewSelector));
    sim.v3.save.licences.relaySight = true;
    pump(2);
    const clashing = controls.filter((other) => touching(viewSelector, other));
    check("with it, View is on the pad and touches no other control", lit(viewSelector) && within(box(viewSelector), pad) && clashing.length === 0, clashing.join("; "));
    check("and is what a finger there lands on", node(viewSelector).contains(down(16, ...centre(node(viewSelector)))));
    up(16);
    check("View begins the switch", state.viewSwitch !== null && state.viewSwitch.to === true);
    pump(40);
    check("which ends in the view from overhead", sim.overhead && state.viewSwitch === null && state.viewed === "overhead");
    check("and with the licence the view is kept on the device", settings.position("overhead") === 1);
    sim.setOverhead(false);
    delete sim.v3.save.licences.relaySight;
    pump(2);
    check("and without the licence the key is gone again", !lit(viewSelector));
    state.time += 2;
    down(15, ...centre(fragNode));
    pump(1);
    check("in the frame's own view Frag throws at the press", state.grenades.held === null && thrown === 2, `thrown ${thrown}`);
    up(15);
    state.player.fireCooldown = 0;
    shots.length = 0;
    down(13, fx, fy);
    pump(1);
    check("in the frame's own view it fires at the press, as it always has", shots.join() === "shotgun", shots.join());
    up(13);
    state.activeWeaponId = "rifle";
    state.weaponInventory = ["rifle"];
    state.weaponSwapTimer = 0;
    pump(2);
  }

  // The hold at its fullest: two directives and a seal to read out, over its four breakers and
  // the line for a code.
  state.twists.active = ["blackout", "hunter"];
  state.seal.level = 2;
  sim.pauseRun();
  check("the hold at its fullest is on the handheld", menuFaults() === "", menuFaults() || `${node("#overlayStats").children.length} readouts, ${tallest()}`);
  state.twists.active = [];
  state.seal.level = 0;
  node('button[data-action="resume-run"]').click();
  pump(3);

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

  // Held upright again, for the two menus a run can still show: the notice of a directive, with
  // every note it has open, and the end, with a long list of what the run first met.
  RC.ui.hold.set(true);
  node('button[data-action="resume-run"]').click();
  pump(3);
  check("held upright again, the pad and the rail are back", lit("#deckPad") && node("#deckRail").contains(node("#vitals")));
  state.enemies = [];
  sim.openIntermission();
  state.twists.next = ["blackout", "hunter"];
  sim.settleScreenNotes();
  sim.showOverlay("directive");
  node('[data-action="toggle-guide"]').click();
  if (node("#overlayGuide").classList.contains("hidden")) {
    node('[data-action="toggle-guide"]').click();
  }
  check("the notice of a directive is on the handheld, its notes open", menuFaults() === "" && lit("#overlayGuide"), menuFaults() || tallest());
  const { TWISTS, FORMATIONS, HOSTILES, ARMAMENTS, GRENADES } = RC.data.v3;
  const first = (kind, table, count) => Object.keys(table).slice(0, count).map((id) => `${kind}:${id}`);
  sim.beginRun();
  api.pump(5);
  state.newRecords = [...first("twist", TWISTS, 2), ...first("formation", FORMATIONS, 2), ...first("hostile", HOSTILES, 2), ...first("weapon", ARMAMENTS, 1), ...first("grenade", GRENADES, 1), "seal:1"];
  sim.damagePlayer(9999, null, "slagFloor");
  api.pump(120);
  check("the end of a run is on the handheld", state.overlayMode === "gameover" && menuFaults() === "", menuFaults() || `${node("#overlayHint").offsetHeight} px of news, ${tallest()}`);

  // A boss's film (js/ui/film.js): the pad's own controls are away, and the one control that
  // skips the film stands in their place.
  sim.returnToMainMenu();
  sim.beginRunWithHidden("mill");
  for (let guard = 0; guard < 40 && !state.grounds.some((ground) => ground.boss === "mill"); guard += 1) {
    if (state.overlayMode === "directive") {
      sim.acknowledgeDirective();
    }
    if (state.awaitingBuffPick) {
      sim.skipBuffDraft();
    }
    api.pump(2);
  }
  api.pump(10);
  sim.enterGate();
  api.pump(5);
  {
    const { bosses } = RC.debug.scene;
    const skip = node(".film-skip");
    const filled = () => Number(getComputedStyle(document.documentElement).getPropertyValue("--film-skip"));
    const rect = skip.getBoundingClientRect();
    check("a boss's film plays when the frame walks in", bosses.filming);
    check("its skip control is in the pad's place, a thumb's size, and is what a finger there lands on", within(rect, box("#deckPad")) && rect.height >= 44 && rect.width >= 150 && skip.contains(document.elementFromPoint(...centre(skip))), `${Math.round(rect.width)} by ${Math.round(rect.height)}`);
    check("it says what to do", skip.textContent.trim() === "Hold here to skip", skip.textContent.trim());
    check("the pad's own controls are away for the film", ["#deckStick", "#deckWheel", ".deck-face", ".deck-keys"].every((selector) => getComputedStyle(node(selector)).visibility === "hidden"));
    down(61, ...centre(node("#game")));
    api.pump(180);
    up(61);
    check("a finger on the picture is not a skip", bosses.filming && filled() === 0);
    const hold = RC.data.bosses.BOSS_RULES.skipHold;
    down(62, ...centre(skip));
    api.pump(Math.round(hold * 60 * 0.4));
    const part = filled();
    up(62);
    api.pump(2);
    check("held, its bar fills; let go, it empties", part > 0.1 && filled() === 0, `${part.toFixed(2)}, then ${filled().toFixed(2)}`);
    down(63, ...centre(skip));
    api.pump(Math.round(hold * 60) - 6);
    check("short of the full hold the film still plays", bosses.filming && filled() > 0.9, filled().toFixed(2));
    api.pump(12);
    up(63);
    check("held for the full hold, the film is skipped and the fight begins", !bosses.filming && state.boss !== null && state.boss.phase !== "film");
    check("the pad's controls are back, and the skip control is gone", getComputedStyle(node("#deckStick")).visibility === "visible" && getComputedStyle(skip).display === "none");
  }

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
