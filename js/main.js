(function () {
  "use strict";
  const RC = globalThis.RC;
  const { STEP } = RC.sim;
  const { requireElement } = RC.ui.dom;

  const MENU_OVERLAYS = ["foundry", "wiki", "controls", "settings"];
  const { SETTINGS_KEY, SETTINGS, OVERHEAD_RULES, EDGE_RULES } = RC.data.v3;
  // The most time one frame may stand for, in seconds. v1 stopped at 0.033 and ran slow below 30
  // frames a second. A screen held to 30 (a phone or laptop saving battery) shows every frame for
  // a hair longer than that, so there the game was always a little slow and dropped a step every
  // second or two. This much room keeps it in real time down to 10 frames a second.
  const LONGEST_FRAME = 0.1;

  const canvas = requireElement("game");
  const debugNode = requireElement("debug");
  const fatalNode = requireElement("fatal");

  window.addEventListener("error", (event) => {
    fatalNode.textContent = event.message;
    fatalNode.classList.remove("hidden");
  });

  // A build published beside the game names a save of its own (<html data-save>): every key it
  // keeps carries that name, and its first visit begins from a copy of the game's own save.
  function openSave(name) {
    if (!name) {
      return localStorage;
    }
    const own = (key) => `${name}:${key}`;
    if (localStorage.getItem(own("copied")) === null) {
      for (const key of Object.keys(localStorage).filter((each) => each.startsWith("roguecaster"))) {
        localStorage.setItem(own(key), localStorage.getItem(key));
      }
      localStorage.setItem(own("copied"), "1");
    }
    return {
      getItem: (key) => localStorage.getItem(own(key)),
      setItem: (key, value) => localStorage.setItem(own(key), value),
      removeItem: (key) => localStorage.removeItem(own(key)),
    };
  }
  const storage = openSave(document.documentElement.dataset.save);

  const seed = (Math.random() * 0x100000000) >>> 0;
  const sim = RC.sim.createSim({ seed, storage });
  // A boss's film is played here (render/bosses.js); a sim with nothing drawing it skips them.
  sim.v3.films = true;
  // A device that asks for less motion, and has never had settings kept on it, starts with no
  // shake and with flashes turned well down. Both can be put back on the Settings page.
  const calm = storage.getItem(SETTINGS_KEY) === null && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const settings = RC.core.createSettings(storage, SETTINGS_KEY, SETTINGS);
  if (calm) {
    settings.place("shake", 0);
    settings.place("flashes", 3);
  }
  if (sim.takeOldMusicSwitch()) {
    settings.place("music", 0);
  }
  const keepTurnScale = () => {
    sim.turnScale = settings.value("turn");
  };
  keepTurnScale();
  settings.onChange(keepTurnScale);
  // The view is kept on the device for a save that holds its licence, so it is the view the
  // next descent begins in. Without the licence it is not kept: a view switched by a test code
  // lasts until the page is loaded again, and a save that tried the view while it was free to
  // all does not begin every descent in a view it can no longer leave.
  const keepsView = (overhead) => (overhead && sim.ownsOverhead() ? 1 : 0);
  settings.place("overhead", keepsView(settings.position("overhead") === 1));
  sim.setOverhead(settings.position("overhead") === 1);
  document.documentElement.dataset.view = sim.overhead ? "overhead" : "eye";
  sim.on("view", ({ overhead }) => {
    settings.place("overhead", keepsView(overhead));
    document.documentElement.dataset.view = overhead ? "overhead" : "eye";
    // The cursor is the overhead view's aim, so it is let go. Back in the frame's own view
    // the mouse turns it again.
    if (overhead) {
      sim.exitPointerLock();
    } else if (sim.state.running && !sim.state.paused) {
      sim.requestGameplayFocus();
    }
  });
  const renderer = RC.render.createRenderer(canvas);
  const keepPicture = () => {
    renderer.look.shake = settings.value("shake");
    renderer.look.flashes = settings.value("flashes");
    renderer.setEye(settings.value("fov"));
  };
  keepPicture();
  settings.onChange(keepPicture);
  const lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const keepStill = () => {
    renderer.look.still = lessMotion.matches;
  };
  keepStill();
  lessMotion.addEventListener("change", keepStill);
  const feedback = RC.ui.createFeedback();
  const death = RC.ui.createDeath(sim);
  const scene = RC.render.createScene(renderer, sim, feedback, death);
  const film = RC.ui.createFilm(sim, scene.bosses);
  const audio = RC.audio.createAudio(sim, settings);
  RC.audio.createBossAudio(sim);
  const ui = RC.ui.createInterface(sim, {
    showcase: scene.showcase,
    readout: () => debugNode.classList.toggle("hidden"),
    afterDeath: death.whenDone,
    settings,
  });
  const touch = RC.ui.createTouch(sim);
  const pad = RC.ui.createPad(sim, {
    handleKey: ui.handleKey,
    goBack,
    takeAim() {
      cursor.aims = false;
    },
    unlock: () => audio.unlock(),
  });
  const state = sim.state;
  let pointerLocked = false;

  sim.on("pointer", ({ lock }) => {
    // The lock is how a mouse turns the view; phones have no such thing to ask for, and an
    // iPhone's browser does not have the call at all.
    if (touch.active || !canvas.requestPointerLock) {
      return;
    }
    if (!lock) {
      // A phone's browser may have no pointer lock at all, not even the call that ends one.
      if (document.pointerLockElement) {
        document.exitPointerLock();
      }
      return;
    }
    canvas.focus();
    if (sim.overhead) {
      return;
    }
    // Chrome refuses a re-lock for about a second after Escape; the next click on the view asks again.
    canvas.requestPointerLock()?.catch(() => {});
  });

  // Seen from overhead, the frame aims at the floor under the cursor. The cursor stays where it
  // is on the picture while the player moves under it, so the aim is taken again every frame.
  // Only a mouse has a cursor: a finger steers through the pad, and where it last touched the
  // page is not an aim. A turn key takes the aim from the cursor, so that the view can be played
  // on keys alone; the cursor has it back when the mouse next moves or is pressed.
  const TURN_KEYS = ["KeyQ", "KeyE", "ArrowLeft", "ArrowRight"];
  const cursor = { x: 0, y: 0, aims: false };
  const aimPoint = new Float32Array(3);
  function trackCursor(event) {
    // A browser sends a move for a mouse lying still whenever the page changes under it. That is
    // not a hand on the mouse, and must not take the game from a controller.
    if (event.type === "pointermove" && !event.movementX && !event.movementY && event.clientX === cursor.x && event.clientY === cursor.y) {
      return;
    }
    // Nor is a mouse that moves while the controller is being held: a bumped desk must not stop
    // the frame's walk or swing its aim to the cursor. A click, a key or a touch still takes over.
    if (event.type === "pointermove" && event.pointerType === "mouse" && pad.busy()) {
      return;
    }
    pad.giveUp();
    cursor.aims = event.pointerType === "mouse";
    cursor.x = event.clientX;
    cursor.y = event.clientY;
  }
  document.addEventListener("pointermove", trackCursor);
  document.addEventListener("pointerdown", trackCursor);

  function aimAtCursor() {
    sim.lobReach = null;
    if (!sim.overhead) {
      feedback.aimAt(0, 0);
      return;
    }
    if (!cursor.aims) {
      feedback.aimAt(null);
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const across = ((cursor.x - rect.left) / rect.width) * 2 - 1;
    const up = 1 - ((cursor.y - rect.top) / rect.height) * 2;
    feedback.aimAt(across, up);
    if (renderer.floorPoint(aimPoint, across, up, OVERHEAD_RULES.aimHeight)) {
      sim.aimAt(aimPoint[0], aimPoint[2]);
    }
    // A lobbed weapon comes down on the floor, so its distance is taken to the floor under the
    // cursor, along the way the frame faces.
    if (renderer.floorPoint(aimPoint, across, up, 0)) {
      const { x, y, angle } = state.player;
      sim.lobReach = Math.max(0, (aimPoint[0] - x) * Math.cos(angle) + (aimPoint[2] - y) * Math.sin(angle));
    }
  }

  // Mouse 1 or Space is down.
  let triggerHeld = false;

  // What Escape does on a screen that has somewhere to go back to: out of a menu page, off a
  // primed card, past a refit with nothing taken, back to the pause hold, or out of the pause.
  // Returns whether it did.
  function stepBack() {
    if (!state.running && MENU_OVERLAYS.includes(state.overlayMode)) {
      sim.showOverlay("start");
      return true;
    }
    if (state.pendingBuffChoice) {
      sim.chooseOfferedBuff(state.pendingBuffChoice, "card");
      return true;
    }
    if (state.awaitingBuffPick) {
      sim.skipBuffDraft();
      return true;
    }
    if (state.paused && (state.overlayMode === "wiki" || state.overlayMode === "settings")) {
      sim.showOverlay("pause");
      return true;
    }
    if (state.paused) {
      sim.resumeRun();
      return true;
    }
    return false;
  }

  // Escape, or a controller's back: heard as a step back when there was one to take.
  function goBack() {
    const went = stepBack();
    if (went) {
      sim.playSfx("uiBack");
    }
    return went;
  }

  function handleKeyDown(event) {
    // A key typed into the pause hold's code line is text, not a control.
    if (event.target instanceof HTMLInputElement) {
      return;
    }
    pad.giveUp();
    if (!event.repeat && !event.metaKey && !event.ctrlKey && !event.altKey) {
      sim.processCheatKey(event.key);
    }

    if (event.code === "Space" || event.code === "Tab") {
      event.preventDefault();
    }

    if (event.code === "Backquote") {
      debugNode.classList.toggle("hidden");
      return;
    }

    if (event.code === "Escape") {
      // Escape still held as a refit comes up is not a press on it.
      if (event.repeat && state.awaitingBuffPick) {
        return;
      }
      if (goBack()) {
        return;
      }
      if (state.running && !state.gameOver && !pointerLocked) {
        sim.pauseRun();
        return;
      }
    }

    if (ui.handleKey(event) || !state.running || state.paused) {
      return;
    }
    // Nothing reaches the frame while a boss's film plays (js/ui/film.js).
    if (sim.isFilmPlaying()) {
      event.preventDefault();
      return;
    }

    if (event.code === "Digit1") {
      sim.switchWeapon(sim.state.weaponInventory[0]);
    } else if (event.code === "Digit2") {
      sim.switchWeapon(sim.state.weaponInventory[1]);
    } else if (event.code === "Tab") {
      sim.cycleWeapons(1);
    } else if (event.code === "Space") {
      if (!event.repeat) {
        triggerHeld = true;
        sim.applyMouseTurn();
        sim.fireActiveWeapon();
      }
    } else if (event.code === "KeyC") {
      if (!event.repeat) {
        sim.switchView();
      }
    } else if (event.code === "KeyV") {
      sim.applyMouseTurn();
      sim.performMelee();
    } else if (event.code === "KeyR") {
      if (!event.repeat) {
        sim.callWave();
      }
    } else if (event.code === "KeyF" || event.code === "KeyG") {
      if (!event.repeat) {
        sim.applyMouseTurn();
        // Seen from overhead the key holds the grenade, which shows where it will land, and
        // letting the key go throws it.
        if (sim.overhead) {
          sim.holdGrenade(event.code === "KeyF" ? "frag" : "shock");
        } else {
          sim.throwGrenade(event.code === "KeyF" ? "frag" : "shock");
        }
      }
    } else {
      if (TURN_KEYS.includes(event.code)) {
        cursor.aims = false;
      }
      state.keys.add(event.code);
    }
  }

  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", (event) => {
    state.keys.delete(event.code);
    if (event.code === "Space") {
      triggerHeld = false;
    }
    if (event.code === "KeyF" || event.code === "KeyG") {
      sim.releaseGrenade();
    }
  });
  window.addEventListener("mouseup", (event) => {
    if (event.button === 0) {
      triggerHeld = false;
    }
  });
  // A mouse press counts as the gesture sound needs; a finger only counts once it lifts.
  window.addEventListener("pointerdown", () => audio.unlock(), { passive: true });
  window.addEventListener("pointerup", () => audio.unlock(), { passive: true });
  window.addEventListener("keydown", () => audio.unlock(), { capture: true });
  window.addEventListener("blur", () => {
    triggerHeld = false;
    sim.pauseRun("pointerlock");
  });
  // A phone sent to its home screen hides the page without ever blurring the window.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      sim.pauseRun("pointerlock");
    }
  });

  canvas.addEventListener("contextmenu", (event) => event.preventDefault());

  canvas.addEventListener("mousedown", (event) => {
    if (!state.running || state.paused || sim.isFilmPlaying()) {
      return;
    }
    sim.requestGameplayFocus();
    aimAtCursor();
    sim.applyMouseTurn();
    if (event.button === 2) {
      sim.performMelee();
    } else if (event.button === 0) {
      triggerHeld = true;
      sim.fireActiveWeapon();
    }
  });

  canvas.addEventListener(
    "wheel",
    (event) => {
      if (!state.running || state.paused || sim.isFilmPlaying()) {
        return;
      }
      event.preventDefault();
      sim.requestGameplayFocus();
      sim.cycleWeapons(event.deltaY > 0 ? 1 : -1);
    },
    { passive: false },
  );

  document.addEventListener("pointerlockchange", () => {
    const wasLocked = pointerLocked;
    pointerLocked = document.pointerLockElement === canvas;
    if (wasLocked && !pointerLocked && state.running && !state.paused && !state.gameOver && !sim.overhead) {
      sim.pauseRun("pointerlock");
    }
  });

  document.addEventListener("mousemove", (event) => {
    if (pointerLocked && state.running && !state.paused && !sim.isFilmPlaying()) {
      state.mouseDelta += event.movementX;
    }
  });

  // A katana cut that lands holds the world still for a moment as the blade arrives:
  // [seconds until the blade is there, seconds held], by cut number. In seconds, not frames
  // drawn: counted in frames, the fourth cut held 42 ms on a fast screen and 167 on a phone
  // saving power.
  const KATANA_STOP = [null, [1 / 60, 2 / 60], [3 / 60, 2 / 60], [4 / 60, 3 / 60], [6 / 60, 5 / 60]];
  const FRAG_STOP = 3 / 60;
  let hitStop = { wait: 0, hold: 0 };
  // The seconds of a frame the world moves through: all of it, less what a hit stop holds.
  function unheld(frameDt) {
    const before = Math.min(hitStop.wait, frameDt);
    hitStop.wait -= before;
    const held = Math.min(hitStop.hold, frameDt - before);
    hitStop.hold -= held;
    return frameDt - held;
  }
  sim.on("katanaCut", ({ number, hit }) => {
    if (hit) {
      hitStop = { wait: KATANA_STOP[number][0], hold: KATANA_STOP[number][1] };
    }
  });

  // So does a heavy kill: the lance's, or the fall of one of the large chassis to anything but
  // the shotgun. Never within `gap` seconds of the last, so that a crowd of them going down is
  // one beat and not a stutter. A hold keeps the shotgun's next shot waiting as long as it
  // lasts, and the owner wants the shotgun's rate exactly as it was: its kills hold nothing.
  const HEAVY_STOP = { hold: 0.05, gap: 1, chassis: ["brute", "bulwark", "ram"] };
  // The weapon of the last blow each hostile took. Kept by hostile: a module's blow on its
  // neighbours is told between a hostile's last blow and its fall.
  const blownBy = new WeakMap();
  let heavyAt = -Infinity;
  sim.on("enemyHit", ({ enemy, weaponId }) => {
    blownBy.set(enemy, weaponId);
  });
  sim.on("enemyKilled", ({ enemy }) => {
    const by = blownBy.get(enemy);
    const heavy = by !== "shotgun" && (by === "lance" || HEAVY_STOP.chassis.includes(enemy.type));
    if (heavy && state.time - heavyAt >= HEAVY_STOP.gap && hitStop.wait <= 0 && hitStop.hold <= 0) {
      heavyAt = state.time;
      hitStop = { wait: 0, hold: HEAVY_STOP.hold };
    }
  });
  sim.on("runReset", () => {
    heavyAt = -Infinity;
  });

  // A frag that kills holds the world for a moment too.
  sim.on("grenadeBurst", ({ grenade }) => {
    if (grenade.kills > 0) {
      hitStop = { wait: 0, hold: FRAG_STOP };
    }
  });

  let last = 0;
  let accumulator = 0;
  let smoothedMs = 16.7;
  let smoothedWork = 0;

  function tick(timestamp) {
    const began = performance.now();
    const elapsed = last ? timestamp - last : 16.7;
    last = timestamp;
    const frameDt = Math.min(elapsed / 1000, LONGEST_FRAME);

    audio.update(frameDt);
    touch.update();
    aimAtCursor();
    pad.update(frameDt);
    // The rifle keeps firing at its own rate while Mouse 1 or Space is held. The other weapons
    // fire once per press: each of their shots is a decision.
    if (triggerHeld && state.running && !state.paused && !sim.isFilmPlaying() && state.overlayMode === "hidden" && state.activeWeaponId === "rifle") {
      sim.applyMouseTurn();
      sim.fireActiveWeapon();
    }

    // What the rules count as seen is what the frame's own view shows (EDGE_RULES).
    sim.seenCone = sim.overhead ? EDGE_RULES.cone : renderer.eyeHalfAcross() + EDGE_RULES.margin;
    accumulator += unheld(frameDt);
    while (accumulator >= STEP) {
      scene.beforeStep();
      if (!sim.step()) {
        accumulator = 0;
        break;
      }
      accumulator -= STEP;
    }

    ui.update();
    death.update(frameDt);
    film.update(frameDt);
    const stats = scene.frame(frameDt, accumulator / STEP);

    smoothedMs += (elapsed - smoothedMs) * 0.05;
    // "script" is this page's own work in a frame. A frame far longer than its script is waiting
    // on the graphics chip or on the browser, not on the game's code.
    smoothedWork += (performance.now() - began - smoothedWork) * 0.05;
    if (!debugNode.classList.contains("hidden")) {
      debugNode.textContent =
        `${(1000 / smoothedMs).toFixed(0)} fps  ${smoothedMs.toFixed(1)} ms  script ${smoothedWork.toFixed(1)} ms\n` +
        `${stats.width}x${stats.height}  ${stats.drawCalls} draws  screen x${window.devicePixelRatio}\n` +
        `${renderer.worldParticles.count} particles  ${state.enemies.length} enemies\n` +
        `seed ${seed}  wave ${state.wave}  map ${state.mapWidth}x${state.mapHeight}\n${audioLine()}` +
        (sim.overhead ? `\n${overheadLine()}` : "");
    }
  }

  // What the levels have come to, for the readout: the surest way to tell on a phone whether a
  // bar reached what is heard.
  function audioLine() {
    const heard = audio.describe();
    return `audio ${heard.context}  music by ${heard.route} ${heard.music.toFixed(2)}  effects ${heard.effects.toFixed(2)}`;
  }

  // The overhead view's count for the readout: hits taken, and those whose attacker was off the
  // picture when its attack began, by hostile.
  function overheadLine() {
    const { hits, unseen, byType } = scene.overheadTally();
    const who = Object.entries(byType).map(([type, count]) => `${type} ${count}`).join(", ");
    return `overhead: ${hits} hits, ${unseen} begun off the picture${who ? ` (${who})` : ""}`;
  }

  function frame(timestamp) {
    tick(timestamp);
    requestAnimationFrame(frame);
  }

  RC.debug = { sim, renderer, scene, audio, feedback, settings, seed, tick };
  requestAnimationFrame(frame);
})();
