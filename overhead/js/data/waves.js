(function () {
  "use strict";
  const RC = globalThis.RC;

  const { ENEMY_ARCHETYPES } = RC.data.enemies;
  const { MODULE_VARIANTS } = RC.data.modules;

  // v1 3395-3398, with the player's multiplier passed in instead of read from state.
  function getWaveThreatBudget(wave, threatBudgetMultiplier = 1) {
    const baseBudget = 6.75 + wave * 2.9 + (wave <= 3 ? 0.75 : 0);
    return baseBudget * (threatBudgetMultiplier || 1);
  }

  // v1 3400-3554 verbatim.
  function getWaveIntroType(wave) {
    return ({
      2: "spitter",
      3: "skulker",
      4: "relay",
      5: "bulwark",
      6: "seeder",
    })[wave] || null;
  }

  function getWaveTypeWeights(wave) {
    if (wave === 1) {
      return [
        { value: "scout", weight: 1.28 },
        { value: "brute", weight: 1.92 },
      ];
    }
    if (wave === 2) {
      return [
        { value: "scout", weight: 1.08 },
        { value: "brute", weight: 1.96 },
        { value: "spitter", weight: 0.92 },
      ];
    }
    if (wave === 3) {
      return [
        { value: "scout", weight: 1.06 },
        { value: "brute", weight: 1.72 },
        { value: "spitter", weight: 0.94 },
        { value: "skulker", weight: 0.82 },
      ];
    }
    if (wave === 4) {
      return [
        { value: "scout", weight: 1.02 },
        { value: "brute", weight: 1.54 },
        { value: "spitter", weight: 0.98 },
        { value: "skulker", weight: 0.96 },
        { value: "relay", weight: 0.52 },
      ];
    }
    if (wave === 5) {
      return [
        { value: "scout", weight: 0.96 },
        { value: "brute", weight: 1.36 },
        { value: "spitter", weight: 0.94 },
        { value: "skulker", weight: 0.98 },
        { value: "relay", weight: 0.58 },
        { value: "bulwark", weight: 0.56 },
      ];
    }
    if (wave === 6) {
      return [
        { value: "scout", weight: 0.92 },
        { value: "brute", weight: 1.28 },
        { value: "spitter", weight: 0.9 },
        { value: "skulker", weight: 0.96 },
        { value: "relay", weight: 0.62 },
        { value: "bulwark", weight: 0.6 },
        { value: "seeder", weight: 0.44 },
      ];
    }
    return [
      { value: "scout", weight: 0.92 },
      { value: "brute", weight: 1.22 },
      { value: "spitter", weight: 0.92 },
      { value: "skulker", weight: 0.98 },
      { value: "relay", weight: 0.68 },
      { value: "bulwark", weight: 0.68 },
      { value: "seeder", weight: 0.52 },
    ];
  }

  function getRosterTypeCount(roster, type) {
    return roster.reduce((count, entry) => count + (entry === type ? 1 : 0), 0);
  }

  function getRosterSpecialists(roster) {
    return new Set(
      roster.filter((type) => ENEMY_ARCHETYPES[type]?.specialist),
    );
  }

  function getEnemyWaveCap(type, wave, estimatedCount) {
    const archetype = ENEMY_ARCHETYPES[type];
    if (!archetype) {
      return 0;
    }
    switch (type) {
      case "spitter":
        if (wave === 2) return 1;
        if (wave <= 4) return 1;
        return Math.max(1, Math.min(4, Math.floor(estimatedCount * 0.34)));
      case "skulker":
        if (wave === 3) return 1;
        if (wave <= 6) return 2;
        return 3;
      case "relay":
        return wave < 7 ? 1 : 2;
      case "bulwark":
        return wave < 7 ? 1 : 2;
      case "seeder":
        return wave < 8 ? 1 : 2;
      default:
        return archetype.maxPerWave ?? estimatedCount;
    }
  }

  function canAddEnemyTypeToWave(type, wave, budgetRemaining, roster, totalBudget) {
    const archetype = ENEMY_ARCHETYPES[type];
    if (!archetype) {
      return false;
    }
    if (wave < (archetype.introWave || 1)) {
      return false;
    }
    if (archetype.threatCost > budgetRemaining + 0.001 && roster.length > 0) {
      return false;
    }

    const estimatedCount = Math.max(1, Math.round(totalBudget / 1.55));
    const typeCount = getRosterTypeCount(roster, type);
    if (typeCount >= getEnemyWaveCap(type, wave, estimatedCount)) {
      return false;
    }

    const rangedCount = roster.reduce(
      (count, entry) => count + (ENEMY_ARCHETYPES[entry]?.ranged ? 1 : 0),
      0,
    );
    const maxRanged = wave <= 3 ? 1 : wave <= 5 ? 2 : Math.max(2, Math.floor(estimatedCount * 0.35));
    if (archetype.ranged && rangedCount >= maxRanged) {
      return false;
    }

    if (wave < 5 && (type === "spitter" || type === "skulker")) {
      const mixedPressureCount = getRosterTypeCount(roster, "spitter") + getRosterTypeCount(roster, "skulker");
      if (mixedPressureCount >= 2 && getRosterTypeCount(roster, type === "spitter" ? "skulker" : "spitter") > 0) {
        return false;
      }
    }

    if (wave < 7 && archetype.specialist && typeCount >= 1) {
      return false;
    }

    if (wave < 8 && archetype.specialist) {
      const specialists = getRosterSpecialists(roster);
      if (!specialists.has(type) && specialists.size >= 2) {
        return false;
      }
    }

    return true;
  }

  // v1 1545-1555, with the uniform [0,1) draw passed in instead of taken from Math.random.
  function pickWeighted(entries, unitRoll) {
    const total = entries.reduce((sum, entry) => sum + entry.weight, 0);
    let roll = unitRoll * total;
    for (const entry of entries) {
      roll -= entry.weight;
      if (roll <= 0) {
        return entry.value;
      }
    }
    return entries[entries.length - 1]?.value ?? null;
  }

  // v1 pickEnemyTypeForWave 3556-3564 without the draw: the pool pickWeighted chooses from.
  function getWaveTypePool(wave, budgetRemaining, roster, totalBudget) {
    return getWaveTypeWeights(wave).filter(({ value }) =>
      canAddEnemyTypeToWave(value, wave, budgetRemaining, roster, totalBudget),
    );
  }

  // v1 assignWaveElites 3581.
  function getEliteCount(wave) {
    return wave >= 5 ? 1 + Math.floor((wave - 5) / 2) : 0;
  }

  // v1 spawnWaveContent 3718 and 3729.
  function getEnemySpawnMinDistance(wave) {
    return 5.1 + Math.min(wave, 6) * 0.22;
  }

  function getWavePickupCount(wave) {
    return 1 + Math.floor(wave / 3);
  }

  // v1 4775-4777.
  function getWaveHazardCap(wave) {
    return wave < 9 ? 2 : 3;
  }

  // v1 1532-1543. `nextWave` is the wave about to start (cleared wave + 1).
  function getShotgunOfferChance(nextWave) {
    if (nextWave < 2) {
      return 0;
    }
    if (nextWave === 2) {
      return 0.12;
    }
    if (nextWave === 3) {
      return 0.16;
    }
    return 0.2;
  }

  // v1 rollModuleVariant 1557-1570 without the draw. `wave` is the wave just cleared.
  function getModuleVariantWeights(wave) {
    const lateBias = Math.min(0.12, Math.max(0, wave - 3) * 0.02);
    return MODULE_VARIANTS.map((variant) => ({
      value: variant,
      weight:
        variant.id === "overclocked"
          ? variant.weight + lateBias
          : variant.id === "damped"
            ? Math.max(0.08, variant.weight - lateBias)
            : variant.weight,
    }));
  }

  RC.data.waves = {
    getWaveThreatBudget,
    getWaveIntroType,
    getWaveTypeWeights,
    getRosterTypeCount,
    getRosterSpecialists,
    getEnemyWaveCap,
    canAddEnemyTypeToWave,
    pickWeighted,
    getWaveTypePool,
    getEliteCount,
    getEnemySpawnMinDistance,
    getWavePickupCount,
    getWaveHazardCap,
    getShotgunOfferChance,
    getModuleVariantWeights,
  };
})();
