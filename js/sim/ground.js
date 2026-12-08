(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { distance } = RC.core.math;

  // Floor that hurts: a vent, a slag patch, what a mortar shell leaves. Kept apart from the
  // Seeder's pods in state.hazards, which stay exactly as v1 has them and only touch the frame.
  //
  // spec: {
  //   kind,       a name the presentation picks a look by
  //   x, y, radius, color,
  //   life,       seconds; Infinity for one that stays until it is removed
  //   frame,      { damage, interval, slow } or null: what it does to the player's frame
  //   hostiles,   { damage, interval, slow, slowFor } or null: what it does to hostiles
  //   cycle,      optional { period, warn, burn, offset }: it only acts for the last `burn` seconds
  //               of every `period`, after `warn` seconds of warning. effect.phase is then "cold",
  //               "warn" or "burn"; without a cycle it is always "burn".
  // }
  // Damage lands on whatever stands in it, at once and then every `interval` seconds. `slow` is a
  // speed multiplier (1 for none). A slowed hostile stays slowed for `slowFor` seconds after leaving.

  function requireNumbers(owner, label, fields) {
    for (const field of fields) {
      if (typeof owner[field] !== "number" || Number.isNaN(owner[field])) {
        throw new Error(`Ground effect ${label} needs a number for "${field}".`);
      }
    }
  }

  function checkSide(side, label, fields) {
    if (side === null) {
      return null;
    }
    if (!side) {
      throw new Error(`Ground effect needs "${label}" (an object, or null for no effect on that side).`);
    }
    requireNumbers(side, label, fields);
    if (side.interval <= 0 || side.slow <= 0 || side.slow > 1 || side.damage < 0) {
      throw new Error(`Ground effect ${label} needs interval > 0, 0 < slow <= 1 and damage >= 0.`);
    }
    return { ...side };
  }

  function checkCycle(cycle) {
    requireNumbers(cycle, "cycle", ["period", "warn", "burn", "offset"]);
    if (cycle.period <= 0 || cycle.warn < 0 || cycle.burn <= 0 || cycle.warn + cycle.burn > cycle.period) {
      throw new Error("Ground effect cycle needs period > 0, burn > 0 and warn + burn within the period.");
    }
    return { ...cycle };
  }

  function phaseOf(effect) {
    const { period, warn, burn, offset } = effect.cycle;
    const at = (effect.age + offset) % period;
    return at >= period - burn ? "burn" : at >= period - burn - warn ? "warn" : "cold";
  }

  proto.spawnGroundEffect = function (spec) {
    requireNumbers(spec, "spec", ["x", "y", "radius", "life"]);
    if (!spec.kind || !spec.color || spec.radius <= 0 || spec.life <= 0) {
      throw new Error("Ground effect needs a kind, a color, a radius above 0 and a life above 0.");
    }
    const frame = checkSide(spec.frame, "frame", ["damage", "interval", "slow"]);
    const hostiles = checkSide(spec.hostiles, "hostiles", ["damage", "interval", "slow", "slowFor"]);
    const effect = {
      id: this.v3.nextId++,
      kind: spec.kind,
      x: spec.x,
      y: spec.y,
      radius: spec.radius,
      color: spec.color,
      life: spec.life,
      age: 0,
      cycle: spec.cycle ? checkCycle(spec.cycle) : null,
      phase: spec.cycle ? "cold" : "burn",
      frame: frame && { ...frame, timer: 0 },
      // dueAt: hostile id -> the game time its next hit lands.
      hostiles: hostiles && { ...hostiles, dueAt: new Map() },
    };
    this.state.groundEffects.push(effect);
    this.emit("groundEffectSpawned", { effect });
    return effect;
  };

  proto.removeGroundEffect = function (effect) {
    const state = this.state;
    if (!state.groundEffects.includes(effect)) {
      return;
    }
    state.groundEffects = state.groundEffects.filter((other) => other !== effect);
    this.emit("groundEffectEnded", { effect });
  };

  function touchFrame(sim, effect, dt) {
    const { frame } = effect;
    const { player } = sim.state;
    frame.timer -= dt;
    if (frame.timer <= 0 && frame.damage > 0 && distance(effect.x, effect.y, player.x, player.y) <= effect.radius) {
      frame.timer = frame.interval;
      sim.damagePlayer(frame.damage, effect);
    }
  }

  // Returns whether it killed anything.
  function touchHostiles(sim, effect) {
    const { hostiles } = effect;
    const state = sim.state;
    let killed = false;
    // A copy: a hit here can kill, which takes the hostile out of the live list.
    for (const enemy of [...state.enemies]) {
      if (distance(effect.x, effect.y, enemy.x, enemy.y) > effect.radius) {
        continue;
      }
      if (hostiles.slow < 1) {
        enemy.slowFactor = enemy.slowUntil > state.time ? Math.min(enemy.slowFactor, hostiles.slow) : hostiles.slow;
        enemy.slowUntil = Math.max(enemy.slowUntil, state.time + hostiles.slowFor);
      }
      if (hostiles.damage > 0 && (hostiles.dueAt.get(enemy.id) ?? 0) <= state.time) {
        hostiles.dueAt.set(enemy.id, state.time + hostiles.interval);
        killed = sim.applyAuxDamage(enemy, hostiles.damage, effect.color) || killed;
      }
    }
    if (hostiles.dueAt.size > state.enemies.length + 16) {
      const alive = new Set(state.enemies.map((enemy) => enemy.id));
      for (const id of hostiles.dueAt.keys()) {
        if (!alive.has(id)) {
          hostiles.dueAt.delete(id);
        }
      }
    }
    return killed;
  }

  proto.updateGroundEffects = function (dt) {
    const state = this.state;
    if (!state.groundEffects.length) {
      return;
    }
    let killed = false;
    for (const effect of state.groundEffects) {
      effect.life -= dt;
      effect.age += dt;
      if (effect.cycle) {
        const phase = phaseOf(effect);
        // Each burst starts fresh: whatever stands in it is hit as it lights.
        if (phase === "burn" && effect.phase !== "burn") {
          if (effect.frame) {
            effect.frame.timer = 0;
          }
          effect.hostiles?.dueAt.clear();
        }
        effect.phase = phase;
        if (phase !== "burn") {
          continue;
        }
      }
      if (effect.frame) {
        touchFrame(this, effect, dt);
      }
      if (effect.hostiles) {
        killed = touchHostiles(this, effect) || killed;
      }
    }
    // The dead leave the lists this tick, as they do at the end of updateEnemies, which has
    // already run.
    if (killed) {
      state.enemies = state.enemies.filter((enemy) => enemy.health > 0);
      state.relayLinks = state.relayLinks.filter((link) => link.from.health > 0 && link.to.health > 0);
    }
    for (const effect of state.groundEffects) {
      if (effect.life <= 0) {
        this.removeGroundEffect(effect);
      }
    }
  };

  // The arena grew: everything already in it moved by this much.
  RC.sim.wiring.push((sim) => {
    sim.on("arenaChanged", ({ reason, offsetX, offsetY }) => {
      if (reason !== "stage") {
        return;
      }
      for (const effect of sim.state.groundEffects) {
        effect.x += offsetX;
        effect.y += offsetY;
      }
    });
  });

  // The frame's speed multiplier from the ground it stands on: effects, and slag floor.
  proto.getGroundSlowMultiplier = function () {
    const { groundEffects, player } = this.state;
    let multiplier = this.isSlagAt(player.x, player.y) ? RC.data.v3.SLAG_FLOOR.slow : 1;
    for (const effect of groundEffects) {
      if (effect.frame && effect.phase === "burn" && distance(effect.x, effect.y, player.x, player.y) <= effect.radius) {
        multiplier = Math.min(multiplier, effect.frame.slow);
      }
    }
    return multiplier;
  };
})();
