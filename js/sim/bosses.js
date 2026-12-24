(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { BOSS_RULES, BOSSES, BOSS_COPY } = RC.data.bosses;
  const { MODULE_VARIANTS } = RC.data.modules;
  const { TEMPER_RULES } = RC.data.v3;

  // Bosses (V3, BOSS_PLAN.md). A capstone is the whole of its wave: no hostiles are cast, and the
  // wave is over when it is dead. A hidden boss waits in its ground until the frame walks in.
  // Either way the fight is in the boss's own ground with the door shut, after its film.
  // None of it happens with sim.v3.classic on.
  //
  // state.boss: the boss being met, or null.
  //   id       which (data/bosses.js BOSSES)
  //   phase    "film" (the sim is held while it plays), "settle" (it does nothing yet), "fight"
  //   clock    seconds in that phase
  //   health, maxHealth   its own; its bodies have none that counts
  //   ground   its entry in state.grounds
  //   own      whatever that boss keeps for itself
  // state.metBosses: the bosses this descent has killed.
  // state.hidden: the hidden bosses this descent has, drawn the first time they are asked for; null until then.
  // state.bossPay: what the boss killed in the wave just cleared pays at the refit, or null.
  // sim.v3.films: whether something is there to play a film and call finishFilm (js/main.js). A
  //   sim with nothing drawing it goes from the film straight to the fight.
  //
  // What each boss does is in RC.sim.bosses[id] (sim/bosses/<id>.js):
  //   begin(sim, boss)                          the film has ended and the frame is in place
  //   update(sim, boss, dt, fighting)           every tick; `fighting` is false while it settles
  //   takes(sim, boss, body, amount, weaponId)  what of a hit it takes; left out, all of it
  RC.sim.bosses = {};

  // A body of a boss: a hostile to everything that aims at one, with health that is never spent.
  proto.createBossBody = function (type, x, y) {
    const body = this.createEnemy(type, x, y, 1);
    body.boss = true;
    body.steady = true;
    body.health = Number.MAX_SAFE_INTEGER;
    body.maxHealth = Number.MAX_SAFE_INTEGER;
    return body;
  };

  proto.hiddenBosses = function () {
    const state = this.state;
    if (!state.hidden) {
      state.hidden = this.v3.growthRng.shuffle(Object.keys(BOSSES).filter((id) => BOSSES[id].fromWave)).slice(0, BOSS_RULES.hidden);
    }
    return state.hidden;
  };

  // Test codes (data/bosses.js). A descent begun at a hidden boss's first wave, with that boss
  // the one it hides.
  proto.beginRunWithHidden = function (id) {
    this.v3.hiddenPick = id;
    this.beginRunAt(BOSSES[id].fromWave);
    this.v3.hiddenPick = null;
  };

  // Opens the gate of the hidden boss this descent has not met and puts the frame through it.
  // Returns whether there was one to open.
  proto.enterHiddenGround = function () {
    const state = this.state;
    const ground = state.grounds.find((entry) => BOSSES[entry.boss].fromWave && !state.metBosses.includes(entry.boss));
    if (!ground || state.boss || state.awaitingBuffPick) {
      return false;
    }
    const [outer, inner] = ground.block.gate;
    this.shutGround(ground, false);
    state.player.x = 2 * inner.x - outer.x - state.arenaOriginX + 0.5;
    state.player.y = 2 * inner.y - outer.y - state.arenaOriginY + 0.5;
    state.player.angle = Math.atan2(inner.y - outer.y, inner.x - outer.x);
    return true;
  };

  // The demo descent (sim/formations.js) is its four chassis and nothing else: it has no bosses.
  proto.capstoneAt = function (wave) {
    return this.v3.classic || this.state.formation.demo ? null : Object.keys(BOSSES).find((id) => BOSSES[id].wave === wave) || null;
  };

  // Called from castWave. Returns whether the wave is a capstone's, and so cast here.
  proto.castBossWave = function () {
    const state = this.state;
    const id = this.capstoneAt(state.wave);
    if (!id) {
      return false;
    }
    state.enemies = [];
    state.projectiles = [];
    state.hazards = [];
    state.relayLinks = [];
    // It is cast in no formation: the one the wave before was cast in is over.
    state.formation.active = [];
    this.emit("waveCleared", {});
    this.rebuildFlowField();
    this.emit("waveStarted", { wave: state.wave, boss: id });
    this.beginBoss(id);
    return true;
  };

  proto.beginBoss = function (id) {
    const state = this.state;
    const rules = BOSSES[id];
    state.boss = { id, phase: "film", clock: 0, health: rules.health, maxHealth: rules.health, ground: this.groundOf(id), own: {} };
    this.record(`hostile:${id}`);
    this.emit("bossFilm", { id, first: this.tell(`film:${id}`) });
    if (!this.v3.films) {
      this.finishFilm();
    }
  };

  proto.isFilmPlaying = function () {
    return this.state.boss !== null && this.state.boss.phase === "film";
  };

  // The film has ended, or was skipped. A capstone's fight begins with the frame at the mouth of
  // its ground; a hidden boss's with the frame where it walked in. The door is shut either way.
  proto.finishFilm = function () {
    const state = this.state;
    const boss = state.boss;
    if (!this.isFilmPlaying()) {
      throw new Error("No film is playing.");
    }
    const rules = BOSSES[boss.id];
    if (rules.wave) {
      const at = this.groundPoint(boss.ground, rules.start.f, rules.start.s);
      state.player.x = at.x;
      state.player.y = at.y;
      state.player.angle = this.groundStage(boss.ground).facing + rules.start.turn;
    }
    state.keys.clear();
    state.mouseDelta = 0;
    this.shutGround(boss.ground, true);
    boss.phase = "settle";
    boss.clock = 0;
    RC.sim.bosses[boss.id].begin(this, boss);
    this.showBanner(BOSS_COPY.banner(rules.label));
    this.updateStatus(BOSS_COPY.status(rules.label));
    this.emit("bossBegan", { id: boss.id });
  };

  // How far a body of that radius can run from a point along an angle before a wall stops it,
  // up to `most`. A boss that runs a line runs no farther than this: a line measured down its
  // middle alone would put its edge, and at a corner all of it, into the wall.
  proto.clearRun = function (x, y, angle, radius, most) {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    let run = 0;
    while (run + 0.1 <= most && this.canOccupyPoint(x + dx * (run + 0.1), y + dy * (run + 0.1), radius)) {
      run += 0.1;
    }
    return run;
  };

  // Called from hurt() for a boss's body. Returns what of the hit was taken.
  proto.hurtBoss = function (body, amount, weaponId) {
    const boss = this.state.boss;
    if (!boss || boss.phase !== "fight" || boss.health <= 0) {
      return 0;
    }
    const takes = RC.sim.bosses[boss.id].takes;
    const taken = Math.min(boss.health, takes ? takes(this, boss, body, amount, weaponId) : amount);
    boss.health -= taken;
    if (taken <= 0) {
      this.emit("bossShrugged", { body, weaponId });
    }
    return taken;
  };

  // What the katana or the lance does to a boss's body in place of killing it.
  proto.getBossBlow = function (weaponId) {
    return this.state.player.damage * BOSS_RULES[weaponId];
  };

  function endBoss(sim) {
    const state = sim.state;
    const boss = state.boss;
    const rules = BOSSES[boss.id];
    state.enemies = state.enemies.filter((enemy) => !enemy.boss);
    state.projectiles = [];
    state.hazards = [];
    sim.clearBlocks();
    sim.clearBites();
    state.boss = null;
    state.metBosses.push(boss.id);
    state.player.health = state.player.maxHealth;
    const first = sim.tell(`kill:${boss.id}`);
    if (first) {
      state.bankedPoints += BOSS_RULES.bounty[boss.id];
      sim.saveMetaProgress();
    }
    state.bossPay = { id: boss.id, capstone: Boolean(rules.wave) };
    sim.playSfx("enemyKill");
    sim.updateStatus(first ? BOSS_COPY.bounty(rules.label, BOSS_RULES.bounty[boss.id]) : BOSS_COPY.killed(rules.label));
    sim.emit("bossKilled", { id: boss.id, first });
    sim.shutGround(boss.ground, false);
  }

  // Called once v1 has drawn a refit's offers: a capstone killed in the wave just cleared makes
  // every module on the table Overclocked.
  proto.payBoss = function () {
    const state = this.state;
    const pay = state.bossPay;
    state.bossPay = null;
    if (!pay) {
      return;
    }
    if (pay.capstone) {
      const overclocked = MODULE_VARIANTS.find((variant) => variant.id === "overclocked");
      for (const offer of state.intermissionChoices) {
        if (offer.kind === "module") {
          offer.powerScale = overclocked.scale;
          offer.variantId = overclocked.id;
          offer.variantLabel = overclocked.label;
        }
      }
    } else if (["aggression", "survival", "utility"].some((lane) => state.runBuffs[lane] && (state.runBuffs[lane].temper || 0) < TEMPER_RULES.maxLevel)) {
      state.refit.freeTemper = true;
      state.refit.temperOpen = true;
    }
  };

  RC.sim.wiring.push((sim) => {
    const reset = () => {
      sim.state.boss = null;
      sim.state.bossPay = null;
      sim.state.hidden = sim.v3.hiddenPick ? [sim.v3.hiddenPick] : null;
      sim.state.metBosses = [];
    };
    reset();
    sim.on("runReset", reset);
    sim.on("tick", ({ dt }) => {
      const state = sim.state;
      const boss = state.boss;
      if (!boss) {
        // A hidden boss is met by walking into its ground once its gate is open.
        const { player } = state;
        const entered = state.grounds.find(
          (ground) => !ground.shut && BOSSES[ground.boss].fromWave && !state.metBosses.includes(ground.boss) && sim.inGround(ground, player.x, player.y),
        );
        if (entered) {
          sim.beginBoss(entered.boss);
        }
        return;
      }
      boss.clock += dt;
      if (boss.phase === "settle" && boss.clock >= BOSS_RULES.settle) {
        boss.phase = "fight";
        boss.clock = 0;
      }
      if (boss.health <= 0) {
        endBoss(sim);
        return;
      }
      RC.sim.bosses[boss.id].update(sim, boss, dt, boss.phase === "fight");
    });
  });
})();
