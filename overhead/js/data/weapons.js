(function () {
  "use strict";
  const RC = globalThis.RC;

  const { BASE_PLAYER_STATS, ARMAMENT_FAMILY } = RC.data.constants;

  const WEAPON_DEFS = {
    rifle: {
      id: "rifle",
      label: "Rifle",
      family: "standard",
      color: "#ffdca8",
      fireRate: BASE_PLAYER_STATS.fireRate,
      spread: BASE_PLAYER_STATS.spread,
      damage: BASE_PLAYER_STATS.damage,
      muzzleFlash: 0.12,
      screenShake: 0.028,
      swapTime: 0.22,
      summary: "Precision breach rifle. Best in long lanes and clean picks.",
      drawback: "Falls behind the shotgun when pressure reaches arm's length.",
      description: "The frame's baseline cast gun. Accurate, steady, and built for control.",
    },
    shotgun: {
      id: "shotgun",
      label: "Shotgun",
      family: "armament",
      color: ARMAMENT_FAMILY.accent,
      fireRate: 0.86,
      spread: 0.18,
      pelletDamage: 8,
      pellets: 8,
      pointBlankRange: 0.95,
      pointBlankScale: 1.22,
      fullDamageRange: 1.6,
      falloffRange: 4.75,
      minDamageScale: 0.35,
      maxRange: 5.5,
      muzzleFlash: 0.18,
      screenShake: 0.04,
      swapTime: 0.22,
      summary: "Close-quarters breach gun. Clears scouts and bad corners fast.",
      drawback: "Slow cycle. Falls off hard in long lanes.",
      description: "A rare scatter armament. Built to rip space out of a packed breach, not replace the rifle.",
    },
  };

  const WEAPON_WIKI = {
    rifle: {
      role: "Precision backbone.",
      note: "Best for spitters, clean picks, and long lanes.",
    },
    shotgun: {
      role: "Close breach armament.",
      note: "Best in bends, pockets, and tight rooms where the frame needs instant space.",
    },
  };

  RC.data.weapons = { WEAPON_DEFS, WEAPON_WIKI };
})();
