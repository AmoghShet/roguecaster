(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { SPAWN_SECTOR_COUNT, RUN_BUFF_LANES, RUN_BUFF_LANE_LABELS, TUNING } = RC.data.constants;
  const { ENEMY_ARCHETYPES } = RC.data.enemies;
  const W = RC.data.waves;
  const M = RC.data.modules;
  const { STATUS } = RC.data.copy;
  const { REFIT_COPY } = RC.data.v3;
  const { distance, normalizeAngle } = RC.core.math;
  const T = TUNING.waves;

  const CARDINALS = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  // state.flowField is a Float32Array of BFS step counts from the player's cell, row-major over
  // the current stage; unreachable cells are Infinity.
  proto.rebuildFlowField = function () {
    const state = this.state;
    const width = state.mapWidth;
    const field = new Float32Array(width * state.mapHeight).fill(Infinity);
    const originX = Math.floor(state.player.x);
    const originY = Math.floor(state.player.y);

    if (!this.isFloorCell(originX, originY)) {
      state.flowField = field;
      return;
    }

    const queue = new Int32Array(field.length);
    let head = 0;
    let tail = 0;
    queue[tail++] = originY * width + originX;
    field[originY * width + originX] = 0;

    while (head < tail) {
      const current = queue[head++];
      const currentX = current % width;
      const currentY = (current - currentX) / width;
      const nextDistance = field[current] + 1;
      for (const [dx, dy] of CARDINALS) {
        const nextX = currentX + dx;
        const nextY = currentY + dy;
        if (!this.isFloorCell(nextX, nextY) || field[nextY * width + nextX] <= nextDistance) {
          continue;
        }
        field[nextY * width + nextX] = nextDistance;
        queue[tail++] = nextY * width + nextX;
      }
    }

    state.flowField = field;
    state.flowTimer = T.flowFieldInterval;
  };

  function getSpawnSector(angle) {
    return (
      Math.floor(((normalizeAngle(angle) + Math.PI) / (Math.PI * 2)) * SPAWN_SECTOR_COUNT) % SPAWN_SECTOR_COUNT
    );
  }

  proto.findSpawnPoint = function (minDistance, occupied, radius, sectorUsage) {
    const state = this.state;
    const player = state.player;
    const preferredSpacing = Math.max(T.spawnSpacingMin, radius * T.spawnSpacingRadiusScale);
    // V3: once the map has grown past the Foundry, arrivals land near the frame.
    const candidates = this.getArrivalCells()
      .map((cell) => {
        const centerX = cell.x + 0.5;
        const centerY = cell.y + 0.5;
        return {
          x: cell.x,
          y: cell.y,
          score: distance(centerX, centerY, player.x, player.y),
          sector: getSpawnSector(Math.atan2(centerY - player.y, centerX - player.x)),
        };
      })
      .filter((cell) => this.canOccupyPoint(cell.x + 0.5, cell.y + 0.5, radius))
      .filter((cell) => cell.score >= minDistance)
      .sort((a, b) => b.score - a.score);

    const safeCandidates = candidates.filter((candidate) =>
      occupied.every(
        (spot) => distance(candidate.x + 0.5, candidate.y + 0.5, spot.x, spot.y) > preferredSpacing,
      ),
    );

    // Least-used sector first, ties in random order. v1 got the random ties from a random
    // comparator, which is not a valid sort; a shuffle followed by a stable sort is.
    const pickCandidate = (pool) => {
      if (!pool.length) {
        return null;
      }
      const availableSectors = this.shuffle([...new Set(pool.map((candidate) => candidate.sector))]).sort(
        (a, b) => sectorUsage[a] - sectorUsage[b],
      );
      const chosenSector = availableSectors[0];
      const sectorPool = pool.filter((candidate) => candidate.sector === chosenSector);
      const chosen = this.pick(sectorPool.slice(0, Math.min(T.spawnTopCandidates, sectorPool.length)));
      sectorUsage[chosenSector] += 1;
      return chosen;
    };

    const chosen =
      pickCandidate(safeCandidates) ||
      pickCandidate(candidates) ||
      state.floorCells.find((cell) => this.canOccupyPoint(cell.x + 0.5, cell.y + 0.5, radius)) ||
      this.pick(state.floorCells);
    return { x: chosen.x + 0.5, y: chosen.y + 0.5 };
  };

  proto.spawnWaveContent = function () {
    const state = this.state;
    state.pickups = state.pickups.slice(-T.pickupCarryover);
    const occupied = [
      { x: state.player.x, y: state.player.y },
      ...state.pickups.map((pickup) => ({ x: pickup.x, y: pickup.y })),
    ];
    const sectorUsage = Array.from({ length: SPAWN_SECTOR_COUNT }, () => 0);
    state.enemies = [];
    state.projectiles = [];
    state.hazards = [];
    state.relayLinks = [];
    this.emit("waveCleared", {});

    const budget = W.getWaveThreatBudget(state.wave, state.player.threatBudgetMultiplier);
    const roster = [];
    // V3: from its wave a formation leads, drafted first from its share of the threat.
    let remainingBudget = budget - this.draftFormation(roster, budget);

    const introType = W.getWaveIntroType(state.wave);
    if (introType && W.canAddEnemyTypeToWave(introType, state.wave, remainingBudget, roster, budget)) {
      roster.push(introType);
      remainingBudget -= ENEMY_ARCHETYPES[introType].threatCost;
    }

    while (remainingBudget > T.rosterBudgetFloor && roster.length < T.rosterLimit) {
      const pool = W.getWaveTypePool(state.wave, remainingBudget, roster, budget);
      if (!pool.length) {
        break;
      }
      const type = W.pickWeighted(pool, this.random());
      roster.push(type);
      remainingBudget -= ENEMY_ARCHETYPES[type].threatCost;
    }

    if (!roster.length) {
      roster.push("scout");
    }

    for (const type of roster) {
      const enemy = this.createEnemy(type, 0, 0, state.wave);
      const position = this.findSpawnPoint(
        W.getEnemySpawnMinDistance(state.wave),
        occupied,
        enemy.size + T.enemySpawnPadding,
        sectorUsage,
      );
      occupied.push(position);
      enemy.x = position.x;
      enemy.y = position.y;
      enemy.attackTargetX = position.x;
      enemy.attackTargetY = position.y;
      state.enemies.push(enemy);
    }

    const elites = this.assignWaveElites(state.enemies, state.wave);
    // V3: some elites take a modifier of V3's, and the chassis V3 schedules join the wave.
    this.dealHostileElites(elites);
    this.addScheduledHostiles(occupied, sectorUsage);
    const pickupCount = W.getWavePickupCount(state.wave);
    for (let i = 0; i < pickupCount; i += 1) {
      const position = this.findSpawnPoint(T.pickupSpawnMinDistance, occupied, T.pickupSpawnRadius, sectorUsage);
      occupied.push(position);
      this.spawnPickup(position.x, position.y, this.randomPickupType());
    }

    return { budget, elites };
  };

  proto.updateWaveState = function (dt) {
    const state = this.state;
    // V3: a wave still being cast in is not a wave cleared, nor is one the frame is mustering for.
    // And a boss's wave is not cleared while the boss lives, whether or not any of it is out to be
    // shot at, nor while a capstone still waits for the frame to walk in.
    if (state.enemies.length === 0 && !state.arriving.hostiles.length && !this.isMustering() && state.running && !state.awaitingBuffPick && !state.boss && !state.awaited) {
      state.waveDelay += dt;
      if (state.waveDelay > T.clearDelay) {
        state.waveDelay = 0;
        this.emit("waveEnded", { wave: state.wave });
        this.openIntermission();
      }
    } else {
      state.waveDelay = 0;
    }
  };

  proto.createOfferId = function () {
    return `offer-${this.state.nextEntityId++}`;
  };

  proto.createRunBuffOffer = function (lane) {
    const state = this.state;
    // V3: a calibration switched off in the Foundry unlocks nothing.
    // V3: with its own modules, where the save is licensed for them.
    const pool = this.getModulePool(lane);
    if (!pool.length) {
      return null;
    }
    const buffId = this.pick(pool);
    const variant = W.pickWeighted(W.getModuleVariantWeights(state.wave), this.random());
    return {
      kind: "module",
      offerId: this.createOfferId(),
      id: buffId,
      powerScale: variant.scale,
      variantId: variant.id,
      variantLabel: variant.label,
    };
  };

  proto.createArmamentOffer = function (weaponId) {
    return { kind: "armament", offerId: this.createOfferId(), id: weaponId };
  };

  proto.getIntermissionOffer = function (offerId = this.state.pendingBuffChoice) {
    return this.state.intermissionChoices.find((offer) => offer.offerId === offerId) || null;
  };

  proto.generateBuffChoices = function () {
    const state = this.state;
    const offers = RUN_BUFF_LANES.map((lane) => this.createRunBuffOffer(lane)).filter(Boolean);
    if (
      offers.length &&
      !this.hasWeapon("shotgun") &&
      this.random() < W.getShotgunOfferChance(state.wave + 1)
    ) {
      offers[this.randInt(0, offers.length - 1)] = this.createArmamentOffer("shotgun");
    }
    return offers;
  };

  proto.equipRunBuff = function (slotKey, offer) {
    const state = this.state;
    const buff = this.getRunBuff(offer?.id);
    if (!buff || !RUN_BUFF_LANES.includes(slotKey)) {
      return null;
    }
    const previous = state.runBuffs[slotKey];
    state.runBuffs[slotKey] = { ...offer };
    this.recomputePlayerStats();
    buff.onAcquire?.(this, previous, slotKey, M.getRunBuffOutputScale(slotKey, buff, offer), offer);
    state.player.health = Math.min(state.player.health, state.player.maxHealth);
    return previous;
  };

  proto.finishIntermission = function (statusText) {
    const state = this.state;
    this.commitRefit();
    state.awaitingBuffPick = false;
    state.intermissionChoices = [];
    state.pendingBuffChoice = null;
    state.paused = false;
    state.waveDelay = 0;
    this.hideOverlay();
    // V3: a descent begun past wave 1 has more than one refit before its first wave.
    if (this.openNextArrivalRefit()) {
      return;
    }
    this.nextWave();
    // V3: a capstone that waits has said so (sim/bosses.js): no wave is "already moving".
    if (!state.awaited) {
      this.updateStatus(statusText);
    }
    this.requestGameplayFocus();
  };

  proto.openIntermission = function () {
    const state = this.state;
    if (state.awaitingBuffPick || state.gameOver || !state.running) {
      return;
    }
    state.awaitingBuffPick = true;
    state.paused = true;
    this.playSfx("fieldRefit");
    state.pendingBuffChoice = null;
    state.intermissionChoices = this.generateBuffChoices();
    state.keys.clear();
    state.mouseDelta = 0;
    // V3: wagers and twists settle here; if the next wave carries a twist, its directive is shown first.
    this.showOverlay(this.v3WaveCleared());
    this.exitPointerLock();
  };

  proto.chooseOfferedBuff = function (offerId, source = "card") {
    const state = this.state;
    if (!state.awaitingBuffPick) {
      return;
    }
    const offer = this.getIntermissionOffer(offerId);
    if (!offer) {
      return;
    }
    // V3: with both weapon slots full an armament is primed like a module, and the weapon it
    // replaces is chosen next (chooseWeaponToReplace).
    if (offer.kind === "armament" && state.weaponInventory.length < 2) {
      const weapon = this.getWeapon(offer.id);
      if (!this.rigArmament(offer.id)) {
        return;
      }
      this.playMenuSfx("uiConfirm");
      this.finishIntermission(STATUS.armamentRigged(weapon.label));
      return;
    }
    if (state.pendingBuffChoice === offer.offerId) {
      if (source === "card") {
        state.pendingBuffChoice = null;
        this.showOverlay("intermission");
      }
      return;
    }
    this.playMenuSfx("uiConfirm");
    state.pendingBuffChoice = offer.offerId;
    this.showOverlay("intermission");
  };

  proto.chooseBuffSlot = function (slotKey) {
    const state = this.state;
    if (!state.awaitingBuffPick || !state.pendingBuffChoice || !RUN_BUFF_LANES.includes(slotKey)) {
      return;
    }
    const offer = this.getIntermissionOffer(state.pendingBuffChoice);
    const buff = this.getRunBuff(offer?.id);
    if (!offer || !buff) {
      return;
    }
    this.playMenuSfx("uiConfirm");
    const replaced = this.equipRunBuff(slotKey, offer);
    const powerLabel = M.getSlotPowerLabel(slotKey, buff, offer);
    const laneLabel = RUN_BUFF_LANE_LABELS[slotKey];
    this.finishIntermission(
      replaced
        ? STATUS.moduleReplaced(M.getRunBuffDisplayName(replaced), M.getRunBuffDisplayName(offer), laneLabel, powerLabel)
        : STATUS.moduleSeated(M.getRunBuffDisplayName(offer), laneLabel, powerLabel),
    );
  };

  proto.skipBuffDraft = function () {
    const state = this.state;
    if (!state.awaitingBuffPick) {
      return;
    }
    this.finishIntermission(this.v3.classic ? STATUS.refitSkipped(state.wave + 1) : REFIT_COPY.skipped(state.wave + 1));
  };
})();
