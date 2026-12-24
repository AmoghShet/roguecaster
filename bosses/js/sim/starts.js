(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { START_RULES, STARTS } = RC.data.v3;

  // Entries (V3, START_RULES): the wave a descent begins at. Wave 1 is always there; each of
  // STARTS is bought in the Foundry once the save has reached far enough past it, and the one
  // set is kept in the save's `startWave`.
  // state.arrival: a descent begun past wave 1 opens with refits, one after another.
  //   refits   how many are still to be closed before its first wave, 0 once it is fighting
  //   of       how many it opened with
  //   from     the wave the descent began at: nothing before it was fought
  // sim.v3.startAt: the wave the "warp" test code is beginning a descent at, or null.
  function createArrival() {
    return { refits: 0, of: 0, from: 1 };
  }

  function entry(wave) {
    const found = STARTS.find((start) => start.wave === wave);
    if (!found) {
      throw new Error(`There is no entry at wave ${wave}.`);
    }
    return found;
  }

  // Whether the save has come far enough to buy the entry.
  proto.isStartOpen = function (wave) {
    return wave === 1 || this.state.deepestWave >= entry(wave).wave + START_RULES.lead;
  };

  proto.ownsStart = function (wave) {
    return wave === 1 || this.ownsLicence(entry(wave).licence);
  };

  // Returns whether the entry was bought.
  proto.buyStart = function (wave) {
    return this.isStartOpen(wave) && this.buyLicence(entry(wave).licence);
  };

  // Sets the wave later descents begin at. Returns whether it was set.
  proto.setStartWave = function (wave) {
    if (this.state.running || !this.ownsStart(wave) || this.v3.save.startWave === wave) {
      return false;
    }
    this.v3.save.startWave = wave;
    this.saveV3();
    return true;
  };

  // The wave the descent being begun starts at.
  proto.getStartWave = function () {
    return this.v3.startAt ?? this.v3.save.startWave;
  };

  // The "warp" test code: begins a descent at any wave, whatever the save holds.
  proto.beginRunAt = function (wave) {
    if (!Number.isInteger(wave) || wave < 1) {
      throw new Error(`A descent cannot begin at wave "${wave}".`);
    }
    this.v3.startAt = wave;
    this.beginRun();
    this.v3.startAt = null;
  };

  // Called by beginRun in place of drawing up wave 1. Past wave 1, the waves before the entry
  // are passed unfought, the ground taking the stage of each in turn as it would have, and the
  // first of the arrival's refits is opened. Returns whether the descent began that way.
  proto.beginDeep = function () {
    const state = this.state;
    const wave = this.getStartWave();
    if (this.v3.classic || wave === 1) {
      return false;
    }
    state.arrival.from = wave;
    while (state.wave + 1 < wave) {
      state.wave += 1;
      if (state.wave > 1) {
        this.expandArena();
      }
    }
    state.arrival = { refits: START_RULES.refits, of: START_RULES.refits, from: wave };
    this.openIntermission();
    return true;
  };

  // Called as a refit closes, before the next wave is drawn up. Returns whether another of an
  // arrival's refits was opened instead.
  proto.openNextArrivalRefit = function () {
    const { arrival } = this.state;
    if (arrival.refits === 0) {
      return false;
    }
    arrival.refits -= 1;
    if (arrival.refits === 0) {
      return false;
    }
    this.openIntermission();
    return true;
  };

  RC.sim.wiring.push((sim) => {
    sim.v3.startAt = null;
    sim.state.arrival = createArrival();
    sim.on("runReset", () => {
      sim.state.arrival = createArrival();
    });
    // The first time a run comes far enough to open an entry, the player is told there is one:
    // as the wave that opens it arrives, which for a capstone's wave is when its gate opens.
    const tellEntry = () => {
      if (STARTS.some((start) => start.wave + START_RULES.lead === sim.state.wave) && !sim.state.overridden && sim.firstTime("entry")) {
        sim.emit("firstNote", { id: "entry" });
      }
    };
    sim.on("waveStarted", tellEntry);
    sim.on("bossAwaits", tellEntry);
  });
})();
