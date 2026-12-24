(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { V3_SAVE_KEY, V3_SAVE_VERSION, LICENCES, DISTRICTS, TWISTS, WAGERS, ARMAMENTS, SEALS, INTRO_COPY, INTRO_RULES, CHEAT_CYCLE } = RC.data.v3;
  const { STORAGE_KEYS } = RC.data.constants;

  // Mixed into the run's seed so V3's stream is not the main one a few draws along.
  const STREAM_SALT = 0x9e3779b9;
  const GROWTH_SALT = 0x85ebca6b;
  const FORMATION_SALT = 0xc2b2ae35;
  const CACHE_SALT = 0x27d4eb2f;
  const SUPPLY_SALT = 0x165667b1;

  function emptySave() {
    return {
      version: V3_SAVE_VERSION, licences: {}, disabled: {}, records: {}, told: {}, seal: 0, startWeapon: "rifle", startWave: 1,
      bests: { eye: { wave: 0 }, overhead: { score: 0, wave: 0 } },
    };
  }

  // The bests of each view (sim/views.js). First person's best score is v1's own entry. Its
  // deepest wave, where a save has none yet, is the deepest wave so far: every descent before
  // there were two views was first person.
  function readBests(saved, storage) {
    return {
      eye: { wave: saved?.eye?.wave ?? Number(storage.getItem(STORAGE_KEYS.deepestWave) || 0) },
      overhead: { score: saved?.overhead?.score ?? 0, wave: saved?.overhead?.wave ?? 0 },
    };
  }

  // A save that cannot be read is treated as a new one, as v1 does with its own entries.
  function readSave(storage) {
    let parsed;
    try {
      parsed = JSON.parse(storage.getItem(V3_SAVE_KEY) || "null");
    } catch {
      return { ...emptySave(), bests: readBests(null, storage) };
    }
    if (!parsed || parsed.version !== V3_SAVE_VERSION) {
      return { ...emptySave(), bests: readBests(null, storage) };
    }
    return {
      version: V3_SAVE_VERSION,
      licences: { ...parsed.licences },
      disabled: { ...parsed.disabled },
      records: { ...parsed.records },
      told: { ...parsed.told },
      seal: parsed.seal || 0,
      startWeapon: parsed.startWeapon || "rifle",
      startWave: parsed.startWave || 1,
      bests: readBests(parsed.bests, storage),
    };
  }

  // A save from before the Settings page may carry the music switch that page replaced.
  function readOldMusicSwitch(storage) {
    try {
      return JSON.parse(storage.getItem(V3_SAVE_KEY) || "null")?.musicOff === true;
    } catch {
      return false;
    }
  }

  // Everything V3 keeps beside v1's state: what the player owns and has met (saved), ids for V3's
  // own things (so v1's id counter never moves on their account), and a second random stream. V3 draws only from this stream, so the main one stays in step with v1 and a
  // seeded run's base events do not move when V3 content is added.
  function createV3(seed, storage) {
    return {
      rng: RC.core.createRng((seed ^ STREAM_SALT) >>> 0),
      // Annexes draw from a stream of their own, so the ground a seed grows does not depend on
      // what else the run has drawn.
      growthRng: RC.core.createRng((seed ^ GROWTH_SALT) >>> 0),
      // Formations too: which one a wave is cast in does not depend on what else was drawn.
      formationRng: RC.core.createRng((seed ^ FORMATION_SALT) >>> 0),
      cacheRng: RC.core.createRng((seed ^ CACHE_SALT) >>> 0),
      // And which hostiles carry a field tool, and which tool (sim/supplies.js).
      supplyRng: RC.core.createRng((seed ^ SUPPLY_SALT) >>> 0),
      save: readSave(storage),
      oldMusicOff: readOldMusicSwitch(storage),
      nextId: 1,
      // The v1 comparison tests turn this on: V2 as it was. No districts, no warning before a wave
      // arrives, no daze when a Relay dies.
      classic: false,
      // Whether the descent being begun is the demo (sim/formations.js beginDemo).
      demo: false,
      // Seconds the Relay takes to cast a wave in. Tests of other things set it to 0, and then
      // there is no muster before a wave either (sim/muster.js).
      castIn: RC.data.v3.ARRIVAL_RULES.castIn,
    };
  }

  function licence(id) {
    const definition = LICENCES[id];
    if (!definition) {
      throw new Error(`Unknown licence "${id}".`);
    }
    return definition;
  }

  proto.saveV3 = function () {
    this.storage.setItem(V3_SAVE_KEY, JSON.stringify(this.v3.save));
  };

  // Whether this save had its music switched off before there were settings. Asked once, by
  // the page as it sets its settings up: the answer becomes Music at zero there, and the old
  // switch is gone from the save from then on.
  proto.takeOldMusicSwitch = function () {
    const off = this.v3.oldMusicOff;
    this.v3.oldMusicOff = false;
    if (off) {
      this.saveV3();
    }
    return off;
  };

  // Whether the save has bought the licence.
  proto.ownsLicence = function (id) {
    licence(id);
    return this.v3.save.licences[id] === true;
  };

  // Whether the licence is in force: bought, and not switched off in the Foundry. This is what
  // the game asks; only buying asks ownsLicence.
  proto.hasLicence = function (id) {
    return this.ownsLicence(id) && this.v3.save.disabled[id] !== true;
  };

  // Switches a bought licence off or on, between descents. Returns whether anything changed.
  proto.setLicenceEnabled = function (id, enabled) {
    if (this.state.running || !this.ownsLicence(id) || this.hasLicence(id) === enabled) {
      return false;
    }
    if (enabled) {
      delete this.v3.save.disabled[id];
    } else {
      this.v3.save.disabled[id] = true;
    }
    this.saveV3();
    return true;
  };

  // Calibrations (v1's permanent upgrades) can be switched off in the Foundry as licences can.
  // Off, a calibration counts as level 0 for everything it does, and stays bought at its level.
  // The switch is kept in the save's `disabled`, as "calibration:<id>".
  function calibrationKey(id) {
    if (!RC.data.upgrades.PERMANENT_UPGRADES[id]) {
      throw new Error(`Unknown calibration "${id}".`);
    }
    return `calibration:${id}`;
  }

  proto.isCalibrationOn = function (id) {
    return this.v3.save.disabled[calibrationKey(id)] !== true;
  };

  // The level a calibration counts for: the level bought, or 0 while it is switched off.
  proto.getUpgradeLevelInForce = function (id) {
    const level = this.state.persistentUpgrades[id] || 0;
    return this.v3.classic || this.isCalibrationOn(id) ? level : 0;
  };

  proto.getUpgradesInForce = function () {
    return Object.fromEntries(Object.keys(RC.data.upgrades.PERMANENT_UPGRADES).map((id) => [id, this.getUpgradeLevelInForce(id)]));
  };

  // Switches a bought calibration off or on, between descents. Returns whether anything changed.
  proto.setCalibrationEnabled = function (id, enabled) {
    const key = calibrationKey(id);
    if (this.state.running || !((this.state.persistentUpgrades[id] || 0) > 0) || this.isCalibrationOn(id) === enabled) {
      return false;
    }
    if (enabled) {
      delete this.v3.save.disabled[key];
    } else {
      this.v3.save.disabled[key] = true;
    }
    this.saveV3();
    this.recomputePlayerStats();
    return true;
  };

  // The wave a descent must first have reached before this licence can be bought, or null.
  proto.getLicenceWave = function (id) {
    const { fromWave } = licence(id);
    return fromWave && this.state.deepestWave < fromWave ? fromWave : null;
  };

  // The licence this one cannot be bought without and the save does not hold, or null.
  proto.getLicenceNeed = function (id) {
    const { needs } = licence(id);
    return needs && !this.ownsLicence(needs) ? needs : null;
  };

  // Returns whether the licence was bought.
  proto.buyLicence = function (id) {
    const { cost } = licence(id);
    const state = this.state;
    if (this.ownsLicence(id) || this.getLicenceNeed(id) || this.getLicenceWave(id) || state.bankedPoints < cost) {
      return false;
    }
    state.bankedPoints -= cost;
    this.v3.save.licences[id] = true;
    this.saveMetaProgress();
    this.saveV3();
    return true;
  };

  proto.isTold = function (id) {
    return this.v3.save.told[id] === true;
  };

  // Notes that the player has been told something. Returns whether this was the first time.
  proto.tell = function (id) {
    if (this.isTold(id)) {
      return false;
    }
    this.v3.save.told[id] = true;
    this.saveV3();
    return true;
  };

  // The "tutorial" test code: nothing has been explained yet.
  proto.forgetTold = function () {
    this.v3.save.told = {};
    this.saveV3();
  };

  // Whether to point the player at the Foundry: a save that has bought nothing, has not yet been
  // shown the Foundry, and holds the marks for the licence it is introduced with.
  proto.isFoundryDue = function () {
    const state = this.state;
    const bought = Object.keys(this.v3.save.licences).length > 0 || Object.values(state.persistentUpgrades).some((level) => level > 0);
    return !this.v3.classic && !bought && !this.isTold("foundry") && state.bankedPoints >= LICENCES[INTRO_RULES.licence].cost;
  };

  proto.hasRecord = function (id) {
    return this.v3.save.records[id] === true;
  };

  // Notes that the player has met something. Returns whether this was the first time.
  proto.record = function (id) {
    if (this.hasRecord(id)) {
      return false;
    }
    this.v3.save.records[id] = true;
    this.saveV3();
    if (this.state.running) {
      this.state.newRecords.push(id);
    }
    return true;
  };

  // Every record there is to meet.
  function allRecords() {
    return [
      ...DISTRICTS.filter((district) => district.wave).map((district) => `district:${district.id}`),
      ...Object.keys(TWISTS).map((id) => `twist:${id}`),
      ...Object.keys(RC.data.v3.FORMATIONS).map((id) => `formation:${id}`),
      ...Object.keys(WAGERS).map((id) => `wager:${id}`),
      ...Object.keys(ARMAMENTS).map((id) => `weapon:${id}`),
      ...SEALS.map((_, index) => `seal:${index + 1}`),
      ...Object.keys(RC.data.v3.GRENADES).map((id) => `grenade:${id}`),
      ...Object.keys(RC.data.v3.HOSTILES).map((id) => `hostile:${id}`),
      ...Object.keys(RC.data.v3.ELITES).map((id) => `elite:${id}`),
    ];
  }

  // The "unlockall" test code: everything the Foundry sells is owned, every seal is broken open
  // and every Archive card is filled in. Marks are left as they are.
  proto.unlockEverything = function () {
    const { persistentUpgrades } = this.state;
    for (const [id, upgrade] of Object.entries(RC.data.upgrades.PERMANENT_UPGRADES)) {
      persistentUpgrades[id] = upgrade.costs.length;
    }
    for (const id of Object.keys(LICENCES)) {
      this.v3.save.licences[id] = true;
    }
    this.v3.save.disabled = {};
    for (const id of allRecords()) {
      this.v3.save.records[id] = true;
    }
    this.saveMetaProgress();
    this.saveV3();
    this.recomputePlayerStats();
  };

  // The "resetall" test code: the save as a new player has it. Marks, calibrations, licences,
  // seals, records, the best score and the deepest wave all go. The run under way carries on.
  proto.resetEverything = function () {
    const state = this.state;
    state.bankedPoints = 0;
    for (const id of Object.keys(RC.data.upgrades.PERMANENT_UPGRADES)) {
      state.persistentUpgrades[id] = 0;
    }
    state.bestScore = 0;
    state.deepestWave = 0;
    this.storage.setItem(STORAGE_KEYS.best, "0");
    this.storage.setItem(STORAGE_KEYS.deepestWave, "0");
    this.v3.save = emptySave();
    state.newRecords = [];
    this.saveMetaProgress();
    this.saveV3();
    this.recomputePlayerStats();
    // The licence for the overhead view goes with the rest, and the view with it.
    state.viewSwitch = null;
    this.setOverhead(false);
  };

  // Called by openIntermission once a wave is cleared and v1's three offers are drawn: wagers and
  // twists settle and plan for the next wave. Returns the screen to show.
  proto.v3WaveCleared = function () {
    // An arrival's refits before its last have no wave between them: no wager, no directive.
    if (this.state.arrival.refits > 1) {
      this.offerArmament();
      return "intermission";
    }
    this.settleCache();
    this.settleRefit();
    this.payBoss();
    this.offerArmament();
    const screen = this.planDirective() ? "directive" : "intermission";
    this.planFormation(this.state.wave + 1);
    this.offerIntercept();
    this.settleScreenNotes();
    return screen;
  };

  // Called from recomputePlayerStats, after modules and field tools.
  proto.applyV3Stats = function (stats) {
    this.applyTwistStats(stats);
    this.applyWagerStats(stats);
    this.applySealStats(stats);
    this.applyModuleStats(stats);
    if (this.state.rapidFire) {
      stats.fireRate *= CHEAT_CYCLE;
    }
  };

  // state.newRecords: what the run under way has met for the first time, in order.
  // state.invincible: the "ironframe" test code is on; damagePlayer does nothing while it is.
  // state.rapidFire: the "rapidfire" test code is on.
  // state.fullPlot: the "nofog" test code is on; the chart then counts every cell as charted.
  // state.overridden: a test code has been typed into this descent, or began it, or it is seen
  // from overhead without the licence for that (sim/views.js). Such a descent sets no best
  // score and no deepest wave, so codes cannot open what those open.
  RC.sim.wiring.push((sim) => {
    sim.state.newRecords = [];
    sim.state.invincible = false;
    sim.state.rapidFire = false;
    sim.state.fullPlot = false;
    sim.state.overridden = false;
    sim.on("runReset", () => {
      sim.state.newRecords = [];
      sim.state.invincible = false;
      sim.state.rapidFire = false;
      sim.state.fullPlot = false;
      sim.state.overridden = false;
    });
    // The first time a save that has bought nothing holds the marks for a licence, it is told so.
    sim.on("enemyKilled", () => {
      if (sim.isFoundryDue() && sim.tell("marks")) {
        sim.updateStatus(INTRO_COPY.earned);
      }
    });
  });

  RC.sim.createV3 = createV3;
})();
