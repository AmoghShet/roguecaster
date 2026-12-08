(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { RUN_BUFF_LANE_LABELS } = RC.data.constants;
  const { PERMANENT_UPGRADES } = RC.data.upgrades;
  const { CHEAT_CODES, MAX_CHEAT_SEQUENCE_LENGTH } = RC.data.cheats;
  // V3's codes are matched beside v1's, in the same typed buffer.
  const ALL_CODES = [...CHEAT_CODES, ...RC.data.v3.CHEATS];
  for (const { sequence } of RC.data.v3.CHEATS) {
    if (sequence.length > MAX_CHEAT_SEQUENCE_LENGTH || !/^[a-z]+$/.test(sequence)) {
      throw new Error(`Code "${sequence}" must be lower-case letters, ${MAX_CHEAT_SEQUENCE_LENGTH} at most.`);
    }
  }
  const { FOUNDRY } = RC.data.copy;

  proto.hasUpgrade = function (id) {
    return (this.state.persistentUpgrades[id] || 0) > 0;
  };

  proto.getUpgradeCost = function (id) {
    const level = this.state.persistentUpgrades[id] || 0;
    return PERMANENT_UPGRADES[id].costs[level] ?? null;
  };

  proto.purchaseUpgrade = function (id) {
    const state = this.state;
    const cost = this.getUpgradeCost(id);
    if (cost === null || state.bankedPoints < cost) {
      return;
    }
    const definition = PERMANENT_UPGRADES[id];
    this.playSfx("moduleSelect");
    state.bankedPoints -= cost;
    state.persistentUpgrades[id] += 1;
    this.saveMetaProgress();
    this.recomputePlayerStats();
    this.emit("overlayRefresh", {
      hint:
        definition.kind === "lane_unlock"
          ? FOUNDRY.purchasedLicense(definition.label, RUN_BUFF_LANE_LABELS[definition.lane])
          : FOUNDRY.purchasedCalibration(definition.label),
    });
  };

  // `key` is the KeyboardEvent.key of a non-repeating press with no modifier held.
  proto.processCheatKey = function (key) {
    const state = this.state;
    if (!state.running || state.gameOver) {
      return false;
    }
    if (!key || key.length !== 1) {
      return false;
    }
    const typedChar = key.toLowerCase();
    if (typedChar < "a" || typedChar > "z") {
      return false;
    }

    state.cheatBuffer = `${state.cheatBuffer}${typedChar}`.slice(-MAX_CHEAT_SEQUENCE_LENGTH);
    const matchedCheat = ALL_CODES.find((entry) => state.cheatBuffer.endsWith(entry.sequence));
    if (!matchedCheat) {
      return false;
    }
    state.cheatBuffer = "";
    matchedCheat.apply(this);
    return true;
  };
})();
