(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { PLAYER_RADIUS, RUN_BUFF_LANES, BASE_PLAYER_STATS, TUNING } = RC.data.constants;
  const { WEAPON_DEFS } = RC.data.weapons;
  const { POWERUP_DEFS, POWERUP_STAT_EFFECTS, pickupTypeForRoll } = RC.data.powerups;
  const { PERMANENT_UPGRADES } = RC.data.upgrades;
  const { RUN_BUFF_DEFS, getRunBuffOutputScale } = RC.data.modules;
  const { OVERHEAD_RULES, DEATH_CAUSES } = RC.data.v3;
  const { STATUS } = RC.data.copy;
  const { clamp, lerp, distance, normalizeAngle } = RC.core.math;

  proto.getRunBuff = function (id) {
    if (!id) {
      return null;
    }
    // V3: its own modules, and what it adds to two of v1's. With classic on, v1's as they were.
    return this.v3.classic ? RUN_BUFF_DEFS[id] : RC.data.v3.getModule(id);
  };

  proto.eachRunBuffDefinition = function (callback) {
    for (const slotKey of RUN_BUFF_LANES) {
      const entry = this.state.runBuffs[slotKey];
      const buff = this.getRunBuff(entry?.id);
      if (buff) {
        callback(buff, entry.id, slotKey, getRunBuffOutputScale(slotKey, buff, entry), entry);
      }
    }
  };

  proto.getWeapon = function (id) {
    return WEAPON_DEFS[id] || RC.data.v3.ARMAMENTS[id] || WEAPON_DEFS.rifle;
  };

  proto.getCurrentWeapon = function () {
    return this.getWeapon(this.state.activeWeaponId);
  };

  proto.hasWeapon = function (id) {
    return this.state.weaponInventory.includes(id);
  };

  proto.getWeaponDamageScale = function () {
    return this.state.player.damage / BASE_PLAYER_STATS.damage;
  };

  proto.getWeaponCycleTime = function (weaponId = this.state.activeWeaponId) {
    const weapon = this.getWeapon(weaponId);
    if (weapon.id === "rifle") {
      return this.state.player.fireRate;
    }
    return weapon.fireRate * (this.state.player.fireRate / BASE_PLAYER_STATS.fireRate);
  };

  proto.getWeaponSpread = function (weaponId = this.state.activeWeaponId) {
    const weapon = this.getWeapon(weaponId);
    if (weapon.id === "rifle") {
      return this.state.player.spread;
    }
    return weapon.spread * (this.state.player.spread / BASE_PLAYER_STATS.spread);
  };

  proto.getWeaponAimAssist = function (weaponId, distanceToTarget) {
    const { aimAssist } = this.state.player;
    if (weaponId !== "shotgun") {
      return aimAssist;
    }
    if (distanceToTarget <= TUNING.combat.shotgunAssistFullRange) {
      return aimAssist;
    }
    return 1 + (aimAssist - 1) * TUNING.combat.shotgunAssistFarScale;
  };

  proto.switchWeapon = function (weaponId) {
    const state = this.state;
    // V3: a wind-up, once started, cannot be put away.
    if (!state.running || state.paused || state.weaponSwapTimer > 0 || state.armament.windUp !== null) {
      return false;
    }
    if (!this.hasWeapon(weaponId) || state.activeWeaponId === weaponId) {
      return false;
    }
    state.activeWeaponId = weaponId;
    state.weaponSwapTimer = this.getWeapon(weaponId).swapTime;
    state.player.fireCooldown = Math.max(state.player.fireCooldown, state.weaponSwapTimer);
    this.playSfx("swapWeapon");
    this.updateStatus(STATUS.weaponReady(this.getWeapon(weaponId).label));
    return true;
  };

  proto.cycleWeapons = function (direction = 1) {
    const state = this.state;
    if (state.weaponInventory.length < 2) {
      return false;
    }
    const currentIndex = state.weaponInventory.indexOf(state.activeWeaponId);
    const nextIndex = (currentIndex + direction + state.weaponInventory.length) % state.weaponInventory.length;
    return this.switchWeapon(state.weaponInventory[nextIndex]);
  };

  proto.acquireWeapon = function (weaponId) {
    // V3: with the second slot full, the new weapon takes it over. v1 never has it full without
    // already holding the weapon asked for.
    return this.rigArmament(weaponId);
  };

  proto.recomputePlayerStats = function () {
    const state = this.state;
    const stats = { ...BASE_PLAYER_STATS };
    // V3, the difficulty pass: the frame itself is a little tougher.
    if (!this.v3.classic) {
      stats.maxHealth += RC.data.v3.TUNE.frameHealth;
    }

    for (const [id, definition] of Object.entries(PERMANENT_UPGRADES)) {
      // V3: a calibration switched off in the Foundry counts for nothing.
      const level = this.getUpgradeLevelInForce(id);
      if (level > 0 && definition.kind === "minor_stat") {
        definition.apply(stats, level);
      }
    }

    this.eachRunBuffDefinition((buff, buffId, slotKey, scale) => this.applyModule(buff, buffId, stats, scale, slotKey));

    for (const buff of state.activePowerups) {
      POWERUP_STAT_EFFECTS[buff.type]?.(stats);
    }
    this.applyV3Stats(stats);

    const player = state.player;
    player.maxHealth = Math.round(Math.max(TUNING.player.minMaxHealth, stats.maxHealth));
    player.moveSpeed = stats.moveSpeed;
    player.damage = stats.damage;
    player.fireRate = stats.fireRate;
    player.spread = stats.spread;
    player.damageReduction = clamp(stats.damageReduction, 0, TUNING.player.maxDamageReduction);
    player.regenRate = stats.regenRate;
    player.regenDelay = stats.regenDelay;
    player.killHeal = stats.killHeal;
    player.pickupDropChance = clamp(stats.pickupDropChance, 0, TUNING.player.maxPickupDropChance);
    player.bonusBankPoints = stats.bonusBankPoints;
    player.threatBudgetMultiplier = stats.threatBudgetMultiplier;
    player.telegraphScale = stats.telegraphScale;
    player.pierceCount = stats.pierceCount;
    player.eliteMarkIntensity = stats.eliteMarkIntensity;
    player.aimAssist = stats.aimAssist;
    player.health = Math.min(player.health, player.maxHealth);
  };

  proto.applyPowerups = function () {
    const state = this.state;
    state.activePowerups = state.activePowerups.filter((buff) => buff.expiresAt > state.time);
    this.recomputePlayerStats();
  };

  proto.randomPickupType = function () {
    return pickupTypeForRoll(this.random());
  };

  proto.spawnPickup = function (x, y, type) {
    const state = this.state;
    state.pickups.push({
      id: state.nextEntityId++,
      x,
      y,
      type,
      bob: this.rand(0, Math.PI * 2),
      radius: TUNING.player.pickupRadius,
    });
  };

  proto.collectPickup = function (pickup) {
    const state = this.state;
    const definition = POWERUP_DEFS[pickup.type];
    this.playSfx("pickupCollect");
    this.emit("pickupCollected", { pickup });
    if (pickup.type === "medigel") {
      state.player.health = Math.min(state.player.maxHealth, state.player.health + definition.instant);
      this.updateStatus(STATUS.pickupApplied(definition.label));
      return;
    }

    if (pickup.type === "shockAmpoule") {
      for (const enemy of state.enemies) {
        if (enemy.health <= 0) {
          continue;
        }
        if (distance(state.player.x, state.player.y, enemy.x, enemy.y) <= definition.pulseRadius) {
          enemy.slowUntil = Math.max(enemy.slowUntil || 0, state.time + definition.pulseDuration);
          enemy.slowFactor = Math.min(enemy.slowFactor || 1, 1 - definition.pulseSlow);
        }
      }
      this.createBurst(state.player.x, state.player.y, definition.color, 10);
      this.updateStatus(STATUS.pickupDischarged(definition.label));
      return;
    }

    const existing = state.activePowerups.find((buff) => buff.type === pickup.type);
    const expiresAt = state.time + definition.duration;
    if (existing) {
      existing.expiresAt = Math.max(existing.expiresAt, expiresAt);
    } else {
      state.activePowerups.push({
        type: pickup.type,
        expiresAt,
        label: definition.label,
        color: definition.color,
      });
    }
    this.recomputePlayerStats();
    this.updateStatus(STATUS.pickupLive(definition.label));
  };

  proto.updatePickups = function (dt) {
    const state = this.state;
    for (const pickup of state.pickups) {
      pickup.bob += dt * 2.4;
      if (distance(pickup.x, pickup.y, state.player.x, state.player.y) < TUNING.player.pickupCollectRadius) {
        this.collectPickup(pickup);
        pickup.collected = true;
      }
    }
    state.pickups = state.pickups.filter((pickup) => !pickup.collected);
  };

  // What hurt the frame, as DEATH_CAUSES names it. A shot and a pod carry the chassis that made
  // them; a beam, a vent and slag carry their kind; anything else is a hostile, by its chassis.
  // What has no source, or is one of a boss's blows, is named by whatever deals it.
  function causeOf(source) {
    return source.by ?? source.kind ?? source.type;
  }

  // state.lastHurt: what last hurt the frame and where it was, or null: { cause, x, y }.
  proto.damagePlayer = function (amount, source = null, cause = causeOf(source)) {
    const state = this.state;
    if (!(cause in DEATH_CAUSES)) {
      throw new Error(`Nothing names what hurt the frame: ${JSON.stringify(cause)}.`);
    }
    if (!state.running || state.paused || state.gameOver) {
      return;
    }
    // V3: the "ironframe" test code.
    if (state.invincible) {
      return;
    }
    // V3: a seated module may turn some of it, or let more through (sim/modules.js).
    const scaledDamage = amount * (1 - state.player.damageReduction) * this.getModuleIncomingScale(source);
    this.playSfx("playerHurt");
    state.player.health -= scaledDamage;
    state.lastHurt = { cause, x: source ? source.x : null, y: source ? source.y : null };
    // V3: a hit too small to matter to a Reservoir Mesh does not stop regen.
    if (scaledDamage >= state.player.regenShrug) {
      state.player.lastDamageAt = state.time;
    }
    this.emit("playerDamaged", { amount: scaledDamage, source });
    this.eachRunBuffDefinition((buff, buffId, slotKey, scale, entry) => {
      buff.onDamage?.(this, source, scaledDamage, scale * this.getModuleGain(buffId), slotKey, entry);
    });
    if (state.player.health <= 0) {
      state.player.health = 0;
      this.endRun();
    }
  };

  proto.hasClearPath = function (ax, ay, bx, by) {
    const totalDistance = distance(ax, ay, bx, by);
    const steps = Math.max(2, Math.ceil(totalDistance / TUNING.combat.clearPathStep));
    for (let index = 1; index < steps; index += 1) {
      const t = index / steps;
      if (this.isWallAt(lerp(ax, bx, t), lerp(ay, by, t))) {
        return false;
      }
    }
    return true;
  };

  proto.moveWithCollision = function (entity, dx, dy, dt, radius) {
    const startX = entity.x;
    const startY = entity.y;
    const nextX = entity.x + dx * dt;
    const nextY = entity.y + dy * dt;

    if (this.canOccupyPoint(nextX, entity.y, radius)) {
      entity.x = nextX;
    }
    if (this.canOccupyPoint(entity.x, nextY, radius)) {
      entity.y = nextY;
    }

    this.unstickEntity(entity, radius);
    return Math.hypot(entity.x - startX, entity.y - startY);
  };

  proto.getPlayerHazardSlowMultiplier = function () {
    const state = this.state;
    let multiplier = 1;
    for (const hazard of state.hazards) {
      if (distance(state.player.x, state.player.y, hazard.x, hazard.y) <= hazard.radius) {
        multiplier = Math.min(multiplier, hazard.slowFactor);
      }
    }
    // V3: an Anchor Cradle takes part of a slow away.
    const slowed = Math.min(multiplier, this.getGroundSlowMultiplier());
    return (1 - (1 - slowed) * (1 - state.player.holdResist)) * this.getArmamentSpeedMultiplier();
  };

  // V3: the view the descent is seen in. Told as "view" { overhead }.
  proto.setOverhead = function (on) {
    if (this.overhead === on) {
      return false;
    }
    this.overhead = on;
    this.emit("view", { overhead: on });
    return true;
  };

  // V3: faces the player toward a point of the floor, where a turn would be taken. The overhead
  // view's cursor aims with this.
  proto.aimAt = function (x, y) {
    const state = this.state;
    if (!state.running || state.paused || state.gameOver) {
      return;
    }
    const { player } = state;
    if (x !== player.x || y !== player.y) {
      player.angle = Math.atan2(y - player.y, x - player.x);
    }
  };

  // The turn a mouse or a thumb has asked for that has not reached a step yet, in radians.
  proto.pendingTurn = function () {
    return this.state.mouseDelta * TUNING.player.mouseTurnRate * this.turnScale;
  };

  // The picture already shows a pending turn, so an action taken between steps (a shot, a
  // strike) calls this first and goes where the player is looking.
  proto.applyMouseTurn = function () {
    const state = this.state;
    state.player.angle = normalizeAngle(state.player.angle + this.pendingTurn());
    state.mouseDelta = 0;
  };

  // V3: how far ahead a lobbed weapon lands. Its range, or short of the first wall. Seen from
  // overhead with a cursor to aim by, no farther than the cursor (sim.lobReach) and no nearer
  // than OVERHEAD_RULES.lob.least, so that where it lands can be chosen and seen.
  proto.getLobReach = function (range, wallInset) {
    const wanted = this.overhead && this.lobReach !== null ? clamp(this.lobReach, Math.min(OVERHEAD_RULES.lob.least, range), range) : range;
    return Math.max(0, Math.min(wanted, this.castRay(this.state.player.angle).distance - wallInset));
  };

  proto.updatePlayer = function (dt) {
    const state = this.state;
    const player = state.player;
    const keys = state.keys;
    player.fireCooldown = Math.max(0, player.fireCooldown - dt);
    player.meleeCooldown = Math.max(0, player.meleeCooldown - dt);
    state.weaponSwapTimer = Math.max(0, state.weaponSwapTimer - dt);

    const move = (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0) + state.stick.move;
    const strafe = (keys.has("KeyD") ? 1 : 0) - (keys.has("KeyA") ? 1 : 0) + state.stick.strafe;
    // A stick pushed part way walks. Keys, and a stick at full tilt, run: for them this is exactly 1.
    const throttle = Math.min(1, Math.hypot(move, strafe));
    const turn = (keys.has("KeyE") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyQ") || keys.has("ArrowLeft") ? 1 : 0);

    player.angle += this.pendingTurn() + turn * dt * TUNING.player.keyTurnRate * this.turnScale;
    player.angle = normalizeAngle(player.angle);
    state.mouseDelta = 0;

    // V3: "forward" is the way the player faces, or seen from overhead the way the lens looks, so
    // that forward is up the picture whichever way the frame is aiming. Every key means the same
    // in both views: the turn keys turn the frame, which from overhead is how it is aimed
    // without a mouse.
    const heading = this.overhead ? OVERHEAD_RULES.yaw : player.angle;
    const forwardX = Math.cos(heading);
    const forwardY = Math.sin(heading);
    const rightX = Math.cos(heading + Math.PI / 2);
    const rightY = Math.sin(heading + Math.PI / 2);
    const dx = forwardX * move + rightX * strafe;
    const dy = forwardY * move + rightY * strafe;
    const magnitude = Math.hypot(dx, dy) || 1;
    const speed = player.moveSpeed * this.getPlayerHazardSlowMultiplier() * throttle;
    const travelled = this.moveWithCollision(
      player,
      (dx / magnitude) * speed,
      (dy / magnitude) * speed,
      dt,
      PLAYER_RADIUS,
    );

    if (Math.hypot(dx, dy) > 0.01 && travelled > TUNING.player.footstepMinTravel) {
      player.stepAccumulator += travelled;
      if (player.stepAccumulator >= TUNING.player.footstepStride) {
        player.stepAccumulator %= TUNING.player.footstepStride;
        this.playSfx("footstep", {
          volumeScale: clamp(speed / BASE_PLAYER_STATS.moveSpeed, 0.7, 1.2) * 0.9,
          playbackRate: this.fxRand(0.94, 1.03),
        });
      }
    } else {
      player.stepAccumulator = Math.min(player.stepAccumulator, TUNING.player.footstepIdleCarry);
    }

    if (
      state.time - player.lastDamageAt > player.regenDelay &&
      player.health < player.maxHealth &&
      player.regenRate > 0
    ) {
      player.health = Math.min(player.maxHealth, player.health + player.regenRate * dt);
    } else if (player.combatRegen > 0 && player.health < player.maxHealth && player.regenRate > 0) {
      // V3: a Nanosplice keeps part of it running through the delay.
      player.health = Math.min(player.maxHealth, player.health + player.regenRate * player.combatRegen * dt);
    }
  };
})();
