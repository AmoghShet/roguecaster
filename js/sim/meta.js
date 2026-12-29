(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { RUN_BUFF_LANE_LABELS } = RC.data.constants;
  const { PERMANENT_UPGRADES } = RC.data.upgrades;
  const { CHEAT_CODES, MAX_CHEAT_SEQUENCE_LENGTH } = RC.data.cheats;
  // V3's codes are matched beside v1's, in the same typed buffer. One of V3's may end in digits
  // (its `digits`), which its apply() is given as a number.
  for (const { sequence, digits = 0 } of RC.data.v3.CHEATS) {
    if (sequence.length + digits > MAX_CHEAT_SEQUENCE_LENGTH || !/^[a-z]+$/.test(sequence)) {
      throw new Error(`Code "${sequence}" must be lower-case letters, ${MAX_CHEAT_SEQUENCE_LENGTH} at most with its digits.`);
    }
  }
  const ALL_CODES = [...CHEAT_CODES, ...RC.data.v3.CHEATS].map((entry) => ({
    entry,
    pattern: new RegExp(`${entry.sequence}${entry.digits ? `(\\d{${entry.digits}})` : ""}$`),
  }));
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
    this.playMenuSfx("uiPurchase");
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
    // V3: digits are kept too, for the codes that end in them.
    if (!/^[a-z0-9]$/.test(typedChar)) {
      return false;
    }

    state.cheatBuffer = `${state.cheatBuffer}${typedChar}`.slice(-MAX_CHEAT_SEQUENCE_LENGTH);
    for (const { entry, pattern } of ALL_CODES) {
      const match = pattern.exec(state.cheatBuffer);
      if (match) {
        state.cheatBuffer = "";
        entry.apply(this, ...match.slice(1).map(Number));
        // V3: after apply, since a code may begin a new descent.
        this.state.overridden = !this.v3.classic;
        return true;
      }
    }
    return false;
  };
})();
