(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { BOSS_RULES, BOSSES, BOSS_COPY } = RC.data.bosses;
  const { MODULE_VARIANTS } = RC.data.modules;
  const { TEMPER_RULES, DISTRICTS } = RC.data.v3;

  // Bosses (V3, BOSS_PLAN.md). A capstone is the whole of its wave: no hostiles are cast, its
  // gate stands open, and the wave is the fight the frame walks in to. A hidden boss waits behind
  // a gate that has to be found. Either way the fight is in the boss's own ground with the door
  // shut, after its film, and it is begun by the frame walking in: the frame is never moved.
  // None of it happens with sim.v3.classic on.
  //
  // state.boss: the boss being met, or null.
  //   id       which (data/bosses.js BOSSES)
  //   phase    "film" (the sim is held while it plays), "settle" (it does nothing yet), "fight",
  //            "dying" (its health is gone: it does nothing and nothing hurts it, for as long as
  //            it takes to die; only then is it down, its door open and its pay given)
  //   clock    seconds in that phase
  //   health, maxHealth   its own; its bodies have none that counts
  //   hitAt    when it was last hurt, and `hit` how much that took
  //   ground   its entry in state.grounds
  //   own      whatever that boss keeps for itself
  // state.awaited: the capstone whose wave this is and whose gate the frame has not yet walked
  //   through, or null.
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
  //   open(boss)                                whether it can be hurt now; left out, always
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

  // Takes a body out of the fight. Whatever still holds it (a module's echo of the very hit that
  // felled it) deals with nothing: hurtBoss refuses a body that is gone.
  proto.retireBossBody = function (body) {
    this.state.enemies = this.state.enemies.filter((enemy) => enemy !== body);
    body.gone = true;
  };

  // Whether the boss being fought can be hurt at this moment.
  proto.isBossOpen = function () {
    const boss = this.state.boss;
    if (!boss || boss.phase !== "fight") {
      return false;
    }
    const { open } = RC.sim.bosses[boss.id];
    return open ? open(boss) : true;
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

  // Puts the frame through the gate of the boss that waits: the capstone whose wave it is, or
  // else the hidden boss this descent has not met, whose gate it opens. Returns whether there
  // was a gate to go through.
  proto.enterGate = function () {
    const state = this.state;
    const ground = state.grounds.find((entry) => entry.boss === state.awaited) || state.grounds.find((entry) => BOSSES[entry.boss].fromWave && !state.metBosses.includes(entry.boss));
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

  // The capstone a wave is, or null. The demo descent (sim/formations.js) is its four chassis and
  // nothing else: it has no bosses. A descent begun past a capstone's wave never meets it.
  proto.capstoneAt = function (wave) {
    const state = this.state;
    if (this.v3.classic || state.formation.demo || wave < state.arrival.from) {
      return null;
    }
    return Object.keys(BOSSES).find((id) => BOSSES[id].wave === wave) || null;
  };

  // Called from nextWave once the ground has grown. A capstone's wave is not cast in: its gate
  // stands open, pointed out as newly opened ground is (sim/districts.js), and the wave begins
  // when the frame walks through it. Returns whether this wave is one.
  proto.awaitBoss = function () {
    const state = this.state;
    const id = this.capstoneAt(state.wave);
    if (!id) {
      return false;
    }
    const ground = this.groundOf(id);
    const district = DISTRICTS[ground.block.zone];
    // Ground laid ahead of its wave has stood shut until now.
    this.shutGround(ground, false);
    state.awaited = id;
    // Its wave is cast in no formation: the one the wave before was cast in is over.
    state.formation.active = [];
    state.newGround = {
      cells: state.floorCells.filter((cell) => this.inGround(ground, cell.x + 0.5, cell.y + 0.5)),
      district,
      until: Infinity,
      doors: ground.block.gate.map((cell) => ({ x: cell.x - state.arenaOriginX, y: cell.y - state.arenaOriginY })),
    };
    this.rebuildFlowField();
    this.updateStatus(BOSS_COPY.waitsStatus(BOSSES[id].label, district.label));
    this.emit("bossAwaits", { id });
    return true;
  };

  // The frame has walked through an awaited capstone's gate: its wave begins, and is the boss.
  function castBossWave(sim, id) {
    const state = sim.state;
    state.awaited = null;
    state.newGround = null;
    state.projectiles = [];
    state.hazards = [];
    state.relayLinks = [];
    sim.emit("waveCleared", {});
    sim.rebuildFlowField();
    sim.emit("waveStarted", { wave: state.wave, boss: id });
  }

  proto.beginBoss = function (id) {
    const state = this.state;
    const rules = BOSSES[id];
    state.boss = { id, phase: "film", clock: 0, health: rules.health, maxHealth: rules.health, hitAt: -Infinity, hit: 0, ground: this.groundOf(id), own: {} };
    this.record(`hostile:${id}`);
    this.emit("bossFilm", { id, first: this.tell(`film:${id}`) });
    if (!this.v3.films) {
      this.finishFilm();
    }
  };

  proto.isFilmPlaying = function () {
    return this.state.boss !== null && this.state.boss.phase === "film";
  };

  // The film has ended, or was skipped. The fight begins with the frame where it walked in, and
  // the door shut behind it.
  proto.finishFilm = function () {
    const state = this.state;
    const boss = state.boss;
    if (!this.isFilmPlaying()) {
      throw new Error("No film is playing.");
    }
    const rules = BOSSES[boss.id];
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
    if (!boss || boss.phase !== "fight" || boss.health <= 0 || body.gone) {
      return 0;
    }
    const takes = RC.sim.bosses[boss.id].takes;
    const taken = Math.min(boss.health, takes ? takes(this, boss, body, amount, weaponId) : amount);
    boss.health -= taken;
    if (taken <= 0) {
      this.emit("bossShrugged", { body, weaponId });
    } else {
      boss.hitAt = this.state.time;
      boss.hit = taken;
      this.emit("bossHurt", { id: boss.id, x: body.x, y: body.y, taken, weaponId });
    }
    return taken;
  };

  // What the katana or the lance does to a boss's body in place of killing it.
  proto.getBossBlow = function (weaponId) {
    return this.state.player.damage * BOSS_RULES[weaponId];
  };

  // Its health is gone. It does nothing more and nothing more is done to it: it takes its time
  // dying (render/bosses/<id>.js), and what it raised goes down.
  function beginDeath(sim) {
    const state = sim.state;
    const boss = state.boss;
    for (const body of state.enemies.filter((enemy) => enemy.boss)) {
      sim.retireBossBody(body);
    }
    state.projectiles = [];
    state.hazards = [];
    sim.sinkBlocks();
    boss.phase = "dying";
    boss.clock = 0;
    sim.emit("bossDying", { id: boss.id });
  }

  function endBoss(sim) {
    const state = sim.state;
    const boss = state.boss;
    const rules = BOSSES[boss.id];
    // A district that waited on this death (sim/annexes.js).
    const held = sim.isStageHeld();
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
    // Its door opens, and the district with it: the map takes the stage that was held back, and
    // the door is open in that.
    if (held) {
      boss.ground.shut = false;
      sim.takeHeldStage();
    } else {
      sim.shutGround(boss.ground, false);
    }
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
      sim.state.awaited = null;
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
        // A boss is met by walking into its ground: a capstone's on its own wave, a hidden one's
        // once its gate has been opened.
        const { player } = state;
        const entered = state.grounds.find(
          (ground) =>
            !ground.shut &&
            !state.metBosses.includes(ground.boss) &&
            (BOSSES[ground.boss].fromWave || state.awaited === ground.boss) &&
            sim.inGround(ground, player.x, player.y),
        );
        if (entered) {
          if (state.awaited === entered.boss) {
            castBossWave(sim, entered.boss);
          }
          sim.beginBoss(entered.boss);
        }
        return;
      }
      boss.clock += dt;
      if (boss.phase === "dying") {
        if (boss.clock >= BOSSES[boss.id].death) {
          endBoss(sim);
        }
        return;
      }
      if (boss.phase === "settle" && boss.clock >= BOSS_RULES.settle) {
        boss.phase = "fight";
        boss.clock = 0;
      }
      if (boss.health <= 0) {
        beginDeath(sim);
        return;
      }
      RC.sim.bosses[boss.id].update(sim, boss, dt, boss.phase === "fight");
    });
  });
})();
