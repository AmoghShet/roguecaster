(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { lerp } = RC.core.math;
  const { GRENADE_RULES, GRENADES, GRENADE_COPY, MITE_RULES } = RC.data.v3;

  // Grenades (V3). state.grenades:
  //   belt      grenades ready, 0..GRENADE_RULES.belt; either kind spends one
  //   kills     kills counted toward the next one
  //   flying    grenades in the air: { id, type, fromX, fromY, x, y, age, flight } (x, y: where it lands)
  //   readyAt   the game time the next can be thrown
  //   held      the kind in hand, shown where it will land, until it is let go (the overhead view)
  //   endless   the "grenades" test code: the belt works whatever the save or the wave, and a
  //             throw spends nothing
  //   bursting  a blast is being worked out: what it kills does not count toward the belt
  function createGrenadeState() {
    return { belt: 0, kills: 0, flying: [], readyAt: 0, endless: false, bursting: false, held: null };
  }

  // Whether this descent has a belt at all.
  proto.hasGrenadeBelt = function () {
    return !this.v3.classic && (this.state.grenades.endless || this.hasLicence("grenades"));
  };

  // The first wave whose kills count toward the belt.
  proto.getGrenadeFirstWave = function () {
    return this.hasLicence("primedBelt") ? GRENADE_RULES.primedFromWave : GRENADE_RULES.fromWave;
  };

  // The overhead view throws in two steps: a grenade is held, which shows where it will land,
  // and thrown when it is let go. Returns whether there was one to hold.
  proto.holdGrenade = function (type) {
    if (!GRENADES[type]) {
      throw new Error(`There is no grenade "${type}".`);
    }
    const state = this.state;
    const { grenades } = state;
    if (!state.running || state.paused || !this.hasGrenadeBelt() || grenades.belt < 1 || state.time < grenades.readyAt) {
      return false;
    }
    grenades.held = type;
    return true;
  };

  proto.releaseGrenade = function () {
    const { grenades } = this.state;
    const type = grenades.held;
    grenades.held = null;
    return type !== null && this.throwGrenade(type);
  };

  // Throws one from the belt. Returns whether it was thrown.
  proto.throwGrenade = function (type) {
    if (!GRENADES[type]) {
      throw new Error(`There is no grenade "${type}".`);
    }
    const state = this.state;
    const { grenades, player } = state;
    if (!state.running || state.paused || !this.hasGrenadeBelt() || grenades.belt < 1 || state.time < grenades.readyAt) {
      return false;
    }
    grenades.belt -= grenades.endless ? 0 : 1;
    grenades.readyAt = state.time + GRENADE_RULES.gap;
    const reach = this.getLobReach(GRENADE_RULES.range, GRENADE_RULES.wallInset);
    const grenade = {
      id: this.v3.nextId++,
      type,
      fromX: player.x,
      fromY: player.y,
      x: player.x + Math.cos(player.angle) * reach,
      y: player.y + Math.sin(player.angle) * reach,
      age: 0,
      flight: GRENADE_RULES.flightBase + reach / GRENADE_RULES.speed,
      // What its burst killed, for whoever shows the burst.
      kills: 0,
    };
    grenades.flying.push(grenade);
    this.record(`grenade:${type}`);
    this.playSfx("grenadeThrow");
    this.emit("grenadeThrown", { grenade });
    return true;
  };

  // What a blast reaches: within its radius, with no wall between.
  function reached(sim, grenade, target, radius) {
    const away = Math.hypot(target.x - grenade.x, target.y - grenade.y);
    return away <= radius && sim.hasClearPath(grenade.x, grenade.y, target.x, target.y) ? away : null;
  }

  const BURSTS = {
    frag(sim, grenade) {
      const state = sim.state;
      const { radius, damageScale, edgeShare, frameDamage, knockback, color } = GRENADES.frag;
      state.grenades.bursting = true;
      for (const enemy of [...state.enemies]) {
        const away = reached(sim, grenade, enemy, radius);
        if (away === null) {
          continue;
        }
        const share = lerp(1, edgeShare, away / radius);
        if (sim.applyAuxDamage(enemy, state.player.damage * damageScale * share, color)) {
          grenade.kills += 1;
          continue;
        }
        // What lives is thrown back from the blast, as far as there is floor to be thrown onto.
        if (enemy.steady) {
          continue;
        }
        const bearing = Math.atan2(enemy.y - grenade.y, enemy.x - grenade.x);
        for (const push of [knockback * share, (knockback * share) / 2]) {
          const x = enemy.x + Math.cos(bearing) * push;
          const y = enemy.y + Math.sin(bearing) * push;
          if (sim.canOccupyPoint(x, y, enemy.size)) {
            enemy.x = x;
            enemy.y = y;
            break;
          }
        }
      }
      state.grenades.bursting = false;
      const away = reached(sim, grenade, state.player, radius);
      if (away !== null) {
        sim.damagePlayer(frameDamage * lerp(1, edgeShare, away / radius), grenade, "grenade");
      }
      sim.playSfx("fragBurst", {}, grenade);
    },
    shock(sim, grenade) {
      // grenade.caught: what it dazed, for whoever shows the burst.
      grenade.caught = sim.state.enemies
        .filter((enemy) => enemy.health > 0 && reached(sim, grenade, enemy, GRENADES.shock.radius) !== null)
        .filter((enemy) => sim.dazeEnemy(enemy, GRENADES.shock));
      sim.playSfx("shockBurst", {}, grenade);
    },
  };

  RC.sim.wiring.push((sim) => {
    // A screen coming up takes whatever grenade is in hand out of it.
    sim.on("overlay", () => {
      sim.state.grenades.held = null;
    });
    sim.state.grenades = createGrenadeState();
    sim.on("runReset", () => {
      sim.state.grenades = createGrenadeState();
    });
    sim.on("arenaChanged", ({ reason, offsetX, offsetY }) => {
      if (reason !== "stage") {
        return;
      }
      for (const grenade of sim.state.grenades.flying) {
        grenade.fromX += offsetX;
        grenade.fromY += offsetY;
        grenade.x += offsetX;
        grenade.y += offsetY;
      }
    });
    sim.on("tick", ({ dt }) => {
      const { grenades } = sim.state;
      for (const grenade of grenades.flying) {
        grenade.age += dt;
      }
      for (const grenade of grenades.flying.filter((each) => each.age >= each.flight)) {
        grenades.flying = grenades.flying.filter((each) => each !== grenade);
        BURSTS[grenade.type](sim, grenade);
        sim.emit("grenadeBurst", { grenade });
      }
    });
    sim.on("enemyKilled", ({ enemy }) => {
      const state = sim.state;
      const { grenades } = state;
      const counting = sim.hasGrenadeBelt() && state.wave >= sim.getGrenadeFirstWave();
      if (!counting || grenades.bursting || grenades.belt >= GRENADE_RULES.belt) {
        return;
      }
      // A Mite is a third of a kill.
      grenades.kills += enemy.type === "mite" ? MITE_RULES.killShare : 1;
      if (grenades.kills >= GRENADE_RULES.killsPer - 1e-9) {
        grenades.kills = 0;
        grenades.belt += 1;
        sim.updateStatus(GRENADE_COPY.earned);
        sim.emit("grenadeEarned", {});
      }
    });
  });
})();
