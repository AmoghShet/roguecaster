(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { PLAYER_RADIUS, TUNING } = RC.data.constants;
  const { ENEMY_ARCHETYPES, ELITE_MODS } = RC.data.enemies;
  const { getEliteCount, getWaveHazardCap } = RC.data.waves;
  const { clamp, lerp, distance, normalizeAngle } = RC.core.math;
  const T = TUNING.enemies;

  const CARDINALS = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  const WALK_PROBE_STEP = 0.1;
  // Chassis that walk up to the player. The rest hold a range or an ally and pace about by design.
  const CLOSING_BEHAVIORS = new Set(["melee_chaser", "shield_advancer", "flanker_lunge"]);
  const STUCK_SHARE = 0.3;
  const WANDER_PATH = 0.3;
  const WANDER_RATIO = 0.35;

  proto.applyEliteMod = function (enemy, modId) {
    // V3: its own modifiers are dealt through here too.
    const mod = ELITE_MODS[modId] || RC.data.v3.ELITES[modId];
    if (!mod) {
      return;
    }
    enemy.isElite = true;
    enemy.eliteMod = modId;
    enemy.eliteLabel = mod.label;
    enemy.eliteAccent = mod.accent;
    enemy.reward = Math.round(enemy.reward * T.eliteRewardScale);
    enemy.points += T.elitePointBonus;
    mod.apply(enemy);
  };

  proto.assignWaveElites = function (enemies, wave) {
    const eliteCount = getEliteCount(wave);
    if (!eliteCount || enemies.length === 0) {
      return [];
    }
    const selected = [];
    for (const enemy of this.shuffle([...enemies])) {
      if (selected.length >= eliteCount) {
        break;
      }
      // V3: a formation may have put a chassis of its own on the roster.
      const candidates = RC.data.v3.getChassis(enemy.type).eliteMods.filter((candidate) => candidate !== enemy.eliteMod);
      if (!candidates.length) {
        continue;
      }
      this.applyEliteMod(enemy, this.pick(candidates));
      selected.push(enemy);
    }
    return selected;
  };

  proto.createEnemy = function (type, x, y, wave) {
    const state = this.state;
    // V3: its own chassis are built here too.
    const base = RC.data.v3.getChassis(type);
    const variance = this.rand(T.healthVariance[0], T.healthVariance[1]);
    const waveScale = Math.max(0, wave - 1);
    // V3: a chassis may be one whose health does not rise with the wave.
    const healthScale = base.flatHealth ? 0 : waveScale;
    const speedScale = base.flatSpeed ? 0 : waveScale;
    const earlyPressureBonus = wave <= T.earlyPressureLastWave && !base.ranged ? T.earlyPressureBonus : 1;
    // V3, the difficulty pass: past TUNE.slope.fromWave each further wave adds less than the
    // first game's did. Up to that wave the sum is the first game's.
    const slope = this.v3.classic ? null : RC.data.v3.TUNE.slope;
    const grown = (scale, perWave, later) =>
      slope && scale > slope.fromWave - 1 ? (slope.fromWave - 1) * perWave + (scale - (slope.fromWave - 1)) * later : scale * perWave;
    const healthGrowth = grown(healthScale, T.healthPerWave, slope?.healthPerWave);
    // V3, the difficulty pass: a chassis whose pace over the ground is not the first game's.
    const pace = this.v3.classic ? 1 : RC.data.v3.TUNE.pace[type] ?? 1;
    return {
      id: state.nextEntityId++,
      type,
      x,
      y,
      color: base.color,
      size: base.size * this.rand(T.sizeVariance[0], T.sizeVariance[1]),
      health: base.health * (1 + healthGrowth) * variance,
      maxHealth: base.health * (1 + healthGrowth) * variance,
      speed:
        base.speed *
        pace *
        earlyPressureBonus *
        (1 + speedScale * T.speedPerWave) *
        this.rand(T.speedVariance[0], T.speedVariance[1]),
      damage: base.damage * (1 + grown(waveScale, T.damagePerWave, slope?.damagePerWave)),
      attackRange: base.attackRange,
      attackWindup: base.attackWindup,
      attackRecovery: base.attackRecovery,
      role: base.role,
      behavior: base.behavior,
      reward: Math.round(base.reward * (1 + wave * T.rewardPerWave)),
      points: base.points,
      ranged: base.ranged,
      projectileSpeed: base.projectileSpeed || 0,
      projectileTelegraph: base.projectileTelegraph || base.attackWindup,
      lungeRange: base.lungeRange || 0,
      lungeDistance: base.lungeDistance || 0,
      lungeWindup: base.lungeWindup || base.attackWindup,
      lungeRecovery: base.lungeRecovery || base.attackRecovery,
      relayRadius: base.relayRadius || 0,
      relayMaxLinks: base.relayMaxLinks || 0,
      relaySpeedBuff: base.relaySpeedBuff || 1,
      relayCadenceScale: base.relayCadenceScale || 1,
      braceCone: base.braceCone || 0,
      braceDamageScale: base.braceDamageScale || 1,
      braceMoveScale: base.braceMoveScale || 1,
      facingRate: base.facingRate || 6,
      hazardRadius: base.hazardRadius || 0,
      hazardDuration: base.hazardDuration || 0,
      hazardDamage: base.hazardDamage || 0,
      hazardTickInterval: base.hazardTickInterval || 0.4,
      hazardSlowFactor: base.hazardSlowFactor || 1,
      hazardCastRange: base.hazardCastRange || base.attackRange,
      specialist: Boolean(base.specialist),
      threatCost: base.threatCost,
      burstShotsPerVolley: 1,
      burstShotsRemaining: 0,
      strafeDir: this.random() < 0.5 ? -1 : 1,
      routeBias: this.random() < 0.5 ? -1 : 1,
      blockedTime: 0,
      walked: 0,
      anchorX: x,
      anchorY: y,
      wandering: false,
      rerouteCooldown: 0,
      phaseUntil: 0,
      attackState: "ready",
      attackKind: "standard",
      attackTimer: this.rand(T.initialAttackDelay[0], T.initialAttackDelay[1]),
      aimAngle: 0,
      facingAngle: this.rand(-Math.PI, Math.PI),
      shielded: false,
      braceStrength: 0,
      attackTargetX: x,
      attackTargetY: y,
      supportSpeedScale: 1,
      supportTelegraphScale: 1,
      supportRecoveryScale: 1,
      supportedByRelayCount: 0,
      slowUntil: 0,
      slowFactor: 1,
      isElite: false,
      eliteMod: null,
      eliteLabel: "",
      eliteAccent: "#ffffff",
      markedIntensity: state.player.eliteMarkIntensity,
      flash: 0,
      bob: this.rand(0, Math.PI * 2),
      dead: false,
    };
  };

  proto.spawnEnemyProjectile = function (enemy, angle) {
    const state = this.state;
    const projectile = {
      id: state.nextEntityId++,
      x: enemy.x,
      y: enemy.y,
      vx: Math.cos(angle) * enemy.projectileSpeed,
      vy: Math.sin(angle) * enemy.projectileSpeed,
      radius: T.projectileRadius,
      damage: enemy.damage,
      color: enemy.isElite ? enemy.eliteAccent : enemy.color,
      life: T.projectileLife,
      by: enemy.type,
    };
    state.projectiles.push(projectile);
    this.emit("projectileSpawned", { projectile, enemy });
  };

  proto.getFlowValueAt = function (x, y) {
    const state = this.state;
    const cellX = Math.floor(x);
    const cellY = Math.floor(y);
    if (!this.isInsideMap(cellX, cellY)) {
      return Infinity;
    }
    return state.flowField[cellY * state.mapWidth + cellX];
  };

  proto.getFlowDirection = function (x, y) {
    const state = this.state;
    const cellX = Math.floor(x);
    const cellY = Math.floor(y);
    const here = this.getFlowValueAt(x, y);
    if (!Number.isFinite(here)) {
      return { x: 0, y: 0 };
    }

    let best = here;
    let target = null;
    for (const [dx, dy] of CARDINALS) {
      const nextX = cellX + dx;
      const nextY = cellY + dy;
      if (!this.isFloorCell(nextX, nextY)) {
        continue;
      }
      const distanceValue = state.flowField[nextY * state.mapWidth + nextX];
      if (distanceValue < best) {
        best = distanceValue;
        target = { x: nextX + 0.5, y: nextY + 0.5 };
      }
    }

    if (!target) {
      return { x: 0, y: 0 };
    }
    const dx = target.x - x;
    const dy = target.y - y;
    const length = Math.hypot(dx, dy) || 1;
    return { x: dx / length, y: dy / length };
  };

  proto.isEnemyPhasing = function (enemy) {
    return (enemy.phaseUntil || 0) > this.state.time;
  };

  // Whoever is nearer the player along the route goes first; the older body wins a tie.
  proto.hasRightOfWay = function (enemy, other) {
    const mine = this.getFlowValueAt(enemy.x, enemy.y);
    const theirs = this.getFlowValueAt(other.x, other.y);
    return mine < theirs || (mine === theirs && enemy.id < other.id);
  };

  // An enemy gives way only to those with right of way over it, and by how close they are. v1 had
  // every pair repel each other at full strength anywhere inside the influence radius, so two bodies
  // converging on a one-wide door held each other on its jambs, and a queue never closed up on a
  // body that had stopped to attack.
  proto.getCrowdSteering = function (enemy, baseX, baseY) {
    const phasing = this.isEnemyPhasing(enemy);
    let repelX = 0;
    let repelY = 0;
    let pressure = 0;

    for (const other of this.state.enemies) {
      if (other === enemy || other.health <= 0 || this.hasRightOfWay(enemy, other)) {
        continue;
      }
      const dx = enemy.x - other.x;
      const dy = enemy.y - other.y;
      const dist = Math.hypot(dx, dy) || 0.0001;
      const influenceRadius = enemy.size + other.size + (phasing ? 0.38 : 0.95);
      if (dist >= influenceRadius) {
        continue;
      }
      const aheadDot = (other.x - enemy.x) * baseX + (other.y - enemy.y) * baseY;
      const aheadWeight = (aheadDot > 0 ? 1.28 : 0.82) * (phasing ? 0.28 : 1);
      const weight = ((influenceRadius - dist) / influenceRadius) * aheadWeight;
      repelX += (dx / dist) * weight;
      repelY += (dy / dist) * weight;
      pressure += weight;
    }

    const length = Math.hypot(repelX, repelY) || 1;
    const give = Math.min(1, pressure);
    return { x: (repelX / length) * give, y: (repelY / length) * give, strength: Math.min(1.45, pressure) };
  };

  // Stuck is getting under a share of the step it asked for or, for a chassis closing on the player,
  // stepping without getting anywhere (jitter against a corner or another body; judged once per
  // WANDER_PATH of walking). v1 used a fixed 0.012 per tick: 30% of a scout's step but 84% of a
  // braced bulwark's, so a slow chassis counted as stuck whenever it was deflected and teleported
  // its way down corridors, while jitter never counted at all.
  proto.isStuck = function (enemy, movedDistance, askedStep) {
    if (movedDistance < askedStep * STUCK_SHARE) {
      return true;
    }
    if (!CLOSING_BEHAVIORS.has(enemy.behavior)) {
      return false;
    }
    enemy.walked += movedDistance;
    if (enemy.walked >= WANDER_PATH) {
      enemy.wandering = distance(enemy.x, enemy.y, enemy.anchorX, enemy.anchorY) < enemy.walked * WANDER_RATIO;
      enemy.walked = 0;
      enemy.anchorX = enemy.x;
      enemy.anchorY = enemy.y;
    }
    return enemy.wandering;
  };

  proto.hasTrafficPressure = function (enemy) {
    for (const other of this.state.enemies) {
      if (other === enemy || other.health <= 0) {
        continue;
      }
      if (distance(enemy.x, enemy.y, other.x, other.y) < enemy.size + other.size + 0.34) {
        return true;
      }
    }
    return false;
  };

  proto.getCrowdPenaltyAt = function (enemy, x, y) {
    let penalty = 0;
    for (const other of this.state.enemies) {
      if (other === enemy || other.health <= 0) {
        continue;
      }
      const dist = distance(x, y, other.x, other.y);
      const threshold = enemy.size + other.size + 0.72;
      if (dist < threshold) {
        penalty += (threshold - dist) / threshold;
      }
    }
    return penalty;
  };

  proto.findTrafficReleasePoint = function (enemy, maxRing = 6) {
    const cellX = Math.floor(enemy.x);
    const cellY = Math.floor(enemy.y);
    const currentFlow = this.getFlowValueAt(enemy.x, enemy.y);
    let best = null;

    for (let ring = 1; ring <= maxRing; ring += 1) {
      for (let offsetY = -ring; offsetY <= ring; offsetY += 1) {
        for (let offsetX = -ring; offsetX <= ring; offsetX += 1) {
          const sampleX = cellX + offsetX;
          const sampleY = cellY + offsetY;
          if (!this.isFloorCell(sampleX, sampleY)) {
            continue;
          }
          const candidateX = sampleX + 0.5;
          const candidateY = sampleY + 0.5;
          if (!this.canOccupyPoint(candidateX, candidateY, enemy.size)) {
            continue;
          }
          const flowValue = this.getFlowValueAt(candidateX, candidateY);
          if (!Number.isFinite(flowValue)) {
            continue;
          }
          const travelCost = distance(enemy.x, enemy.y, candidateX, candidateY);
          const progress = currentFlow - flowValue;
          const crowdPenalty = this.getCrowdPenaltyAt(enemy, candidateX, candidateY);
          const score = progress * 3.4 - travelCost * 0.9 - crowdPenalty * 1.6;
          if (!best || score > best.score) {
            best = { x: candidateX, y: candidateY, score, progress };
          }
        }
      }
      if (best && (best.progress > 0.2 || best.score > 0.35)) {
        return best;
      }
    }

    return best && best.score > 0.45 ? best : null;
  };

  proto.teleportEnemy = function (enemy, x, y) {
    const fromX = enemy.x;
    const fromY = enemy.y;
    enemy.x = x;
    enemy.y = y;
    this.emit("enemyTeleported", { enemy, fromX, fromY });
  };

  proto.releaseEnemyTraffic = function (enemy, maxRing = 6) {
    const rescuePoint = this.findTrafficReleasePoint(enemy, maxRing);
    if (!rescuePoint) {
      return false;
    }
    this.teleportEnemy(enemy, rescuePoint.x, rescuePoint.y);
    enemy.phaseUntil = Math.max(enemy.phaseUntil || 0, this.state.time + 0.85);
    enemy.rerouteCooldown = Math.max(enemy.rerouteCooldown, 0.5);
    enemy.routeBias *= this.random() < 0.5 ? -1 : 1;
    enemy.strafeDir *= this.random() < 0.5 ? -1 : 1;
    enemy.blockedTime = 0.04;
    return true;
  };

  proto.forceAdvanceEnemy = function (enemy) {
    const flowDirection = this.getFlowDirection(enemy.x, enemy.y);
    if (Math.hypot(flowDirection.x, flowDirection.y) < 0.1) {
      return false;
    }
    const target = this.findNearestOpenPoint(
      enemy.x + flowDirection.x * 1.35,
      enemy.y + flowDirection.y * 1.35,
      enemy.size,
      8,
    );
    if (!target) {
      return false;
    }
    this.teleportEnemy(enemy, target.x, target.y);
    enemy.phaseUntil = Math.max(enemy.phaseUntil || 0, this.state.time + 0.7);
    enemy.blockedTime = 0.02;
    enemy.rerouteCooldown = Math.max(enemy.rerouteCooldown, 0.38);
    return true;
  };

  function rotateTowardsAngle(current, target, maxStep) {
    const delta = normalizeAngle(target - current);
    if (Math.abs(delta) <= maxStep) {
      return target;
    }
    return normalizeAngle(current + Math.sign(delta) * maxStep);
  }

  proto.getEnemyTelegraphDuration = function (enemy, attackKind = enemy.attackKind || "standard") {
    const base =
      attackKind === "lunge"
        ? enemy.lungeWindup || enemy.attackWindup
        : attackKind === "seed"
          ? enemy.projectileTelegraph || enemy.attackWindup
          : enemy.ranged
            ? enemy.projectileTelegraph || enemy.attackWindup
            : enemy.attackWindup;
    return base * this.state.player.telegraphScale * (enemy.supportTelegraphScale || 1);
  };

  proto.getEnemyRecoveryDuration = function (enemy, attackKind = enemy.attackKind || "standard") {
    const base = attackKind === "lunge" ? enemy.lungeRecovery || enemy.attackRecovery : enemy.attackRecovery;
    return base * (enemy.supportRecoveryScale || 1);
  };

  proto.dashEnemyAlong = function (enemy, angle, distanceToTravel) {
    const steps = Math.max(1, Math.ceil(distanceToTravel / 0.12));
    const stepDistance = distanceToTravel / steps;
    let moved = 0;
    for (let index = 0; index < steps; index += 1) {
      const nextX = enemy.x + Math.cos(angle) * stepDistance;
      const nextY = enemy.y + Math.sin(angle) * stepDistance;
      if (!this.canOccupyPoint(nextX, nextY, enemy.size)) {
        break;
      }
      enemy.x = nextX;
      enemy.y = nextY;
      moved += stepDistance;
    }
    return moved;
  };

  proto.findNearestFloorPoint = function (x, y, radius = 0.12, maxRing = 4) {
    const cellX = Math.floor(x);
    const cellY = Math.floor(y);
    let best = null;
    for (let ring = 0; ring <= maxRing; ring += 1) {
      for (let offsetY = -ring; offsetY <= ring; offsetY += 1) {
        for (let offsetX = -ring; offsetX <= ring; offsetX += 1) {
          const sampleX = cellX + offsetX;
          const sampleY = cellY + offsetY;
          if (!this.isFloorCell(sampleX, sampleY)) {
            continue;
          }
          const worldX = sampleX + 0.5;
          const worldY = sampleY + 0.5;
          if (!this.canOccupyPoint(worldX, worldY, radius)) {
            continue;
          }
          const score = distance(x, y, worldX, worldY);
          if (!best || score < best.score) {
            best = { x: worldX, y: worldY, score };
          }
        }
      }
      if (best) {
        return best;
      }
    }
    const fallback = this.pick(this.state.floorCells);
    return fallback ? { x: fallback.x + 0.5, y: fallback.y + 0.5, score: 0 } : null;
  };

  proto.spawnHazardPod = function (enemy, x, y) {
    const state = this.state;
    if (state.hazards.length >= getWaveHazardCap(state.wave)) {
      return false;
    }
    const point = this.findNearestFloorPoint(x, y, enemy.hazardRadius * 0.32);
    if (!point) {
      return false;
    }
    const color = enemy.isElite ? enemy.eliteAccent : enemy.color;
    const hazard = {
      id: state.nextEntityId++,
      x: point.x,
      y: point.y,
      radius: enemy.hazardRadius,
      life: enemy.hazardDuration,
      maxLife: enemy.hazardDuration,
      damage: enemy.hazardDamage,
      tickInterval: enemy.hazardTickInterval,
      tickTimer: 0,
      slowFactor: enemy.hazardSlowFactor,
      color,
      by: enemy.type,
    };
    state.hazards.push(hazard);
    this.createBurst(point.x, point.y, color, 8);
    this.emit("hazardSpawned", { hazard, enemy });
    return true;
  };

  proto.applyRelaySupportLinks = function () {
    const state = this.state;
    state.relayLinks = [];
    for (const enemy of state.enemies) {
      enemy.supportSpeedScale = 1;
      enemy.supportTelegraphScale = 1;
      enemy.supportRecoveryScale = 1;
      enemy.supportedByRelayCount = 0;
    }
    for (const relay of state.enemies) {
      if (relay.health <= 0 || relay.behavior !== "support_link") {
        continue;
      }
      const targets = state.enemies
        .filter(
          (enemy) =>
            enemy !== relay &&
            enemy.health > 0 &&
            enemy.type !== "relay" &&
            distance(relay.x, relay.y, enemy.x, enemy.y) <= relay.relayRadius,
        )
        .sort((a, b) => distance(relay.x, relay.y, a.x, a.y) - distance(relay.x, relay.y, b.x, b.y))
        .slice(0, relay.relayMaxLinks);

      for (const target of targets) {
        target.supportedByRelayCount += 1;
        target.supportSpeedScale *= relay.relaySpeedBuff;
        target.supportTelegraphScale *= relay.relayCadenceScale;
        target.supportRecoveryScale *= relay.relayCadenceScale;
        state.relayLinks.push({
          from: relay,
          to: target,
          color: relay.isElite ? relay.eliteAccent : relay.color,
        });
      }
    }
  };

  proto.isBulwarkBraceBlocking = function (enemy, sourceX, sourceY) {
    if (enemy.type !== "bulwark" || !enemy.shielded) {
      return false;
    }
    const hitAngle = Math.atan2(sourceY - enemy.y, sourceX - enemy.x);
    return Math.abs(normalizeAngle(hitAngle - enemy.facingAngle)) <= (enemy.braceCone || 0) * 0.5;
  };

  proto.separateEnemies = function () {
    const enemies = this.state.enemies;
    for (let i = 0; i < enemies.length; i += 1) {
      for (let j = i + 1; j < enemies.length; j += 1) {
        const a = enemies[i];
        const b = enemies[j];
        if (a.boss || b.boss) {
          continue;
        }
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const distanceBetween = Math.hypot(dx, dy) || 0.0001;
        const jammed = (a.blockedTime || 0) > 0.18 || (b.blockedTime || 0) > 0.18;
        const phasing = this.isEnemyPhasing(a) || this.isEnemyPhasing(b);
        const desiredDistance = (a.size + b.size) * (phasing ? 0.14 : jammed ? 0.5 : a.ranged || b.ranged ? 0.84 : meleeShare(this, "apart", 0.84));
        const overlap = desiredDistance - distanceBetween;
        if (overlap > 0) {
          const pushStrength = phasing ? 0.12 : jammed ? 0.24 : 0.45;
          const pushX = (dx / distanceBetween) * overlap * pushStrength;
          const pushY = (dy / distanceBetween) * overlap * pushStrength;
          // v1 pushed through walls and then snapped each body to the nearest cell centre, which
          // in a one-wide corridor put them back on top of each other.
          this.moveWithCollision(a, -pushX, -pushY, 1, a.size);
          this.moveWithCollision(b, pushX, pushY, 1, b.size);
        }
      }
    }
  };

  proto.startEnemyAttack = function (enemy, angleToPlayer, attackKind = "standard", targetPoint = null) {
    const player = this.state.player;
    enemy.attackState = "windup";
    enemy.attackKind = attackKind;
    enemy.aimAngle = angleToPlayer;
    enemy.attackTargetX = targetPoint?.x ?? player.x;
    enemy.attackTargetY = targetPoint?.y ?? player.y;
    enemy.attackTimer = this.getEnemyTelegraphDuration(enemy, attackKind);
    enemy.attackDuration = enemy.attackTimer;
    enemy.burstShotsRemaining = enemy.burstShotsPerVolley;
    this.emit("enemyAttackStarted", { enemy, kind: attackKind });
  };

  proto.resolveEnemyAttack = function (enemy, distToPlayer, clearPath) {
    const player = this.state.player;
    const kind = enemy.attackKind;
    // V3: an Arrestor's throw is not a strike.
    if (kind === "ring") {
      this.resolveRingThrow(enemy);
      return;
    }
    // V3: nor is the end of a Ram's plant, or of its run.
    if (kind === "charge") {
      this.resolveCharge(enemy);
      return;
    }
    // V3: nor a Sighter's beam.
    if (kind === "beam") {
      this.resolveBeam(enemy);
      return;
    }
    if (kind === "seed") {
      this.spawnHazardPod(enemy, enemy.attackTargetX, enemy.attackTargetY);
      enemy.attackState = "recover";
      enemy.attackTimer = this.getEnemyRecoveryDuration(enemy, "seed");
      enemy.strafeDir *= this.random() < 0.5 ? -1 : 1;
      this.emit("enemyAttackResolved", { enemy, kind });
      return;
    }

    if (kind === "lunge") {
      this.dashEnemyAlong(
        enemy,
        enemy.aimAngle,
        Math.min(enemy.lungeDistance || 0.9, Math.max(0.2, distToPlayer - enemy.attackRange * 0.55)),
      );
      if (
        this.hasClearPath(enemy.x, enemy.y, player.x, player.y) &&
        distance(enemy.x, enemy.y, player.x, player.y) <= enemy.attackRange + 0.16
      ) {
        this.damagePlayer(enemy.damage, enemy);
      }
      enemy.attackState = "recover";
      enemy.attackTimer = this.getEnemyRecoveryDuration(enemy, "lunge");
      enemy.routeBias *= this.random() < 0.5 ? -1 : 1;
      this.emit("enemyAttackResolved", { enemy, kind });
      return;
    }

    if (enemy.ranged) {
      this.spawnEnemyProjectile(enemy, enemy.aimAngle);
      enemy.burstShotsRemaining -= 1;
      if (enemy.burstShotsRemaining > 0) {
        enemy.attackState = "burst_pause";
        enemy.attackTimer = T.burstPause * player.telegraphScale * (enemy.supportTelegraphScale || 1);
      } else {
        enemy.attackState = "recover";
        enemy.attackTimer = this.getEnemyRecoveryDuration(enemy);
        enemy.strafeDir *= this.random() < 0.5 ? -1 : 1;
      }
      this.emit("enemyAttackResolved", { enemy, kind: "ranged" });
      return;
    }

    if (clearPath && distToPlayer <= enemy.attackRange + 0.12) {
      this.damagePlayer(enemy.damage, enemy);
    }
    enemy.attackState = "recover";
    enemy.attackTimer = this.getEnemyRecoveryDuration(enemy);
    this.emit("enemyAttackResolved", { enemy, kind });
  };

  // Whether the body, not only a sight line, fits along the straight walk at the player. The sight
  // line has no width: v1 chased along it, caught the body on the corner it grazed and stayed there.
  proto.canWalkStraight = function (enemy, directionX, directionY, distToPlayer) {
    const reach = distToPlayer - enemy.attackRange * 0.86;
    for (let travelled = WALK_PROBE_STEP; travelled < reach; travelled += WALK_PROBE_STEP) {
      if (!this.canOccupyPoint(enemy.x + directionX * travelled, enemy.y + directionY * travelled, enemy.size)) {
        return false;
      }
    }
    return true;
  };

  // V3, the difficulty pass: a share that TUNE.melee sets in place of the first game's.
  function meleeShare(sim, lever, first) {
    return sim.v3.classic ? first : RC.data.v3.TUNE.melee[lever];
  }

  function result(moveX, moveY, desiredFacing, speedScale = 1, shielded = false) {
    return { moveX, moveY, desiredFacing, speedScale, shielded };
  }

  proto.runMeleeChaserBehavior = function (enemy, context) {
    const { clearPath, clearWalk, distToPlayer, directionX, directionY, flowDirection, angleToPlayer } = context;
    let moveX = 0;
    let moveY = 0;
    if (distToPlayer > enemy.attackRange * meleeShare(this, "stop", 0.9)) {
      moveX = clearWalk ? directionX : flowDirection.x;
      moveY = clearWalk ? directionY : flowDirection.y;
    }
    if (
      enemy.attackState === "ready" &&
      clearPath &&
      distToPlayer <= enemy.attackRange + 0.14 &&
      enemy.attackTimer <= 0
    ) {
      this.startEnemyAttack(enemy, angleToPlayer);
    }
    return result(moveX, moveY, angleToPlayer);
  };

  proto.runRangedStraferBehavior = function (enemy, context) {
    const { clearPath, distToPlayer, directionX, directionY, flowDirection, angleToPlayer } = context;
    const preferred = enemy.attackRange;
    let moveX = 0;
    let moveY = 0;

    if (!clearPath || distToPlayer > preferred + 0.7) {
      moveX = flowDirection.x || directionX;
      moveY = flowDirection.y || directionY;
    } else if (distToPlayer < preferred - 0.9) {
      moveX = -directionX;
      moveY = -directionY;
    } else if (enemy.attackState === "ready" || enemy.attackState === "recover") {
      const strafeAngle = angleToPlayer + (enemy.strafeDir * Math.PI) / 2;
      moveX = Math.cos(strafeAngle) * 0.62;
      moveY = Math.sin(strafeAngle) * 0.62;
    }

    if (
      enemy.attackState === "ready" &&
      clearPath &&
      distToPlayer <= preferred + 0.65 &&
      enemy.attackTimer <= 0
    ) {
      this.startEnemyAttack(enemy, angleToPlayer);
    }
    return result(moveX, moveY, angleToPlayer);
  };

  proto.runFlankerLungeBehavior = function (enemy, context) {
    const { clearPath, clearWalk, distToPlayer, directionX, directionY, flowDirection, angleToPlayer } = context;
    let moveX = 0;
    let moveY = 0;
    const flankWeight =
      clearPath && distToPlayer < enemy.lungeRange + 1.15
        ? clamp((enemy.lungeRange + 1.15 - distToPlayer) / Math.max(enemy.lungeRange, 0.001), 0.2, 0.72)
        : 0.22;
    const flankX = -directionY * enemy.routeBias;
    const flankY = directionX * enemy.routeBias;

    if (
      enemy.attackState === "ready" &&
      clearPath &&
      distToPlayer <= enemy.lungeRange &&
      distToPlayer > enemy.attackRange * 1.06 &&
      enemy.attackTimer <= 0
    ) {
      this.startEnemyAttack(enemy, angleToPlayer, "lunge");
    } else if (distToPlayer > enemy.attackRange * 0.86) {
      if (clearWalk) {
        moveX = directionX + flankX * flankWeight;
        moveY = directionY + flankY * flankWeight;
      } else {
        moveX = flowDirection.x;
        moveY = flowDirection.y;
      }
    } else {
      moveX = -directionX * 0.36 + flankX * 0.52;
      moveY = -directionY * 0.36 + flankY * 0.52;
    }
    return result(moveX, moveY, angleToPlayer);
  };

  proto.runSupportLinkBehavior = function (enemy, context) {
    const { clearPath, distToPlayer, directionX, directionY, angleToPlayer } = context;
    let moveX = 0;
    let moveY = 0;
    let desiredFacing = angleToPlayer;

    const nearestAlly = this.state.enemies
      .filter((other) => other !== enemy && other.health > 0 && other.type !== "relay")
      .sort((a, b) => distance(enemy.x, enemy.y, a.x, a.y) - distance(enemy.x, enemy.y, b.x, b.y))[0];

    if (distToPlayer < 1.45) {
      moveX = -directionX;
      moveY = -directionY;
    } else if (nearestAlly) {
      const allyAngle = Math.atan2(nearestAlly.y - enemy.y, nearestAlly.x - enemy.x);
      const allyDistance = distance(enemy.x, enemy.y, nearestAlly.x, nearestAlly.y);
      desiredFacing = allyAngle;
      if (allyDistance > 1.35) {
        moveX = Math.cos(allyAngle);
        moveY = Math.sin(allyAngle);
      } else if (allyDistance < 0.8) {
        moveX = -Math.cos(allyAngle) * 0.58;
        moveY = -Math.sin(allyAngle) * 0.58;
      } else {
        const orbitAngle = allyAngle + (enemy.strafeDir * Math.PI) / 2;
        moveX = Math.cos(orbitAngle) * 0.52;
        moveY = Math.sin(orbitAngle) * 0.52;
      }
    } else if (distToPlayer > 2.3) {
      moveX = directionX * 0.44;
      moveY = directionY * 0.44;
    }

    if (
      enemy.attackState === "ready" &&
      clearPath &&
      distToPlayer <= enemy.attackRange + 0.08 &&
      enemy.attackTimer <= 0
    ) {
      this.startEnemyAttack(enemy, angleToPlayer);
    }
    return result(moveX, moveY, desiredFacing);
  };

  proto.runShieldAdvancerBehavior = function (enemy, context) {
    const { clearPath, clearWalk, distToPlayer, directionX, directionY, flowDirection, angleToPlayer } = context;
    let moveX = 0;
    let moveY = 0;
    const shielded = enemy.attackState === "ready" && distToPlayer > enemy.attackRange * 0.94;

    if (
      enemy.attackState === "ready" &&
      clearPath &&
      distToPlayer <= enemy.attackRange + 0.18 &&
      enemy.attackTimer <= 0
    ) {
      this.startEnemyAttack(enemy, angleToPlayer);
    } else if (distToPlayer > enemy.attackRange * meleeShare(this, "stop", 0.9)) {
      moveX = clearWalk ? directionX : flowDirection.x;
      moveY = clearWalk ? directionY : flowDirection.y;
    }
    return result(moveX, moveY, angleToPlayer, shielded ? enemy.braceMoveScale : 1, shielded);
  };

  proto.runHazardThrowerBehavior = function (enemy, context) {
    const state = this.state;
    const { clearPath, distToPlayer, directionX, directionY, flowDirection, angleToPlayer } = context;
    let moveX = 0;
    let moveY = 0;
    const preferred = enemy.hazardCastRange;
    const canSeed = state.hazards.length < getWaveHazardCap(state.wave);

    if (
      enemy.attackState === "ready" &&
      clearPath &&
      canSeed &&
      distToPlayer <= preferred + 0.45 &&
      enemy.attackTimer <= 0
    ) {
      this.startEnemyAttack(enemy, angleToPlayer, "seed", { x: state.player.x, y: state.player.y });
    } else if (!clearPath || distToPlayer > preferred + 0.75) {
      moveX = flowDirection.x || directionX;
      moveY = flowDirection.y || directionY;
    } else if (distToPlayer < preferred - 1.05) {
      moveX = -directionX;
      moveY = -directionY;
    } else if (enemy.attackState === "ready" || enemy.attackState === "recover") {
      const strafeAngle = angleToPlayer + (enemy.strafeDir * Math.PI) / 2;
      moveX = Math.cos(strafeAngle) * 0.58;
      moveY = Math.sin(strafeAngle) * 0.58;
    }
    return result(moveX, moveY, angleToPlayer);
  };

  proto.runEnemyBehavior = function (enemy, context) {
    switch (enemy.behavior) {
      case "ranged_strafer":
        return this.runRangedStraferBehavior(enemy, context);
      case "flanker_lunge":
        return this.runFlankerLungeBehavior(enemy, context);
      case "support_link":
        return this.runSupportLinkBehavior(enemy, context);
      case "shield_advancer":
        return this.runShieldAdvancerBehavior(enemy, context);
      case "hazard_thrower":
        return this.runHazardThrowerBehavior(enemy, context);
      case "melee_chaser":
        return this.runMeleeChaserBehavior(enemy, context);
      // V3: the Arrestor.
      case "ring_thrower":
        return this.runRingThrowerBehavior(enemy, context);
      // V3: the Ram, the Sighter, the Shade.
      case "line_charger":
        return this.runLineChargerBehavior(enemy, context);
      case "line_marksman":
        return this.runLineMarksmanBehavior(enemy, context);
      case "unseen_stalker":
        return this.runUnseenStalkerBehavior(enemy, context);
      default:
        throw new Error(`Unknown enemy behaviour "${enemy.behavior}".`);
    }
  };

  proto.updateEnemies = function (dt) {
    const state = this.state;
    const player = state.player;
    this.applyRelaySupportLinks();

    for (const enemy of state.enemies) {
      // v1 ran a corpse through one more tick, where it could still land a hit.
      if (enemy.health <= 0) {
        continue;
      }
      // V3: a boss's body is moved by its boss and by nothing here (sim/bosses.js).
      if (enemy.boss) {
        enemy.flash = Math.max(0, enemy.flash - dt);
        continue;
      }
      enemy.attackTimer -= dt;
      enemy.flash = Math.max(0, enemy.flash - dt);
      enemy.bob += dt * 2.2;
      enemy.rerouteCooldown = Math.max(0, enemy.rerouteCooldown - dt);

      const dx = player.x - enemy.x;
      const dy = player.y - enemy.y;
      const distToPlayer = Math.hypot(dx, dy);
      const directionX = dx / (distToPlayer || 1);
      const directionY = dy / (distToPlayer || 1);
      const angleToPlayer = Math.atan2(directionY, directionX);
      const clearPath = this.hasClearPath(enemy.x, enemy.y, player.x, player.y);
      const flowDirection = this.getFlowDirection(enemy.x, enemy.y);
      const slowMultiplier = enemy.slowUntil > state.time ? enemy.slowFactor || T.defaultSlowFactor : 1;

      if (enemy.attackState === "windup" || enemy.attackState === "burst_pause") {
        if (enemy.attackTimer <= 0) {
          this.resolveEnemyAttack(enemy, distToPlayer, clearPath);
        }
      } else if (enemy.attackState === "recover" && enemy.attackTimer <= 0) {
        enemy.attackState = "ready";
        enemy.attackKind = "standard";
        enemy.attackTimer = 0;
      }

      const behaviorState = this.runEnemyBehavior(enemy, {
        clearPath,
        clearWalk: clearPath && this.canWalkStraight(enemy, directionX, directionY, distToPlayer),
        distToPlayer,
        directionX,
        directionY,
        angleToPlayer,
        flowDirection,
      });

      // V3: a dazed Bulwark cannot brace.
      enemy.shielded = behaviorState.shielded && !this.isDazed(enemy);
      enemy.braceStrength = lerp(enemy.braceStrength || 0, enemy.shielded ? 1 : 0, clamp(dt * 7, 0, 1));
      let moveX = behaviorState.moveX;
      let moveY = behaviorState.moveY;
      if (Number.isFinite(behaviorState.desiredFacing)) {
        enemy.facingAngle = rotateTowardsAngle(
          enemy.facingAngle,
          behaviorState.desiredFacing,
          (enemy.facingRate || 6) * dt,
        );
      }

      const phasing = this.isEnemyPhasing(enemy);
      const moveMagnitude = Math.hypot(moveX, moveY);
      if (moveMagnitude > 0.001) {
        const baseX = moveX / moveMagnitude;
        const baseY = moveY / moveMagnitude;
        const crowd = this.getCrowdSteering(enemy, baseX, baseY);
        const flankX = -baseY * enemy.routeBias;
        const flankY = baseX * enemy.routeBias;
        const avoidStrength = enemy.ranged ? 0.52 : 0.72;
        const flankStrength = Math.min(
          enemy.ranged ? 0.28 : 0.42,
          0.08 + crowd.strength * (enemy.ranged ? 0.14 : 0.26),
        );
        const jamBackoff =
          !enemy.ranged && enemy.blockedTime > 0.12 && !phasing ? Math.min(0.22, enemy.blockedTime * 0.8) : 0;
        const crowdScale = phasing ? 0.18 : 1;
        const flankScale = phasing ? 0.58 : 1;

        moveX = baseX + crowd.x * avoidStrength * crowdScale + flankX * flankStrength * flankScale - baseX * jamBackoff;
        moveY = baseY + crowd.y * avoidStrength * crowdScale + flankY * flankStrength * flankScale - baseY * jamBackoff;

        const steeredMagnitude = Math.hypot(moveX, moveY) || 1;
        moveX /= steeredMagnitude;
        moveY /= steeredMagnitude;
      }

      const stateSpeedMultiplier =
        enemy.attackState === "windup"
          ? enemy.ranged
            ? 0.08
            : 0.58
          : enemy.attackState === "recover"
            ? enemy.ranged
              ? 0.84
              : 0.9
            : 1;
      // Multiplied left to right from the direction, as v1 does: grouping the factors first changes
      // the last bit of the result, and a fight then drifts away from v1's within seconds.
      const supportScale = enemy.supportSpeedScale || 1;
      const behaviorScale = behaviorState.speedScale || 1;
      const stepX = moveX * enemy.speed * slowMultiplier * stateSpeedMultiplier * supportScale * behaviorScale;
      const stepY = moveY * enemy.speed * slowMultiplier * stateSpeedMultiplier * supportScale * behaviorScale;
      const movedDistance = this.moveWithCollision(enemy, stepX, stepY, dt, enemy.size);

      if (moveMagnitude > 0.12 && this.isStuck(enemy, movedDistance, Math.hypot(stepX, stepY) * dt)) {
        enemy.blockedTime = Math.min(0.5, enemy.blockedTime + dt);
      } else {
        enemy.blockedTime = Math.max(0, enemy.blockedTime - dt * 1.6);
      }

      const trafficPressure = this.hasTrafficPressure(enemy);
      if (enemy.blockedTime > 0.12 && trafficPressure) {
        enemy.phaseUntil = Math.max(enemy.phaseUntil || 0, state.time + 0.72);
      }

      const fewLeft = state.enemies.length <= 3;
      if (enemy.blockedTime > (fewLeft ? 0.16 : 0.24) && enemy.rerouteCooldown <= 0 && trafficPressure) {
        if (this.releaseEnemyTraffic(enemy, fewLeft ? 7 : 6)) {
          continue;
        }
      }

      if (fewLeft && enemy.blockedTime > 0.34 && trafficPressure && this.forceAdvanceEnemy(enemy)) {
        continue;
      }

      if (enemy.blockedTime > 0.22 && enemy.rerouteCooldown <= 0) {
        enemy.routeBias *= -1;
        enemy.strafeDir *= -1;
        enemy.rerouteCooldown = 0.46;
        enemy.blockedTime = 0.08;
      }
    }

    state.enemies = state.enemies.filter((enemy) => enemy.health > 0);
    state.relayLinks = state.relayLinks.filter((link) => link.from.health > 0 && link.to.health > 0);
    this.separateEnemies();
  };

  proto.updateHazards = function (dt) {
    const state = this.state;
    for (const hazard of state.hazards) {
      hazard.life -= dt;
      hazard.tickTimer -= dt;
      const insideHazard = distance(hazard.x, hazard.y, state.player.x, state.player.y) <= hazard.radius;
      if (insideHazard && hazard.tickTimer <= 0) {
        this.damagePlayer(hazard.damage, hazard);
        hazard.tickTimer = hazard.tickInterval;
        this.createBurst(state.player.x, state.player.y, hazard.color, 4);
      }
    }
    state.hazards = state.hazards.filter((hazard) => hazard.life > 0);
  };

  proto.updateProjectiles = function (dt) {
    const state = this.state;
    for (const projectile of state.projectiles) {
      projectile.life -= dt;
      projectile.x += projectile.vx * dt;
      projectile.y += projectile.vy * dt;

      if (this.isWallAt(projectile.x, projectile.y)) {
        projectile.life = 0;
        this.createBurst(projectile.x, projectile.y, projectile.color, 4);
        continue;
      }

      if (distance(projectile.x, projectile.y, state.player.x, state.player.y) < PLAYER_RADIUS + projectile.radius) {
        this.damagePlayer(projectile.damage, projectile);
        projectile.life = 0;
        this.createBurst(projectile.x, projectile.y, projectile.color, 4);
      }
    }
    state.projectiles = state.projectiles.filter((projectile) => projectile.life > 0);
  };
})();
