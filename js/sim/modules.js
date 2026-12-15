(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { MODULES, MODULE_RULES, EDGE_RULES } = RC.data.v3;
  const { getAvailableRunBuffIdsForLane } = RC.data.modules;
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

  // What the seated modules multiply a shot at this hostile by.
  proto.getModuleShotScale = function (hostile) {
    const { player } = this.state;
    const range = distance(player.x, player.y, hostile.x, hostile.y);
    let scale = 1;
    this.eachRunBuffDefinition((buff, _id, _slotKey, output) => {
      scale *= buff.shot ? buff.shot(this, hostile, range, output) : 1;
    });
    return scale;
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
    this.eachRunBuffDefinition((buff, _id, _slotKey, output) => {
      if (buff.incoming) {
        hurt = hurt || describeHurt(this, source);
        scale *= buff.incoming(this, hurt, output);
      }
    });
    return scale;
  };

  // Called from recomputePlayerStats: what a module set on the stats that v1's frame has no
  // place for is kept on the frame.
  proto.applyModuleStats = function (stats) {
    const { player } = this.state;
    player.holdResist = stats.holdResist || 0;
    player.wake = stats.wake || 0;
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
