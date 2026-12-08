(function () {
  "use strict";
  const RC = globalThis.RC;

  // Transcribed from v1 game.js lines 48-115, 141-142, 169. VIEW_WIDTH/VIEW_HEIGHT were read
  // from the v1 canvas element (960x540); they describe v1's projection, not v2's render size.
  const VIEW_WIDTH = 960;
  const VIEW_HEIGHT = 540;
  const FOV = Math.PI / 3;
  const HALF_FOV = FOV / 2;
  const NUM_RAYS = 320;
  const RAY_WIDTH = VIEW_WIDTH / NUM_RAYS;
  const PROJECTION_PLANE = VIEW_WIDTH / 2 / Math.tan(HALF_FOV);
  const MAX_VIEW_DISTANCE = 28;

  const PLAYER_RADIUS = 0.2;
  const REGEN_DELAY = 4;
  const REGEN_RATE = 5;
  const WAVE_HEAL = 6;
  const MELEE_RANGE = 1.15;
  const MELEE_ARC = 0.8;
  const MELEE_DAMAGE = 28;
  const MELEE_COOLDOWN = 0.48;
  const MELEE_SWING_DURATION = 0.2;
  const SPAWN_SECTOR_COUNT = 6;
  const RUN_BUFF_LANES = ["aggression", "survival", "utility"];
  const RUN_BUFF_SLOT_LIMIT = RUN_BUFF_LANES.length;
  const RUN_BUFF_LANE_LABELS = {
    aggression: "Aggression",
    survival: "Survival",
    utility: "Utility",
  };
  const RUN_BUFF_LANE_COLORS = {
    aggression: "#ff8c68",
    survival: "#ffd166",
    utility: "#9ed8ff",
  };
  const STORAGE_KEYS = {
    best: "roguecaster-best",
    deepestWave: "roguecaster-deepest-wave",
    bankedPoints: "roguecaster-banked-points",
    upgrades: "roguecaster-upgrades",
  };

  const BASE_PLAYER_STATS = {
    maxHealth: 90,
    moveSpeed: 3.0,
    damage: 26,
    fireRate: 0.38,
    damageReduction: 0,
    regenRate: REGEN_RATE,
    regenDelay: REGEN_DELAY,
    killHeal: 0,
    spread: 0.01,
    pickupDropChance: 0.1,
    bonusBankPoints: 0,
    threatBudgetMultiplier: 1,
    telegraphScale: 1,
    pierceCount: 0,
    eliteMarkIntensity: 0,
    aimAssist: 1,
  };

  const ARMAMENT_FAMILY = {
    accent: "#f05aa6",
    steel: "#d7dbe6",
  };

  const DAMAGE_NUMBER_COLORS = {
    rifle: "#fff0cf",
    shotgun: "#ff8bc7",
    melee: "#ffd7a2",
    kill: "#ffb563",
  };

  const UI_HOVER_SELECTOR =
    'button,[data-upgrade-id],[data-offer-button-id],[data-offer-card-id],[data-slot-key],summary';

  const SHOTGUN_PELLET_PATTERN = [0, -0.28, 0.28, -0.56, 0.56, -0.84, 0.84, 1.08];

  // Numbers that v1 keeps inline inside functions. Each entry is checked against the v1 source
  // text by v2/tests/data-parity.test.js. M2 code should read these instead of retyping them.
  const TUNING = {
    player: {
      mouseTurnRate: 0.0024,
      keyTurnRate: 2.4,
      collisionDiagonalScale: 0.7,
      unstickMaxRing: 10,
      footstepStride: 0.8,
      footstepMinTravel: 0.004,
      footstepIdleCarry: 0.18,
      minMaxHealth: 36,
      maxDamageReduction: 0.45,
      maxPickupDropChance: 0.95,
      pickupCollectRadius: 0.68,
      pickupRadius: 0.18,
      frameDtCap: 0.033,
    },
    modules: {
      matchedLaneScale: 1,
      crossLaneScale: 0.5,
    },
    combat: {
      hitWindowScale: 1.25,
      hitWallSlack: 0.3,
      clearPathStep: 0.24,
      shotgunAssistFullRange: 2.5,
      shotgunAssistFarScale: 0.5,
      shotgunPelletJitter: 0.09,
      impactWallInset: 0.06,
      impactMinDistance: 0.1,
      meleeRevealRange: 0.95,
      meleeWhiffReach: 0.78,
    },
    enemies: {
      healthPerWave: 0.16,
      speedPerWave: 0.02,
      damagePerWave: 0.11,
      rewardPerWave: 0.08,
      healthVariance: [0.92, 1.18],
      sizeVariance: [0.92, 1.08],
      speedVariance: [0.95, 1.05],
      earlyPressureBonus: 1.12,
      earlyPressureLastWave: 3,
      initialAttackDelay: [0.12, 0.42],
      eliteRewardScale: 1.28,
      elitePointBonus: 1,
      projectileRadius: 0.08,
      projectileLife: 3.4,
      burstPause: 0.16,
      defaultSlowFactor: 0.85,
    },
    waves: {
      clearDelay: 1.15,
      bannerDuration: 2.1,
      flowFieldInterval: 0.22,
      rosterLimit: 36,
      rosterBudgetFloor: 0.5,
      rosterEstimateDivisor: 1.55,
      pickupCarryover: 8,
      pickupSpawnMinDistance: 3.5,
      pickupSpawnRadius: 0.2,
      enemySpawnPadding: 0.05,
      spawnSpacingMin: 1.4,
      spawnSpacingRadiusScale: 4.6,
      spawnTopCandidates: 4,
    },
  };

  RC.data.constants = {
    VIEW_WIDTH,
    VIEW_HEIGHT,
    FOV,
    HALF_FOV,
    NUM_RAYS,
    RAY_WIDTH,
    PROJECTION_PLANE,
    MAX_VIEW_DISTANCE,
    PLAYER_RADIUS,
    REGEN_DELAY,
    REGEN_RATE,
    WAVE_HEAL,
    MELEE_RANGE,
    MELEE_ARC,
    MELEE_DAMAGE,
    MELEE_COOLDOWN,
    MELEE_SWING_DURATION,
    SPAWN_SECTOR_COUNT,
    RUN_BUFF_LANES,
    RUN_BUFF_SLOT_LIMIT,
    RUN_BUFF_LANE_LABELS,
    RUN_BUFF_LANE_COLORS,
    STORAGE_KEYS,
    BASE_PLAYER_STATS,
    ARMAMENT_FAMILY,
    DAMAGE_NUMBER_COLORS,
    UI_HOVER_SELECTOR,
    SHOTGUN_PELLET_PATTERN,
    TUNING,
  };
})();
