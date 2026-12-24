(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const {
    MAX_VIEW_DISTANCE,
    MELEE_RANGE,
    MELEE_ARC,
    MELEE_DAMAGE,
    MELEE_COOLDOWN,
    ARMAMENT_FAMILY,
    DAMAGE_NUMBER_COLORS,
    SHOTGUN_PELLET_PATTERN,
    TUNING,
  } = RC.data.constants;
  const { WEAPON_DEFS } = RC.data.weapons;
  const { scaleShotDamage } = RC.data.modules;
  const { clamp, lerp, distance, normalizeAngle } = RC.core.math;

  const BRACE_COLOR = "#9ee0ff";
  const MELEE_COLOR = "#ffdca8";
  const WALL_IMPACT_COLOR = "#ffb563";
  const SECRET_COLOR = "#ffd166";

  proto.castRay = function (angle) {
    const { map, player } = this.state;
    return RC.core.grid.castRay(map, player.x, player.y, angle, MAX_VIEW_DISTANCE, {});
  };

  // Every weapon takes a hostile's health through here, and is given back what was taken. A
  // boss's body may take less than it is dealt, or nothing (sim/bosses.js).
  proto.hurt = function (enemy, amount, weaponId) {
    const taken = enemy.boss ? this.hurtBoss(enemy, amount, weaponId) : amount;
    enemy.health -= enemy.boss ? 0 : taken;
    return taken;
  };

  proto.applyAuxDamage = function (enemy, dealt, color = "#ffdca8") {
    if (!enemy || enemy.health <= 0) {
      return false;
    }
    const damage = this.hurt(enemy, dealt, "aux");
    enemy.flash = Math.max(enemy.flash || 0, 0.12);
    const tint = enemy.isElite ? enemy.eliteAccent : color;
    this.createBurst(enemy.x, enemy.y, tint, 4);
    this.addDamageNumber(enemy.x, enemy.y, damage, { color: tint, kill: enemy.health <= 0, weaponId: "aux" });
    this.emit("enemyHit", { enemy, damage, weaponId: "aux", braced: false });
    if (enemy.health > 0) {
      this.playSfx("enemyHit", {}, enemy);
      return false;
    }
    this.removeEnemy(enemy);
    return true;
  };

  // v1 could pay a kill out twice (a melee or pierce landing on a corpse before the next tick
  // filtered it). `dead` makes the payout happen once.
  proto.removeEnemy = function (enemy) {
    if (enemy.dead) {
      return;
    }
    const state = this.state;
    enemy.dead = true;
    this.playSfx("enemyKill", {}, enemy);
    enemy.health = 0;
    state.score += enemy.reward;
    state.kills += 1;
    let bonusBanked = 0;
    if (enemy.type !== "scout") {
      const flatBonus = Math.floor(state.player.bonusBankPoints);
      const fractionalBonus = state.player.bonusBankPoints - flatBonus;
      bonusBanked = flatBonus + (this.random() < fractionalBonus ? 1 : 0);
    }
    state.bankedPoints += enemy.points + bonusBanked;
    state.player.health = Math.min(state.player.maxHealth, state.player.health + state.player.killHeal);
    this.eachRunBuffDefinition((buff, _buffId, slotKey, scale) => buff.onKill?.(this, enemy, slotKey, scale));
    this.saveMetaProgress();
    this.createBurst(enemy.x, enemy.y, enemy.color, 12);
    this.emit("enemyKilled", { enemy });
    // V3: field tools are carried into the wave, and dropped by whoever carried one
    // (sim/supplies.js). v1's own roll at each kill is made only with classic on.
    if (this.v3.classic && this.random() < state.player.pickupDropChance) {
      this.spawnPickup(enemy.x, enemy.y, this.randomPickupType());
    }
  };

  proto.getShotDamage = function (enemy, weaponId, rawDamage, shotContext) {
    const state = this.state;
    const equipped = [];
    this.eachRunBuffDefinition((_buff, id, _slotKey, scale) => equipped.push({ id, scale }));
    // V3: its own modules scale a shot by where and what it lands on (sim/modules.js).
    // With classic on, the first game's sum as it was. In V3 each module's gain is scaled apart from its price.
    let damage = this.v3.classic ? scaleShotDamage(rawDamage, enemy, equipped) * this.getModuleShotScale(enemy) : this.scaleShotByModules(rawDamage, enemy) * this.getModuleShotScale(enemy);
    if (this.isBulwarkBraceBlocking(enemy, shotContext.sourceX ?? state.player.x, shotContext.sourceY ?? state.player.y)) {
      damage *= enemy.braceDamageScale || 1;
      shotContext.bracedHit = true;
    }
    return damage;
  };

  proto.applyRunBuffHitEffects = function (enemy, damage, shotContext = { weaponId: this.state.activeWeaponId }) {
    this.eachRunBuffDefinition((buff, buffId, slotKey, scale) =>
      buff.onHit?.(this, enemy, damage, scale * this.getModuleGain(buffId), slotKey, shotContext),
    );
  };

  proto.findFrontArcTargets = function (range, arcWidth) {
    const { player, enemies } = this.state;
    const candidates = [];
    for (const enemy of enemies) {
      if (enemy.health <= 0) {
        continue;
      }
      const enemyDistance = distance(player.x, player.y, enemy.x, enemy.y);
      if (enemyDistance > range || !this.hasClearPath(player.x, player.y, enemy.x, enemy.y)) {
        continue;
      }
      const enemyAngle = Math.atan2(enemy.y - player.y, enemy.x - player.x);
      const angleGap = Math.abs(normalizeAngle(enemyAngle - player.angle));
      if (angleGap <= arcWidth * 0.5) {
        candidates.push({ enemy, distance: enemyDistance, angleGap });
      }
    }
    candidates.sort((a, b) => a.distance - b.distance || a.angleGap - b.angleGap);
    return candidates;
  };

  proto.findRayEnemyHits = function (aimAngle, wallDistance, weaponId) {
    const { player, enemies } = this.state;
    const hits = [];
    for (const enemy of enemies) {
      if (enemy.health <= 0) {
        continue;
      }
      const enemyDistance = distance(player.x, player.y, enemy.x, enemy.y);
      if (enemyDistance > wallDistance + TUNING.combat.hitWallSlack) {
        continue;
      }
      const enemyAngle = Math.atan2(enemy.y - player.y, enemy.x - player.x);
      const angleGap = Math.abs(normalizeAngle(enemyAngle - aimAngle));
      const aimAssist = this.getWeaponAimAssist(weaponId, enemyDistance);
      const hitWindow = Math.atan2(enemy.size * TUNING.combat.hitWindowScale * aimAssist, enemyDistance);
      if (angleGap <= hitWindow && this.hasClearPath(player.x, player.y, enemy.x, enemy.y)) {
        hits.push({ enemy, distance: enemyDistance });
      }
    }
    hits.sort((a, b) => a.distance - b.distance);
    return hits;
  };

  function getShotgunPelletDamageScale(distanceToTarget) {
    const weapon = WEAPON_DEFS.shotgun;
    if (distanceToTarget > weapon.maxRange) {
      return 0;
    }
    if (distanceToTarget <= weapon.pointBlankRange) {
      return weapon.pointBlankScale;
    }
    if (distanceToTarget <= weapon.fullDamageRange) {
      const t =
        (distanceToTarget - weapon.pointBlankRange) /
        Math.max(weapon.fullDamageRange - weapon.pointBlankRange, 0.001);
      return lerp(weapon.pointBlankScale, 1, clamp(t, 0, 1));
    }
    if (distanceToTarget >= weapon.falloffRange) {
      return weapon.minDamageScale;
    }
    const t =
      (distanceToTarget - weapon.fullDamageRange) / Math.max(weapon.falloffRange - weapon.fullDamageRange, 0.001);
    return lerp(1, weapon.minDamageScale, t);
  }

  function impactDistance(wallDistance) {
    return Math.max(wallDistance - TUNING.combat.impactWallInset, TUNING.combat.impactMinDistance);
  }

  proto.performMelee = function () {
    const state = this.state;
    const player = state.player;
    if (!state.running || state.paused || player.meleeCooldown > 0) {
      return;
    }
    player.meleeCooldown = MELEE_COOLDOWN;
    this.playSfx("meleeSwing");
    this.emit("meleeSwing", {});

    const targets = this.findFrontArcTargets(MELEE_RANGE, MELEE_ARC);
    if (!targets.length) {
      // v1 also threw a few sparks into the air ahead on a miss; the blade's own trail shows the cut now.
      const wallRay = this.castRay(player.angle);
      if (wallRay.distance <= TUNING.combat.meleeRevealRange) {
        this.revealSecretRoute(wallRay.hitCellX, wallRay.hitCellY);
      }
      return;
    }

    const target = targets[0].enemy;
    const dealt = this.hurt(target, MELEE_DAMAGE, "melee");
    target.flash = 0.18;
    this.createBurst(target.x, target.y, target.isElite ? target.eliteAccent : MELEE_COLOR, 8);
    this.addDamageNumber(target.x, target.y, dealt, {
      color: target.isElite ? target.eliteAccent : DAMAGE_NUMBER_COLORS.melee,
      kill: target.health <= 0,
      weaponId: "melee",
    });
    this.addShotTrace(target.x, target.y, {
      color: MELEE_COLOR,
      impactColor: target.isElite ? target.eliteAccent : MELEE_COLOR,
      hit: true,
      kill: target.health <= 0,
      life: 0.08,
      width: 4.4,
      weaponId: "melee",
    });
    this.emit("enemyHit", { enemy: target, damage: dealt, weaponId: "melee", braced: false });
    if (target.health > 0) {
      this.playSfx("enemyHit", {}, target);
    }
    this.applyRunBuffHitEffects(target, dealt);
    if (target.health <= 0) {
      this.removeEnemy(target);
    }
  };

  proto.fireRifle = function () {
    const state = this.state;
    const player = state.player;
    this.playSfx("rifleShot");
    player.fireCooldown = this.getWeaponCycleTime("rifle");
    player.lastShotAt = state.time;
    this.emit("shotFired", { weaponId: "rifle" });

    const spread = this.getWeaponSpread("rifle");
    const aimAngle = player.angle + this.rand(-spread, spread);
    const ray = this.castRay(aimAngle);
    const wallDistance = ray.distance;
    const hits = this.findRayEnemyHits(aimAngle, wallDistance, "rifle");
    const guaranteedPierce = Math.floor(player.pierceCount);
    const extraPierceChance = player.pierceCount - guaranteedPierce;
    const piercedTargets = hits.slice(0, 1 + guaranteedPierce + (this.random() < extraPierceChance ? 1 : 0));

    if (piercedTargets.length === 0) {
      if (this.revealSecretRoute(ray.hitCellX, ray.hitCellY)) {
        this.addShotTrace(ray.hitX, ray.hitY, {
          color: SECRET_COLOR,
          impactColor: SECRET_COLOR,
          width: 12.8,
          weaponId: "rifle",
        });
        return;
      }
      const impactX = player.x + Math.cos(aimAngle) * impactDistance(wallDistance);
      const impactY = player.y + Math.sin(aimAngle) * impactDistance(wallDistance);
      this.addShotTrace(impactX, impactY, {
        color: "#ffdca8",
        impactColor: WALL_IMPACT_COLOR,
        width: 12.8,
        weaponId: "rifle",
        wall: true,
      });
      this.createBurst(impactX, impactY, WALL_IMPACT_COLOR, 5);
      return;
    }

    let scoredKill = false;
    let landedHit = false;
    let braceBlocked = false;
    for (const { enemy } of piercedTargets) {
      // A Reverb echo from an earlier target in this shot can already have killed this one.
      if (enemy.health <= 0) {
        continue;
      }
      landedHit = true;
      const shotContext = {
        weaponId: "rifle",
        pelletsHit: 1,
        isBlast: false,
        sourceX: player.x,
        sourceY: player.y,
      };
      const shotDamage = this.hurt(enemy, this.getShotDamage(enemy, "rifle", player.damage, shotContext), "rifle");
      braceBlocked ||= Boolean(shotContext.bracedHit);
      enemy.flash = 0.14;
      this.createBurst(
        enemy.x,
        enemy.y,
        shotContext.bracedHit ? BRACE_COLOR : enemy.isElite ? enemy.eliteAccent : enemy.color,
        6,
      );
      this.addDamageNumber(enemy.x, enemy.y, shotDamage, {
        color: enemy.isElite ? enemy.eliteAccent : DAMAGE_NUMBER_COLORS.rifle,
        kill: enemy.health <= 0,
        weaponId: "rifle",
      });
      this.emit("enemyHit", { enemy, damage: shotDamage, weaponId: "rifle", braced: Boolean(shotContext.bracedHit) });
      this.applyRunBuffHitEffects(enemy, shotDamage, shotContext);
      if (enemy.health <= 0) {
        scoredKill = true;
        this.removeEnemy(enemy);
      }
    }

    // A shot that a braced shield stopped has its own sound.
    if (landedHit && !scoredKill) {
      this.playSfx(braceBlocked ? "bracedHit" : "enemyHit", {}, piercedTargets[0].enemy);
    }

    const terminalHit = piercedTargets[piercedTargets.length - 1].enemy;
    this.addShotTrace(terminalHit.x, terminalHit.y, {
      color: "#fff4d6",
      impactColor: braceBlocked ? BRACE_COLOR : terminalHit.isElite ? terminalHit.eliteAccent : terminalHit.color,
      hit: true,
      kill: scoredKill,
      width: 13.2,
      weaponId: "rifle",
    });
  };

  // Splits a rounded total across pellets by largest remainder so the numbers shown add up to it.
  function allocatePelletNumbers(pelletEvents, rawDamage, finalDamage) {
    const roundedTotal = Math.max(1, Math.round(finalDamage));
    const scaled = pelletEvents.map((event) => (event.damage / Math.max(rawDamage, 0.001)) * roundedTotal);
    const allocated = scaled.map((value) => Math.max(0, Math.floor(value)));
    let remainder = Math.max(0, roundedTotal - allocated.reduce((sum, value) => sum + value, 0));
    const order = scaled
      .map((value, index) => ({ index, remainder: value - Math.floor(value) }))
      .sort((a, b) => b.remainder - a.remainder);
    for (let i = 0; i < order.length && remainder > 0; i += 1) {
      allocated[order[i].index] += 1;
      remainder -= 1;
    }
    return allocated;
  }

  proto.fireShotgun = function () {
    const state = this.state;
    const player = state.player;
    const weapon = WEAPON_DEFS.shotgun;
    this.playSfx("shotgunShot");
    player.fireCooldown = this.getWeaponCycleTime("shotgun");
    player.lastShotAt = state.time;
    this.emit("shotFired", { weaponId: "shotgun" });

    const spreadHalf = this.getWeaponSpread("shotgun") * 0.5;
    const pelletBaseDamage = weapon.pelletDamage * this.getWeaponDamageScale();
    const canCenterPierce = this.random() < clamp(player.pierceCount, 0, 1);
    const damageByEnemy = new Map();
    const pelletCountByEnemy = new Map();
    const pelletEventsByEnemy = new Map();
    const enemyOrder = [];
    const traceSamples = [];
    const centerRay = this.castRay(player.angle);

    for (let pelletIndex = 0; pelletIndex < weapon.pellets; pelletIndex += 1) {
      const patternOffset = SHOTGUN_PELLET_PATTERN[pelletIndex] || 0;
      const jitterRange = spreadHalf * TUNING.combat.shotgunPelletJitter;
      const jitter = pelletIndex === 0 ? 0 : this.rand(-jitterRange, jitterRange);
      const aimAngle = player.angle + patternOffset * spreadHalf + jitter;
      const ray = this.castRay(aimAngle);
      const wallDistance = Math.min(ray.distance, weapon.maxRange);
      const hits = this.findRayEnemyHits(aimAngle, wallDistance, "shotgun");
      const maxHits = pelletIndex === 0 && canCenterPierce ? 2 : 1;
      const pelletTargets = hits.slice(0, maxHits);

      if (pelletTargets.length === 0) {
        traceSamples.push({
          x: player.x + Math.cos(aimAngle) * impactDistance(wallDistance),
          y: player.y + Math.sin(aimAngle) * impactDistance(wallDistance),
          color: weapon.color,
          impactColor: ARMAMENT_FAMILY.steel,
          hit: false,
          life: 0.1,
          width: pelletIndex === 0 ? 3.8 : 1.7,
          weaponId: "shotgun",
          wall: wallDistance < weapon.maxRange,
          angle: aimAngle,
        });
        continue;
      }

      for (const target of pelletTargets) {
        const pelletDamage = pelletBaseDamage * getShotgunPelletDamageScale(target.distance);
        if (pelletDamage <= 0) {
          continue;
        }
        if (!damageByEnemy.has(target.enemy)) {
          damageByEnemy.set(target.enemy, 0);
          pelletCountByEnemy.set(target.enemy, 0);
          pelletEventsByEnemy.set(target.enemy, []);
          enemyOrder.push(target.enemy);
        }
        damageByEnemy.set(target.enemy, damageByEnemy.get(target.enemy) + pelletDamage);
        pelletCountByEnemy.set(target.enemy, pelletCountByEnemy.get(target.enemy) + 1);
        pelletEventsByEnemy.get(target.enemy).push({ damage: pelletDamage });
      }

      const terminalTarget = pelletTargets[pelletTargets.length - 1].enemy;
      traceSamples.push({
        x: terminalTarget.x,
        y: terminalTarget.y,
        target: terminalTarget,
        color: "#ffe7cb",
        impactColor: terminalTarget.isElite ? terminalTarget.eliteAccent : terminalTarget.color,
        hit: true,
        life: 0.1,
        width: pelletIndex === 0 ? 4.2 : 1.9,
        weaponId: "shotgun",
        angle: aimAngle,
      });
    }

    if (damageByEnemy.size === 0) {
      if (centerRay.distance <= weapon.maxRange && this.revealSecretRoute(centerRay.hitCellX, centerRay.hitCellY)) {
        this.addShotTrace(centerRay.hitX, centerRay.hitY, {
          color: weapon.color,
          impactColor: weapon.color,
          weaponId: "shotgun",
        });
        return;
      }
      for (const trace of traceSamples) {
        this.addShotTrace(trace.x, trace.y, trace);
      }
      const centerReach = impactDistance(Math.min(centerRay.distance, weapon.maxRange));
      this.createBurst(
        player.x + Math.cos(player.angle) * centerReach,
        player.y + Math.sin(player.angle) * centerReach,
        weapon.color,
        6,
      );
      return;
    }

    let scoredKill = false;
    let landedHit = false;
    let braceBlocked = false;
    for (const enemy of enemyOrder) {
      if (enemy.health <= 0) {
        continue;
      }
      landedHit = true;
      const rawDamage = damageByEnemy.get(enemy);
      const pelletsHit = pelletCountByEnemy.get(enemy);
      const pelletEvents = pelletEventsByEnemy.get(enemy);
      const shotContext = {
        weaponId: "shotgun",
        pelletsHit,
        isBlast: true,
        sourceX: player.x,
        sourceY: player.y,
      };
      const finalDamage = this.hurt(enemy, this.getShotDamage(enemy, "shotgun", rawDamage, shotContext), "shotgun");
      enemy.flash = 0.17;
      if (shotContext.bracedHit) {
        braceBlocked = true;
        for (const trace of traceSamples) {
          if (trace.target === enemy) {
            trace.impactColor = BRACE_COLOR;
          }
        }
      }
      this.createBurst(
        enemy.x,
        enemy.y,
        shotContext.bracedHit ? BRACE_COLOR : enemy.isElite ? enemy.eliteAccent : weapon.color,
        6 + pelletsHit,
      );
      const allocated = allocatePelletNumbers(pelletEvents, rawDamage, finalDamage);
      const lastPositiveIndex = allocated.reduce((last, value, index) => (value > 0 ? index : last), -1);
      allocated.forEach((value, index) => {
        if (value <= 0) {
          return;
        }
        this.addDamageNumber(enemy.x, enemy.y, value, {
          color: enemy.isElite ? enemy.eliteAccent : DAMAGE_NUMBER_COLORS.shotgun,
          kill: enemy.health <= 0 && index === lastPositiveIndex,
          weaponId: "shotgun",
        });
      });
      this.emit("enemyHit", { enemy, damage: finalDamage, weaponId: "shotgun", braced: Boolean(shotContext.bracedHit) });
      this.applyRunBuffHitEffects(enemy, finalDamage, shotContext);
      if (enemy.health <= 0) {
        scoredKill = true;
        this.removeEnemy(enemy);
      }
    }

    if (landedHit && !scoredKill) {
      this.playSfx(braceBlocked ? "bracedHit" : "enemyHit", {}, enemyOrder[0]);
    }

    if (scoredKill) {
      const lastHitTrace = [...traceSamples].reverse().find((trace) => trace.hit);
      if (lastHitTrace) {
        lastHitTrace.kill = true;
      }
    }

    for (const trace of traceSamples) {
      this.addShotTrace(trace.x, trace.y, trace);
    }
  };

  proto.fireActiveWeapon = function () {
    const state = this.state;
    if (!state.running || state.paused || state.player.fireCooldown > 0 || state.weaponSwapTimer > 0) {
      return;
    }
    if (state.activeWeaponId === "shotgun") {
      this.fireShotgun();
      return;
    }
    // V3's armaments fire through their own file.
    if (this.fireArmament()) {
      return;
    }
    this.fireRifle();
  };

  RC.sim.getShotgunPelletDamageScale = getShotgunPelletDamageScale;
})();
