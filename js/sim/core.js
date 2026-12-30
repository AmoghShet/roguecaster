(function () {
  "use strict";
  const RC = globalThis.RC;
  const { STORAGE_KEYS, BASE_PLAYER_STATS, WAVE_HEAL, TUNING } = RC.data.constants;
  const { PERMANENT_UPGRADES } = RC.data.upgrades;
  // V3: a chassis may be one of V3's.
  const { getChassis, WAVE_COPY } = RC.data.v3;
  const { emptyRunBuffLoadout } = RC.data.modules;
  const { BANNERS, STATUS } = RC.data.copy;
  const { clamp } = RC.core.math;

  // v1's "blocked" test is per tick (moved < 0.012), so the rules only hold at this rate.
  const STEP = 1 / 60;

  // Every v1 rule function lives on this object under its v1 name: v1 `foo(a)` is `sim.foo(a)`,
  // v1 `state.x` is `sim.state.x`. The other sim files add their methods to it.
  const proto = {};

  function loadSavedUpgrades(storage) {
    let parsed = {};
    try {
      parsed = JSON.parse(storage.getItem(STORAGE_KEYS.upgrades) || "{}");
    } catch {
      parsed = {};
    }
    return Object.fromEntries(
      Object.entries(PERMANENT_UPGRADES).map(([id, definition]) => [
        id,
        clamp(Number(parsed[id]) || 0, 0, definition.costs.length),
      ]),
    );
  }

  function createState(storage) {
    return {
      running: false,
      paused: false,
      gameOver: false,
      awaitingBuffPick: false,
      overlayMode: "start",
      keys: new Set(),
      mouseDelta: 0,
      stick: { move: 0, strafe: 0 },
      time: 0,
      wave: 0,
      score: 0,
      kills: 0,
      bestScore: Number(storage.getItem(STORAGE_KEYS.best) || 0),
      deepestWave: Number(storage.getItem(STORAGE_KEYS.deepestWave) || 0),
      bankedPoints: Number(storage.getItem(STORAGE_KEYS.bankedPoints) || 0),
      persistentUpgrades: loadSavedUpgrades(storage),
      map: RC.core.grid.createGrid(1, 1),
      mapWidth: 0,
      mapHeight: 0,
      arenaStages: [],
      arenaStageIndex: 0,
      arenaOriginX: 0,
      arenaOriginY: 0,
      floorCells: [],
      secretRoutes: [],
      openedSecretRouteIds: new Set(),
      flowField: [],
      flowTimer: 0,
      enemies: [],
      pickups: [],
      projectiles: [],
      hazards: [],
      groundEffects: [],
      relayLinks: [],
      waveDelay: 0,
      runBuffs: emptyRunBuffLoadout(),
      intermissionChoices: [],
      pendingBuffChoice: null,
      cheatBuffer: "",
      weaponInventory: ["rifle"],
      activeWeaponId: "rifle",
      weaponSwapTimer: 0,
      seenEnemyTypes: new Set(),
      nextEntityId: 1,
      player: {
        x: 1.5,
        y: 1.5,
        angle: 0,
        maxHealth: BASE_PLAYER_STATS.maxHealth,
        health: BASE_PLAYER_STATS.maxHealth,
        moveSpeed: BASE_PLAYER_STATS.moveSpeed,
        damage: BASE_PLAYER_STATS.damage,
        fireRate: BASE_PLAYER_STATS.fireRate,
        spread: BASE_PLAYER_STATS.spread,
        damageReduction: 0,
        regenRate: BASE_PLAYER_STATS.regenRate,
        regenDelay: BASE_PLAYER_STATS.regenDelay,
        killHeal: 0,
        pickupDropChance: BASE_PLAYER_STATS.pickupDropChance,
        bonusBankPoints: BASE_PLAYER_STATS.bonusBankPoints,
        threatBudgetMultiplier: BASE_PLAYER_STATS.threatBudgetMultiplier,
        telegraphScale: BASE_PLAYER_STATS.telegraphScale,
        pierceCount: BASE_PLAYER_STATS.pierceCount,
        eliteMarkIntensity: BASE_PLAYER_STATS.eliteMarkIntensity,
        aimAssist: BASE_PLAYER_STATS.aimAssist,
        lastDamageAt: -999,
        lastShotAt: -999,
        fireCooldown: 0,
        meleeCooldown: 0,
        stepAccumulator: 0,
      },
      activePowerups: [],
    };
  }

  function createSim({ seed, storage }) {
    if (!storage) {
      throw new Error("createSim needs a storage object with getItem and setItem.");
    }
    const sim = Object.create(proto);
    sim.rng = RC.core.createRng(seed);
    sim.storage = storage;
    sim.listeners = new Map();
    sim.state = createState(storage);
    // The player's turn sensitivity (a setting, so the page that owns the settings keeps it
    // current). Every turn made by hand is scaled by it: sim/player.js pendingTurn.
    sim.turnScale = 1;
    sim.seenCone = RC.data.v3.EDGE_RULES.cone;
    // Whether the descent is seen from overhead (a code: OVERHEAD_RULES in data/v3.js). It
    // changes what the keys and the stick mean by "forward": sim/player.js.
    sim.overhead = false;
    // Seen from overhead with a cursor to aim by: how far off the cursor is, in cells, which is
    // where a lobbed weapon lands (getLobReach). Null with no cursor, and in the frame's own view.
    sim.lobReach = null;
    sim.v3 = RC.sim.createV3(seed, storage);
    // V3's rule files listen to the sim's own events (a wave starting, a kill) instead of
    // being called from inside v1's functions. Each registers how here.
    for (const wire of RC.sim.wiring) {
      wire(sim);
    }
    sim.recomputePlayerStats();
    return sim;
  }

  proto.on = function (name, handler) {
    if (!this.listeners.has(name)) {
      this.listeners.set(name, []);
    }
    this.listeners.get(name).push(handler);
  };

  proto.emit = function (name, payload) {
    const handlers = this.listeners.get(name);
    if (!handlers) {
      return;
    }
    for (const handler of handlers) {
      handler(payload);
    }
  };

  proto.random = function () {
    return this.rng.next();
  };
  proto.rand = function (min, max) {
    return this.rng.range(min, max);
  };
  proto.randInt = function (min, max) {
    return this.rng.int(min, max);
  };
  proto.pick = function (list) {
    return this.rng.pick(list);
  };
  proto.shuffle = function (list) {
    return this.rng.shuffle(list);
  };

  // For values that only shape presentation (sound pitch, number drift). Never use it for rules:
  // it is not seeded.
  proto.fxRand = function (min, max) {
    return min + Math.random() * (max - min);
  };

  // source: anything with x and y (an enemy, a point). The event carries a copy, never the entity.
  proto.playSfx = function (soundId, options = {}, source = null) {
    this.emit("sfx", { soundId, options, source: source ? { x: source.x, y: source.y } : null });
  };
  // A menu's answer to a press. V3 has a sound for each kind of answer (data/v3.js SOUNDS); v1
  // has one click for all of them.
  proto.playMenuSfx = function (soundId) {
    this.playSfx(this.v3.classic ? "moduleSelect" : soundId);
  };
  proto.showBanner = function (text) {
    this.emit("banner", { text });
  };
  proto.updateStatus = function (text) {
    this.emit("status", { text });
  };
  proto.createBurst = function (x, y, color, count = 8) {
    this.emit("burst", { x, y, color, count });
  };
  proto.addShotTrace = function (x, y, options = {}) {
    this.emit("shotTrace", { x, y, options });
  };
  proto.addDamageNumber = function (x, y, amount, options = {}) {
    if (!Number.isFinite(amount) || amount <= 0) {
      return;
    }
    this.emit("damageNumber", { x, y, amount: Math.max(1, Math.round(amount)), options });
  };
  proto.showOverlay = function (mode) {
    this.state.overlayMode = mode;
    this.emit("overlay", { mode });
  };
  proto.hideOverlay = function () {
    this.state.overlayMode = "hidden";
    this.emit("overlay", { mode: "hidden" });
  };
  proto.requestGameplayFocus = function () {
    this.emit("pointer", { lock: true });
  };
  proto.exitPointerLock = function () {
    this.emit("pointer", { lock: false });
  };

  proto.saveMetaProgress = function () {
    this.storage.setItem(STORAGE_KEYS.bankedPoints, String(this.state.bankedPoints));
    this.storage.setItem(STORAGE_KEYS.upgrades, JSON.stringify(this.state.persistentUpgrades));
  };

  // v1 only wrote the best score on death, so leaving through the menu or restarting lost it.
  proto.saveBestScore = function () {
    const state = this.state;
    // V3: a descent a test code has touched sets no record.
    if (state.overridden) {
      return;
    }
    // V3: a descent seen from overhead sets that view's best, not this one.
    if (state.viewed === "overhead") {
      this.saveOverheadScore();
      return;
    }
    state.bestScore = Math.max(state.bestScore, state.score);
    this.storage.setItem(STORAGE_KEYS.best, String(state.bestScore));
  };

  function resetRunState(state) {
    state.paused = false;
    state.awaitingBuffPick = false;
    state.wave = 0;
    state.score = 0;
    state.kills = 0;
    state.activePowerups = [];
    state.runBuffs = emptyRunBuffLoadout();
    state.intermissionChoices = [];
    state.pendingBuffChoice = null;
    state.cheatBuffer = "";
    state.weaponInventory = ["rifle"];
    state.activeWeaponId = "rifle";
    state.weaponSwapTimer = 0;
    state.enemies = [];
    state.pickups = [];
    state.projectiles = [];
    state.hazards = [];
    state.groundEffects = [];
    state.relayLinks = [];
    state.waveDelay = 0;
    state.player.fireCooldown = 0;
    state.player.meleeCooldown = 0;
    state.player.stepAccumulator = 0;
    state.player.lastShotAt = -999;
    state.player.lastDamageAt = -999;
  }

  proto.beginRun = function () {
    const state = this.state;
    if (state.running) {
      this.saveBestScore();
    }
    resetRunState(state);
    state.running = true;
    state.gameOver = false;
    state.time = 0;
    state.seenEnemyTypes = new Set();
    state.lastHurt = null;
    state.keys.clear();
    state.mouseDelta = 0;
    this.emit("runReset", {});
    this.setupRunArena();
    this.recomputePlayerStats();
    state.player.health = state.player.maxHealth;
    this.emit("music", { action: "runStart" });
    this.hideOverlay();
    this.emit("runBegan", {});
    // V3: a descent begun past wave 1 opens with refits, not with a wave (sim/starts.js).
    if (this.beginDeep()) {
      return;
    }
    this.nextWave();
    this.requestGameplayFocus();
  };

  proto.nextWave = function () {
    const state = this.state;
    state.wave += 1;
    // V3: a descent a test code has touched sets no record.
    if (state.wave > state.deepestWave && !state.overridden) {
      state.deepestWave = state.wave;
      this.storage.setItem(STORAGE_KEYS.deepestWave, String(state.deepestWave));
    }
    // V3: and the deepest wave of the view it is seen in.
    this.noteViewWave();
    state.player.health = Math.min(state.player.maxHealth, state.player.health + WAVE_HEAL);
    const expandedStage = state.wave > 1 ? this.expandArena() : null;
    // V3: the wave's cache is marked, and from its wave the Relay holds the wave back while the
    // frame musters (sim/muster.js): castWave is then called when the muster ends.
    this.markCache();
    // V3: a capstone's wave is the boss and nothing else, and begins when the frame walks in to
    // it (sim/bosses.js).
    if (this.awaitBoss()) {
      return;
    }
    if (this.beginMuster(expandedStage)) {
      return;
    }
    this.castWave(expandedStage);
  };

  // The rest of v1's nextWave: the wave is drawn up and announced.
  proto.castWave = function (expandedStage) {
    const state = this.state;
    const { budget, elites } = this.spawnWaveContent();
    const firstContactTypes = [...new Set(state.enemies.map((enemy) => enemy.type))].filter((type) => {
      if (state.seenEnemyTypes.has(type)) {
        return false;
      }
      state.seenEnemyTypes.add(type);
      // V3: a chassis is a first sighting once to a save. v1 forgets what it met with each run.
      return this.v3.classic || this.tell(`sighted:${type}`);
    });
    this.rebuildFlowField();
    this.showBanner(
      firstContactTypes.length
        ? BANNERS.waveNewHostile(state.wave)
        : // V3: a wave cast in a formation is announced by it.
          this.getFormationBanner() ||
          (elites.length ? BANNERS.waveElite(state.wave) : BANNERS.waveDefault(state.wave)),
    );
    const eliteEntries = elites.map((enemy) => ({
      eliteLabel: enemy.eliteLabel,
      typeLabel: getChassis(enemy.type).label,
    }));
    const contactLabels = firstContactTypes.map((type) => getChassis(type).label);
    // V3: what stands on the floor, and none of v1's tuning figures (WAVE_COPY).
    if (!this.v3.classic) {
      this.updateStatus(WAVE_COPY.cast(state.wave, state.enemies.length, Boolean(expandedStage), STATUS.eliteSummary(eliteEntries), STATUS.firstContactSummary(contactLabels)));
    } else {
      this.updateStatus(
        state.wave === 1
          ? STATUS.firstWave(state.enemies.length, budget, eliteEntries, contactLabels)
          : STATUS.waveLive(state.wave, budget, expandedStage, eliteEntries, contactLabels),
      );
    }
    this.emit("waveStarted", { wave: state.wave });
  };

  proto.endRun = function () {
    const state = this.state;
    state.running = false;
    state.paused = false;
    state.awaitingBuffPick = false;
    state.gameOver = true;
    this.emit("music", { action: "pause" });
    this.saveBestScore();
    this.emit("runEnded", {});
    this.showOverlay("gameover");
    this.exitPointerLock();
  };

  proto.pauseRun = function (source = "manual") {
    const state = this.state;
    if (!state.running || state.paused || state.gameOver || state.awaitingBuffPick) {
      return;
    }
    state.paused = true;
    this.emit("music", { action: "pause" });
    state.keys.clear();
    state.mouseDelta = 0;
    this.showOverlay("pause");
    if (source !== "pointerlock") {
      this.exitPointerLock();
    }
  };

  proto.resumeRun = function () {
    const state = this.state;
    if (!state.running || !state.paused || state.gameOver || state.awaitingBuffPick) {
      return;
    }
    state.paused = false;
    this.emit("music", { action: "resume" });
    this.hideOverlay();
    this.updateStatus(STATUS.resumed(state.wave));
    this.requestGameplayFocus();
  };

  proto.returnToMainMenu = function () {
    const state = this.state;
    if (state.running) {
      this.saveBestScore();
    }
    resetRunState(state);
    state.running = false;
    state.gameOver = false;
    state.arenaStages = [];
    state.arenaStageIndex = 0;
    state.arenaOriginX = 0;
    state.arenaOriginY = 0;
    state.secretRoutes = [];
    state.openedSecretRouteIds = new Set();
    state.player.health = BASE_PLAYER_STATS.maxHealth;
    this.recomputePlayerStats();
    state.player.health = state.player.maxHealth;
    this.emit("runReset", {});
    this.emit("music", { action: "menu" });
    this.updateStatus(STATUS.menuReturn);
    this.showOverlay("start");
    this.exitPointerLock();
  };

  // v1 update(): the order is part of the rules.
  proto.update = function (dt) {
    const state = this.state;
    state.time += dt;
    this.applyPowerups();
    this.updatePlayer(dt);
    if (state.flowTimer <= 0) {
      this.rebuildFlowField();
    } else {
      state.flowTimer -= dt;
    }
    this.updateEnemies(dt);
    this.updateHazards(dt);
    this.updateGroundEffects(dt);
    this.updateProjectiles(dt);
    this.updatePickups(dt);
    this.emit("tick", { dt });
    this.updateWaveState(dt);
    // v1's HUD sorted this list in place every frame. Field-tool effects are applied in list
    // order, so the order decides the last bit of move speed when two tools are live.
    state.activePowerups.sort((a, b) => a.expiresAt - b.expiresAt);
  };

  proto.step = function () {
    // V3: the sim is held while a boss's film plays.
    if (this.state.running && !this.state.paused && !this.isFilmPlaying()) {
      this.update(STEP);
      return true;
    }
    return false;
  };

  RC.sim.proto = proto;
  RC.sim.wiring = [];
  RC.sim.STEP = STEP;
  RC.sim.createSim = createSim;
  RC.sim.TUNING = TUNING;
})();
