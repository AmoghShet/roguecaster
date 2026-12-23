(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { MODULES, MODULE_RULES, EDGE_RULES, getModuleGain } = RC.data.v3;
  const { getAvailableRunBuffIdsForLane, scaleShotDamage } = RC.data.modules;
  const { distance, normalizeAngle } = RC.core.math;

  // What V3 does for modules: its own nine (RC.data.v3.MODULES), surfaced to a save licensed for
  // them, and the hooks they and two reworked modules of v1's read. With sim.v3.classic on the
  // pool is v1's and every scale here is 1.

  // The modules that may surface in a lane.
  proto.getModulePool = function (lane) {
    const own = getAvailableRunBuffIdsForLane(lane, this.getUpgradesInForce());
    if (this.v3.classic) {
      return own;
    }
    return [...own, ...Object.keys(MODULES).filter((id) => MODULES[id].lane === lane && this.hasLicence(MODULES[id].licence))];
  };

  // The floor among the eight cells round a point.
  proto.getFloorAround = function (x, y) {
    const cellX = Math.floor(x);
    const cellY = Math.floor(y);
    let open = 0;
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        open += (dx || dy) && this.isFloorCell(cellX + dx, cellY + dy) ? 1 : 0;
      }
    }
    return open;
  };

  // The difficulty pass (TUNE.moduleGain): what a module gives is worth more, and what it takes
  // is not. Nothing in a module says which of its numbers is which, so each is read by what it
  // does: a stat moved the way BETTER names is a gain, and so is a shot made stronger or a blow
  // made weaker. With sim.v3.classic on every gain is 1.
  const BETTER = {
    damage: 1, maxHealth: 1, moveSpeed: 1, damageReduction: 1, regenRate: 1, killHeal: 1, pickupDropChance: 1, bonusBankPoints: 1,
    telegraphScale: 1, pierceCount: 1, eliteMarkIntensity: 1, aimAssist: 1, combatRegen: 1, regenShrug: 1, holdResist: 1, wake: 1,
    fireRate: -1, spread: -1, regenDelay: -1, threatBudgetMultiplier: -1,
  };
  // The least a blow can be cut to and the most a hostile can be slowed by, however a module is
  // scaled.
  const GAIN_LIMITS = { incoming: 0.15, wake: 0.75, holdResist: 0.9 };

  proto.getModuleGain = function (id) {
    return this.v3.classic ? 1 : getModuleGain(id);
  };

  // Called from recomputePlayerStats for each seated module. It is applied twice to copies of
  // the stats, as it is and with what it gives raised; each stat it made better takes the
  // raised value, each it made worse the plain one.
  proto.applyModule = function (buff, id, stats, scale, slotKey) {
    const gain = this.getModuleGain(id);
    if (gain === 1) {
      buff.apply(this, stats, scale, slotKey);
      return;
    }
    const plain = { ...stats };
    const raised = { ...stats };
    buff.apply(this, plain, scale, slotKey);
    buff.apply(this, raised, scale * gain, slotKey);
    for (const key of Object.keys(plain)) {
      if (plain[key] === stats[key]) {
        continue;
      }
      if (!BETTER[key]) {
        throw new Error(`The module "${id}" changes "${key}", and nothing says which way is better.`);
      }
      stats[key] = (plain[key] - (stats[key] ?? 0)) * BETTER[key] > 0 ? raised[key] : plain[key];
    }
  };

  // What the seated modules multiply a shot at this hostile by.
  proto.getModuleShotScale = function (hostile) {
    const { player } = this.state;
    const range = distance(player.x, player.y, hostile.x, hostile.y);
    let scale = 1;
    this.eachRunBuffDefinition((buff, id, _slotKey, output) => {
      if (buff.shot) {
        const plain = buff.shot(this, hostile, range, output);
        scale *= plain > 1 ? buff.shot(this, hostile, range, output * this.getModuleGain(id)) : plain;
      }
    });
    return scale;
  };

  // What the first game's two shot rules (Execution Circuit, Sunder Array) multiply a shot by,
  // each with its gain.
  proto.scaleShotByModules = function (damage, enemy) {
    this.eachRunBuffDefinition((_buff, id, _slotKey, scale) => {
      const plain = scaleShotDamage(damage, enemy, [{ id, scale }]);
      damage = plain > damage ? scaleShotDamage(damage, enemy, [{ id, scale: scale * this.getModuleGain(id) }]) : plain;
    });
    return damage;
  };

  // What hurt the frame: a hostile's strike, something fired, or the floor; and whether it came
  // from inside the view, by the rule the view's edge marks use.
  function describeHurt(sim, source) {
    const { player } = sim.state;
    let kind = "floor";
    let bearing = null;
    if (source && "behavior" in source) {
      kind = "strike";
      bearing = Math.atan2(source.y - player.y, source.x - player.x);
    } else if (source && "vx" in source) {
      kind = "shot";
      bearing = Math.atan2(-source.vy, -source.vx);
    } else if (source && source.kind === "beam") {
      kind = "shot";
      bearing = Math.atan2(source.y - player.y, source.x - player.x);
    }
    return { kind, seen: bearing === null ? null : Math.abs(normalizeAngle(bearing - player.angle)) <= EDGE_RULES.cone };
  }

  // What the seated modules multiply damage to the frame by.
  proto.getModuleIncomingScale = function (source) {
    let hurt = null;
    let scale = 1;
    this.eachRunBuffDefinition((buff, id, _slotKey, output) => {
      if (buff.incoming) {
        hurt = hurt || describeHurt(this, source);
        const plain = buff.incoming(this, hurt, output);
        scale *= plain < 1 ? Math.max(GAIN_LIMITS.incoming, buff.incoming(this, hurt, output * this.getModuleGain(id))) : plain;
      }
    });
    return scale;
  };

  // Called from recomputePlayerStats: what a module set on the stats that v1's frame has no
  // place for is kept on the frame.
  proto.applyModuleStats = function (stats) {
    const { player } = this.state;
    player.holdResist = Math.min(GAIN_LIMITS.holdResist, stats.holdResist || 0);
    player.wake = Math.min(GAIN_LIMITS.wake, stats.wake || 0);
    player.combatRegen = stats.combatRegen || 0;
    player.regenShrug = stats.regenShrug || 0;
  };

  RC.sim.wiring.push((sim) => {
    // A Wake Lattice: what is close and out of view is slowed, for as long as it stays so.
    sim.on("tick", () => {
      const state = sim.state;
      const { player } = state;
      if (!(player.wake > 0)) {
        return;
      }
      const slow = 1 - player.wake;
      for (const hostile of state.enemies) {
        if (hostile.health <= 0 || distance(player.x, player.y, hostile.x, hostile.y) > MODULE_RULES.wakeReach) {
          continue;
        }
        const bearing = Math.atan2(hostile.y - player.y, hostile.x - player.x);
        if (Math.abs(normalizeAngle(bearing - player.angle)) <= EDGE_RULES.cone) {
          continue;
        }
        hostile.slowFactor = hostile.slowUntil > state.time ? Math.min(hostile.slowFactor, slow) : slow;
        hostile.slowUntil = Math.max(hostile.slowUntil, state.time + MODULE_RULES.wakeHold);
      }
    });
  });
})();
