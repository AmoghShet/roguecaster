"use strict";

// An audit of the interface: every screen is put up in each state it can be in, and checked for
// the small faults a photograph does not show.
//   ?run=audit[&touch=1]        dev/audit.sh runs it at several sizes and prints what it finds.
// The report is written to <pre id="auditReport"> as JSON: { size, scenes, issues: [[scene, issue]] }.
//
// Checked in every scene, on the controls that are on show:
//   transform   a button placed with a transform. A pressed button is moved by one
//               (button:active), so it would leave the pointer mid-click and the click be lost.
//   covered     a point of a button where something else would take the click.
//   overlap     two buttons that share ground.
//   outside     a button that lies beyond the screen.
//   clipped     text cut short by its box.
//   unnamed     a button with no words and no label.
//   cursor      not exactly one control carries the menu cursor.
//   unreachable a control the arrow keys cannot get to from where the cursor starts.
// And across scenes:
//   size        a screen whose outer size changes between its tabs.
//   toggle      a guide that does not open and close on each press of its "i".
RCDEV.runs.audit = async function (api, params) {
  const { sim, state, RC } = api;
  const { LICENCES, FOUNDRY_SHELVES, TWISTS } = RC.data.v3;
  const root = document.getElementById("overlay");
  const issues = [];
  const scenes = [];
  // How much was looked at, so that a clean report is not mistaken for an audit that saw nothing.
  const stats = { controls: 0, keyMoves: 0, texts: 0, hudBlocks: 0 };
  let scene = "";

  const report = (issue) => issues.push([scene, issue]);
  const q = (selector) => document.querySelector(selector);
  const name = (node) => {
    const key = Object.entries(node.dataset).find(([field]) => !["cursor", "cursorHome"].includes(field));
    return `${node.tagName.toLowerCase()}${node.id ? `#${node.id}` : ""}${key ? `[${key[0]}=${key[1]}]` : `.${String(node.className).split(" ")[0]}`}`;
  };
  const visible = (node) => node.offsetParent !== null && getComputedStyle(node).visibility !== "hidden" && !node.closest("[inert]");
  const controls = () => [...root.querySelectorAll("button:not(:disabled)")].filter(visible);
  const settle = () => api.pump(3);

  api.frames = 0;
  // &fault=1 plants known faults, to show that the audit sees them.
  if (params.fault) {
    const style = document.createElement("style");
    style.textContent = ".overlay .guide-toggle { transform: translateY(-50%); } .overlay .shop-tab:nth-child(2) { margin-left: -3em; } .overlay .shop-name { max-width: 4em; overflow: hidden; white-space: nowrap; }";
    document.head.append(style);
  }
  if (params.touch) {
    document.getElementById("frame").dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", bubbles: true }));
  }

  // The part of a control that its scrolling list shows, or null when it is scrolled out of it.
  function shown(node) {
    let box = node.getBoundingClientRect();
    let rect = { left: box.left, top: box.top, right: box.right, bottom: box.bottom };
    for (let parent = node.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
      const style = getComputedStyle(parent);
      if (/(auto|scroll|hidden)/.test(style.overflowY + style.overflowX)) {
        box = parent.getBoundingClientRect();
        rect = { left: Math.max(rect.left, box.left), top: Math.max(rect.top, box.top), right: Math.min(rect.right, box.right), bottom: Math.min(rect.bottom, box.bottom) };
      }
    }
    return rect.right - rect.left > 4 && rect.bottom - rect.top > 4 ? rect : null;
  }

  function checkControls() {
    const list = controls();
    const stage = document.getElementById("stage").getBoundingClientRect();
    const boxes = [];
    stats.controls += list.length;
    for (const node of list) {
      const style = getComputedStyle(node);
      if (style.transform !== "none") {
        report(`transform: ${name(node)} is placed with a transform`);
      }
      if (!node.textContent.trim() && !node.getAttribute("aria-label")) {
        report(`unnamed: ${name(node)}`);
      }
      const rect = shown(node);
      if (!rect) {
        continue;
      }
      const full = node.getBoundingClientRect();
      if (full.left < stage.left - 1 || full.right > stage.right + 1 || rect.top < stage.top - 1 || rect.bottom > stage.bottom + 1) {
        report(`outside: ${name(node)} lies beyond the screen`);
      }
      boxes.push([node, rect]);
      for (const [fx, fy] of [[0.5, 0.5], [0.2, 0.25], [0.8, 0.25], [0.2, 0.75], [0.8, 0.75]]) {
        const x = rect.left + (rect.right - rect.left) * fx;
        const y = rect.top + (rect.bottom - rect.top) * fy;
        const hit = document.elementFromPoint(x, y);
        if (hit && hit !== node && !node.contains(hit)) {
          report(`covered: ${name(node)} is under ${name(hit)} at ${Math.round(fx * 100)}%,${Math.round(fy * 100)}%`);
          break;
        }
      }
    }
    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        const [a, ra] = boxes[i];
        const [b, rb] = boxes[j];
        const w = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
        const h = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
        if (w > 2 && h > 2 && !a.contains(b) && !b.contains(a)) {
          report(`overlap: ${name(a)} and ${name(b)} share ${Math.round(w)} by ${Math.round(h)} px`);
        }
      }
    }
    const cursors = root.querySelectorAll("[data-cursor]").length;
    if (list.length && cursors !== 1) {
      report(`cursor: ${cursors} controls carry the cursor`);
    }
  }

  // Text that its own box cuts short. Boxes that scroll, and the Archive's glyph strips, are meant to.
  function checkText() {
    for (const node of root.querySelectorAll("p, span, h1, h2, button, .label")) {
      if (!visible(node) || !node.textContent.trim() || node.children.length > 0 || node.closest(".glyphs")) {
        continue;
      }
      const style = getComputedStyle(node);
      if (style.display === "inline") {
        continue;
      }
      stats.texts += 1;
      if (node.scrollWidth > node.clientWidth + 1 && style.overflowX !== "visible") {
        report(`clipped: "${node.textContent.trim().slice(0, 40)}" in ${name(node)} is cut short`);
      }
    }
  }

  // Which control the arrow keys reach from each, and so which they never reach.
  function checkKeys() {
    const list = controls();
    if (list.length < 2) {
      return;
    }
    const start = root.querySelector("[data-cursor]");
    const put = (node) => node.dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));
    const reached = new Set([start]);
    const queue = [start];
    while (queue.length) {
      const from = queue.shift();
      for (const code of ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]) {
        put(from);
        api.key(code);
        const to = root.querySelector("[data-cursor]");
        stats.keyMoves += to !== from ? 1 : 0;
        if (to && !reached.has(to)) {
          reached.add(to);
          queue.push(to);
        }
      }
    }
    put(start);
    for (const node of list.filter((each) => !reached.has(each))) {
      report(`unreachable: the arrow keys never reach ${name(node)}`);
    }
  }

  // Each press of a screen's "i" must change whether its guide shows.
  function checkToggle() {
    const toggle = q("#overlayGuideToggle");
    if (!visible(toggle)) {
      return;
    }
    const open = () => !q("#overlayGuide").classList.contains("hidden");
    for (let press = 1; press <= 4; press += 1) {
      const before = open();
      toggle.click();
      settle();
      if (open() === before || toggle.getAttribute("aria-pressed") !== String(open())) {
        report(`toggle: press ${press} of the "i" left the guide ${before ? "open" : "closed"}`);
      }
    }
    // Leave it as it was found: four presses do.
  }

  function check(label, { keys = true } = {}) {
    scene = label;
    scenes.push(label);
    settle();
    if (root.classList.contains("hidden")) {
      report("the screen did not come up");
      return;
    }
    checkControls();
    checkText();
    if (keys) {
      checkKeys();
    }
    checkToggle();
    // And once more with the guide open, where there is one.
    const toggle = q("#overlayGuideToggle");
    if (visible(toggle) && q("#overlayGuide").classList.contains("hidden")) {
      toggle.click();
      scene = `${label}, guide open`;
      scenes.push(scene);
      settle();
      checkControls();
      checkText();
      if (keys) {
        checkKeys();
      }
      toggle.click();
      settle();
    }
  }

  const size = () => {
    const box = q("#overlayCard").getBoundingClientRect();
    return `${Math.round(box.width)}x${Math.round(box.height)}`;
  };
  function sameSize(what, sizes) {
    if (new Set(sizes.map(([, each]) => each)).size > 1) {
      scene = what;
      report(`size: ${sizes.map(([tab, each]) => `${tab} ${each}`).join(", ")}`);
    }
  }

  // The HUD in play: its plates, notices and touch controls must not lie on one another.
  const HUD_BLOCKS = [".hud-strip", "#twistTag", "#relayTag", "#slagTag", "#minimapFrame", "#vitals", ".hud-rig", "#controlPrompt", "#statusCopy", "#banner .banner-plate", "#hunterBand span", ".touch-button", "#bossBar"];
  function checkHud(label) {
    scene = label;
    scenes.push(label);
    // A notice that is still coming on is measured as it will stand: the clock this runs under
    // may or may not have moved since it began, and one caught at its start has no size.
    for (const animation of document.getAnimations()) {
      if (animation.effect.target.closest("#hud") && Number.isFinite(animation.effect.getComputedTiming().endTime)) {
        animation.finish();
      }
    }
    const blocks = HUD_BLOCKS.flatMap((selector) => [...document.querySelectorAll(selector)]).filter((node) => node.offsetParent !== null && !node.closest(".hidden"));
    stats.hudBlocks += blocks.length;
    const stage = document.getElementById("stage").getBoundingClientRect();
    for (let i = 0; i < blocks.length; i += 1) {
      const a = blocks[i].getBoundingClientRect();
      if (a.left < stage.left - 1 || a.right > stage.right + 1 || a.top < stage.top - 1 || a.bottom > stage.bottom + 1) {
        report(`outside: ${name(blocks[i])} lies beyond the screen`);
      }
      for (let j = i + 1; j < blocks.length; j += 1) {
        const b = blocks[j].getBoundingClientRect();
        const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (w > 2 && h > 2) {
          report(`overlap: ${name(blocks[i])} and ${name(blocks[j])} share ${Math.round(w)} by ${Math.round(h)} px`);
        }
      }
    }
    for (const node of document.querySelectorAll("#hud p, #hud span")) {
      if (node.offsetParent !== null && node.children.length === 0 && node.textContent.trim() && getComputedStyle(node).display !== "inline" && node.scrollWidth > node.clientWidth + 1 && getComputedStyle(node).overflowX !== "visible") {
        report(`clipped: "${node.textContent.trim().slice(0, 40)}" in ${name(node)} is cut short`);
      }
    }
  }

  function wipe() {
    sim.returnToMainMenu();
    sim.resetEverything();
  }
  function established() {
    wipe();
    state.bankedPoints = 700;
    for (const id of ["wagers", "grenades", "katana", "lance", "openRack", "fortyTwo", ...Object.keys(TWISTS).slice(0, 2).map((id) => `twist:${id}`)]) {
      sim.v3.save.licences[id] = true;
    }
    Object.assign(state.persistentUpgrades, { vitality: 1, grip: 2, aggressionLicense: 1 });
    sim.setLicenceEnabled("katana", false);
    sim.setCalibrationEnabled("grip", false);
    for (const key of Object.keys(RC.data.v3.FOUNDRY_GUIDES)) {
      sim.tell(`shelf:${key}`);
    }
    for (const id of ["sockets", "variants", "wager", "armamentOffer", "directive"]) {
      sim.tell(`note:${id}`);
    }
    sim.tell("foundry");
    sim.tell("prompts");
    sim.saveV3();
    sim.recomputePlayerStats();
  }

  // 1. The menus on a new save.
  wipe();
  sim.showOverlay("start");
  check("start, new save");
  state.bankedPoints = 40;
  sim.showOverlay("controls");
  sim.showOverlay("start");
  check("start, pointed at the Foundry");
  api.click('button[data-action="open-foundry"]');
  check("foundry, first visit");
  api.click('[data-shelf="calibrations"]');
  check("foundry, first visit, another shelf");
  api.click('[data-shelf="licences"]');
  api.click(`[data-licence-id="${RC.data.v3.INTRO_RULES.licence}"]`);
  check("foundry, first licence bought");
  api.click('button[data-action="back-menu"]');
  api.click('button[data-action="open-controls"]');
  check("controls");
  api.click('button[data-action="back-menu"]');
  api.click('button[data-action="open-settings"]');
  check("settings");
  api.click('button[data-action="back-menu"]');

  // 2. The Foundry and the Archive on a save with things bought, switched off and on.
  established();
  sim.showOverlay("foundry");
  const shelfSizes = [];
  for (const { id } of FOUNDRY_SHELVES) {
    api.click(`[data-shelf="${id}"]`);
    check(`foundry, ${id}`);
    shelfSizes.push([id, size()]);
    q("#overlayGuideToggle").click();
    settle();
    shelfSizes.push([`${id} with guide`, size()]);
    q("#overlayGuideToggle").click();
  }
  sameSize("foundry", shelfSizes);
  // The guide, opened on one shelf, must still close on another.
  scene = "foundry, guide across shelves";
  scenes.push(scene);
  api.click('[data-shelf="licences"]');
  q("#overlayGuideToggle").click();
  api.click('[data-shelf="armaments"]');
  q("#overlayGuideToggle").click();
  settle();
  if (!q("#overlayGuide").classList.contains("hidden")) {
    report("toggle: opened on Licenses, it would not close on Armaments");
  }
  api.click('button[data-action="back-menu"]');
  api.click('button[data-action="open-wiki"]');
  const tabSizes = [];
  for (const tab of [...root.querySelectorAll("[data-category]")].map((node) => node.dataset.category)) {
    api.click(`[data-category="${tab}"]`);
    // Moving the cursor through the Archive opens what it lands on, so its keys are walked by hand below.
    check(`archive, ${tab}`, { keys: false });
    tabSizes.push([tab, size()]);
    const entries = [...root.querySelectorAll("[data-entry]")];
    entries[entries.length - 1].click();
    check(`archive, ${tab}, last entry`, { keys: false });
  }
  sameSize("archive", tabSizes);
  api.click('button[data-action="back-menu"]');

  // 2b. The Entry shelf with a row in each state (set, open to buy, sealed), the menu with an
  // entry set, and the refit a descent begun at one opens with.
  established();
  state.deepestWave = 15;
  state.bankedPoints = 900;
  sim.v3.save.licences["start:quenchHall"] = true;
  sim.v3.save.startWave = 5;
  sim.showOverlay("foundry");
  api.click('[data-shelf="entry"]');
  check("foundry, entry: one set, one open, one sealed");
  api.click('[data-start-buy="10"]');
  check("foundry, entry: one bought");
  api.click('[data-start-wave="10"]');
  check("foundry, entry: another set");
  api.click('button[data-action="back-menu"]');
  check("start, with an entry set");
  sim.v3.castIn = 0;
  sim.beginRun();
  api.pump(5);
  check("refit, arriving");
  api.click('[data-offer-id][data-kind="module"]');
  check("refit, arriving, module primed");

  // 3. In a run.
  established();
  sim.v3.castIn = 0;
  sim.beginRun();
  api.pump(5);
  sim.pauseRun();
  check("pause");
  api.click('button[data-action="open-wiki"]');
  check("pause, archive", { keys: false });
  api.click('button[data-action="back-pause"]');
  api.click('button[data-action="open-settings"]');
  check("pause, settings");
  api.click('button[data-action="back-pause"]');
  sim.resumeRun();

  function refit(setup) {
    state.enemies = [];
    state.arriving.hostiles = [];
    sim.openIntermission();
    setup();
    sim.settleScreenNotes();
    sim.showOverlay("intermission");
  }
  refit(() => {});
  check("refit");
  api.click('[data-offer-id][data-kind="module"]');
  check("refit, module primed");
  sim.skipBuffDraft();
  refit(() => {
    state.refit.offer = "overpressure";
    state.refit.temperOpen = true;
    state.intermissionChoices[2] = sim.createArmamentOffer("lance");
  });
  check("refit, wager, weapon card and tempering");
  sim.skipBuffDraft();
  // The fullest refit there is: a forecast of two formations, a wager, the cache's card and three
  // lines of news, under each of the refit's first-time notes in turn, and then with each weapon's
  // card on the table. Its cards are chosen, not drawn: the tallest of each lane at this size,
  // since a drawn table meets its worst case only now and then (a weapon's card is the tallest).
  // The cache's card is a fourth, of any lane, beside the refit's own three.
  const audited = (id, lane) => ({ kind: "module", offerId: `audit-${lane}`, id, powerScale: 1.18, variantId: "overclocked", variantLabel: "Overclocked", intercept: lane === "cache" });
  const lanes = ["aggression", "survival", "utility", "cache"];
  const modules = [...new Set([...Object.keys(RC.data.modules.RUN_BUFF_DEFS), ...Object.keys(RC.data.v3.MODULES)])];
  const ofLane = (lane) => modules.filter((id) => lane === "cache" || sim.getRunBuff(id).lane === lane);
  refit(() => {
    state.refit.offer = "doubleOrNothing";
    state.formation.wave = state.wave + 1;
    state.formation.next = ["gunline", "swarm"];
    state.cache.prize = { intercept: true };
    state.refit.result = { id: "doubleOrNothing", won: true, marks: 120 };
    state.twists.paid = 45;
    state.intermissionChoices = lanes.map((lane) => audited(ofLane(lane)[0], lane));
  });
  for (const [at, lane] of lanes.entries()) {
    let tallest = null;
    for (const id of ofLane(lane)) {
      state.intermissionChoices[at] = audited(id, lane);
      sim.showOverlay("intermission");
      const card = document.querySelector(`[data-offer-id="audit-${lane}"]`);
      const height = [...card.children].reduce((sum, child) => sum + child.getBoundingClientRect().height, 0);
      if (!tallest || height > tallest.height) {
        tallest = { id, height };
      }
    }
    state.intermissionChoices[at] = audited(tallest.id, lane);
  }
  for (const [at, note] of RC.data.v3.FIRST_NOTE_RULES.refits.entries()) {
    state.notes.refit = note;
    sim.showOverlay("intermission");
    check(`refit at its fullest, first note "${note}"`, { keys: at === 0 });
  }
  const tallestModule = state.intermissionChoices[0];
  for (const id of Object.keys(RC.data.v3.ARMAMENTS)) {
    state.intermissionChoices[0] = sim.createArmamentOffer(id);
    sim.showOverlay("intermission");
    check(`refit at its fullest, with the ${id}'s card`, { keys: false });
  }
  state.intermissionChoices[0] = tallestModule;
  state.notes.refit = null;
  state.refit.result = null;
  state.twists.paid = 0;
  sim.showOverlay("intermission");
  api.click('[data-offer-id="audit-cache"]');
  check("refit, the cache's card primed");
  sim.skipBuffDraft();
  refit(() => {
    state.refit.offer = "overpressure";
    state.refit.temperOpen = true;
    state.intermissionChoices[2] = sim.createArmamentOffer("lance");
  });
  sim.rigArmament("mortar");
  api.click('[data-offer-id][data-kind="armament"]');
  check("refit, choosing the weapon to replace");
  sim.skipBuffDraft();
  state.enemies = [];
  state.arriving.hostiles = [];
  sim.openIntermission();
  state.twists.next = Object.keys(TWISTS).slice(0, 2);
  sim.settleScreenNotes();
  sim.showOverlay("directive");
  check("directive, two at once");
  sim.acknowledgeDirective();

  // 3b. The HUD with everything it can show at once.
  established();
  sim.v3.save.licences.grenades = true;
  sim.v3.castIn = 0;
  sim.beginRun();
  api.pump(5);
  const clearWave = () => {
    for (let guard = 0; guard < 400 && !state.awaitingBuffPick; guard += 1) {
      api.meetBoss();
      for (const enemy of [...state.enemies]) {
        sim.applyAuxDamage(enemy, 1e6);
      }
      state.player.health = state.player.maxHealth;
      api.pump(1);
    }
  };
  while (state.wave < 11) {
    clearWave();
    if (state.wave === 10) {
      state.twists.next = ["hunter"];
    }
    sim.skipBuffDraft();
    if (state.overlayMode === "directive") {
      sim.acknowledgeDirective();
    }
    api.pump(2);
  }
  for (const enemy of state.enemies) {
    enemy.speed = 1e-6;
    enemy.attackRange = 0;
  }
  sim.rigArmament("katana");
  state.grenades.belt = 1;
  state.grenades.kills = 5;
  const slag = state.floorCells.find((cell) => sim.isSlagCell(cell.x, cell.y));
  state.player.x = slag.x + 0.5;
  state.player.y = slag.y + 0.5;
  sim.spawnPickup(state.player.x, state.player.y, "overdrive");
  // The Relay's plate beside the slag plate: the wave's cache, part opened.
  state.cache.need = Math.max(state.cache.need, 4);
  state.cache.kills = 2;
  for (const frames of [4, 40, 90, 150, 260]) {
    while (api.frames < frames) {
      state.player.health = state.player.maxHealth;
      api.pump(1);
      api.frames += 1;
    }
    checkHud(`hud, wave 11 with everything on, frame ${frames}`);
  }
  // The same HUD while the Relay holds a wave back: its plate counts the muster down.
  state.muster.timer = 6.4;
  state.muster.seconds = 8;
  api.pump(2);
  checkHud("hud, wave 11, mustering");
  state.muster.timer = 0;
  sim.returnToMainMenu();

  // 3c. The HUD of a first wave, prompting.
  wipe();
  sim.v3.castIn = 0;
  sim.beginRun();
  for (const frames of [3, 30, 150]) {
    api.pump(frames);
    checkHud(`hud, first wave, after ${frames} more frames`);
  }
  sim.returnToMainMenu();

  // 3c2. A capstone: its plate while it waits, and its bar while it is fought, with the longest
  // status line and a banner up under it, and the frame wading slag so that plate is up too.
  wipe();
  sim.tell("prompts");
  sim.beginRunAt(15);
  for (let guard = 0; guard < 9 && state.awaitingBuffPick; guard += 1) {
    sim.skipBuffDraft();
  }
  api.pump(30);
  if (state.awaited !== "salamander") {
    report("boss: wave 15's capstone does not wait");
  }
  checkHud("hud, a capstone waits behind its gate");
  sim.enterGate();
  api.pump(3);
  RC.debug.scene.bosses.skip();
  state.invincible = true;
  api.pump(120);
  {
    // The lake's slag, a cell to the left of where its staging starts (data/bosses.js SETS.lake).
    const slag = sim.groundPoint(state.boss.ground, 0, -1);
    if (!sim.isSlagAt(slag.x, slag.y)) {
      throw new Error("The cell picked in the Salamander's lake is not slag.");
    }
    state.player.x = slag.x;
    state.player.y = slag.y;
    sim.updateStatus(RC.data.bosses.BOSS_COPY.waitsStatus("The Black Heat", "Quench Hall"));
    sim.showBanner("LANCE RIGGED");
    api.pump(12);
    checkHud("hud, a boss fought: its bar, a banner, a status line, the slag plate");
    if (document.getElementById("bossBar").classList.contains("hidden")) {
      report("boss: no bar is up while a boss is fought");
    }
  }
  sim.returnToMainMenu();

  // 3c3. A film (js/ui/film.js): its one skip control is on show, off the picture, and is the
  // only thing that skips it. The Mill's film is the longest, with room for all of this.
  wipe();
  sim.tell("prompts");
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
  scene = "a film: its skip control";
  scenes.push(scene);
  {
    const { bosses } = RC.debug.scene;
    const skip = q(".film-skip");
    const filled = () => Number(getComputedStyle(document.documentElement).getPropertyValue("--film-skip"));
    const press = (target, type, id) => target.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: params.touch ? "touch" : "mouse", bubbles: true, cancelable: true }));
    const key = (type, code, repeat) => document.body.dispatchEvent(new KeyboardEvent(type, { code, key: code === "Space" ? " " : "w", repeat, bubbles: true }));
    if (!bosses.filming) {
      report("film: no film plays when the frame walks in to a boss");
    }
    const box = skip.getBoundingClientRect();
    const stage = document.getElementById("stage").getBoundingClientRect();
    const barTop = stage.bottom - stage.height * 0.0926;
    if (getComputedStyle(skip).display === "none" || box.width < 80 || box.height < 12) {
      report("film: the skip control is not on show");
    }
    if (box.left < stage.left || box.right > stage.right || box.bottom > stage.bottom + 0.5 || box.top < barTop - 0.5) {
      report(`film: the skip control is not inside the lower bar (${Math.round(box.top - barTop)} px above it, ${Math.round(stage.bottom - box.bottom)} px off its foot)`);
    }
    const said = skip.textContent.trim();
    if (said !== (params.touch ? "Hold here to skip" : "Hold Space to skip")) {
      report(`film: the skip control says "${said}"`);
    }
    // What is not the control: a press on the picture, a key that walks, each held three seconds.
    press(document.getElementById("game"), "pointerdown", 41);
    api.pump(180);
    press(document.getElementById("game"), "pointerup", 41);
    key("keydown", "KeyW", false);
    for (let i = 0; i < 180; i += 1) {
      key("keydown", "KeyW", true);
      api.pump(1);
    }
    key("keyup", "KeyW", false);
    if (!bosses.filming || filled() > 0) {
      report("film: something other than its skip control skipped the film, or filled its bar");
    }
    // The control itself: its bar fills while it is held, empties when it is let go, and the film is skipped at the full hold.
    const hold = RC.data.bosses.BOSS_RULES.skipHold;
    press(skip, "pointerdown", 42);
    api.pump(Math.round(hold * 60 * 0.4));
    const part = filled();
    press(window, "pointerup", 42);
    api.pump(2);
    if (!(part > 0.1) || filled() !== 0) {
      report(`film: the bar does not fill while the control is held and empty when it is let go (${part.toFixed(2)}, then ${filled().toFixed(2)})`);
    }
    key("keydown", "Space", false);
    api.pump(Math.round(hold * 60) - 6);
    if (!bosses.filming || !(filled() > 0.9)) {
      report("film: Space held short of the full hold skipped the film, or did not fill the bar");
    }
    api.pump(12);
    key("keyup", "Space", false);
    if (bosses.filming || !state.boss || state.boss.phase === "film") {
      report("film: Space held for the full hold did not skip the film");
    }
    if (getComputedStyle(skip).display !== "none") {
      report("film: the skip control is still on show after the film");
    }
  }
  sim.returnToMainMenu();

  // 3d. Held in an Arrestor's ring for the first time: its two notes, one after the other.
  wipe();
  sim.tell("prompts");
  sim.v3.castIn = 0;
  sim.beginRun();
  api.pump(3);
  state.invincible = true;
  for (const enemy of state.enemies) {
    enemy.speed = 1e-6;
    enemy.attackRange = 0;
    enemy.attackTimer = 99;
  }
  {
    const { player } = state;
    let view = { distance: 0, angle: 0 };
    for (let i = 0; i < 32; i += 1) {
      const angle = (i / 32) * Math.PI * 2;
      const { distance } = sim.castRay(angle);
      if (distance > view.distance) {
        view = { distance, angle };
      }
    }
    const reach = Math.min(5, view.distance - 0.6);
    const arrestor = sim.createEnemy("arrestor", player.x + Math.cos(view.angle) * reach, player.y + Math.sin(view.angle) * reach, 12);
    arrestor.speed = 1e-6;
    arrestor.attackTimer = 0;
    state.enemies.push(arrestor);
    for (const frames of [20, 90, 200, 330]) {
      api.pump(frames);
      checkHud(`hud, an Arrestor's first ring, after ${frames} more frames (${state.ring.phase})`);
    }
    if (!sim.isTold("note:arrestor") || !sim.isTold("note:ring")) {
      report("ring: the Arrestor's two notes were not both said");
    }
  }
  sim.returnToMainMenu();

  // 4. The same screens explaining themselves for the first time.
  wipe();
  sim.v3.castIn = 0;
  sim.beginRun();
  api.pump(5);
  refit(() => {});
  check("first refit");
  api.click('[data-offer-id][data-kind="module"]');
  check("first refit, module primed");
  sim.skipBuffDraft();
  state.enemies = [];
  state.arriving.hostiles = [];
  sim.v3.save.licences["twist:blackout"] = true;
  sim.openIntermission();
  state.twists.next = ["blackout"];
  sim.settleScreenNotes();
  sim.showOverlay("directive");
  check("first directive");
  sim.acknowledgeDirective();
  state.bankedPoints = 60;
  state.player.health = 0;
  sim.damagePlayer(1, { x: state.player.x, y: state.player.y }, "brute");
  api.pump(400);
  // A frame that could not be hurt where the audit stood it is given its end by hand, with what
  // an end always has: something that broke it.
  if (state.overlayMode !== "gameover") {
    state.lastHurt = { cause: "brute", x: null, y: null };
    sim.showOverlay("gameover");
  }
  check("game over, pointed at the Foundry");
  established();
  sim.beginRun();
  api.pump(5);
  state.player.health = 0;
  sim.damagePlayer(1, { x: state.player.x, y: state.player.y }, "brute");
  api.pump(400);
  // A frame that could not be hurt where the audit stood it is given its end by hand, with what
  // an end always has: something that broke it.
  if (state.overlayMode !== "gameover") {
    state.lastHurt = { cause: "brute", x: null, y: null };
    sim.showOverlay("gameover");
  }
  check("game over");
  // A descent that first met one of every kind of thing a save records: the screen must have a
  // name for each (a first Arrestor or a first V3 elite once had none, and the screen threw).
  state.newRecords = ["district:quenchHall", "twist:blackout", "formation:siege", "hostile:arrestor", "hostile:ram", "hostile:mite", "hostile:sighter", "hostile:shade", "elite:siegebound", "elite:splitfeed", "wager:overpressure", "weapon:lance", "grenade:frag", "seal:1"];
  sim.showOverlay("gameover");
  check("game over, one of every record first met");

  const pre = document.createElement("pre");
  pre.id = "auditReport";
  pre.textContent = JSON.stringify({ size: `${innerWidth}x${innerHeight}${params.touch ? " touch" : ""}`, scenes: scenes.length, stats, issues });
  document.body.append(pre);
};
