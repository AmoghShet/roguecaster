(function () {
  "use strict";
  const RC = globalThis.RC;

  const POWERUP_DEFS = {
    medigel: { label: "Medi Gel", color: "#70ffb5", instant: 22 },
    barrier: { label: "Barrier Cell", color: "#c7a2ff", duration: 6.5 },
    overdrive: { label: "Overdrive Canister", color: "#71d4ff", duration: 9 },
    shockAmpoule: { label: "Shock Ampoule", color: "#9ed8ff", pulseSlow: 0.3, pulseDuration: 4.8, pulseRadius: 2.45 },
    coolantCapsule: { label: "Coolant Capsule", color: "#82ffd9", duration: 8 },
  };

  const FIELD_TOOL_WIKI = {
    medigel: {
      effect: "Restores 22 integrity on pickup.",
      note: "Emergency recovery tool.",
    },
    barrier: {
      effect: "Cuts incoming damage by 40% for 6.5s, but drags move speed down while it runs.",
      note: "Used to survive a bad breach, not to snowball a clean one.",
    },
    overdrive: {
      effect: "Raises move speed for 9s, but loosens spread while it is live.",
      note: "Best used to reposition, break pressure, or cross open ground.",
    },
    shockAmpoule: {
      effect: "Emits a close shock pulse that slows nearby hostiles by 30% for 4.8s.",
      note: "A breach-breaker for hallway pressure and bad corners.",
    },
    coolantCapsule: {
      effect: "For 8s, regen starts sooner and ticks harder.",
      note: "Turns a brief reset window into actual recovery.",
    },
  };

  // From v1 recomputePlayerStats (3062-3073): stat effect of each timed field tool while live.
  // medigel and shockAmpoule are instant (see collectPickup, 3923) and have no entry.
  const POWERUP_STAT_EFFECTS = {
    barrier(stats) {
      stats.damageReduction += 0.4;
      stats.moveSpeed *= 0.85;
    },
    overdrive(stats) {
      stats.moveSpeed *= 1.2;
      stats.spread *= 1.25;
    },
    coolantCapsule(stats) {
      stats.regenRate += 4;
      stats.regenDelay *= 0.55;
    },
  };

  // From v1 randomPickupType (3748): `roll` is a uniform [0,1) draw.
  function pickupTypeForRoll(roll) {
    if (roll < 0.24) return "medigel";
    if (roll < 0.46) return "barrier";
    if (roll < 0.66) return "overdrive";
    if (roll < 0.84) return "shockAmpoule";
    return "coolantCapsule";
  }

  RC.data.powerups = { POWERUP_DEFS, FIELD_TOOL_WIKI, POWERUP_STAT_EFFECTS, pickupTypeForRoll };
})();
