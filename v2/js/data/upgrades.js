(function () {
  "use strict";
  const RC = globalThis.RC;

  const PERMANENT_UPGRADES = {
    vitality: {
      label: "Vitality Calibration",
      description: "Temper the frame. Gain 6 integrity each level.",
      kind: "minor_stat",
      costs: [10, 18],
      apply(stats, level) {
        stats.maxHealth += level * 6;
      },
    },
    grip: {
      label: "Grip Tuning",
      description: "Tighten the firing cradle. Chamber cycle drops 4% each level.",
      kind: "minor_stat",
      costs: [12, 20],
      apply(stats, level) {
        stats.fireRate *= 0.96 ** level;
      },
    },
    aggressionLicense: {
      label: "Aggression License",
      description: "Authorize advanced aggression modules for future refits.",
      kind: "lane_unlock",
      lane: "aggression",
      unlocks: ["execution", "piercing", "sunderArray"],
      costs: [18],
    },
    survivalLicense: {
      label: "Survival License",
      description: "Authorize advanced survival modules for future refits.",
      kind: "lane_unlock",
      lane: "survival",
      unlocks: ["reaperLoop", "aegisLattice", "shockWeave"],
      costs: [18],
    },
    utilityLicense: {
      label: "Utility License",
      description: "Authorize advanced utility modules for future refits.",
      kind: "lane_unlock",
      lane: "utility",
      unlocks: ["scavenger", "threatReader", "magClamp"],
      costs: [18],
    },
  };

  RC.data.upgrades = { PERMANENT_UPGRADES };
})();
