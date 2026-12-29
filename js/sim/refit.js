(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { MODULE_VARIANTS, getRunBuffDisplayName } = RC.data.modules;
  const { RUN_BUFF_LANES } = RC.data.constants;
  const { WAGER_RULES, WAGERS, TEMPER_RULES, REFIT_COPY } = RC.data.v3;

  // What V3 adds to the refit: wagers and tempering. state.refit:
  //   offer        the wager on the table at this refit (an id), or null
  //   accepted     whether the player has taken it
  //   live         the wager riding on the wave being fought, or null
  //   fell         whether health dropped under a live Double Or Nothing's floor
  //   result       how the last wave's wager came out: { id, won, marks } or null
  //   offeredAt    the wave after which a wager was last offered
  //   marksAtStart banked marks when the run began
  //   temperOpen   whether a seated module may be tempered at this refit
  //   tempersUsed  temperings done this run
  //   freeTemper   whether this refit's tempering is a hidden boss's pay
  function createRefitState(marks) {
    return {
      offer: null, accepted: false, live: null, fell: false, result: null, offeredAt: -9,
      marksAtStart: marks, temperOpen: false, tempersUsed: 0, freeTemper: false,
    };
  }

  function canTemper(entry) {
    return Boolean(entry) && (entry.temper || 0) < TEMPER_RULES.maxLevel;
  }

  function settleWager(sim) {
    const state = sim.state;
    const refit = state.refit;
    refit.result = null;
    if (refit.live === "doubleOrNothing") {
      const earned = state.bankedPoints - refit.marksAtStart;
      const marks = refit.fell ? Math.floor(earned / 2) : earned;
      state.bankedPoints += refit.fell ? -marks : marks;
      sim.saveMetaProgress();
      refit.result = { id: refit.live, won: !refit.fell, marks };
    } else if (refit.live === "overpressure") {
      const overclocked = MODULE_VARIANTS.find((variant) => variant.id === "overclocked");
      for (const offer of state.intermissionChoices) {
        if (offer.kind === "module") {
          offer.powerScale = overclocked.scale;
          offer.variantId = overclocked.id;
          offer.variantLabel = overclocked.label;
        }
      }
      refit.result = { id: refit.live, won: true, marks: 0 };
    }
    refit.live = null;
    refit.fell = false;
  }

  // Called when a wave has been cleared, after v1 has drawn its offers: the wave's wager is
  // settled, and this refit's own wager and tempering are decided.
  proto.settleRefit = function () {
    const state = this.state;
    const refit = state.refit;
    settleWager(this);
    refit.accepted = false;
    refit.offer = null;
    // No wager is laid on a capstone's wave (sim/bosses.js), as no directive is.
    const due = state.wave + 1 >= WAGER_RULES.firstWave && state.wave - refit.offeredAt > 1 && !this.capstoneAt(state.wave + 1);
    if (this.hasLicence("wagers") && due && this.v3.rng.next() < WAGER_RULES.chance) {
      refit.offer = this.v3.rng.pick(Object.keys(WAGERS));
      refit.offeredAt = state.wave;
    }
    refit.temperOpen =
      this.hasLicence("tempering") &&
      // A district's cache may open tempering at a refit that is not one of its waves.
      (TEMPER_RULES.waves.includes(state.wave) || Boolean(this.getCachePrize().temper)) &&
      refit.tempersUsed < TEMPER_RULES.perRun &&
      RUN_BUFF_LANES.some((lane) => canTemper(state.runBuffs[lane]));
    refit.freeTemper = false;
  };

  // Takes the wager on the table, or puts it back.
  proto.toggleWager = function () {
    const state = this.state;
    if (!state.awaitingBuffPick || !state.refit.offer) {
      return;
    }
    state.refit.accepted = !state.refit.accepted;
    this.playMenuSfx("uiConfirm");
    this.showOverlay(state.overlayMode);
  };

  // Tempers the module seated in a lane. This is the refit's choice: no new module is taken.
  proto.temperModule = function (lane) {
    const state = this.state;
    const entry = state.runBuffs[lane];
    if (!state.awaitingBuffPick || !state.refit.temperOpen || !canTemper(entry)) {
      return;
    }
    entry.temper = (entry.temper || 0) + 1;
    // A hidden boss pays a tempering that needs no licence and counts against nothing (sim/bosses.js).
    state.refit.tempersUsed += state.refit.freeTemper ? 0 : 1;
    this.recomputePlayerStats();
    this.playMenuSfx("uiConfirm");
    this.finishIntermission(REFIT_COPY.tempered(getRunBuffDisplayName(entry)));
  };

  // Called as the refit ends, before the next wave is drawn up: an accepted wager goes live.
  proto.commitRefit = function () {
    const refit = this.state.refit;
    refit.live = refit.accepted ? refit.offer : null;
    if (refit.live) {
      this.record(`wager:${refit.live}`);
    }
    refit.offer = null;
    refit.accepted = false;
    refit.temperOpen = false;
    refit.freeTemper = false;
    // The next wave's threat is read from the frame's stats, so they must carry the wager now.
    this.recomputePlayerStats();
  };

  proto.applyWagerStats = function (stats) {
    if (this.state.refit.live === "overpressure") {
      stats.threatBudgetMultiplier *= 1 + WAGERS.overpressure.threat;
    }
  };

  RC.sim.wiring.push((sim) => {
    sim.state.refit = createRefitState(sim.state.bankedPoints);
    sim.on("runReset", () => {
      sim.state.refit = createRefitState(sim.state.bankedPoints);
    });
    sim.on("playerDamaged", () => {
      const { refit, player } = sim.state;
      if (refit.live === "doubleOrNothing" && player.health < player.maxHealth * WAGERS.doubleOrNothing.healthFloor) {
        refit.fell = true;
      }
    });
    // Dying with a Double Or Nothing riding is losing it.
    sim.on("runEnded", () => {
      const state = sim.state;
      if (state.refit.live === "doubleOrNothing") {
        state.refit.fell = true;
        settleWager(sim);
      }
    });
  });
})();
