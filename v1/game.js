const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.tabIndex = 0;

const overlay = document.getElementById("overlay");
const overlayCard = document.getElementById("overlayCard");
const overlayEyebrow = document.getElementById("overlayEyebrow");
const overlayTitle = document.getElementById("overlayTitle");
const overlayBody = document.getElementById("overlayBody");
const overlayHint = document.getElementById("overlayHint");
const overlayStats = document.getElementById("overlayStats");
const overlayContent = document.getElementById("overlayContent");
const primaryButton = document.getElementById("primaryButton");
const secondaryButton = document.getElementById("secondaryButton");
const tertiaryButton = document.getElementById("tertiaryButton");
const quaternaryButton = document.getElementById("quaternaryButton");
const quinaryButton = document.getElementById("quinaryButton");
const directoryTabs = document.getElementById("directoryTabs");
const foundryTab = document.getElementById("foundryTab");
const archiveTab = document.getElementById("archiveTab");
const controlsTab = document.getElementById("controlsTab");
const controlsSection = document.getElementById("controlsSection");
const shopSection = document.getElementById("shopSection");
const shopPoints = document.getElementById("shopPoints");
const shopList = document.getElementById("shopList");
const wikiSection = document.getElementById("wikiSection");
const wikiContent = document.getElementById("wikiContent");
const intermissionSection = document.getElementById("intermissionSection");
const buffSlotCount = document.getElementById("buffSlotCount");
const refitStageTitle = document.getElementById("refitStageTitle");
const selectedModuleBanner = document.getElementById("selectedModuleBanner");
const slottedBuffsNode = document.getElementById("slottedBuffs");
const buffOffersNode = document.getElementById("buffOffers");

const waveLabel = document.getElementById("waveLabel");
const enemyLabel = document.getElementById("enemyLabel");
const scoreLabel = document.getElementById("scoreLabel");
const bestLabel = document.getElementById("bestLabel");
const healthValue = document.getElementById("healthValue");
const healthFill = document.getElementById("healthFill");
const regenValue = document.getElementById("regenValue");
const regenFill = document.getElementById("regenFill");
const statusCopy = document.getElementById("statusCopy");
const weaponReadout = document.getElementById("weaponReadout");
const powerupsNode = document.getElementById("powerups");
const banner = document.getElementById("banner");

const VIEW_WIDTH = canvas.width;
const VIEW_HEIGHT = canvas.height;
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

const AUDIO_LIBRARY = {
  sfx: {
    rifleShot: { src: "assets/audio/rifle_shot.wav", volume: 0.46, poolSize: 5 },
    shotgunShot: { src: "assets/audio/shotgun_shot.wav", volume: 0.58, poolSize: 4 },
    swapWeapon: { src: "assets/audio/swap_weapon.wav", volume: 0.34, poolSize: 3, cooldownMs: 60 },
    footstep: { src: "assets/audio/footstep.wav", volume: 0.22, poolSize: 4, cooldownMs: 40 },
    fieldRefit: { src: "assets/audio/field_refit.wav", volume: 0.34, poolSize: 2, cooldownMs: 120 },
    meleeSwing: { src: "assets/audio/melee_swing.wav", volume: 0.42, poolSize: 3 },
    enemyHit: { src: "assets/audio/enemy_hit.wav", volume: 0.34, poolSize: 5, cooldownMs: 30 },
    enemyKill: { src: "assets/audio/enemy_kill.wav", volume: 0.38, poolSize: 4, cooldownMs: 45 },
    playerHurt: { src: "assets/audio/player_hurt.wav", volume: 0.5, poolSize: 3, cooldownMs: 80 },
    pickupCollect: { src: "assets/audio/pickup_collect.wav", volume: 0.36, poolSize: 3, cooldownMs: 45 },
    moduleSelect: { src: "assets/audio/module_select.wav", volume: 0.3, poolSize: 3, cooldownMs: 40 },
    uiHover: { src: "assets/audio/ui_hover.wav", volume: 0.16, poolSize: 2, cooldownMs: 45 },
  },
  music: {
    main: { src: "assets/audio/RC_Main.wav", volume: 0.26 },
    hs: { src: "assets/audio/RC_HS.wav", volume: 0.24 },
    sd: { src: "assets/audio/RC_SD.wav", volume: 0.24 },
    yrttc: { src: "assets/audio/RC_YRTTC.wav", volume: 0.24 },
  },
};

const ALT_MUSIC_TRACK_IDS = ["hs", "sd", "yrttc"];
const UI_HOVER_SELECTOR =
  'button,[data-upgrade-id],[data-offer-button-id],[data-offer-card-id],[data-slot-key],summary';

const CHEAT_CODES = [
  {
    sequence: "boomstick",
    apply() {
      if (!hasWeapon("shotgun")) {
        acquireWeapon("shotgun");
      }
      playSfx("pickupCollect");
      state.activeWeaponId = "shotgun";
      state.weaponSwapTimer = 0;
      state.player.fireCooldown = 0;
      showBanner("Boomstick override");
      updateStatus("Shotgun rig forced live.");
      createBurst(
        state.player.x + Math.cos(state.player.angle) * 0.7,
        state.player.y + Math.sin(state.player.angle) * 0.7,
        ARMAMENT_FAMILY.accent,
        10,
      );
    },
  },
];

const MAX_CHEAT_SEQUENCE_LENGTH = Math.max(...CHEAT_CODES.map((entry) => entry.sequence.length));

const SHOTGUN_PELLET_PATTERN = [0, -0.28, 0.28, -0.56, 0.56, -0.84, 0.84, 1.08];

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

const ENEMY_WIKI = {
  scout: {
    summary: "Fast breach unit. Low integrity. Quick slash windup.",
    counter: "Track it early and do not let two arrive on the same line.",
  },
  brute: {
    summary: "Heavy pressure unit. High integrity. Slow lunge with real reach.",
    counter: "Respect the swing, keep moving, and punish the recovery window.",
  },
  spitter: {
    summary: "Ranged breach unit. Telegraphs its shot before firing.",
    counter: "Use long lanes, break line of sight, or delete it before the cast lands.",
  },
  skulker: {
    summary: "Flanking breach unit. Hunts oblique lines and bursts in with a short lunge.",
    counter: "Track side angles, keep space, and punish it hard when the lunge ends.",
  },
  relay: {
    summary: "Support chassis. Links nearby hostiles and speeds their pressure cycle.",
    counter: "Kill it first when possible. Leaving it live makes the whole wave sharper.",
  },
  bulwark: {
    summary: "Shielded frontliner. Braces against frontal fire while advancing.",
    counter: "Bait the swing, move off-center, and punish while the brace drops.",
  },
  seeder: {
    summary: "Area-denial controller. Casts a hazard pod onto your recent position.",
    counter: "Keep moving. The pod is a nudge, not a wall, unless you stand in it.",
  },
};

function getEnemyArchiveArt(id, enemy) {
  const accent = enemy.color;
  const shell = id === "bulwark" ? "#dff2ff" : "#fef7c4";
  const coreStroke = enemy.role === "support" ? "#ffe9a6" : "#0d1020";
  let extras = "";

  if (id === "scout") {
    extras = `
      <path d="M26 60 L40 38 L44 62" fill="${accent}" opacity="0.8"/>
      <path d="M102 60 L88 38 L84 62" fill="${accent}" opacity="0.8"/>
    `;
  } else if (id === "brute") {
    extras = `
      <ellipse cx="64" cy="48" rx="34" ry="28" fill="${accent}" opacity="0.16"/>
      <rect x="28" y="56" width="72" height="10" rx="5" fill="${shell}" opacity="0.26"/>
    `;
  } else if (id === "spitter") {
    extras = `
      <circle cx="64" cy="72" r="8" fill="${accent}" opacity="0.52"/>
      <path d="M64 58 L58 72 L70 72 Z" fill="${accent}" opacity="0.72"/>
    `;
  } else if (id === "skulker") {
    extras = `
      <path d="M24 70 L44 48" stroke="${accent}" stroke-width="6" stroke-linecap="round" opacity="0.46"/>
      <path d="M88 48 L108 26" stroke="${accent}" stroke-width="6" stroke-linecap="round" opacity="0.46"/>
    `;
  } else if (id === "relay") {
    extras = `
      <circle cx="64" cy="48" r="34" fill="none" stroke="${accent}" stroke-width="4" opacity="0.42"/>
      <circle cx="90" cy="30" r="6" fill="${accent}" opacity="0.88"/>
      <path d="M78 36 Q84 38 88 34" stroke="${accent}" stroke-width="3" fill="none" opacity="0.9"/>
    `;
  } else if (id === "bulwark") {
    extras = `
      <path d="M32 56 Q64 18 96 56 L96 70 L32 70 Z" fill="${accent}" opacity="0.26"/>
      <rect x="38" y="26" width="52" height="34" rx="10" fill="${accent}" opacity="0.38"/>
      <rect x="44" y="32" width="40" height="22" rx="8" fill="#d8f0ff" opacity="0.68"/>
    `;
  } else if (id === "seeder") {
    extras = `
      <ellipse cx="64" cy="76" rx="28" ry="9" fill="${accent}" opacity="0.16"/>
      <circle cx="64" cy="76" r="12" fill="none" stroke="${accent}" stroke-width="3" opacity="0.56"/>
      <circle cx="64" cy="76" r="3.5" fill="${accent}" opacity="0.9"/>
    `;
  }

  return `
    <svg class="enemy-wiki-art" viewBox="0 0 128 96" role="img" aria-hidden="true">
      <rect x="8" y="8" width="112" height="80" rx="22" fill="rgba(10,13,20,0.72)"/>
      <rect x="8" y="8" width="112" height="80" rx="22" fill="${accent}18"/>
      ${extras}
      <ellipse cx="64" cy="48" rx="24" ry="30" fill="${accent}" opacity="0.96"/>
      <ellipse cx="64" cy="52" rx="12" ry="19" fill="#121623"/>
      <rect x="47" y="39" width="34" height="7" rx="3.5" fill="${shell}" stroke="${coreStroke}" stroke-width="1" />
    </svg>
  `;
}

const WIKI_LORE_CARDS = [
  {
    title: "Cast-Sites",
    body: "Buried war-foundries that harden one battlefield shell per descent. The ground holds until the run ends.",
  },
  {
    title: "The Relay",
    body: "The war lattice that reopens the site, routes hostiles in, and measures frame survival under pressure.",
  },
  {
    title: "The Foundry",
    body: "Your temper cradle between descents. Marks stripped from the fallen feed back into the frame as calibrations and licenses.",
  },
  {
    title: "The World",
    body: "Not a simulation. A real machine-war underworld built by the Furnace Synod and still running after its makers died.",
  },
];

const ENEMY_ARCHETYPES = {
  scout: {
    label: "Scout",
    role: "frontline",
    behavior: "melee_chaser",
    color: "#68f0ff",
    health: 40,
    speed: 2.4,
    damage: 10,
    attackRange: 0.98,
    attackWindup: 0.2,
    attackRecovery: 0.26,
    size: 0.22,
    threatCost: 1,
    reward: 35,
    points: 2,
    ranged: false,
    introWave: 1,
    maxPerWave: 10,
    eliteMods: ["frenzied", "armored"],
  },
  brute: {
    label: "Brute",
    role: "frontline",
    behavior: "melee_chaser",
    color: "#ff8663",
    health: 88,
    speed: 1.56,
    damage: 16,
    attackRange: 1.22,
    attackWindup: 0.62,
    attackRecovery: 0.48,
    size: 0.3,
    threatCost: 2,
    reward: 60,
    points: 3,
    ranged: false,
    introWave: 1,
    maxPerWave: 8,
    eliteMods: ["frenzied", "armored"],
  },
  spitter: {
    label: "Spitter",
    role: "ranged",
    behavior: "ranged_strafer",
    color: "#bca6ff",
    health: 58,
    speed: 1.54,
    damage: 11,
    attackRange: 5.6,
    attackWindup: 0.6,
    attackRecovery: 0.92,
    size: 0.26,
    threatCost: 2,
    reward: 50,
    points: 3,
    projectileTelegraph: 0.6,
    projectileSpeed: 3.95,
    ranged: true,
    introWave: 2,
    maxPerWave: 4,
    eliteMods: ["frenzied", "armored", "burstfire"],
  },
  skulker: {
    label: "Skulker",
    role: "flanker",
    behavior: "flanker_lunge",
    color: "#7ef7c5",
    health: 52,
    speed: 2.18,
    damage: 13,
    attackRange: 1.04,
    attackWindup: 0.3,
    attackRecovery: 0.46,
    lungeRange: 2.35,
    lungeDistance: 0.9,
    lungeWindup: 0.42,
    lungeRecovery: 0.54,
    size: 0.23,
    threatCost: 1.7,
    reward: 48,
    points: 3,
    ranged: false,
    introWave: 3,
    maxPerWave: 3,
    eliteMods: ["frenzied", "armored"],
  },
  relay: {
    label: "Relay",
    role: "support",
    behavior: "support_link",
    color: "#f5cf7e",
    health: 42,
    speed: 1.72,
    damage: 7,
    attackRange: 0.94,
    attackWindup: 0.34,
    attackRecovery: 0.4,
    relayRadius: 2.9,
    relayMaxLinks: 2,
    relaySpeedBuff: 1.12,
    relayCadenceScale: 0.88,
    size: 0.22,
    threatCost: 1.45,
    reward: 52,
    points: 3,
    ranged: false,
    introWave: 4,
    maxPerWave: 2,
    specialist: true,
    eliteMods: ["frenzied", "armored"],
  },
  bulwark: {
    label: "Bulwark",
    role: "frontline",
    behavior: "shield_advancer",
    color: "#98d8ff",
    health: 126,
    speed: 1.16,
    damage: 18,
    attackRange: 1.28,
    attackWindup: 0.68,
    attackRecovery: 0.7,
    braceCone: 1.08,
    braceDamageScale: 0.28,
    braceMoveScale: 0.74,
    facingRate: 2.6,
    size: 0.34,
    threatCost: 2.9,
    reward: 82,
    points: 4,
    ranged: false,
    introWave: 5,
    maxPerWave: 2,
    specialist: true,
    eliteMods: ["frenzied", "armored"],
  },
  seeder: {
    label: "Seeder",
    role: "control",
    behavior: "hazard_thrower",
    color: "#ff8fb6",
    health: 62,
    speed: 1.42,
    damage: 0,
    attackRange: 4.8,
    attackWindup: 0.68,
    attackRecovery: 1.04,
    projectileTelegraph: 0.68,
    hazardRadius: 0.56,
    hazardDuration: 3.6,
    hazardDamage: 4,
    hazardTickInterval: 0.38,
    hazardSlowFactor: 0.68,
    hazardCastRange: 4.8,
    size: 0.26,
    threatCost: 2.25,
    reward: 66,
    points: 4,
    ranged: true,
    introWave: 6,
    maxPerWave: 2,
    specialist: true,
    eliteMods: ["frenzied", "armored"],
  },
};

const ELITE_MODS = {
  frenzied: {
    label: "Frenzied",
    accent: "#ffd166",
    apply(enemy) {
      enemy.attackWindup *= 0.72;
      enemy.attackRecovery *= 0.78;
      enemy.speed *= 1.06;
    },
  },
  armored: {
    label: "Armored",
    accent: "#9ee0ff",
    apply(enemy) {
      enemy.maxHealth *= 1.2;
      enemy.health = enemy.maxHealth;
      enemy.size *= 1.12;
    },
  },
  burstfire: {
    label: "Burstfire",
    accent: "#ff8bc2",
    apply(enemy) {
      enemy.burstShotsPerVolley = 2;
      enemy.projectileSpeed *= 0.92;
      enemy.attackRecovery *= 1.25;
    },
  },
};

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

const MODULE_VARIANTS = [
  { id: "damped", label: "Damped", scale: 0.82, weight: 0.24 },
  { id: "tuned", label: "Tuned", scale: 1, weight: 0.52 },
  { id: "overclocked", label: "Overclocked", scale: 1.18, weight: 0.24 },
];

const RUN_BUFF_DEFS = {
  glassChamber: {
    lane: "aggression",
    label: "Glass Chamber",
    summary: "+35% damage.",
    drawback: "-20 max health.",
    description: "Hit harder immediately, but every mistake costs more.",
    color: "#ff8c68",
    apply(stats, scale = 1) {
      stats.damage *= 1 + 0.35 * scale;
      stats.maxHealth -= 20 * scale;
    },
  },
  burstChamber: {
    lane: "aggression",
    label: "Burst Chamber",
    summary: "-20% shot cooldown.",
    drawback: "2x spread.",
    description: "Pushes tempo harder, but precision gets looser.",
    color: "#ffd166",
    apply(stats, scale = 1) {
      stats.fireRate *= 1 - 0.2 * scale;
      stats.spread *= 1 + scale;
    },
  },
  reverbChamber: {
    lane: "aggression",
    label: "Reverb Chamber",
    summary: "Hits echo for 8 nearby damage.",
    drawback: "+12% shot cooldown.",
    description: "Breaks clusters faster, but drags chamber tempo.",
    color: "#ff9b7f",
    apply(stats, scale = 1) {
      stats.fireRate *= 1 + 0.12 * scale;
    },
    onHit(enemy, _damage, scale = 1) {
      for (const other of state.enemies) {
        if (other === enemy || other.health <= 0) {
          continue;
        }
        if (distance(enemy.x, enemy.y, other.x, other.y) <= 0.95) {
          applyAuxDamage(other, 8 * scale, "#ffb68c");
        }
      }
    },
  },
  ablativePlates: {
    lane: "survival",
    label: "Ablative Plates",
    summary: "+22 max health.",
    drawback: "-12% move speed.",
    description: "Gain more room for errors, but reposition more slowly.",
    color: "#ffd27a",
    apply(stats, scale = 1) {
      stats.maxHealth += 22 * scale;
      stats.moveSpeed *= 1 - 0.12 * scale;
    },
  },
  nanosplice: {
    lane: "survival",
    label: "Nanosplice",
    summary: "+3 regen/sec.",
    drawback: "-15% max health.",
    description: "Makes reset windows more valuable, but lowers your buffer.",
    color: "#8dffd8",
    apply(stats, scale = 1) {
      stats.regenRate += 3 * scale;
      stats.maxHealth *= 1 - 0.15 * scale;
    },
  },
  reservoirMesh: {
    lane: "survival",
    label: "Reservoir Mesh",
    summary: "-28% regen delay.",
    drawback: "+10% shot cooldown.",
    description: "Lets recovery start sooner, but shaves some tempo.",
    color: "#ffe091",
    apply(stats, scale = 1) {
      stats.regenDelay *= 1 - 0.28 * scale;
      stats.fireRate *= 1 + 0.1 * scale;
    },
  },
  kitingProtocol: {
    lane: "utility",
    label: "Kiting Protocol",
    summary: "+18% move speed after 0.5s without firing.",
    drawback: "-10% damage.",
    description: "Rewards patient repositioning instead of constant spam.",
    color: "#71d4ff",
    apply(stats, scale = 1) {
      stats.damage *= 1 - 0.1 * scale;
      if (state.time - state.player.lastShotAt > 0.5) {
        stats.moveSpeed *= 1 + 0.18 * scale;
      }
    },
  },
  disruptor: {
    lane: "utility",
    label: "Disruptor Rounds",
    summary: "Hits slow enemies by 15% for 1.5s.",
    drawback: "-15% damage.",
    description: "Trades burst for control and easier disengages.",
    color: "#a6d3ff",
    apply(stats, scale = 1) {
      stats.damage *= 1 - 0.15 * scale;
    },
    onHit(enemy, _damage, scale = 1) {
      enemy.slowUntil = Math.max(enemy.slowUntil || 0, state.time + 1.5);
      enemy.slowFactor = Math.min(enemy.slowFactor || 1, 1 - 0.15 * scale);
    },
  },
  slipstreamBaffles: {
    lane: "utility",
    label: "Slipstream Baffles",
    summary: "+12% move speed while firing.",
    drawback: "+18% spread.",
    description: "Lets aggressive strafing hold pace, but broadens the cone.",
    color: "#7ad7ff",
    apply(stats, scale = 1) {
      stats.spread *= 1 + 0.18 * scale;
      if (state.time - state.player.lastShotAt < 0.24) {
        stats.moveSpeed *= 1 + 0.12 * scale;
      }
    },
  },
  execution: {
    lane: "aggression",
    label: "Execution Circuit",
    summary: "+50% damage above 75% enemy health.",
    drawback: "-20% damage below 35% enemy health.",
    description: "Open fights faster, but finishing power gets worse.",
    color: "#ff7b9c",
    unlockedBy: "aggressionLicense",
    apply() {},
  },
  piercing: {
    lane: "aggression",
    label: "Piercing Chamber",
    summary: "Shots pierce 1 enemy.",
    drawback: "-15% move speed while firing.",
    description: "Rewards lined-up shots, but punishes panic spam.",
    color: "#ffb563",
    unlockedBy: "aggressionLicense",
    apply(stats, scale = 1) {
      stats.pierceCount += scale;
      if (state.time - state.player.lastShotAt < 0.24) {
        stats.moveSpeed *= 1 - 0.15 * scale;
      }
    },
  },
  sunderArray: {
    lane: "aggression",
    label: "Sunder Array",
    summary: "+26% damage to brutes and elites.",
    drawback: "-10 max health.",
    description: "Sharpens pressure into hard targets, but trims your buffer.",
    color: "#ff958f",
    unlockedBy: "aggressionLicense",
    apply(stats, scale = 1) {
      stats.maxHealth -= 10 * scale;
    },
  },
  reaperLoop: {
    lane: "survival",
    label: "Reaper Loop",
    summary: "Heal 4 on kill.",
    drawback: "Passive regen disabled.",
    description: "Stability now comes from clean kills, not downtime.",
    color: "#ff6f91",
    unlockedBy: "survivalLicense",
    apply(stats, scale = 1) {
      stats.killHeal += 4 * scale;
      stats.regenRate *= 1 - scale;
    },
  },
  aegisLattice: {
    lane: "survival",
    label: "Aegis Lattice",
    summary: "+18% damage reduction.",
    drawback: "+15% shot cooldown.",
    description: "Lets you survive more mistakes, but lowers tempo.",
    color: "#c7a2ff",
    unlockedBy: "survivalLicense",
    apply(stats, scale = 1) {
      stats.damageReduction += 0.18 * scale;
      stats.fireRate *= 1 + 0.15 * scale;
    },
  },
  shockWeave: {
    lane: "survival",
    label: "Shock Weave",
    summary: "Taking damage slows nearby hostiles by 26% for 1.4s.",
    drawback: "-10% move speed.",
    description: "Punishes a breach for touching you, but drags stride speed.",
    color: "#ffd0a2",
    unlockedBy: "survivalLicense",
    apply(stats, scale = 1) {
      stats.moveSpeed *= 1 - 0.1 * scale;
    },
    onDamage(source, _damage, scale = 1) {
      const pulseX = source?.x ?? state.player.x;
      const pulseY = source?.y ?? state.player.y;
      for (const enemy of state.enemies) {
        if (enemy.health <= 0) {
          continue;
        }
        if (distance(pulseX, pulseY, enemy.x, enemy.y) <= 1.9) {
          enemy.slowUntil = Math.max(enemy.slowUntil || 0, state.time + 1.4);
          enemy.slowFactor = Math.min(enemy.slowFactor || 1, 1 - 0.26 * scale);
        }
      }
    },
  },
  scavenger: {
    lane: "utility",
    label: "Scavenger Protocol",
    summary: "+25% pickup drop chance and +1 banked point from brutes/spitters.",
    drawback: "+12% next-wave threat budget.",
    description: "Improves comeback tools, but the director responds to your greed.",
    color: "#9fffb8",
    unlockedBy: "utilityLicense",
    apply(stats, scale = 1) {
      stats.pickupDropChance += 0.25 * scale;
      stats.bonusBankPoints += scale;
      stats.threatBudgetMultiplier *= 1 + 0.12 * scale;
    },
  },
  threatReader: {
    lane: "utility",
    label: "Threat Reader",
    summary: "Enemy telegraphs last 20% longer and elites are marked on spawn.",
    drawback: "-8% move speed.",
    description: "Reads danger earlier, but trades away a little agility.",
    color: "#9ed8ff",
    unlockedBy: "utilityLicense",
    apply(stats, scale = 1) {
      stats.telegraphScale *= 1 + 0.2 * scale;
      stats.moveSpeed *= 1 - 0.08 * scale;
      stats.eliteMarkIntensity = Math.max(stats.eliteMarkIntensity, scale);
    },
  },
  magClamp: {
    lane: "utility",
    label: "Mag Clamp",
    summary: "+22% hit window.",
    drawback: "+12% shot cooldown.",
    description: "Lets shots hold a wider line, but drags chamber cadence.",
    color: "#a9e5ff",
    unlockedBy: "utilityLicense",
    apply(stats, scale = 1) {
      stats.aimAssist *= 1 + 0.22 * scale;
      stats.fireRate *= 1 + 0.12 * scale;
    },
  },
};

function emptyRunBuffLoadout() {
  return {
    aggression: null,
    survival: null,
    utility: null,
  };
}

function loadSavedUpgrades() {
  let parsed = {};
  try {
    parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.upgrades) || "{}");
  } catch {
    parsed = {};
  }

  return Object.fromEntries(
    Object.entries(PERMANENT_UPGRADES).map(([id, definition]) => [
      id,
      clamp(Number(parsed[id]) || 0, 0, definition.costs.length),
    ]),
  );
}

const state = {
  running: false,
  paused: false,
  gameOver: false,
  awaitingBuffPick: false,
  pointerLocked: false,
  overlayMode: "start",
  keys: new Set(),
  mouseDelta: 0,
  lastTime: 0,
  time: 0,
  wave: 0,
  score: 0,
  kills: 0,
  bestScore: Number(localStorage.getItem(STORAGE_KEYS.best) || 0),
  deepestWave: Number(localStorage.getItem(STORAGE_KEYS.deepestWave) || 0),
  bankedPoints: Number(localStorage.getItem(STORAGE_KEYS.bankedPoints) || 0),
  persistentUpgrades: loadSavedUpgrades(),
  map: [],
  mapWidth: 0,
  mapHeight: 0,
  arenaStages: [],
  arenaStageIndex: 0,
  arenaOriginX: 0,
  arenaOriginY: 0,
  floorCells: [],
  secretRoutes: [],
  openedSecretRouteIds: new Set(),
  flowField: [],
  flowTimer: 0,
  rayDepths: new Array(NUM_RAYS).fill(MAX_VIEW_DISTANCE),
  enemies: [],
  pickups: [],
  projectiles: [],
  hazards: [],
  relayLinks: [],
  particles: [],
  damageNumbers: [],
  waveDelay: 0,
  screenShake: 0,
  recoilKick: 0,
  recoilTilt: 0,
  hitFlash: 0,
  muzzleFlash: 0,
  hitConfirmTimer: 0,
  hitConfirmColor: "#ffffff",
  bannerTimer: 0,
  shotTraces: [],
  damageIndicators: [],
  runBuffs: emptyRunBuffLoadout(),
  intermissionChoices: [],
  pendingBuffChoice: null,
  cheatBuffer: "",
  weaponInventory: ["rifle"],
  activeWeaponId: "rifle",
  weaponSwapTimer: 0,
  seenEnemyTypes: new Set(),
  player: {
    x: 1.5,
    y: 1.5,
    angle: 0,
    maxHealth: BASE_PLAYER_STATS.maxHealth,
    health: BASE_PLAYER_STATS.maxHealth,
    moveSpeed: BASE_PLAYER_STATS.moveSpeed,
    damage: BASE_PLAYER_STATS.damage,
    fireRate: BASE_PLAYER_STATS.fireRate,
    spread: BASE_PLAYER_STATS.spread,
    damageReduction: 0,
    regenRate: BASE_PLAYER_STATS.regenRate,
    regenDelay: BASE_PLAYER_STATS.regenDelay,
    killHeal: 0,
    pickupDropChance: BASE_PLAYER_STATS.pickupDropChance,
    bonusBankPoints: BASE_PLAYER_STATS.bonusBankPoints,
    threatBudgetMultiplier: BASE_PLAYER_STATS.threatBudgetMultiplier,
    telegraphScale: BASE_PLAYER_STATS.telegraphScale,
    pierceCount: BASE_PLAYER_STATS.pierceCount,
    eliteMarkIntensity: BASE_PLAYER_STATS.eliteMarkIntensity,
    aimAssist: BASE_PLAYER_STATS.aimAssist,
    lastDamageAt: -999,
    lastShotAt: -999,
    fireCooldown: 0,
    meleeCooldown: 0,
    meleeSwingTimer: 0,
    stepAccumulator: 0,
  },
  activePowerups: [],
};

const audioState = {
  unlocked: false,
  sessionRunCount: 0,
  sfxPools: new Map(),
  lastPlayedAt: new Map(),
  musicPlayer: null,
  currentMusicId: null,
  musicPaused: false,
  musicFade: null,
  audioContext: null,
  musicSource: null,
  musicDryGain: null,
  musicLevelGain: null,
  musicEchoSend: null,
  musicReverbSend: null,
  musicGraphDisabled: false,
  lastHoverTarget: null,
  lastHoverAt: 0,
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function randInt(min, max) {
  return Math.floor(rand(min, max + 1));
}

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function createReverbImpulse(context, duration = 2.2, decay = 2.5) {
  const length = Math.max(1, Math.floor(context.sampleRate * duration));
  const impulse = context.createBuffer(2, length, context.sampleRate);
  for (let channel = 0; channel < impulse.numberOfChannels; channel += 1) {
    const data = impulse.getChannelData(channel);
    for (let i = 0; i < length; i += 1) {
      const t = i / length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay);
    }
  }
  return impulse;
}

function setupMusicAudioGraph() {
  if (!audioState.musicPlayer || audioState.musicSource || audioState.musicGraphDisabled) {
    return;
  }
  const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextCtor || window.location.protocol === "file:") {
    audioState.musicGraphDisabled = true;
    return;
  }
  try {
    const context = new AudioContextCtor();
    const source = context.createMediaElementSource(audioState.musicPlayer);
    const levelGain = context.createGain();
    const dryGain = context.createGain();
    const echoSend = context.createGain();
    const reverbSend = context.createGain();
    const echoDelay = context.createDelay(1.2);
    const echoTone = context.createBiquadFilter();
    const echoFeedback = context.createGain();
    const convolver = context.createConvolver();
    const reverbTone = context.createBiquadFilter();

    levelGain.gain.value = 0;
    dryGain.gain.value = 0.92;
    echoSend.gain.value = 0.16;
    reverbSend.gain.value = 0.22;
    echoDelay.delayTime.value = 0.19;
    echoFeedback.gain.value = 0.24;
    echoTone.type = "lowpass";
    echoTone.frequency.value = 2900;
    echoTone.Q.value = 0.7;
    reverbTone.type = "lowpass";
    reverbTone.frequency.value = 3400;
    reverbTone.Q.value = 0.5;
    convolver.buffer = createReverbImpulse(context, 2.1, 2.4);

    source.connect(levelGain);
    levelGain.connect(dryGain);
    dryGain.connect(context.destination);

    levelGain.connect(echoSend);
    echoSend.connect(echoDelay);
    echoDelay.connect(echoTone);
    echoTone.connect(context.destination);
    echoTone.connect(echoFeedback);
    echoFeedback.connect(echoDelay);

    levelGain.connect(reverbSend);
    reverbSend.connect(reverbTone);
    reverbTone.connect(convolver);
    convolver.connect(context.destination);

    audioState.audioContext = context;
    audioState.musicSource = source;
    audioState.musicDryGain = dryGain;
    audioState.musicLevelGain = levelGain;
    audioState.musicEchoSend = echoSend;
    audioState.musicReverbSend = reverbSend;
  } catch {
    audioState.musicGraphDisabled = true;
    audioState.audioContext = null;
    audioState.musicSource = null;
    audioState.musicDryGain = null;
    audioState.musicLevelGain = null;
    audioState.musicEchoSend = null;
    audioState.musicReverbSend = null;
  }
}

function primeAudio() {
  if (audioState.musicPlayer) {
    return;
  }

  for (const [soundId, definition] of Object.entries(AUDIO_LIBRARY.sfx)) {
    const pool = Array.from({ length: definition.poolSize || 3 }, () => {
      const audio = new Audio(definition.src);
      audio.preload = "auto";
      audio.volume = definition.volume ?? 1;
      return audio;
    });
    audioState.sfxPools.set(soundId, { pool, nextIndex: 0 });
  }

  const musicPlayer = new Audio();
  musicPlayer.preload = "auto";
  musicPlayer.addEventListener("ended", () => {
    if (!audioState.unlocked || !audioState.currentMusicId || audioState.musicPaused) {
      return;
    }
    const nextTrackId = chooseRandomMusicTrack(true);
    if (nextTrackId) {
      playMusicTrack(nextTrackId);
    }
  });
  audioState.musicPlayer = musicPlayer;
}

function markAudioInteractive() {
  primeAudio();
  setupMusicAudioGraph();
  if (!audioState.unlocked) {
    audioState.unlocked = true;
    if (!audioState.currentMusicId) {
      playMusicTrack("main");
    }
  }
  if (audioState.audioContext?.state === "suspended") {
    audioState.audioContext.resume().catch(() => {});
  }
}

function getSfxChannel(soundId) {
  primeAudio();
  const entry = audioState.sfxPools.get(soundId);
  if (!entry) {
    return null;
  }
  const available = entry.pool.find((audio) => audio.paused || audio.ended);
  if (available) {
    return available;
  }
  const channel = entry.pool[entry.nextIndex % entry.pool.length];
  entry.nextIndex = (entry.nextIndex + 1) % entry.pool.length;
  channel.pause();
  return channel;
}

function playSfx(soundId, options = {}) {
  if (!audioState.unlocked) {
    return;
  }
  const definition = AUDIO_LIBRARY.sfx[soundId];
  if (!definition) {
    return;
  }

  const now = performance.now();
  const cooldownMs = definition.cooldownMs || 0;
  const lastPlayedAt = audioState.lastPlayedAt.get(soundId) || 0;
  if (now - lastPlayedAt < cooldownMs) {
    return;
  }
  audioState.lastPlayedAt.set(soundId, now);

  const channel = getSfxChannel(soundId);
  if (!channel) {
    return;
  }
  channel.currentTime = 0;
  channel.volume = clamp((definition.volume ?? 1) * (options.volumeScale ?? 1), 0, 1);
  channel.playbackRate = options.playbackRate || 1;
  channel.play().catch(() => {});
}

function chooseRandomMusicTrack(excludeCurrent = false) {
  const pool =
    excludeCurrent && ALT_MUSIC_TRACK_IDS.length > 1
      ? ALT_MUSIC_TRACK_IDS.filter((trackId) => trackId !== audioState.currentMusicId)
      : ALT_MUSIC_TRACK_IDS;
  return pool.length ? pick(pool) : null;
}

function getMusicTrackVolume(trackId = audioState.currentMusicId) {
  return AUDIO_LIBRARY.music[trackId]?.volume ?? 0;
}

function setMusicVolume(volume) {
  const safeVolume = clamp(volume, 0, 1);
  if (audioState.musicLevelGain) {
    audioState.musicLevelGain.gain.value = safeVolume;
    return;
  }
  if (!audioState.musicPlayer) {
    return;
  }
  audioState.musicPlayer.volume = safeVolume;
}

function fadeMusicTo(targetVolume, duration = 0.3, onComplete = null) {
  primeAudio();
  if (!audioState.musicPlayer) {
    onComplete?.();
    return;
  }
  const currentVolume = audioState.musicLevelGain
    ? audioState.musicLevelGain.gain.value
    : audioState.musicPlayer.volume;
  audioState.musicFade = {
    from: currentVolume,
    to: clamp(targetVolume, 0, 1),
    duration: Math.max(duration, 0.001),
    elapsed: 0,
    onComplete,
  };
}

function updateAudio(dt) {
  if (!audioState.musicFade || !audioState.musicPlayer) {
    return;
  }
  const fade = audioState.musicFade;
  fade.elapsed += dt;
  const progress = clamp(fade.elapsed / fade.duration, 0, 1);
  const eased = 1 - (1 - progress) * (1 - progress);
  setMusicVolume(lerp(fade.from, fade.to, eased));
  if (progress >= 1) {
    const onComplete = fade.onComplete;
    audioState.musicFade = null;
    onComplete?.();
  }
}

function pauseMusic() {
  if (!audioState.musicPlayer || audioState.musicPaused || !audioState.currentMusicId) {
    return;
  }
  audioState.musicPaused = true;
  fadeMusicTo(0, 0.22, () => {
    audioState.musicPlayer.pause();
  });
}

function resumeMusic() {
  if (!audioState.unlocked || !audioState.musicPlayer || !audioState.currentMusicId) {
    return;
  }
  audioState.musicPaused = false;
  audioState.musicPlayer.play().catch(() => {});
  fadeMusicTo(getMusicTrackVolume(), 0.38);
}

function playMusicTrack(trackId) {
  if (!audioState.unlocked) {
    return;
  }
  primeAudio();
  const track = AUDIO_LIBRARY.music[trackId];
  if (!track || !audioState.musicPlayer) {
    return;
  }

  const player = audioState.musicPlayer;
  const startTrack = () => {
    player.pause();
    player.src = track.src;
    player.currentTime = 0;
    setMusicVolume(0);
    audioState.currentMusicId = trackId;
    audioState.musicPaused = false;
    player.play().catch(() => {});
    fadeMusicTo(track.volume, 0.45);
  };

  if (audioState.currentMusicId && !player.paused) {
    fadeMusicTo(0, 0.2, startTrack);
    return;
  }

  startTrack();
}

function startRunMusic() {
  if (audioState.sessionRunCount === 0) {
    audioState.sessionRunCount = 1;
    if (!audioState.currentMusicId) {
      playMusicTrack("main");
    } else if (audioState.musicPaused) {
      resumeMusic();
    }
    return;
  }

  audioState.sessionRunCount += 1;
  if (audioState.currentMusicId) {
    if (audioState.musicPaused) {
      resumeMusic();
    }
    return;
  }
  const trackId = chooseRandomMusicTrack();
  if (trackId) {
    playMusicTrack(trackId);
  }
}

function stopMusic() {
  if (!audioState.musicPlayer) {
    return;
  }
  fadeMusicTo(0, 0.22, () => {
    audioState.musicPlayer.pause();
    audioState.musicPlayer.currentTime = 0;
    audioState.currentMusicId = null;
    audioState.musicPaused = false;
  });
}

function formatPercent(value) {
  return `${Math.round(value)}%`;
}

function createOfferId() {
  return `offer-${Math.random().toString(36).slice(2, 9)}`;
}

function getEquippedRunBuffIds(loadout = state.runBuffs) {
  return RUN_BUFF_LANES.map((lane) => loadout[lane]).filter(Boolean);
}

function getRunBuffScale(slotKey, buff) {
  return slotKey === buff.lane ? 1 : 0.5;
}

function getRunBuffOutputScale(slotKey, buff, entry = null) {
  return getRunBuffScale(slotKey, buff) * (entry?.powerScale ?? 1);
}

function getRunBuff(id) {
  return id ? RUN_BUFF_DEFS[id] : null;
}

function hasUpgrade(id) {
  return (state.persistentUpgrades[id] || 0) > 0;
}

function getAvailableRunBuffIdsForLane(lane) {
  const pool = Object.entries(RUN_BUFF_DEFS)
    .filter(([id, buff]) => {
      if (buff.lane !== lane) {
        return false;
      }
      if (buff.unlockedBy && !hasUpgrade(buff.unlockedBy)) {
        return false;
      }
      return true;
    })
    .map(([id]) => id);
  return pool;
}

function eachRunBuffDefinition(callback) {
  for (const slotKey of RUN_BUFF_LANES) {
    const entry = state.runBuffs[slotKey];
    const buff = getRunBuff(entry?.id);
    if (buff) {
      callback(buff, entry.id, slotKey, getRunBuffOutputScale(slotKey, buff, entry), entry);
    }
  }
}

function getRunBuffDisplayName(entry) {
  const buff = getRunBuff(entry?.id);
  if (!buff) {
    return "";
  }
  return `${buff.label} // ${entry.variantLabel}`;
}

function getSlotPowerLabel(slotKey, buff, entry = null) {
  const aligned = getRunBuffScale(slotKey, buff) === 1;
  return `${aligned ? "Matched" : "Cross-wired"} // ${formatPercent(
    getRunBuffOutputScale(slotKey, buff, entry) * 100,
  )} output`;
}

function getLaneColor(lane) {
  return RUN_BUFF_LANE_COLORS[lane] || "#ffffff";
}

function getWeapon(id) {
  return WEAPON_DEFS[id] || WEAPON_DEFS.rifle;
}

function getCurrentWeapon() {
  return getWeapon(state.activeWeaponId);
}

function hasWeapon(id) {
  return state.weaponInventory.includes(id);
}

function getWeaponDamageScale() {
  return state.player.damage / BASE_PLAYER_STATS.damage;
}

function getWeaponCycleTime(weaponId = state.activeWeaponId) {
  const weapon = getWeapon(weaponId);
  if (weapon.id === "rifle") {
    return state.player.fireRate;
  }
  return weapon.fireRate * (state.player.fireRate / BASE_PLAYER_STATS.fireRate);
}

function getWeaponSpread(weaponId = state.activeWeaponId) {
  const weapon = getWeapon(weaponId);
  if (weapon.id === "rifle") {
    return state.player.spread;
  }
  return weapon.spread * (state.player.spread / BASE_PLAYER_STATS.spread);
}

function getWeaponAimAssist(weaponId, distanceToTarget) {
  if (weaponId !== "shotgun") {
    return state.player.aimAssist;
  }
  if (distanceToTarget <= 2.5) {
    return state.player.aimAssist;
  }
  return 1 + (state.player.aimAssist - 1) * 0.5;
}

function getWeaponHudMarkup() {
  if (!hasWeapon("shotgun")) {
    return "";
  }
  const weaponOrder = ["rifle", "shotgun"];
  return `<div class="weapon-rack">${weaponOrder
    .map((weaponId) => {
      const weapon = getWeapon(weaponId);
      const stateLabel = state.activeWeaponId === weaponId
          ? "Live"
          : "Stowed";
      const stateValue = state.activeWeaponId === weaponId
          ? "live"
          : "stowed";
      return `<div class="weapon-chip" data-weapon="${weaponId}" data-state="${stateValue}">
        <p class="weapon-chip-state">${stateLabel}</p>
        <p class="weapon-chip-name">${weapon.label}</p>
      </div>`;
    })
    .join("")}</div>`;
}

function switchWeapon(weaponId) {
  if (!state.running || state.paused || state.weaponSwapTimer > 0) {
    return false;
  }
  if (!hasWeapon(weaponId) || state.activeWeaponId === weaponId) {
    return false;
  }
  state.activeWeaponId = weaponId;
  state.weaponSwapTimer = getWeapon(weaponId).swapTime;
  state.player.fireCooldown = Math.max(state.player.fireCooldown, state.weaponSwapTimer);
  playSfx("swapWeapon");
  updateStatus(`${getWeapon(weaponId).label} ready.`);
  return true;
}

function cycleWeapons(direction = 1) {
  if (state.weaponInventory.length < 2) {
    return false;
  }
  const currentIndex = state.weaponInventory.indexOf(state.activeWeaponId);
  const nextIndex =
    (currentIndex + direction + state.weaponInventory.length) % state.weaponInventory.length;
  return switchWeapon(state.weaponInventory[nextIndex]);
}

function acquireWeapon(weaponId) {
  if (hasWeapon(weaponId) || state.weaponInventory.length >= 2) {
    return false;
  }
  state.weaponInventory.push(weaponId);
  return true;
}

function processCheatKey(event) {
  if (!state.running || state.gameOver || event.repeat) {
    return false;
  }
  if (event.metaKey || event.ctrlKey || event.altKey) {
    return false;
  }
  if (!event.key || event.key.length !== 1) {
    return false;
  }

  const typedChar = event.key.toLowerCase();
  if (typedChar < "a" || typedChar > "z") {
    return false;
  }

  state.cheatBuffer = `${state.cheatBuffer}${typedChar}`.slice(-MAX_CHEAT_SEQUENCE_LENGTH);
  const matchedCheat = CHEAT_CODES.find((entry) => state.cheatBuffer.endsWith(entry.sequence));
  if (!matchedCheat) {
    return false;
  }

  state.cheatBuffer = "";
  matchedCheat.apply();
  return true;
}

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

function pickWeighted(entries) {
  const total = entries.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = Math.random() * total;
  for (const entry of entries) {
    roll -= entry.weight;
    if (roll <= 0) {
      return entry.value;
    }
  }
  return entries[entries.length - 1]?.value ?? null;
}

function rollModuleVariant() {
  const lateBias = Math.min(0.12, Math.max(0, state.wave - 3) * 0.02);
  return pickWeighted(
    MODULE_VARIANTS.map((variant) => ({
      value: variant,
      weight:
        variant.id === "overclocked"
          ? variant.weight + lateBias
          : variant.id === "damped"
            ? Math.max(0.08, variant.weight - lateBias)
            : variant.weight,
    })),
  );
}

function createRunBuffOffer(lane) {
  const pool = getAvailableRunBuffIdsForLane(lane);
  if (!pool.length) {
    return null;
  }
  const buffId = pick(shuffle(pool));
  const variant = rollModuleVariant();
  return {
    kind: "module",
    offerId: createOfferId(),
    id: buffId,
    powerScale: variant.scale,
    variantId: variant.id,
    variantLabel: variant.label,
  };
}

function createArmamentOffer(weaponId) {
  return {
    kind: "armament",
    offerId: createOfferId(),
    id: weaponId,
  };
}

function getIntermissionOffer(offerId = state.pendingBuffChoice) {
  return state.intermissionChoices.find((offer) => offer.offerId === offerId) || null;
}

function normalizeAngle(angle) {
  while (angle < -Math.PI) {
    angle += Math.PI * 2;
  }
  while (angle > Math.PI) {
    angle -= Math.PI * 2;
  }
  return angle;
}

function distance(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

function isInsideMap(x, y) {
  return x >= 0 && y >= 0 && x < state.mapWidth && y < state.mapHeight;
}

function isWallAt(x, y) {
  const tileX = Math.floor(x);
  const tileY = Math.floor(y);
  if (!isInsideMap(tileX, tileY)) {
    return true;
  }
  return state.map[tileY][tileX] === 0;
}

function isFloorCell(x, y) {
  return isInsideMap(x, y) && state.map[y][x] === 1;
}

function canOccupyPoint(x, y, radius) {
  return (
    !isWallAt(x, y) &&
    !isWallAt(x + radius, y) &&
    !isWallAt(x - radius, y) &&
    !isWallAt(x, y + radius) &&
    !isWallAt(x, y - radius) &&
    !isWallAt(x + radius * 0.7, y + radius * 0.7) &&
    !isWallAt(x - radius * 0.7, y + radius * 0.7) &&
    !isWallAt(x + radius * 0.7, y - radius * 0.7) &&
    !isWallAt(x - radius * 0.7, y - radius * 0.7)
  );
}

function findNearestOpenPoint(x, y, radius, maxRing = 5) {
  if (canOccupyPoint(x, y, radius)) {
    return { x, y };
  }

  const cellX = Math.floor(x);
  const cellY = Math.floor(y);
  let best = null;

  for (let ring = 0; ring <= maxRing; ring += 1) {
    for (let offsetY = -ring; offsetY <= ring; offsetY += 1) {
      for (let offsetX = -ring; offsetX <= ring; offsetX += 1) {
        const sampleX = cellX + offsetX;
        const sampleY = cellY + offsetY;
        if (!isFloorCell(sampleX, sampleY)) {
          continue;
        }
        const candidateX = sampleX + 0.5;
        const candidateY = sampleY + 0.5;
        if (!canOccupyPoint(candidateX, candidateY, radius)) {
          continue;
        }
        const candidateDistance = distance(x, y, candidateX, candidateY);
        if (!best || candidateDistance < best.distance) {
          best = { x: candidateX, y: candidateY, distance: candidateDistance };
        }
      }
    }
    if (best) {
      return best;
    }
  }

  return null;
}

function unstickEntity(entity, radius) {
  if (canOccupyPoint(entity.x, entity.y, radius)) {
    return false;
  }
  const rescuePoint = findNearestOpenPoint(entity.x, entity.y, radius, 10);
  if (!rescuePoint) {
    let fallback = null;
    for (const cell of state.floorCells || []) {
      const candidateX = cell.x + 0.5;
      const candidateY = cell.y + 0.5;
      if (!canOccupyPoint(candidateX, candidateY, radius)) {
        continue;
      }
      const candidateDistance = distance(entity.x, entity.y, candidateX, candidateY);
      if (!fallback || candidateDistance < fallback.distance) {
        fallback = { x: candidateX, y: candidateY, distance: candidateDistance };
      }
    }
    if (!fallback) {
      return false;
    }
    entity.x = fallback.x;
    entity.y = fallback.y;
    return true;
  }
  entity.x = rescuePoint.x;
  entity.y = rescuePoint.y;
  return true;
}

function oddChoices(max) {
  return [3, 5, 7, 9].filter((value) => value <= max);
}

function randomOddBetween(min, max) {
  const values = [];
  for (let value = min; value <= max; value += 1) {
    if (value % 2 === 1) {
      values.push(value);
    }
  }
  return values.length ? pick(values) : min;
}

function collectFloorCells(map) {
  const cells = [];
  for (let y = 0; y < map.length; y += 1) {
    for (let x = 0; x < map[0].length; x += 1) {
      if (map[y][x] === 1) {
        cells.push({ x, y });
      }
    }
  }
  return cells;
}

function carveLoops(map, width, height, attempts) {
  for (let i = 0; i < attempts; i += 1) {
    const x = randInt(1, width - 2);
    const y = randInt(1, height - 2);
    if (map[y][x] !== 0) {
      continue;
    }
    const leftRight =
      x > 0 &&
      x < width - 1 &&
      map[y][x - 1] === 1 &&
      map[y][x + 1] === 1;
    const upDown =
      y > 0 &&
      y < height - 1 &&
      map[y - 1][x] === 1 &&
      map[y + 1][x] === 1;
    if (leftRight || upDown) {
      map[y][x] = 1;
    }
  }
}

function cellKey(x, y) {
  return `${x},${y}`;
}

function countCardinalFloors(map, x, y) {
  let count = 0;
  for (const [dx, dy] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const nextX = x + dx;
    const nextY = y + dy;
    if (
      nextX >= 0 &&
      nextY >= 0 &&
      nextY < map.length &&
      nextX < map[0].length &&
      map[nextY][nextX] === 1
    ) {
      count += 1;
    }
  }
  return count;
}

function rotateStamp(stamp, quarterTurns) {
  let width = stamp.width;
  let height = stamp.height;
  let cells = stamp.cells.map((cell) => ({ ...cell }));

  for (let turn = 0; turn < quarterTurns; turn += 1) {
    const nextWidth = height;
    const nextHeight = width;
    cells = cells.map((cell) => ({
      x: nextWidth - 1 - cell.y,
      y: cell.x,
    }));
    width = nextWidth;
    height = nextHeight;
  }

  return { width, height, cells };
}

function buildRoomStamp(kind) {
  const rectCells = (width, height, predicate = () => true) => {
    const cells = [];
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (predicate(x, y, width, height)) {
          cells.push({ x, y });
        }
      }
    }
    return { width, height, cells };
  };

  let stamp;

  switch (kind) {
    case "gallery": {
      const width = pick([9, 11, 13]);
      const height = pick([3, 5]);
      stamp = rectCells(width, height);
      return rotateStamp(stamp, randInt(0, 1));
    }
    case "cross": {
      const size = pick([7, 9]);
      const mid = Math.floor(size / 2);
      stamp = rectCells(size, size, (x, y) => Math.abs(x - mid) <= 1 || Math.abs(y - mid) <= 1);
      break;
    }
    case "split": {
      const width = pick([7, 9]);
      const height = pick([7, 9]);
      const midX = Math.floor(width / 2);
      const gapY = pick([1, height - 2]);
      stamp = rectCells(width, height, (x, y) => !(x === midX && y !== gapY));
      return rotateStamp(stamp, randInt(0, 1));
    }
    case "pillars": {
      const width = pick([7, 9]);
      const height = pick([7, 9]);
      const pillarY = Math.floor(height / 2);
      const leftPillarX = Math.max(2, Math.floor(width * 0.3));
      const rightPillarX = Math.min(width - 3, Math.ceil(width * 0.7));
      stamp = rectCells(
        width,
        height,
        (x, y) => !(
          y === pillarY &&
          (x === leftPillarX || x === rightPillarX)
        ),
      );
      break;
    }
    case "dogleg": {
      const width = pick([7, 9]);
      const height = pick([7, 9]);
      const thickness = 3;
      stamp = rectCells(width, height, (x, y) => x < thickness || y >= height - thickness);
      return rotateStamp(stamp, randInt(0, 3));
    }
    case "chamber":
    default: {
      stamp = rectCells(
        pick(oddChoices(9)),
        pick(oddChoices(9)),
      );
      break;
    }
  }

  return stamp;
}

function stampFits(map, reserved, stamp, originX, originY, margin = 1) {
  const width = map[0].length;
  const height = map.length;
  for (let y = originY - margin; y < originY + stamp.height + margin; y += 1) {
    for (let x = originX - margin; x < originX + stamp.width + margin; x += 1) {
      if (x <= 0 || y <= 0 || x >= width - 1 || y >= height - 1) {
        return false;
      }
      if (reserved.has(cellKey(x, y))) {
        return false;
      }
    }
  }

  for (const cell of stamp.cells) {
    const worldX = originX + cell.x;
    const worldY = originY + cell.y;
    if (worldX <= 0 || worldY <= 0 || worldX >= width - 1 || worldY >= height - 1) {
      return false;
    }
    if (map[worldY][worldX] === 1) {
      return false;
    }
  }

  return true;
}

function reserveArea(reserved, x, y, width, height, margin = 1) {
  for (let yy = y - margin; yy < y + height + margin; yy += 1) {
    for (let xx = x - margin; xx < x + width + margin; xx += 1) {
      reserved.add(cellKey(xx, yy));
    }
  }
}

function reserveCells(reserved, cells, margin = 1) {
  for (const cell of cells) {
    for (let yy = cell.y - margin; yy <= cell.y + margin; yy += 1) {
      for (let xx = cell.x - margin; xx <= cell.x + margin; xx += 1) {
        reserved.add(cellKey(xx, yy));
      }
    }
  }
}

function carveStamp(map, stamp, originX, originY) {
  const worldCells = stamp.cells.map((cell) => ({
    x: originX + cell.x,
    y: originY + cell.y,
  }));
  for (const cell of worldCells) {
    map[cell.y][cell.x] = 1;
  }
  return worldCells;
}

function getRoomDoorCandidates(room) {
  const candidates = [];
  const localSet = room.localSet;

  const pushCandidate = (insideX, insideY, dx, dy) => {
    if (!localSet.has(cellKey(insideX - room.x, insideY - room.y))) {
      return;
    }
    candidates.push({
      x: insideX + dx,
      y: insideY + dy,
      dx,
      dy,
    });
  };

  for (let x = room.x + 1; x < room.x + room.width - 1; x += 2) {
    pushCandidate(x, room.y, 0, -1);
    pushCandidate(x, room.y + room.height - 1, 0, 1);
  }
  for (let y = room.y + 1; y < room.y + room.height - 1; y += 2) {
    pushCandidate(room.x, y, -1, 0);
    pushCandidate(room.x + room.width - 1, y, 1, 0);
  }

  return shuffle(candidates);
}

function openRoomDoors(map, room, doorwayCount) {
  let opened = 0;
  for (const candidate of getRoomDoorCandidates(room)) {
    const beyondX = candidate.x + candidate.dx;
    const beyondY = candidate.y + candidate.dy;
    if (
      candidate.x <= 0 ||
      candidate.y <= 0 ||
      candidate.x >= map[0].length - 1 ||
      candidate.y >= map.length - 1
    ) {
      continue;
    }
    if (map[candidate.y][candidate.x] === 1) {
      continue;
    }

    map[candidate.y][candidate.x] = 1;
    if (
      beyondX > 0 &&
      beyondY > 0 &&
      beyondX < map[0].length - 1 &&
      beyondY < map.length - 1 &&
      map[beyondY][beyondX] === 0 &&
      ((candidate.dx !== 0 && beyondX % 2 === 1) || (candidate.dy !== 0 && beyondY % 2 === 1))
    ) {
      map[beyondY][beyondX] = 1;
    }
    opened += 1;
    if (opened >= doorwayCount) {
      break;
    }
  }
}

function pickSpawnCell(map, floors, width, height) {
  const centerX = width / 2;
  const centerY = height / 2;
  const sorted = [...floors].sort((a, b) => {
    const distanceDelta =
      distance(a.x + 0.5, a.y + 0.5, centerX, centerY) -
      distance(b.x + 0.5, b.y + 0.5, centerX, centerY);
    if (Math.abs(distanceDelta) > 0.001) {
      return distanceDelta;
    }
    return countCardinalFloors(map, b.x, b.y) - countCardinalFloors(map, a.x, a.y);
  });
  return pick(sorted.slice(0, Math.max(8, Math.floor(sorted.length * 0.12)))) || pick(floors);
}

function buildBaseArenaMap(width, height) {
  const map = Array.from({ length: height }, () => Array(width).fill(0));
  const reserved = new Set();
  const rooms = [];
  const roomKinds = ["chamber", "gallery", "cross", "split", "pillars", "dogleg"];
  const roomCount = 5 + Math.floor((width - 25) / 4) + randInt(0, 2);

  for (let attempt = 0; attempt < 140 && rooms.length < roomCount; attempt += 1) {
    const stamp = buildRoomStamp(pick(roomKinds));
    const originX = randomOddBetween(1, width - stamp.width - 2);
    const originY = randomOddBetween(1, height - stamp.height - 2);
    if (!stampFits(map, reserved, stamp, originX, originY)) {
      continue;
    }

    const cells = carveStamp(map, stamp, originX, originY);
    reserveArea(reserved, originX, originY, stamp.width, stamp.height);
    rooms.push({
      kind: stamp.kind || "room",
      x: originX,
      y: originY,
      width: stamp.width,
      height: stamp.height,
      cells,
      localSet: new Set(stamp.cells.map((cell) => cellKey(cell.x, cell.y))),
    });
  }

  function inBounds(x, y) {
    return x > 0 && y > 0 && x < width - 1 && y < height - 1;
  }

  function carveMaze(startX, startY) {
    map[startY][startX] = 1;
    const directions = shuffle([
      [2, 0],
      [-2, 0],
      [0, 2],
      [0, -2],
    ]);
    for (const [dx, dy] of directions) {
      const nextX = startX + dx;
      const nextY = startY + dy;
      if (!inBounds(nextX, nextY) || map[nextY][nextX] === 1) {
        continue;
      }
      map[startY + dy / 2][startX + dx / 2] = 1;
      carveMaze(nextX, nextY);
    }
  }

  for (let y = 1; y < height - 1; y += 2) {
    for (let x = 1; x < width - 1; x += 2) {
      if (map[y][x] === 0) {
        carveMaze(x, y);
      }
    }
  }

  for (const room of rooms) {
    openRoomDoors(map, room, 2 + randInt(0, 1));
  }

  carveLoops(map, width, height, Math.floor(width * height * 0.06));

  return { map, rooms };
}

function planHiddenBranch(map, reserved, origins, options = {}) {
  const width = map[0].length;
  const height = map.length;
  const kinds = options.kinds || ["chamber", "gallery", "pillars", "dogleg"];

  for (const origin of shuffle([...origins])) {
    for (const [dx, dy] of shuffle([
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])) {
      const gateX = origin.x + dx;
      const gateY = origin.y + dy;
      if (gateX <= 0 || gateY <= 0 || gateX >= width - 1 || gateY >= height - 1) {
        continue;
      }
      if (map[gateY][gateX] !== 0 || reserved.has(cellKey(gateX, gateY))) {
        continue;
      }

      const corridorLength = options.short ? randInt(1, 2) : randInt(2, 3);
      const corridorCells = [];
      let valid = true;
      for (let step = 1; step <= corridorLength; step += 1) {
        const cellX = origin.x + dx * step;
        const cellY = origin.y + dy * step;
        if (
          cellX <= 0 ||
          cellY <= 0 ||
          cellX >= width - 1 ||
          cellY >= height - 1 ||
          map[cellY][cellX] !== 0 ||
          reserved.has(cellKey(cellX, cellY))
        ) {
          valid = false;
          break;
        }
        corridorCells.push({ x: cellX, y: cellY });
      }
      if (!valid) {
        continue;
      }

      const stamp = buildRoomStamp(pick(kinds));
      const originRoomX =
        dx !== 0
          ? origin.x + dx * (corridorLength + 1) + (dx > 0 ? 0 : -stamp.width + 1)
          : origin.x - Math.floor(stamp.width / 2);
      const originRoomY =
        dy !== 0
          ? origin.y + dy * (corridorLength + 1) + (dy > 0 ? 0 : -stamp.height + 1)
          : origin.y - Math.floor(stamp.height / 2);

      if (!stampFits(map, reserved, stamp, originRoomX, originRoomY, 1)) {
        continue;
      }

      const roomCells = stamp.cells.map((cell) => ({
        x: originRoomX + cell.x,
        y: originRoomY + cell.y,
      }));
      const allCells = [...corridorCells, ...roomCells];
      reserveCells(reserved, allCells, 1);

      const roomCenterX = originRoomX + stamp.width / 2;
      const roomCenterY = originRoomY + stamp.height / 2;
      const rewardCell =
        [...roomCells].sort(
          (a, b) =>
            distance(a.x + 0.5, a.y + 0.5, roomCenterX, roomCenterY) -
            distance(b.x + 0.5, b.y + 0.5, roomCenterX, roomCenterY),
        )[0] || corridorCells[corridorCells.length - 1];

      return {
        gate: { x: gateX, y: gateY },
        cells: allCells,
        rewardCell,
        rewardType: options.rewardType || randomPickupType(),
        label: options.label || "side wing",
        id: options.id ?? null,
        opened: false,
      };
    }
  }

  return null;
}

function planSecretShortcut(map, reserved, floors, spawnCell) {
  const minDistance = Math.max(6, Math.floor(Math.min(map.length, map[0].length) * 0.22));
  for (const origin of shuffle([...floors])) {
    if (distance(origin.x, origin.y, spawnCell.x, spawnCell.y) < minDistance) {
      continue;
    }
    for (const [dx, dy] of shuffle([
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])) {
      const gateX = origin.x + dx;
      const gateY = origin.y + dy;
      const otherX = origin.x + dx * 2;
      const otherY = origin.y + dy * 2;
      if (
        gateX <= 0 ||
        gateY <= 0 ||
        otherX <= 0 ||
        otherY <= 0 ||
        gateX >= map[0].length - 1 ||
        gateY >= map.length - 1 ||
        otherX >= map[0].length - 1 ||
        otherY >= map.length - 1
      ) {
        continue;
      }
      if (
        map[gateY][gateX] !== 0 ||
        map[otherY][otherX] !== 1 ||
        reserved.has(cellKey(gateX, gateY))
      ) {
        continue;
      }
      reserveCells(reserved, [{ x: gateX, y: gateY }], 1);
      return {
        gate: { x: gateX, y: gateY },
        cells: [{ x: gateX, y: gateY }],
        rewardCell: null,
        rewardType: null,
        label: "shortcut",
        id: null,
        opened: false,
      };
    }
  }

  return null;
}

function isWithinStageBounds(cell, originX, originY, size) {
  return (
    cell.x >= originX &&
    cell.y >= originY &&
    cell.x < originX + size &&
    cell.y < originY + size
  );
}

function collectConnectedStageCells(map, startX, startY) {
  if (!map[startY] || map[startY][startX] !== 1) {
    return new Set();
  }

  const visited = new Set([cellKey(startX, startY)]);
  const queue = [{ x: startX, y: startY }];

  while (queue.length) {
    const current = queue.shift();
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nextX = current.x + dx;
      const nextY = current.y + dy;
      if (
        nextX < 0 ||
        nextY < 0 ||
        nextY >= map.length ||
        nextX >= map[0].length ||
        map[nextY][nextX] !== 1
      ) {
        continue;
      }
      const key = cellKey(nextX, nextY);
      if (visited.has(key)) {
        continue;
      }
      visited.add(key);
      queue.push({ x: nextX, y: nextY });
    }
  }

  return visited;
}

function gateTouchesReachableFloor(map, gateX, gateY, reachable) {
  for (const [dx, dy] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const nextX = gateX + dx;
    const nextY = gateY + dy;
    if (
      nextX < 0 ||
      nextY < 0 ||
      nextY >= map.length ||
      nextX >= map[0].length
    ) {
      continue;
    }
    if (map[nextY][nextX] === 1 && reachable.has(cellKey(nextX, nextY))) {
      return true;
    }
  }
  return false;
}

function buildArenaStage(fullMap, size, spawnCell, secretRoutes) {
  const fullWidth = fullMap[0].length;
  const fullHeight = fullMap.length;
  const originX = clamp(Math.floor(spawnCell.x - size / 2), 0, fullWidth - size);
  const originY = clamp(Math.floor(spawnCell.y - size / 2), 0, fullHeight - size);
  const map = Array.from({ length: size }, (_, rowIndex) =>
    fullMap[originY + rowIndex].slice(originX, originX + size),
  );
  const localSpawnX = spawnCell.x - originX;
  const localSpawnY = spawnCell.y - originY;
  const reachable = collectConnectedStageCells(map, localSpawnX, localSpawnY);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (map[y][x] === 1 && !reachable.has(cellKey(x, y))) {
        map[y][x] = 0;
      }
    }
  }

  const floors = collectFloorCells(map);
  const stageRoutes = secretRoutes
    .filter((route) =>
      isWithinStageBounds(route.gate, originX, originY, size) &&
      route.cells.every((cell) => isWithinStageBounds(cell, originX, originY, size)) &&
      (!route.rewardCell || isWithinStageBounds(route.rewardCell, originX, originY, size)) &&
      gateTouchesReachableFloor(
        map,
        route.gate.x - originX,
        route.gate.y - originY,
        reachable,
      )
    )
    .map((route) => ({
      ...route,
      gate: { x: route.gate.x - originX, y: route.gate.y - originY },
      cells: route.cells.map((cell) => ({ x: cell.x - originX, y: cell.y - originY })),
      rewardCell: route.rewardCell
        ? { x: route.rewardCell.x - originX, y: route.rewardCell.y - originY }
        : null,
      opened: false,
    }));

  return {
    map,
    width: size,
    height: size,
    originX,
    originY,
    floors,
    secretRoutes: stageRoutes,
    spawn: {
      x: localSpawnX + 0.5,
      y: localSpawnY + 0.5,
      angle: rand(-Math.PI, Math.PI),
    },
  };
}

function createArena(seed) {
  const initialSize = clamp(25 + Math.floor(seed / 2) * 2, 25, 31);
  const finalSize = clamp(initialSize + 8, initialSize, 39);
  const { map } = buildBaseArenaMap(finalSize, finalSize);
  const floors = collectFloorCells(map);
  const spawnCell = pickSpawnCell(map, floors, finalSize, finalSize);
  const hiddenReserved = new Set();
  const sideOrigins = floors.filter((cell) => countCardinalFloors(map, cell.x, cell.y) <= 3);
  let routeId = 1;
  const secretRoutes = [];

  const nearSecret = planHiddenBranch(map, hiddenReserved, sideOrigins, {
    kinds: ["chamber", "pillars", "dogleg"],
    short: true,
    rewardType: randomPickupType(),
    label: "cache",
    id: routeId++,
  });
  if (nearSecret) {
    secretRoutes.push(nearSecret);
  }

  const farOrigins = floors.filter((cell) =>
    distance(cell.x, cell.y, spawnCell.x, spawnCell.y) > Math.max(5, finalSize * 0.22),
  );
  const farSecret = planHiddenBranch(map, hiddenReserved, farOrigins.length ? farOrigins : sideOrigins, {
    kinds: ["gallery", "pillars", "chamber"],
    rewardType: randomPickupType(),
    label: "cache",
    id: routeId++,
  });
  if (farSecret) {
    secretRoutes.push(farSecret);
  }

  const secretShortcut = planSecretShortcut(map, hiddenReserved, floors, spawnCell);
  if (secretShortcut) {
    secretShortcut.id = routeId++;
    secretRoutes.push(secretShortcut);
  }

  const stageSizes = [];
  for (let size = initialSize; size <= finalSize; size += 4) {
    stageSizes.push(size);
  }

  const stages = stageSizes.map((size) => buildArenaStage(map, size, spawnCell, secretRoutes));

  return {
    stages,
  };
}

function requestGameplayFocus() {
  canvas.focus();
  canvas.requestPointerLock?.();
}

function saveMetaProgress() {
  localStorage.setItem(STORAGE_KEYS.bankedPoints, String(state.bankedPoints));
  localStorage.setItem(STORAGE_KEYS.upgrades, JSON.stringify(state.persistentUpgrades));
}

function getUpgradeCost(id) {
  const definition = PERMANENT_UPGRADES[id];
  const level = state.persistentUpgrades[id] || 0;
  return definition.costs[level] ?? null;
}

function setButton(button, text, action, visible = true) {
  button.dataset.action = action || "";
  button.textContent = text || "";
  button.classList.toggle("hidden", !visible);
}

function setOverlayStats(items) {
  overlayStats.classList.toggle("hidden", items.length === 0);
  overlayStats.innerHTML = items
    .map(
      (item) => `<div class="overlay-stat">
        <p class="instruction-label">${item.label}</p>
        <p>${item.value}</p>
      </div>`,
    )
    .join("");
}

function setDirectoryMode(mode) {
  directoryTabs.classList.add("hidden");
  foundryTab.classList.toggle("active", false);
  archiveTab.classList.toggle("active", false);
  controlsTab.classList.toggle("active", false);
}

function projectWorldPoint(worldX, worldY) {
  const dx = worldX - state.player.x;
  const dy = worldY - state.player.y;
  const distanceToPoint = Math.hypot(dx, dy);
  const angleToPoint = normalizeAngle(Math.atan2(dy, dx) - state.player.angle);

  if (Math.abs(angleToPoint) > HALF_FOV + 0.45) {
    return null;
  }

  return {
    x: VIEW_WIDTH / 2 + Math.tan(angleToPoint) * PROJECTION_PLANE,
    y: VIEW_HEIGHT / 2,
    distance: distanceToPoint * Math.cos(angleToPoint),
  };
}

function addShotTrace(worldX, worldY, options = {}) {
  const projection = projectWorldPoint(worldX, worldY);
  const trace = {
    x: projection?.x ?? VIEW_WIDTH / 2,
    y: projection?.y ?? VIEW_HEIGHT / 2,
    life: options.life ?? 0.12,
    maxLife: options.life ?? 0.12,
    color: options.color ?? "#ffdca8",
    width: options.width ?? 2.6,
    hit: Boolean(options.hit),
    impactColor: options.impactColor ?? options.color ?? "#ffdca8",
  };
  state.shotTraces.push(trace);
  if (state.shotTraces.length > 24) {
    state.shotTraces.shift();
  }

  if (trace.hit) {
    state.hitConfirmTimer = options.kill ? 0.2 : 0.12;
    state.hitConfirmColor = options.kill ? "#ffb563" : "#ffffff";
  }
}

function addDamageNumber(worldX, worldY, amount, options = {}) {
  if (!Number.isFinite(amount) || amount <= 0) {
    return;
  }
  state.damageNumbers.push({
    x: worldX,
    y: worldY,
    amount: Math.max(1, Math.round(amount)),
    color: options.color ?? "#fff4d6",
    life: options.life ?? 0.52,
    maxLife: options.life ?? 0.52,
    driftX: options.driftX ?? rand(-0.08, 0.08),
    rise: options.rise ?? rand(18, 26),
    kill: Boolean(options.kill),
  });
  if (state.damageNumbers.length > 24) {
    state.damageNumbers.shift();
  }
}

function renderShop() {
  shopPoints.textContent = state.bankedPoints;
  shopList.innerHTML = Object.entries(PERMANENT_UPGRADES)
    .map(([id, upgrade]) => {
      const level = state.persistentUpgrades[id] || 0;
      const cost = getUpgradeCost(id);
      const isMaxed = cost === null;
      const canAfford = cost !== null && state.bankedPoints >= cost;
      return `<article class="shop-row">
        <div class="shop-copy">
          <p>${upgrade.label}</p>
          <p>${upgrade.description}</p>
        </div>
        <div class="shop-meta">
          <p class="shop-level">Lv ${level} / ${upgrade.costs.length}</p>
          <button
            class="shop-buy"
            data-upgrade-id="${id}"
            ${!canAfford || isMaxed ? "disabled" : ""}
          >
            ${isMaxed ? "Maxed" : `Buy ${cost}`}
          </button>
        </div>
      </article>`;
    })
    .join("");
}

function renderWikiPanel() {
  const loreCards = WIKI_LORE_CARDS.map(
    (entry) => `<article class="wiki-card">
      <p class="wiki-card-title">${entry.title}</p>
      <p class="wiki-card-body">${entry.body}</p>
    </article>`,
  ).join("");

  const enemyCards = Object.entries(ENEMY_ARCHETYPES).map(([id, enemy]) => {
    const attackText = enemy.ranged
      ? `Telegraph ${enemy.projectileTelegraph.toFixed(2)}s • Threat ${enemy.threatCost}`
      : `Windup ${enemy.attackWindup.toFixed(2)}s • Threat ${enemy.threatCost}`;
    const eliteText = enemy.eliteMods.map((modId) => ELITE_MODS[modId].label).join(", ");
    const detail = ENEMY_WIKI[id];
    const roleLabel = `${enemy.role[0].toUpperCase()}${enemy.role.slice(1)}`;
    return `<article class="wiki-card wiki-enemy-card">
      <div class="wiki-enemy-head">
        ${getEnemyArchiveArt(id, enemy)}
        <div class="wiki-enemy-copy">
          <p class="wiki-card-title">${enemy.label}</p>
          <p class="wiki-card-meta">${roleLabel} role • ${attackText}</p>
        </div>
      </div>
      <p class="wiki-card-body">${detail.summary}</p>
      <p class="wiki-card-body">${detail.counter}</p>
      <p class="wiki-card-body">Elite tags: ${eliteText}</p>
    </article>`;
  }).join("");

  const moduleSections = RUN_BUFF_LANES.map((lane) => {
    const moduleCards = Object.entries(RUN_BUFF_DEFS)
      .filter(([, buff]) => buff.lane === lane)
      .map(([id, buff]) => {
        const requirement = buff.unlockedBy
          ? `Requires ${PERMANENT_UPGRADES[buff.unlockedBy].label}`
          : "Field-ready";
        return `<article class="wiki-card">
          <p class="wiki-card-title">${buff.label}</p>
          <p class="wiki-card-meta">${RUN_BUFF_LANE_LABELS[lane]} module // ${requirement}</p>
          <p class="wiki-card-body">${buff.summary}</p>
          <p class="wiki-card-body">${buff.drawback}</p>
          <p class="wiki-card-body">${buff.description}</p>
        </article>`;
      })
      .join("");

    return `<section class="wiki-subsection">
      <p class="wiki-subsection-title">${RUN_BUFF_LANE_LABELS[lane]} Modules</p>
      <p class="wiki-card-meta">Relay bias can surface damped, tuned, or overclocked each refit.</p>
      <div class="wiki-grid">${moduleCards}</div>
    </section>`;
  }).join("");

  const armamentCards = Object.values(WEAPON_DEFS).map((weapon) => {
    const detail = WEAPON_WIKI[weapon.id];
    return `<article class="wiki-card">
      <p class="wiki-card-title">${weapon.label}</p>
      <p class="wiki-card-meta">${weapon.family === "armament" ? "Armament" : "Frame gun"}</p>
      <p class="wiki-card-body">${detail.role}</p>
      <p class="wiki-card-body">${detail.note}</p>
    </article>`;
  }).join("");

  const fieldToolCards = Object.entries(POWERUP_DEFS).map(([id, tool]) => {
    const detail = FIELD_TOOL_WIKI[id];
    return `<article class="wiki-card">
      <p class="wiki-card-title">${tool.label}</p>
      <p class="wiki-card-meta">Field tool</p>
      <p class="wiki-card-body">${detail.effect}</p>
      <p class="wiki-card-body">${detail.note}</p>
    </article>`;
  }).join("");

  wikiContent.innerHTML = `
    <details class="wiki-entry">
      <summary>World & Terms</summary>
      <div class="wiki-body">
        <p class="wiki-note">Roguecaster is a real machine-war underworld. Each descent casts one battlefield shell. The Relay keeps reopening it until the frame breaks or the pilot pulls out.</p>
        <div class="wiki-grid">${loreCards}</div>
      </div>
    </details>
    <details class="wiki-entry">
      <summary>Enemy Types</summary>
      <div class="wiki-body">
        <p class="wiki-note">Archive portraits and field notes for the hostile chassis currently in circulation.</p>
        <div class="wiki-grid">${enemyCards}</div>
      </div>
    </details>
    <details class="wiki-entry">
      <summary>Frame Systems</summary>
      <div class="wiki-body">
        <p class="wiki-note">Armaments change the gun line. Modules define the frame. Field tools buy space.</p>
        <section class="wiki-subsection">
          <p class="wiki-subsection-title">Armaments</p>
          <div class="wiki-grid">${armamentCards}</div>
        </section>
        ${moduleSections}
        <section class="wiki-subsection">
          <p class="wiki-subsection-title">Field Tools</p>
          <div class="wiki-grid single">${fieldToolCards}</div>
        </section>
      </div>
    </details>`;

  const entries = [...wikiContent.querySelectorAll(".wiki-entry")];
  for (const entry of entries) {
    entry.addEventListener("toggle", () => {
      if (!entry.open) {
        return;
      }
      for (const other of entries) {
        if (other !== entry) {
          other.open = false;
        }
      }
    });
  }
}

function renderIntermissionPanel() {
  const slotsFilled = getEquippedRunBuffIds().length;
  const selectedOffer = getIntermissionOffer();
  const selectedBuff = selectedOffer?.kind === "module" ? getRunBuff(selectedOffer.id) : null;
  const hasArmamentOffer = state.intermissionChoices.some((offer) => offer.kind === "armament");
  buffSlotCount.textContent = `${slotsFilled} / ${RUN_BUFF_SLOT_LIMIT}`;
  refitStageTitle.textContent = selectedBuff ? "Select A Socket" : "Prime A Module";

  selectedModuleBanner.dataset.state = selectedBuff ? "armed" : "idle";
  selectedModuleBanner.innerHTML = selectedBuff
    ? `<p class="selected-module-note">${getRunBuffDisplayName(selectedOffer)} selected. Pick a socket.</p>`
    : `<p class="selected-module-note">Prime one module. Click again to clear it.${hasArmamentOffer ? " Armaments rig live." : ""}</p>`;

  slottedBuffsNode.innerHTML = RUN_BUFF_LANES.map((lane) => {
    const slotEntry = state.runBuffs[lane];
    const laneColor = getLaneColor(lane);
    const slotPreview =
      selectedBuff &&
      `<p class="slot-preview">${getRunBuffDisplayName(selectedOffer)} // ${getSlotPowerLabel(lane, selectedBuff, selectedOffer)}</p>`;
    if (!slotEntry) {
      return `<article
        class="buff-slot lane-slot ${selectedBuff ? "replaceable awaiting-socket armed-slot" : ""}"
        data-lane="${lane}"
        style="--lane-accent:${laneColor};"
        ${selectedBuff ? `data-slot-key="${lane}"` : ""}
      >
        <p class="instruction-label">${RUN_BUFF_LANE_LABELS[lane]} Slot</p>
        <p>Open socket</p>
        <p>${selectedBuff ? "Seat the selected module here." : `Built for ${RUN_BUFF_LANE_LABELS[lane].toLowerCase()} modules.`}</p>
        ${slotPreview || ""}
      </article>`;
    }

    const buff = getRunBuff(slotEntry.id);
    const occupiedColor = getLaneColor(buff.lane);
    return `<article
      class="buff-slot active occupied-slot lane-slot ${selectedBuff ? "replaceable awaiting-socket armed-slot" : ""}"
      data-lane="${lane}"
      style="--lane-accent:${laneColor}; --slot-fill:${occupiedColor};"
      ${selectedBuff ? `data-slot-key="${lane}"` : ""}
    >
      <p class="instruction-label">${RUN_BUFF_LANE_LABELS[lane]} Slot</p>
      <p>${getRunBuffDisplayName(slotEntry)}</p>
      <p class="slot-fit">${getSlotPowerLabel(lane, buff, slotEntry)}</p>
      <p class="slot-preview">${selectedBuff ? `Seat ${getRunBuffDisplayName(selectedOffer)}. ${getSlotPowerLabel(lane, selectedBuff, selectedOffer)}` : buff.drawback}</p>
    </article>`;
  }).join("");

  buffOffersNode.innerHTML = state.intermissionChoices
    .map((offer) => {
      if (offer.kind === "armament") {
        const weapon = getWeapon(offer.id);
        return `<article
          class="offer-card"
          data-kind="armament"
          data-offer-card-id="${offer.offerId}"
          style="--lane-accent:${ARMAMENT_FAMILY.accent};"
        >
          <div>
            <div class="offer-card-head">
              <span class="offer-tag offer-badge" data-kind="armament">Armament</span>
            </div>
            <p style="margin-top:12px;">${weapon.label}</p>
            <p class="slot-fit">Rare surface</p>
            <p>${weapon.summary}</p>
            <p style="color: var(--muted); line-height:1.45;">${weapon.drawback}</p>
            <p style="color: var(--muted); line-height:1.45;">${weapon.description}</p>
          </div>
          <button class="shop-buy" data-offer-button-id="${offer.offerId}">
            Acquire Armament
          </button>
        </article>`;
      }

      const buff = getRunBuff(offer.id);
      const selected = state.pendingBuffChoice === offer.offerId;
      const laneColor = getLaneColor(buff.lane);
      return `<article
        class="offer-card ${selected ? "selected" : ""}"
        data-lane="${buff.lane}"
        data-kind="module"
        data-offer-card-id="${offer.offerId}"
        style="--lane-accent:${laneColor};"
      >
        <div>
          <div class="offer-card-head">
            <span class="offer-tag lane-badge" data-lane="${buff.lane}">${RUN_BUFF_LANE_LABELS[buff.lane]} Module</span>
            ${selected ? '<span class="offer-selected-mark">Selected</span>' : ""}
          </div>
          <p style="margin-top:12px;">${getRunBuffDisplayName(offer)}</p>
          <p class="slot-fit">${formatPercent(offer.powerScale * 100)} bias</p>
          <p>${buff.summary}</p>
          <p style="color: var(--muted); line-height:1.45;">${buff.drawback}</p>
          <p style="color: var(--muted); line-height:1.45;">${buff.description}</p>
        </div>
        <button class="shop-buy" data-offer-button-id="${offer.offerId}">
          ${selected ? "Select Socket" : "Prime Module"}
        </button>
      </article>`;
    })
    .join("");
}

function showOverlay(mode) {
  state.overlayMode = mode;
  overlay.dataset.mode = mode;
  overlay.classList.remove("hidden");
  const compactMode = mode === "pause" || mode === "gameover";
  overlayCard.classList.toggle("compact", compactMode);
  overlayCard.classList.toggle("wide", mode === "foundry" || mode === "wiki" || mode === "controls" || mode === "intermission");
  overlayContent.classList.toggle("hidden", mode === "pause" || mode === "gameover");
  controlsSection.classList.toggle("hidden", mode !== "controls");
  shopSection.classList.toggle("hidden", mode !== "foundry");
  wikiSection.classList.toggle("hidden", mode !== "wiki");
  intermissionSection.classList.toggle("hidden", mode !== "intermission");
  setDirectoryMode(mode);

  if (mode === "start") {
    overlayEyebrow.textContent = "Endless Descent";
    overlayTitle.textContent = "Roguecaster";
    overlayBody.textContent =
      "Each descent casts fresh ground. Hold the killbox. Strip marks. Outlast the breach.";
    overlayHint.textContent =
      "Start a descent or route through the Foundry, Archive, or Controls.";
    setOverlayStats([]);
    setButton(primaryButton, "Start Run", "start-run", true);
    setButton(secondaryButton, "Foundry", "open-foundry", true);
    setButton(tertiaryButton, "Archive", "open-wiki", true);
    setButton(quaternaryButton, "Controls", "open-controls", true);
    setButton(quinaryButton, "Quit", "quit", true);
    return;
  }

  if (mode === "foundry") {
    overlayEyebrow.textContent = "Foundry";
    overlayTitle.textContent = "The Foundry";
    overlayBody.textContent =
      "Recovered marks temper the frame. Calibrations harden it. Licenses widen what the Relay can surface.";
    overlayHint.textContent =
      "Return to the main menu to route elsewhere.";
    setOverlayStats([]);
    renderShop();
    setButton(primaryButton, "Back To Menu", "back-menu", true);
    setButton(secondaryButton, "", "", false);
    setButton(tertiaryButton, "", "", false);
    setButton(quaternaryButton, "", "", false);
    setButton(quinaryButton, "", "", false);
    return;
  }

  if (mode === "wiki") {
    overlayEyebrow.textContent = "Archive";
    overlayTitle.textContent = "Field Archive";
    overlayBody.textContent =
      "A stripped archive of cast-sites, hostile chassis, and frame systems.";
    overlayHint.textContent =
      "Read the file, then route back through the main menu.";
    setOverlayStats([]);
    renderWikiPanel();
    setButton(primaryButton, "Back To Menu", "back-menu", true);
    setButton(secondaryButton, "", "", false);
    setButton(tertiaryButton, "", "", false);
    setButton(quaternaryButton, "", "", false);
    setButton(quinaryButton, "", "", false);
    return;
  }

  if (mode === "controls") {
    overlayEyebrow.textContent = "Controls";
    overlayTitle.textContent = "Frame Handling";
    overlayBody.textContent =
      "Keep the frame moving, keep the lane clear, and fire with intent.";
    overlayHint.textContent =
      "Bindings for movement, combat, swap logic, and menu control.";
    setOverlayStats([]);
    setButton(primaryButton, "Back To Menu", "back-menu", true);
    setButton(secondaryButton, "", "", false);
    setButton(tertiaryButton, "", "", false);
    setButton(quaternaryButton, "", "", false);
    setButton(quinaryButton, "", "", false);
    return;
  }

  if (mode === "pause") {
    overlayEyebrow.textContent = "Run Paused";
    overlayTitle.textContent = "Systems On Hold";
    overlayBody.textContent =
      "The cast is still hot. Step back in when ready.";
    overlayHint.textContent =
      "Resume, restart, or return to the Foundry.";
    setOverlayStats([
      { label: "Wave", value: state.wave },
      { label: "Score", value: state.score },
      { label: "Health", value: Math.ceil(state.player.health) },
    ]);
    setButton(primaryButton, "Resume", "resume-run", true);
    setButton(secondaryButton, "Restart Run", "restart-run", true);
    setButton(tertiaryButton, "Main Menu", "main-menu", true);
    setButton(quaternaryButton, "", "", false);
    setButton(quinaryButton, "", "", false);
    return;
  }

  if (mode === "intermission") {
    overlayEyebrow.textContent = "Field Refit";
    const pendingOffer = getIntermissionOffer();
    const pendingBuff = pendingOffer?.kind === "module" ? getRunBuff(pendingOffer.id) : null;
    const hasArmamentOffer = state.intermissionChoices.some((offer) => offer.kind === "armament");
    overlayTitle.textContent = pendingOffer ? "Socket The Module" : "Field Refit";
    overlayBody.textContent = pendingOffer && pendingBuff
      ? `${getRunBuffDisplayName(pendingOffer)} is primed. Matched lanes keep full bias. Cross-wired lanes run at half.`
      : hasArmamentOffer
        ? "The Relay surfaced fresh systems. Modules socket in. Armaments rig live."
        : "The Relay surfaced three modules. Prime one. Seat it where the frame needs it.";
    overlayHint.textContent = pendingOffer
      ? "Pick a socket or skip."
      : hasArmamentOffer
        ? "Modules need sockets. Armaments install on contact."
        : "Bias can surface damped, tuned, or overclocked.";
    setOverlayStats([]);
    renderIntermissionPanel();
    setButton(primaryButton, "Skip Refit", "skip-buff", true);
    setButton(secondaryButton, "", "", false);
    setButton(tertiaryButton, "", "", false);
    setButton(quaternaryButton, "", "", false);
    setButton(quinaryButton, "", "", false);
    return;
  }

  overlayEyebrow.textContent = "Descent Lost";
  overlayTitle.textContent = "Frame Collapse";
  overlayBody.textContent =
    "This descent is lost. Your marks remain.";
  overlayHint.textContent =
    "Cast fresh ground or return to the Foundry.";
  setOverlayStats([
    { label: "Wave", value: state.wave },
    { label: "Score", value: state.score },
    { label: "Kills", value: state.kills },
  ]);
  setButton(primaryButton, "Start New Run", "start-run", true);
  setButton(secondaryButton, "Main Menu", "main-menu", true);
  setButton(tertiaryButton, "", "", false);
  setButton(quaternaryButton, "", "", false);
  setButton(quinaryButton, "", "", false);
}

function hideOverlay() {
  state.overlayMode = "hidden";
  overlay.dataset.mode = "hidden";
  overlayCard.classList.remove("compact");
  overlayCard.classList.remove("wide");
  overlayContent.classList.remove("hidden");
  overlay.classList.add("hidden");
}

function refreshFloorCells() {
  state.floorCells = collectFloorCells(state.map);
}

function carveArenaCells(cells) {
  let changed = false;
  for (const cell of cells) {
    if (!state.map[cell.y] || state.map[cell.y][cell.x] === undefined) {
      continue;
    }
    if (state.map[cell.y][cell.x] !== 1) {
      state.map[cell.y][cell.x] = 1;
      changed = true;
    }
  }
  if (changed) {
    refreshFloorCells();
  }
  return changed;
}

function openHiddenRoute(route, announceText = "", spawnReward = true) {
  if (!route || route.opened) {
    return false;
  }
  const changed = carveArenaCells(route.cells);
  route.opened = true;
  if (route.id !== undefined) {
    state.openedSecretRouteIds.add(route.id);
  }
  if (spawnReward && route.rewardCell && route.rewardType) {
    spawnPickup(route.rewardCell.x + 0.5, route.rewardCell.y + 0.5, route.rewardType);
  }
  if (changed) {
    rebuildFlowField();
  }
  if (announceText) {
    updateStatus(announceText);
  }
  return changed;
}

function revealSecretRoute(cellX, cellY) {
  const route = state.secretRoutes.find(
    (entry) => !entry.opened && entry.gate.x === cellX && entry.gate.y === cellY,
  );
  if (!route) {
    return false;
  }
  openHiddenRoute(
    route,
    route.label === "shortcut" ? "Hidden seam opened." : "Hidden cache breached.",
  );
  createBurst(cellX + 0.5, cellY + 0.5, "#ffd166", route.label === "shortcut" ? 6 : 9);
  return true;
}

function isHiddenSecretGate(cellX, cellY) {
  return state.secretRoutes.some(
    (entry) => !entry.opened && entry.gate.x === cellX && entry.gate.y === cellY,
  );
}

function applyArenaStage(stageIndex, preservePositions = false) {
  const stage = state.arenaStages[stageIndex];
  if (!stage) {
    return false;
  }

  const previousOriginX = state.arenaOriginX || 0;
  const previousOriginY = state.arenaOriginY || 0;
  const offsetX = previousOriginX - stage.originX;
  const offsetY = previousOriginY - stage.originY;

  state.map = stage.map.map((row) => [...row]);
  state.mapWidth = stage.width;
  state.mapHeight = stage.height;
  state.arenaOriginX = stage.originX;
  state.arenaOriginY = stage.originY;
  state.arenaStageIndex = stageIndex;
  refreshFloorCells();
  state.secretRoutes = stage.secretRoutes.map((route) => ({
    ...route,
    gate: { ...route.gate },
    cells: route.cells.map((cell) => ({ ...cell })),
    rewardCell: route.rewardCell ? { ...route.rewardCell } : null,
    opened: state.openedSecretRouteIds.has(route.id),
  }));

  for (const route of state.secretRoutes) {
    if (route.opened) {
      carveArenaCells(route.cells);
    }
  }

  if (preservePositions) {
    state.player.x += offsetX;
    state.player.y += offsetY;
    for (const pickup of state.pickups) {
      pickup.x += offsetX;
      pickup.y += offsetY;
    }
  } else {
    state.player.x = stage.spawn.x;
    state.player.y = stage.spawn.y;
    state.player.angle = stage.spawn.angle;
  }

  unstickEntity(state.player, PLAYER_RADIUS);
  state.pickups = state.pickups.filter(
    (pickup) =>
      pickup.x >= 0 &&
      pickup.y >= 0 &&
      pickup.x < state.mapWidth &&
      pickup.y < state.mapHeight &&
      canOccupyPoint(pickup.x, pickup.y, pickup.radius || 0.18),
  );
  return true;
}

function expandArena() {
  const nextIndex = state.arenaStageIndex + 1;
  if (nextIndex >= state.arenaStages.length) {
    return null;
  }
  applyArenaStage(nextIndex, true);
  return state.arenaStages[nextIndex];
}

function setupRunArena() {
  const arena = createArena(randInt(1, 6));
  state.arenaStages = arena.stages || [];
  state.arenaStageIndex = 0;
  state.arenaOriginX = 0;
  state.arenaOriginY = 0;
  state.secretRoutes = [];
  state.openedSecretRouteIds = new Set();
  applyArenaStage(0, false);
}

function recomputePlayerStats() {
  const stats = { ...BASE_PLAYER_STATS };

  for (const [id, definition] of Object.entries(PERMANENT_UPGRADES)) {
    const level = state.persistentUpgrades[id] || 0;
    if (level > 0 && definition.kind === "minor_stat") {
      definition.apply(stats, level);
    }
  }

  eachRunBuffDefinition((buff, _buffId, slotKey, scale) => buff.apply(stats, scale, slotKey));

  for (const buff of state.activePowerups) {
    if (buff.type === "barrier") {
      stats.damageReduction += 0.4;
      stats.moveSpeed *= 0.85;
    } else if (buff.type === "overdrive") {
      stats.moveSpeed *= 1.2;
      stats.spread *= 1.25;
    } else if (buff.type === "coolantCapsule") {
      stats.regenRate += 4;
      stats.regenDelay *= 0.55;
    }
  }

  state.player.maxHealth = Math.round(Math.max(36, stats.maxHealth));
  state.player.moveSpeed = stats.moveSpeed;
  state.player.damage = stats.damage;
  state.player.fireRate = stats.fireRate;
  state.player.spread = stats.spread;
  state.player.damageReduction = clamp(stats.damageReduction, 0, 0.45);
  state.player.regenRate = stats.regenRate;
  state.player.regenDelay = stats.regenDelay;
  state.player.killHeal = stats.killHeal;
  state.player.pickupDropChance = clamp(stats.pickupDropChance, 0, 0.95);
  state.player.bonusBankPoints = stats.bonusBankPoints;
  state.player.threatBudgetMultiplier = stats.threatBudgetMultiplier;
  state.player.telegraphScale = stats.telegraphScale;
  state.player.pierceCount = stats.pierceCount;
  state.player.eliteMarkIntensity = stats.eliteMarkIntensity;
  state.player.aimAssist = stats.aimAssist;
  state.player.health = Math.min(state.player.health, state.player.maxHealth);
}

function purchaseUpgrade(id) {
  const cost = getUpgradeCost(id);
  if (cost === null || state.bankedPoints < cost) {
    return;
  }

  playSfx("moduleSelect");
  state.bankedPoints -= cost;
  state.persistentUpgrades[id] += 1;
  saveMetaProgress();
  recomputePlayerStats();
  renderShop();
  overlayHint.textContent =
    PERMANENT_UPGRADES[id].kind === "lane_unlock"
      ? `${PERMANENT_UPGRADES[id].label} stamped. New ${RUN_BUFF_LANE_LABELS[PERMANENT_UPGRADES[id].lane].toLowerCase()} modules can surface later.`
      : `${PERMANENT_UPGRADES[id].label} complete. The frame holds tighter.`;
}

function generateBuffChoices() {
  const offers = RUN_BUFF_LANES.map((lane) => createRunBuffOffer(lane)).filter(Boolean);
  const nextWave = state.wave + 1;
  if (
    offers.length &&
    !hasWeapon("shotgun") &&
    Math.random() < getShotgunOfferChance(nextWave)
  ) {
    offers[randInt(0, offers.length - 1)] = createArmamentOffer("shotgun");
  }
  return offers;
}

function equipRunBuff(slotKey, offer) {
  const buff = getRunBuff(offer?.id);
  if (!buff || !RUN_BUFF_LANES.includes(slotKey)) {
    return null;
  }
  const previous = state.runBuffs[slotKey];
  state.runBuffs[slotKey] = { ...offer };
  recomputePlayerStats();
  buff.onAcquire?.(previous, slotKey, getRunBuffOutputScale(slotKey, buff, offer), offer);
  state.player.health = Math.min(state.player.health, state.player.maxHealth);
  return previous;
}

function finishIntermission(statusText) {
  state.awaitingBuffPick = false;
  state.intermissionChoices = [];
  state.pendingBuffChoice = null;
  state.paused = false;
  state.waveDelay = 0;
  hideOverlay();
  nextWave();
  updateStatus(statusText);
  requestGameplayFocus();
}

function openIntermission() {
  if (state.awaitingBuffPick || state.gameOver || !state.running) {
    return;
  }
  state.awaitingBuffPick = true;
  state.paused = true;
  playSfx("fieldRefit");
  state.pendingBuffChoice = null;
  state.intermissionChoices = generateBuffChoices();
  state.keys.clear();
  state.mouseDelta = 0;
  showOverlay("intermission");
  document.exitPointerLock?.();
}

function chooseOfferedBuff(buffId, source = "card") {
  if (!state.awaitingBuffPick) {
    return;
  }
  const offer = getIntermissionOffer(buffId);
  if (!offer) {
    return;
  }
  if (offer.kind === "armament") {
    const weapon = getWeapon(offer.id);
    if (!acquireWeapon(offer.id)) {
      return;
    }
    playSfx("moduleSelect");
    finishIntermission(`${weapon.label} rigged. Tap 2 or Tab to bring it live.`);
    return;
  }
  if (state.pendingBuffChoice === offer.offerId) {
    if (source === "card") {
      state.pendingBuffChoice = null;
      showOverlay("intermission");
    }
    return;
  }
  playSfx("moduleSelect");
  state.pendingBuffChoice = offer.offerId;
  showOverlay("intermission");
}

function chooseBuffSlot(slotKey) {
  if (!state.awaitingBuffPick || !state.pendingBuffChoice || !RUN_BUFF_LANES.includes(slotKey)) {
    return;
  }
  const offer = getIntermissionOffer(state.pendingBuffChoice);
  const buff = getRunBuff(offer?.id);
  if (!offer || !buff) {
    return;
  }
  playSfx("moduleSelect");
  const replaced = equipRunBuff(slotKey, offer);
  const scaleLabel = getSlotPowerLabel(slotKey, buff, offer);
  finishIntermission(
    replaced
      ? `${getRunBuffDisplayName(replaced)} stripped. ${getRunBuffDisplayName(offer)} seated in ${RUN_BUFF_LANE_LABELS[slotKey]}. ${scaleLabel}.`
      : `${getRunBuffDisplayName(offer)} seated in ${RUN_BUFF_LANE_LABELS[slotKey]}. ${scaleLabel}.`,
  );
}

function skipBuffDraft() {
  if (!state.awaitingBuffPick) {
    return;
  }
  finishIntermission(`Refit skipped. Wave ${state.wave + 1} is already moving.`);
}

function returnToMainMenu() {
  state.running = false;
  state.paused = false;
  state.gameOver = false;
  state.awaitingBuffPick = false;
  state.wave = 0;
  state.score = 0;
  state.kills = 0;
  state.waveDelay = 0;
  state.enemies = [];
  state.pickups = [];
  state.projectiles = [];
  state.hazards = [];
  state.relayLinks = [];
  state.particles = [];
  state.damageNumbers = [];
  state.arenaStages = [];
  state.arenaStageIndex = 0;
  state.arenaOriginX = 0;
  state.arenaOriginY = 0;
  state.secretRoutes = [];
  state.openedSecretRouteIds = new Set();
  state.activePowerups = [];
  state.runBuffs = emptyRunBuffLoadout();
  state.intermissionChoices = [];
  state.pendingBuffChoice = null;
  state.cheatBuffer = "";
  state.weaponInventory = ["rifle"];
  state.activeWeaponId = "rifle";
  state.weaponSwapTimer = 0;
  state.recoilKick = 0;
  state.recoilTilt = 0;
  state.player.fireCooldown = 0;
  state.player.meleeCooldown = 0;
  state.player.meleeSwingTimer = 0;
  state.player.stepAccumulator = 0;
  state.player.lastShotAt = -999;
  state.player.lastDamageAt = -999;
  state.damageIndicators = [];
  state.player.health = BASE_PLAYER_STATS.maxHealth;
  recomputePlayerStats();
  state.player.health = state.player.maxHealth;
  if (audioState.currentMusicId && audioState.musicPaused) {
    resumeMusic();
  } else if (audioState.unlocked && !audioState.currentMusicId) {
    playMusicTrack("main");
  }
  updateStatus("Foundry quiet. Cast fresh ground when ready.");
  showOverlay("start");
  document.exitPointerLock?.();
}

function attemptQuit() {
  overlayHint.textContent = "Attempting to close the chamber...";
  window.close();
  window.setTimeout(() => {
    overlayHint.textContent =
      "The browser refused the shutdown. Close the tab or window to leave the chamber.";
  }, 250);
}

function handleOverlayAction(action) {
  if (action === "start-run" || action === "restart-run") {
    beginRun();
  } else if (action === "open-foundry") {
    showOverlay("foundry");
  } else if (action === "open-wiki") {
    showOverlay("wiki");
  } else if (action === "open-controls") {
    showOverlay("controls");
  } else if (action === "back-menu") {
    showOverlay("start");
  } else if (action === "resume-run") {
    resumeRun();
  } else if (action === "main-menu") {
    returnToMainMenu();
  } else if (action === "quit") {
    attemptQuit();
  } else if (action === "skip-buff") {
    skipBuffDraft();
  }
}

function rebuildFlowField() {
  const field = Array.from({ length: state.mapHeight }, () =>
    Array(state.mapWidth).fill(Infinity),
  );
  const originX = Math.floor(state.player.x);
  const originY = Math.floor(state.player.y);

  if (!isFloorCell(originX, originY)) {
    state.flowField = field;
    return;
  }

  const queue = [{ x: originX, y: originY }];
  field[originY][originX] = 0;

  for (let index = 0; index < queue.length; index += 1) {
    const current = queue[index];
    const nextDistance = field[current.y][current.x] + 1;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nextX = current.x + dx;
      const nextY = current.y + dy;
      if (!isFloorCell(nextX, nextY) || field[nextY][nextX] <= nextDistance) {
        continue;
      }
      field[nextY][nextX] = nextDistance;
      queue.push({ x: nextX, y: nextY });
    }
  }

  state.flowField = field;
  state.flowTimer = 0.22;
}

function getSpawnSector(angle) {
  return Math.floor(((normalizeAngle(angle) + Math.PI) / (Math.PI * 2)) * SPAWN_SECTOR_COUNT) % SPAWN_SECTOR_COUNT;
}

function findSpawnPoint(minDistance, occupied, radius = 0.18, sectorUsage = null) {
  const preferredSpacing = Math.max(1.4, radius * 4.6);
  const candidates = state.floorCells
    .map((cell) => {
      const centerX = cell.x + 0.5;
      const centerY = cell.y + 0.5;
      const angle = Math.atan2(centerY - state.player.y, centerX - state.player.x);
      return {
        ...cell,
        score: distance(centerX, centerY, state.player.x, state.player.y),
        sector: getSpawnSector(angle),
      };
    })
    .filter((cell) => canOccupyPoint(cell.x + 0.5, cell.y + 0.5, radius))
    .filter((cell) => cell.score >= minDistance)
    .sort((a, b) => b.score - a.score);

  const safeCandidates = candidates.filter((candidate) =>
    occupied.every(
      (spot) => distance(candidate.x + 0.5, candidate.y + 0.5, spot.x, spot.y) > preferredSpacing,
    ),
  );

  const pickCandidate = (pool) => {
    if (!pool.length) {
      return null;
    }
    if (!sectorUsage) {
      return pick(pool.slice(0, Math.min(4, pool.length))) || pool[0];
    }
    const availableSectors = [...new Set(pool.map((candidate) => candidate.sector))]
      .sort((a, b) => sectorUsage[a] - sectorUsage[b] || Math.random() - 0.5);
    const chosenSector = availableSectors[0];
    const sectorPool = pool.filter((candidate) => candidate.sector === chosenSector);
    const chosen = pick(sectorPool.slice(0, Math.min(4, sectorPool.length))) || sectorPool[0];
    sectorUsage[chosenSector] += 1;
    return chosen;
  };

  const safeCandidate = pickCandidate(safeCandidates);
  if (safeCandidate) {
    return { x: safeCandidate.x + 0.5, y: safeCandidate.y + 0.5 };
  }

  const fallback = pickCandidate(candidates) ||
    state.floorCells.find((cell) => canOccupyPoint(cell.x + 0.5, cell.y + 0.5, radius)) ||
    pick(state.floorCells);
  return { x: fallback.x + 0.5, y: fallback.y + 0.5 };
}

function getWaveThreatBudget(wave) {
  const baseBudget = 6.75 + wave * 2.9 + (wave <= 3 ? 0.75 : 0);
  return baseBudget * (state.player.threatBudgetMultiplier || 1);
}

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

function pickEnemyTypeForWave(wave, budgetRemaining, roster, totalBudget) {
  const weightedPool = getWaveTypeWeights(wave).filter(({ value }) =>
    canAddEnemyTypeToWave(value, wave, budgetRemaining, roster, totalBudget),
  );
  if (!weightedPool.length) {
    return null;
  }
  return pickWeighted(weightedPool);
}

function applyEliteMod(enemy, modId) {
  const mod = ELITE_MODS[modId];
  if (!mod) {
    return;
  }
  enemy.isElite = true;
  enemy.eliteMod = modId;
  enemy.eliteLabel = mod.label;
  enemy.eliteAccent = mod.accent;
  enemy.reward = Math.round(enemy.reward * 1.28);
  enemy.points += 1;
  mod.apply(enemy);
}

function assignWaveElites(enemies, wave) {
  const eliteCount = wave >= 5 ? 1 + Math.floor((wave - 5) / 2) : 0;
  if (!eliteCount || enemies.length === 0) {
    return [];
  }

  const selected = [];
  for (const enemy of shuffle([...enemies])) {
    if (selected.length >= eliteCount) {
      break;
    }
    const modId = pick(
      ENEMY_ARCHETYPES[enemy.type].eliteMods.filter((candidate) => candidate !== enemy.eliteMod),
    );
    if (!modId) {
      continue;
    }
    applyEliteMod(enemy, modId);
    selected.push(enemy);
  }
  return selected;
}

function createEnemy(type, x, y, wave) {
  const base = ENEMY_ARCHETYPES[type];
  const variance = rand(0.92, 1.18);
  const waveScale = Math.max(0, wave - 1);
  const earlyPressureBonus = wave <= 3 && !base.ranged ? 1.12 : 1;
  return {
    id: `${type}-${Math.random().toString(36).slice(2, 9)}`,
    type,
    x,
    y,
    color: base.color,
    size: base.size * rand(0.92, 1.08),
    health: base.health * (1 + waveScale * 0.16) * variance,
    maxHealth: base.health * (1 + waveScale * 0.16) * variance,
    speed: base.speed * earlyPressureBonus * (1 + waveScale * 0.02) * rand(0.95, 1.05),
    damage: base.damage * (1 + waveScale * 0.11),
    attackRange: base.attackRange,
    attackWindup: base.attackWindup,
    attackRecovery: base.attackRecovery,
    role: base.role,
    behavior: base.behavior,
    reward: Math.round(base.reward * (1 + wave * 0.08)),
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
    strafeDir: Math.random() < 0.5 ? -1 : 1,
    routeBias: Math.random() < 0.5 ? -1 : 1,
    blockedTime: 0,
    rerouteCooldown: 0,
    phaseUntil: 0,
    attackState: "ready",
    attackKind: "standard",
    attackTimer: rand(0.12, 0.42),
    aimAngle: 0,
    facingAngle: rand(-Math.PI, Math.PI),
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
    bob: rand(0, Math.PI * 2),
  };
}

function spawnWaveContent() {
  state.pickups = state.pickups.slice(-8);
  const occupied = [
    { x: state.player.x, y: state.player.y },
    ...state.pickups.map((pickup) => ({ x: pickup.x, y: pickup.y })),
  ];
  const sectorUsage = Array.from({ length: SPAWN_SECTOR_COUNT }, () => 0);
  state.enemies = [];
  state.projectiles = [];
  state.hazards = [];
  state.relayLinks = [];
  state.particles = [];

  const budget = getWaveThreatBudget(state.wave);
  const roster = [];
  let remainingBudget = budget;

  const introType = getWaveIntroType(state.wave);
  if (
    introType &&
    canAddEnemyTypeToWave(introType, state.wave, remainingBudget, roster, budget)
  ) {
    roster.push(introType);
    remainingBudget -= ENEMY_ARCHETYPES[introType].threatCost;
  }

  while (remainingBudget > 0.5 && roster.length < 36) {
    const type = pickEnemyTypeForWave(state.wave, remainingBudget, roster, budget);
    if (!type) {
      break;
    }
    roster.push(type);
    remainingBudget -= ENEMY_ARCHETYPES[type].threatCost;
  }

  if (!roster.length) {
    roster.push("scout");
  }

  for (const type of roster) {
    const enemy = createEnemy(type, 0, 0, state.wave);
    const position = findSpawnPoint(
      5.1 + Math.min(state.wave, 6) * 0.22,
      occupied,
      enemy.size + 0.05,
      sectorUsage,
    );
    occupied.push(position);
    enemy.x = position.x;
    enemy.y = position.y;
    state.enemies.push(enemy);
  }

  const elites = assignWaveElites(state.enemies, state.wave);
  const pickupCount = 1 + Math.floor(state.wave / 3);
  for (let i = 0; i < pickupCount; i += 1) {
    const position = findSpawnPoint(3.5, occupied, 0.2, sectorUsage);
    occupied.push(position);
    spawnPickup(position.x, position.y, randomPickupType());
  }

  return {
    budget,
    elites,
  };
}

function randomPickupType() {
  const roll = Math.random();
  if (roll < 0.24) return "medigel";
  if (roll < 0.46) return "barrier";
  if (roll < 0.66) return "overdrive";
  if (roll < 0.84) return "shockAmpoule";
  return "coolantCapsule";
}

function spawnPickup(x, y, type) {
  state.pickups.push({
    x,
    y,
    type,
    bob: rand(0, Math.PI * 2),
    radius: 0.18,
  });
}

function beginRun() {
  markAudioInteractive();
  state.running = true;
  state.paused = false;
  state.gameOver = false;
  state.awaitingBuffPick = false;
  state.time = 0;
  state.lastTime = 0;
  state.wave = 0;
  state.score = 0;
  state.kills = 0;
  state.activePowerups = [];
  state.runBuffs = emptyRunBuffLoadout();
  state.intermissionChoices = [];
  state.pendingBuffChoice = null;
  state.cheatBuffer = "";
  state.weaponInventory = ["rifle"];
  state.activeWeaponId = "rifle";
  state.weaponSwapTimer = 0;
  state.seenEnemyTypes = new Set();
  state.keys.clear();
  state.mouseDelta = 0;
  state.enemies = [];
  state.pickups = [];
  state.projectiles = [];
  state.particles = [];
  state.damageNumbers = [];
  state.waveDelay = 0;
  state.screenShake = 0;
  state.recoilKick = 0;
  state.recoilTilt = 0;
  state.hitFlash = 0;
  state.muzzleFlash = 0;
  state.hitConfirmTimer = 0;
  state.damageIndicators = [];
  state.shotTraces = [];
  state.player.fireCooldown = 0;
  state.player.meleeCooldown = 0;
  state.player.meleeSwingTimer = 0;
  state.player.stepAccumulator = 0;
  state.player.lastShotAt = -999;
  state.player.lastDamageAt = -999;
  setupRunArena();
  recomputePlayerStats();
  state.player.health = state.player.maxHealth;
  startRunMusic();
  hideOverlay();
  nextWave();
  requestGameplayFocus();
}

function nextWave() {
  state.wave += 1;
  if (state.wave > state.deepestWave) {
    state.deepestWave = state.wave;
    localStorage.setItem(STORAGE_KEYS.deepestWave, String(state.deepestWave));
  }
  state.player.health = Math.min(
    state.player.maxHealth,
    state.player.health + WAVE_HEAL,
  );
  const expandedStage = state.wave > 1 ? expandArena() : null;
  const { budget, elites } = spawnWaveContent();
  const firstContactTypes = [...new Set(state.enemies.map((enemy) => enemy.type))].filter((type) => {
    if (state.seenEnemyTypes.has(type)) {
      return false;
    }
    state.seenEnemyTypes.add(type);
    return true;
  });
  rebuildFlowField();
  showBanner(
    firstContactTypes.length
      ? `Wave ${state.wave} • New hostile sighted`
      : elites.length
        ? `Wave ${state.wave} • Elite pressure`
        : `Wave ${state.wave} • Hold the line`,
  );
  const eliteSummary = elites.length
    ? ` Elite pressure from ${elites
        .slice(0, 3)
        .map((enemy) => `${enemy.eliteLabel} ${ENEMY_ARCHETYPES[enemy.type].label}`)
        .join(", ")}.`
    : "";
  const firstContactSummary = firstContactTypes.length
    ? ` First sighting: ${firstContactTypes
        .map((type) => `${ENEMY_ARCHETYPES[type].label}. ${ENEMY_WIKI[type].summary}`)
        .join(" ")}`
    : "";
  if (state.wave === 1) {
    updateStatus(
      `Ground is hot. ${state.enemies.length} hostiles are live. Threat ${budget.toFixed(1)}.${eliteSummary}${firstContactSummary}`,
    );
  } else {
    updateStatus(
      `Wave ${state.wave} is live. Threat ${budget.toFixed(1)}.${expandedStage ? ` Cast-space widened to ${expandedStage.width}x${expandedStage.height}.` : ""}${eliteSummary}${firstContactSummary}`,
    );
  }
}

function showBanner(text) {
  banner.textContent = text;
  banner.classList.remove("hidden");
  state.bannerTimer = 2.1;
}

function updateStatus(text) {
  statusCopy.textContent = text;
}

function endRun() {
  state.running = false;
  state.paused = false;
  state.awaitingBuffPick = false;
  state.gameOver = true;
  state.damageIndicators = [];
  pauseMusic();
  state.bestScore = Math.max(state.bestScore, state.score);
  localStorage.setItem(STORAGE_KEYS.best, String(state.bestScore));
  bestLabel.textContent = state.bestScore;
  showOverlay("gameover");
  document.exitPointerLock?.();
}

function pauseRun(source = "manual") {
  if (!state.running || state.paused || state.gameOver || state.awaitingBuffPick) {
    return;
  }
  state.paused = true;
  pauseMusic();
  state.keys.clear();
  state.mouseDelta = 0;
  showOverlay("pause");
  if (source !== "pointerlock") {
    document.exitPointerLock?.();
  }
}

function resumeRun() {
  if (!state.running || !state.paused || state.gameOver || state.awaitingBuffPick) {
    return;
  }
  state.paused = false;
  resumeMusic();
  hideOverlay();
  updateStatus(`Back in the site. Wave ${state.wave} remains live.`);
  requestGameplayFocus();
}

function applyPowerups() {
  state.activePowerups = state.activePowerups.filter(
    (buff) => buff.expiresAt > state.time,
  );
  recomputePlayerStats();
}

function collectPickup(pickup) {
  const definition = POWERUP_DEFS[pickup.type];
  playSfx("pickupCollect");
  if (pickup.type === "medigel") {
    state.player.health = Math.min(
      state.player.maxHealth,
      state.player.health + definition.instant,
    );
    updateStatus(`${definition.label} applied.`);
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
    createBurst(state.player.x, state.player.y, definition.color, 10);
    updateStatus(`${definition.label} discharged.`);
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
  recomputePlayerStats();
  updateStatus(`${definition.label} is live.`);
}

function registerDamageIndicator(source) {
  if (!source) {
    return;
  }
  const worldAngle = Math.atan2(source.y - state.player.y, source.x - state.player.x);
  state.damageIndicators.push({
    worldAngle,
    life: 0.68,
    maxLife: 0.68,
  });
  if (state.damageIndicators.length > 8) {
    state.damageIndicators.shift();
  }
}

function damagePlayer(amount, source = null) {
  if (!state.running || state.paused || state.gameOver) {
    return;
  }
  const scaledDamage = amount * (1 - state.player.damageReduction);
  playSfx("playerHurt");
  state.player.health -= scaledDamage;
  state.player.lastDamageAt = state.time;
  state.screenShake = Math.min(0.3, state.screenShake + scaledDamage * 0.008);
  state.hitFlash = 0.28;
  registerDamageIndicator(source);
  eachRunBuffDefinition((buff, _buffId, slotKey, scale, entry) => {
    buff.onDamage?.(source, scaledDamage, scale, slotKey, entry);
  });
  if (state.player.health <= 0) {
    state.player.health = 0;
    endRun();
  }
}

function createBurst(x, y, color, count = 8) {
  for (let i = 0; i < count; i += 1) {
    const angle = rand(-Math.PI, Math.PI);
    const speed = rand(0.4, 2.2);
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: rand(0.12, 0.35),
      color,
    });
  }
}

function applyAuxDamage(enemy, damage, color = "#ffdca8") {
  if (!enemy || enemy.health <= 0) {
    return false;
  }
  enemy.health -= damage;
  enemy.flash = Math.max(enemy.flash || 0, 0.12);
  createBurst(enemy.x, enemy.y, enemy.isElite ? enemy.eliteAccent : color, 4);
  addDamageNumber(enemy.x, enemy.y, damage, {
    color: enemy.isElite ? enemy.eliteAccent : color,
    kill: enemy.health <= 0,
  });
  if (enemy.health > 0) {
    playSfx("enemyHit");
  }
  if (enemy.health <= 0) {
    removeEnemy(enemy);
    return true;
  }
  return false;
}

function removeEnemy(enemy) {
  playSfx("enemyKill");
  enemy.health = 0;
  state.score += enemy.reward;
  state.kills += 1;
  let bonusBanked = 0;
  if (enemy.type !== "scout") {
    const flatBonus = Math.floor(state.player.bonusBankPoints);
    const fractionalBonus = state.player.bonusBankPoints - flatBonus;
    bonusBanked = flatBonus + (Math.random() < fractionalBonus ? 1 : 0);
  }
  state.bankedPoints += enemy.points + bonusBanked;
  state.player.health = Math.min(
    state.player.maxHealth,
    state.player.health + state.player.killHeal,
  );
  eachRunBuffDefinition((buff, _buffId, slotKey, scale) => buff.onKill?.(enemy, slotKey, scale));
  saveMetaProgress();
  createBurst(enemy.x, enemy.y, enemy.color, 12);
  if (Math.random() < state.player.pickupDropChance) {
    spawnPickup(enemy.x, enemy.y, randomPickupType());
  }
}

function getShotDamage(enemy, weaponId = state.activeWeaponId, rawDamage = state.player.damage, shotContext = null) {
  let damage = rawDamage;
  const context = shotContext || {};
  const healthRatio = enemy.health / Math.max(enemy.maxHealth, 1);
  eachRunBuffDefinition((buff, buffId, _slotKey, scale) => {
    if (buffId !== "execution") {
      if (buffId === "sunderArray" && (enemy.type === "brute" || enemy.isElite)) {
        damage *= 1 + 0.26 * scale;
      }
      return;
    }
    if (healthRatio > 0.75) {
      damage *= 1 + 0.5 * scale;
    } else if (healthRatio < 0.35) {
      damage *= 1 - 0.2 * scale;
    }
  });
  if (isBulwarkBraceBlocking(enemy, context.sourceX ?? state.player.x, context.sourceY ?? state.player.y)) {
    damage *= enemy.braceDamageScale || 1;
    context.bracedHit = true;
  }
  return damage;
}

function applyRunBuffHitEffects(enemy, damage, shotContext = { weaponId: state.activeWeaponId }) {
  eachRunBuffDefinition((buff, _buffId, slotKey, scale) =>
    buff.onHit?.(enemy, damage, scale, slotKey, shotContext),
  );
}

function findFrontArcTargets(range, arcWidth) {
  const candidates = [];
  for (const enemy of state.enemies) {
    const enemyDistance = distance(state.player.x, state.player.y, enemy.x, enemy.y);
    if (enemyDistance > range || !hasClearPath(state.player.x, state.player.y, enemy.x, enemy.y)) {
      continue;
    }
    const enemyAngle = Math.atan2(enemy.y - state.player.y, enemy.x - state.player.x);
    const angleGap = Math.abs(normalizeAngle(enemyAngle - state.player.angle));
    if (angleGap <= arcWidth * 0.5) {
      candidates.push({ enemy, distance: enemyDistance, angleGap });
    }
  }
  candidates.sort((a, b) => a.distance - b.distance || a.angleGap - b.angleGap);
  return candidates;
}

function findRayEnemyHits(aimAngle, wallDistance, weaponId) {
  const hits = [];
  for (const enemy of state.enemies) {
    const enemyDistance = distance(state.player.x, state.player.y, enemy.x, enemy.y);
    if (enemyDistance > wallDistance + 0.3) {
      continue;
    }
    const enemyAngle = Math.atan2(enemy.y - state.player.y, enemy.x - state.player.x);
    const angleGap = Math.abs(normalizeAngle(enemyAngle - aimAngle));
    const aimAssist = getWeaponAimAssist(weaponId, enemyDistance);
    const hitWindow = Math.atan2(enemy.size * 1.25 * aimAssist, enemyDistance);
    if (angleGap <= hitWindow && hasClearPath(state.player.x, state.player.y, enemy.x, enemy.y)) {
      hits.push({ enemy, distance: enemyDistance });
    }
  }
  hits.sort((a, b) => a.distance - b.distance);
  return hits;
}

function getShotgunPelletDamageScale(distanceToTarget) {
  const weapon = WEAPON_DEFS.shotgun;
  if (distanceToTarget > weapon.maxRange) {
    return 0;
  }
  if (distanceToTarget <= weapon.pointBlankRange) {
    return weapon.pointBlankScale;
  }
  if (distanceToTarget <= weapon.fullDamageRange) {
    const t =
      (distanceToTarget - weapon.pointBlankRange) /
      Math.max(weapon.fullDamageRange - weapon.pointBlankRange, 0.001);
    return lerp(weapon.pointBlankScale, 1, clamp(t, 0, 1));
  }
  if (distanceToTarget >= weapon.falloffRange) {
    return weapon.minDamageScale;
  }
  const t =
    (distanceToTarget - weapon.fullDamageRange) /
    Math.max(weapon.falloffRange - weapon.fullDamageRange, 0.001);
  return lerp(1, weapon.minDamageScale, t);
}

function canShotgunCenterPelletPierce() {
  return Math.random() < clamp(state.player.pierceCount, 0, 1);
}

function performMelee() {
  if (!state.running || state.paused || state.player.meleeCooldown > 0) {
    return;
  }
  state.player.meleeCooldown = MELEE_COOLDOWN;
  state.player.meleeSwingTimer = MELEE_SWING_DURATION;
  state.screenShake = Math.min(0.24, state.screenShake + 0.038);
  playSfx("meleeSwing");

  const targets = findFrontArcTargets(MELEE_RANGE, MELEE_ARC);
  if (!targets.length) {
    const wallRay = castRay(state.player.angle);
    if (wallRay.distance <= 0.95 && revealSecretRoute(wallRay.hitCellX, wallRay.hitCellY)) {
      return;
    }
    const reachX = state.player.x + Math.cos(state.player.angle) * 0.78;
    const reachY = state.player.y + Math.sin(state.player.angle) * 0.78;
    createBurst(reachX, reachY, "#ffdca8", 4);
    return;
  }

  const target = targets[0].enemy;
  target.health -= MELEE_DAMAGE;
  target.flash = 0.18;
  createBurst(target.x, target.y, target.isElite ? target.eliteAccent : "#ffdca8", 8);
  addDamageNumber(target.x, target.y, MELEE_DAMAGE, {
    color: target.isElite ? target.eliteAccent : DAMAGE_NUMBER_COLORS.melee,
    kill: target.health <= 0,
  });
  addShotTrace(target.x, target.y, {
    color: "#ffdca8",
    impactColor: target.isElite ? target.eliteAccent : "#ffdca8",
    hit: true,
    kill: target.health <= 0,
    life: 0.08,
    width: 4.4,
  });
  if (target.health > 0) {
    playSfx("enemyHit");
  }
  applyRunBuffHitEffects(target, MELEE_DAMAGE);
  if (target.health <= 0) {
    removeEnemy(target);
  }
}

function fireRifle() {
  const weapon = WEAPON_DEFS.rifle;
  playSfx("rifleShot");
  state.player.fireCooldown = getWeaponCycleTime("rifle");
  state.player.lastShotAt = state.time;
  state.muzzleFlash = weapon.muzzleFlash;
  state.screenShake = Math.min(0.2, state.screenShake + weapon.screenShake);
  state.recoilKick = Math.min(12, state.recoilKick + 3.8);
  state.recoilTilt = clamp(state.recoilTilt + rand(-0.006, 0.006), -0.016, 0.016);
  const aimAngle = state.player.angle + rand(-getWeaponSpread("rifle"), getWeaponSpread("rifle"));
  const ray = castRay(aimAngle);
  const wallDistance = ray.distance;
  const hits = findRayEnemyHits(aimAngle, wallDistance, "rifle");
  const guaranteedPierce = Math.floor(state.player.pierceCount);
  const extraPierceChance = state.player.pierceCount - guaranteedPierce;
  const piercedTargets = hits.slice(
    0,
    1 + guaranteedPierce + (Math.random() < extraPierceChance ? 1 : 0),
  );

  if (piercedTargets.length === 0) {
    if (revealSecretRoute(ray.hitCellX, ray.hitCellY)) {
      addShotTrace(ray.hitX, ray.hitY, {
        color: "#ffd166",
        impactColor: "#ffd166",
        width: 12.8,
      });
      return;
    }
    const impactX = state.player.x + Math.cos(aimAngle) * Math.max(wallDistance - 0.06, 0.1);
    const impactY = state.player.y + Math.sin(aimAngle) * Math.max(wallDistance - 0.06, 0.1);
    addShotTrace(impactX, impactY, {
      color: "#ffdca8",
      impactColor: "#ffb563",
      width: 12.8,
    });
    createBurst(impactX, impactY, "#ffb563", 5);
    return;
  }

  let scoredKill = false;
  let landedHit = false;
  let braceBlocked = false;
  for (const { enemy } of piercedTargets) {
    landedHit = true;
    const shotContext = {
      weaponId: "rifle",
      pelletsHit: 1,
      isBlast: false,
      sourceX: state.player.x,
      sourceY: state.player.y,
    };
    const shotDamage = getShotDamage(enemy, "rifle", state.player.damage, shotContext);
    braceBlocked ||= Boolean(shotContext.bracedHit);
    enemy.health -= shotDamage;
    enemy.flash = 0.14;
    createBurst(
      enemy.x,
      enemy.y,
      shotContext.bracedHit ? "#9ee0ff" : enemy.isElite ? enemy.eliteAccent : enemy.color,
      6,
    );
    addDamageNumber(enemy.x, enemy.y, shotDamage, {
      color: enemy.isElite ? enemy.eliteAccent : DAMAGE_NUMBER_COLORS.rifle,
      kill: enemy.health <= 0,
    });
    applyRunBuffHitEffects(enemy, shotDamage, shotContext);
    if (enemy.health <= 0) {
      scoredKill = true;
      removeEnemy(enemy);
    }
  }

  if (landedHit && !scoredKill) {
    playSfx("enemyHit");
  }

  const terminalHit = piercedTargets[piercedTargets.length - 1].enemy;
  addShotTrace(terminalHit.x, terminalHit.y, {
    color: "#fff4d6",
    impactColor: braceBlocked ? "#9ee0ff" : terminalHit.isElite ? terminalHit.eliteAccent : terminalHit.color,
    hit: true,
    kill: scoredKill,
    width: 13.2,
  });
}

function fireShotgun() {
  const weapon = WEAPON_DEFS.shotgun;
  playSfx("shotgunShot");
  state.player.fireCooldown = getWeaponCycleTime("shotgun");
  state.player.lastShotAt = state.time;
  state.muzzleFlash = weapon.muzzleFlash;
  state.screenShake = Math.min(0.28, state.screenShake + weapon.screenShake);
  state.recoilKick = Math.min(76, state.recoilKick + 35);
  state.recoilTilt = clamp(state.recoilTilt + rand(-0.05, 0.05), -0.14, 0.14);

  const spreadHalf = getWeaponSpread("shotgun") * 0.5;
  const pelletBaseDamage = weapon.pelletDamage * getWeaponDamageScale();
  const canCenterPierce = canShotgunCenterPelletPierce();
  const damageByEnemy = new Map();
  const pelletCountByEnemy = new Map();
  const pelletEventsByEnemy = new Map();
  const enemyOrder = [];
  const traceSamples = [];
  const centerRay = castRay(state.player.angle);

  for (let pelletIndex = 0; pelletIndex < weapon.pellets; pelletIndex += 1) {
    const patternOffset = SHOTGUN_PELLET_PATTERN[pelletIndex] || 0;
    const jitter = pelletIndex === 0 ? 0 : rand(-spreadHalf * 0.09, spreadHalf * 0.09);
    const aimAngle = state.player.angle + patternOffset * spreadHalf + jitter;
    const ray = castRay(aimAngle);
    const wallDistance = Math.min(ray.distance, weapon.maxRange);
    const hits = findRayEnemyHits(aimAngle, wallDistance, "shotgun");
    const maxHits = pelletIndex === 0 && canCenterPierce ? 2 : 1;
    const pelletTargets = hits.slice(0, maxHits);

    if (pelletTargets.length === 0) {
      traceSamples.push({
        x: state.player.x + Math.cos(aimAngle) * Math.max(wallDistance - 0.06, 0.1),
        y: state.player.y + Math.sin(aimAngle) * Math.max(wallDistance - 0.06, 0.1),
        color: weapon.color,
        impactColor: ARMAMENT_FAMILY.steel,
        hit: false,
        life: 0.1,
        width: pelletIndex === 0 ? 3.8 : 1.7,
      });
      continue;
    }

    for (const target of pelletTargets) {
      const pelletDamage = pelletBaseDamage * getShotgunPelletDamageScale(target.distance);
      if (pelletDamage <= 0) {
        continue;
      }
      if (!damageByEnemy.has(target.enemy)) {
        damageByEnemy.set(target.enemy, 0);
        pelletCountByEnemy.set(target.enemy, 0);
        pelletEventsByEnemy.set(target.enemy, []);
        enemyOrder.push(target.enemy);
      }
      damageByEnemy.set(target.enemy, damageByEnemy.get(target.enemy) + pelletDamage);
      pelletCountByEnemy.set(target.enemy, pelletCountByEnemy.get(target.enemy) + 1);
      pelletEventsByEnemy.get(target.enemy).push({
        damage: pelletDamage,
        color: target.enemy.isElite ? target.enemy.eliteAccent : weapon.color,
      });
    }

    const terminalTarget = pelletTargets[pelletTargets.length - 1].enemy;
    traceSamples.push({
      x: terminalTarget.x,
      y: terminalTarget.y,
      target: terminalTarget,
      color: "#ffe7cb",
      impactColor: terminalTarget.isElite ? terminalTarget.eliteAccent : terminalTarget.color,
      hit: true,
      life: 0.1,
      width: pelletIndex === 0 ? 4.2 : 1.9,
    });
  }

  if (damageByEnemy.size === 0) {
    if (
      centerRay.distance <= weapon.maxRange &&
      revealSecretRoute(centerRay.hitCellX, centerRay.hitCellY)
    ) {
      addShotTrace(centerRay.hitX, centerRay.hitY, {
        color: weapon.color,
        impactColor: weapon.color,
      });
      return;
    }
    for (const trace of traceSamples) {
      addShotTrace(trace.x, trace.y, trace);
    }
    createBurst(
      state.player.x + Math.cos(state.player.angle) * Math.max(Math.min(centerRay.distance, weapon.maxRange) - 0.06, 0.1),
      state.player.y + Math.sin(state.player.angle) * Math.max(Math.min(centerRay.distance, weapon.maxRange) - 0.06, 0.1),
      weapon.color,
      6,
    );
    return;
  }

  let scoredKill = false;
  let landedHit = false;
  for (const enemy of enemyOrder) {
    landedHit = true;
    const rawDamage = damageByEnemy.get(enemy);
    const pelletsHit = pelletCountByEnemy.get(enemy);
    const pelletEvents = pelletEventsByEnemy.get(enemy) || [];
    const shotContext = {
      weaponId: "shotgun",
      pelletsHit,
      isBlast: true,
      sourceX: state.player.x,
      sourceY: state.player.y,
    };
    const finalDamage = getShotDamage(enemy, "shotgun", rawDamage, shotContext);
    enemy.health -= finalDamage;
    enemy.flash = 0.17;
    if (shotContext.bracedHit) {
      for (const trace of traceSamples) {
        if (trace.target === enemy) {
          trace.impactColor = "#9ee0ff";
        }
      }
    }
    createBurst(
      enemy.x,
      enemy.y,
      shotContext.bracedHit ? "#9ee0ff" : enemy.isElite ? enemy.eliteAccent : weapon.color,
      6 + pelletsHit,
    );
    if (pelletEvents.length) {
      const roundedTotal = Math.max(1, Math.round(finalDamage));
      const scaled = pelletEvents.map((event) => (event.damage / Math.max(rawDamage, 0.001)) * roundedTotal);
      const allocated = scaled.map((value) => Math.max(0, Math.floor(value)));
      let remainder = Math.max(
        0,
        roundedTotal - allocated.reduce((sum, value) => sum + value, 0),
      );
      const order = scaled
        .map((value, index) => ({ index, remainder: value - Math.floor(value) }))
        .sort((a, b) => b.remainder - a.remainder);
      for (let i = 0; i < order.length && remainder > 0; i += 1) {
        allocated[order[i].index] += 1;
        remainder -= 1;
      }
      const lastPositiveIndex = allocated.reduce(
        (last, value, index) => (value > 0 ? index : last),
        -1,
      );
      allocated.forEach((value, index) => {
        if (value <= 0) {
          return;
        }
        addDamageNumber(enemy.x, enemy.y, value, {
          color: enemy.isElite ? enemy.eliteAccent : DAMAGE_NUMBER_COLORS.shotgun,
          kill: enemy.health <= 0 && index === lastPositiveIndex,
          life: 0.48,
          rise: rand(16, 24),
          driftX: rand(-0.12, 0.12),
        });
      });
    }
    applyRunBuffHitEffects(enemy, finalDamage, shotContext);
    if (enemy.health <= 0) {
      scoredKill = true;
      removeEnemy(enemy);
    }
  }

  if (landedHit && !scoredKill) {
    playSfx("enemyHit");
  }

  if (scoredKill) {
    const lastHitTrace = [...traceSamples].reverse().find((trace) => trace.hit);
    if (lastHitTrace) {
      lastHitTrace.kill = true;
    }
  }

  for (const trace of traceSamples) {
    addShotTrace(trace.x, trace.y, trace);
  }
}

function fireActiveWeapon() {
  if (
    !state.running ||
    state.paused ||
    state.player.fireCooldown > 0 ||
    state.weaponSwapTimer > 0
  ) {
    return;
  }
  if (state.activeWeaponId === "shotgun") {
    fireShotgun();
    return;
  }
  fireRifle();
}

function spawnEnemyProjectile(enemy, angle) {
  state.projectiles.push({
    x: enemy.x,
    y: enemy.y,
    vx: Math.cos(angle) * enemy.projectileSpeed,
    vy: Math.sin(angle) * enemy.projectileSpeed,
    radius: 0.08,
    damage: enemy.damage,
    color: enemy.isElite ? enemy.eliteAccent : enemy.color,
    life: 3.4,
  });
}

function hasClearPath(ax, ay, bx, by) {
  const totalDistance = distance(ax, ay, bx, by);
  const steps = Math.max(2, Math.ceil(totalDistance / 0.24));
  for (let index = 1; index < steps; index += 1) {
    const t = index / steps;
    const sampleX = lerp(ax, bx, t);
    const sampleY = lerp(ay, by, t);
    if (isWallAt(sampleX, sampleY)) {
      return false;
    }
  }
  return true;
}

function moveWithCollision(entity, dx, dy, dt, radius) {
  const startX = entity.x;
  const startY = entity.y;
  const stepX = dx * dt;
  const stepY = dy * dt;
  const nextX = entity.x + stepX;
  const nextY = entity.y + stepY;

  if (canOccupyPoint(nextX, entity.y, radius)) {
    entity.x = nextX;
  }

  if (canOccupyPoint(entity.x, nextY, radius)) {
    entity.y = nextY;
  }

  unstickEntity(entity, radius);
  return Math.hypot(entity.x - startX, entity.y - startY);
}

function getFlowDirection(x, y) {
  const cellX = Math.floor(x);
  const cellY = Math.floor(y);
  const here = state.flowField[cellY]?.[cellX];
  if (here === undefined || !Number.isFinite(here)) {
    return { x: 0, y: 0 };
  }

  let best = here;
  let target = null;
  for (const [dx, dy] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const nextX = cellX + dx;
    const nextY = cellY + dy;
    if (!isFloorCell(nextX, nextY)) {
      continue;
    }
    const distanceValue = state.flowField[nextY][nextX];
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
}

function getFlowValueAt(x, y) {
  const cellX = Math.floor(x);
  const cellY = Math.floor(y);
  const value = state.flowField[cellY]?.[cellX];
  return Number.isFinite(value) ? value : Infinity;
}

function getCrowdSteering(enemy, baseX, baseY) {
  const phasing = isEnemyPhasing(enemy);
  let repelX = 0;
  let repelY = 0;
  let pressure = 0;

  for (const other of state.enemies) {
    if (other === enemy || other.health <= 0) {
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
  return {
    x: repelX / length,
    y: repelY / length,
    strength: Math.min(1.45, pressure),
  };
}

function isEnemyPhasing(enemy) {
  return (enemy.phaseUntil || 0) > state.time;
}

function hasTrafficPressure(enemy) {
  for (const other of state.enemies) {
    if (other === enemy || other.health <= 0) {
      continue;
    }
    if (distance(enemy.x, enemy.y, other.x, other.y) < enemy.size + other.size + 0.34) {
      return true;
    }
  }
  return false;
}

function getCrowdPenaltyAt(enemy, x, y) {
  let penalty = 0;
  for (const other of state.enemies) {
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
}

function findTrafficReleasePoint(enemy, maxRing = 6) {
  const cellX = Math.floor(enemy.x);
  const cellY = Math.floor(enemy.y);
  const currentFlow = getFlowValueAt(enemy.x, enemy.y);
  let best = null;

  for (let ring = 1; ring <= maxRing; ring += 1) {
    for (let offsetY = -ring; offsetY <= ring; offsetY += 1) {
      for (let offsetX = -ring; offsetX <= ring; offsetX += 1) {
        const sampleX = cellX + offsetX;
        const sampleY = cellY + offsetY;
        if (!isFloorCell(sampleX, sampleY)) {
          continue;
        }
        const candidateX = sampleX + 0.5;
        const candidateY = sampleY + 0.5;
        if (!canOccupyPoint(candidateX, candidateY, enemy.size)) {
          continue;
        }

        const flowValue = getFlowValueAt(candidateX, candidateY);
        if (!Number.isFinite(flowValue)) {
          continue;
        }

        const travelCost = distance(enemy.x, enemy.y, candidateX, candidateY);
        const progress = currentFlow - flowValue;
        const crowdPenalty = getCrowdPenaltyAt(enemy, candidateX, candidateY);
        const score = progress * 3.4 - travelCost * 0.9 - crowdPenalty * 1.6;

        if (!best || score > best.score) {
          best = {
            x: candidateX,
            y: candidateY,
            score,
            progress,
          };
        }
      }
    }
    if (best && (best.progress > 0.2 || best.score > 0.35)) {
      return best;
    }
  }

  return best && best.score > 0.45 ? best : null;
}

function releaseEnemyTraffic(enemy, maxRing = 6) {
  const rescuePoint = findTrafficReleasePoint(enemy, maxRing);
  if (!rescuePoint) {
    return false;
  }

  enemy.x = rescuePoint.x;
  enemy.y = rescuePoint.y;
  enemy.phaseUntil = Math.max(enemy.phaseUntil || 0, state.time + 0.85);
  enemy.rerouteCooldown = Math.max(enemy.rerouteCooldown, 0.5);
  enemy.routeBias *= Math.random() < 0.5 ? -1 : 1;
  enemy.strafeDir *= Math.random() < 0.5 ? -1 : 1;
  enemy.blockedTime = 0.04;
  return true;
}

function forceAdvanceEnemy(enemy) {
  const flowDirection = getFlowDirection(enemy.x, enemy.y);
  if (Math.hypot(flowDirection.x, flowDirection.y) < 0.1) {
    return false;
  }
  const target = findNearestOpenPoint(
    enemy.x + flowDirection.x * 1.35,
    enemy.y + flowDirection.y * 1.35,
    enemy.size,
    8,
  );
  if (!target) {
    return false;
  }
  enemy.x = target.x;
  enemy.y = target.y;
  enemy.phaseUntil = Math.max(enemy.phaseUntil || 0, state.time + 0.7);
  enemy.blockedTime = 0.02;
  enemy.rerouteCooldown = Math.max(enemy.rerouteCooldown, 0.38);
  return true;
}

function rotateTowardsAngle(current, target, maxStep) {
  const delta = normalizeAngle(target - current);
  if (Math.abs(delta) <= maxStep) {
    return target;
  }
  return normalizeAngle(current + Math.sign(delta) * maxStep);
}

function getEnemyTelegraphDuration(enemy, attackKind = enemy.attackKind || "standard") {
  const base =
    attackKind === "lunge"
      ? enemy.lungeWindup || enemy.attackWindup
      : attackKind === "seed"
        ? enemy.projectileTelegraph || enemy.attackWindup
        : enemy.ranged
          ? enemy.projectileTelegraph || enemy.attackWindup
          : enemy.attackWindup;
  return base * state.player.telegraphScale * (enemy.supportTelegraphScale || 1);
}

function getEnemyRecoveryDuration(enemy, attackKind = enemy.attackKind || "standard") {
  const base =
    attackKind === "lunge"
      ? enemy.lungeRecovery || enemy.attackRecovery
      : enemy.attackRecovery;
  return base * (enemy.supportRecoveryScale || 1);
}

function dashEnemyAlong(enemy, angle, distanceToTravel) {
  const steps = Math.max(1, Math.ceil(distanceToTravel / 0.12));
  const stepDistance = distanceToTravel / steps;
  let moved = 0;
  for (let index = 0; index < steps; index += 1) {
    const nextX = enemy.x + Math.cos(angle) * stepDistance;
    const nextY = enemy.y + Math.sin(angle) * stepDistance;
    if (!canOccupyPoint(nextX, nextY, enemy.size)) {
      break;
    }
    enemy.x = nextX;
    enemy.y = nextY;
    moved += stepDistance;
  }
  return moved;
}

function getWaveHazardCap(wave) {
  return wave < 9 ? 2 : 3;
}

function findNearestFloorPoint(x, y, radius = 0.12, maxRing = 4) {
  const cellX = Math.floor(x);
  const cellY = Math.floor(y);
  let best = null;
  for (let ring = 0; ring <= maxRing; ring += 1) {
    for (let offsetY = -ring; offsetY <= ring; offsetY += 1) {
      for (let offsetX = -ring; offsetX <= ring; offsetX += 1) {
        const sampleX = cellX + offsetX;
        const sampleY = cellY + offsetY;
        if (!isFloorCell(sampleX, sampleY)) {
          continue;
        }
        const worldX = sampleX + 0.5;
        const worldY = sampleY + 0.5;
        if (!canOccupyPoint(worldX, worldY, radius)) {
          continue;
        }
        const score = distance(x, y, worldX, worldY);
        if (!best || score < best.score) {
          best = { x: worldX, y: worldY, score };
        }
      }
    }
    if (best) {
      break;
    }
  }
  if (best) {
    return best;
  }
  const fallback = pick(state.floorCells);
  return fallback ? { x: fallback.x + 0.5, y: fallback.y + 0.5, score: 0 } : null;
}

function spawnHazardPod(enemy, x, y) {
  if (state.hazards.length >= getWaveHazardCap(state.wave)) {
    return false;
  }
  const point = findNearestFloorPoint(x, y, enemy.hazardRadius * 0.32);
  if (!point) {
    return false;
  }
  state.hazards.push({
    x: point.x,
    y: point.y,
    radius: enemy.hazardRadius,
    life: enemy.hazardDuration,
    maxLife: enemy.hazardDuration,
    damage: enemy.hazardDamage,
    tickInterval: enemy.hazardTickInterval,
    tickTimer: 0,
    slowFactor: enemy.hazardSlowFactor,
    color: enemy.isElite ? enemy.eliteAccent : enemy.color,
  });
  createBurst(point.x, point.y, enemy.isElite ? enemy.eliteAccent : enemy.color, 8);
  return true;
}

function getPlayerHazardSlowMultiplier() {
  let multiplier = 1;
  for (const hazard of state.hazards) {
    if (distance(state.player.x, state.player.y, hazard.x, hazard.y) <= hazard.radius) {
      multiplier = Math.min(multiplier, hazard.slowFactor);
    }
  }
  return multiplier;
}

function resetEnemySupportState() {
  state.relayLinks = [];
  for (const enemy of state.enemies) {
    enemy.supportSpeedScale = 1;
    enemy.supportTelegraphScale = 1;
    enemy.supportRecoveryScale = 1;
    enemy.supportedByRelayCount = 0;
  }
}

function applyRelaySupportLinks() {
  resetEnemySupportState();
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
}

function updateEnemyFacing(enemy, desiredAngle, dt) {
  if (!Number.isFinite(desiredAngle)) {
    return;
  }
  enemy.facingAngle = rotateTowardsAngle(
    enemy.facingAngle,
    desiredAngle,
    (enemy.facingRate || 6) * dt,
  );
}

function isBulwarkBraceBlocking(enemy, sourceX = state.player.x, sourceY = state.player.y) {
  if (enemy.type !== "bulwark" || !enemy.shielded) {
    return false;
  }
  const hitAngle = Math.atan2(sourceY - enemy.y, sourceX - enemy.x);
  return Math.abs(normalizeAngle(hitAngle - enemy.facingAngle)) <= (enemy.braceCone || 0) * 0.5;
}

function separateEnemies() {
  for (let i = 0; i < state.enemies.length; i += 1) {
    for (let j = i + 1; j < state.enemies.length; j += 1) {
      const a = state.enemies[i];
      const b = state.enemies[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const distanceBetween = Math.hypot(dx, dy) || 0.0001;
      const jammed = (a.blockedTime || 0) > 0.18 || (b.blockedTime || 0) > 0.18;
      const phasing = isEnemyPhasing(a) || isEnemyPhasing(b);
      const desiredDistance = (a.size + b.size) * (phasing ? 0.14 : jammed ? 0.5 : 0.84);
      const overlap = desiredDistance - distanceBetween;
      if (overlap > 0) {
        const pushStrength = phasing ? 0.12 : jammed ? 0.24 : 0.45;
        const pushX = (dx / distanceBetween) * overlap * pushStrength;
        const pushY = (dy / distanceBetween) * overlap * pushStrength;
        a.x -= pushX;
        a.y -= pushY;
        b.x += pushX;
        b.y += pushY;
        unstickEntity(a, a.size);
        unstickEntity(b, b.size);
      }
    }
  }
}

function startEnemyAttack(enemy, angleToPlayer, attackKind = "standard", targetPoint = null) {
  enemy.attackState = "windup";
  enemy.attackKind = attackKind;
  enemy.aimAngle = angleToPlayer;
  enemy.attackTargetX = targetPoint?.x ?? state.player.x;
  enemy.attackTargetY = targetPoint?.y ?? state.player.y;
  enemy.attackTimer = getEnemyTelegraphDuration(enemy, attackKind);
  enemy.burstShotsRemaining = enemy.burstShotsPerVolley;
}

function resolveEnemyAttack(enemy, distToPlayer, clearPath) {
  if (enemy.attackKind === "seed") {
    spawnHazardPod(enemy, enemy.attackTargetX, enemy.attackTargetY);
    enemy.attackState = "recover";
    enemy.attackTimer = getEnemyRecoveryDuration(enemy, "seed");
    enemy.strafeDir *= Math.random() < 0.5 ? -1 : 1;
    return;
  }

  if (enemy.attackKind === "lunge") {
    dashEnemyAlong(
      enemy,
      enemy.aimAngle,
      Math.min(enemy.lungeDistance || 0.9, Math.max(0.2, distToPlayer - enemy.attackRange * 0.55)),
    );
    if (
      hasClearPath(enemy.x, enemy.y, state.player.x, state.player.y) &&
      distance(enemy.x, enemy.y, state.player.x, state.player.y) <= enemy.attackRange + 0.16
    ) {
      damagePlayer(enemy.damage, enemy);
    }
    enemy.attackState = "recover";
    enemy.attackTimer = getEnemyRecoveryDuration(enemy, "lunge");
    enemy.routeBias *= Math.random() < 0.5 ? -1 : 1;
    return;
  }

  if (enemy.ranged) {
    spawnEnemyProjectile(enemy, enemy.aimAngle);
    enemy.burstShotsRemaining -= 1;
    if (enemy.burstShotsRemaining > 0) {
      enemy.attackState = "burst_pause";
      enemy.attackTimer = 0.16 * state.player.telegraphScale * (enemy.supportTelegraphScale || 1);
    } else {
      enemy.attackState = "recover";
      enemy.attackTimer = getEnemyRecoveryDuration(enemy);
      enemy.strafeDir *= Math.random() < 0.5 ? -1 : 1;
    }
    return;
  }

  if (clearPath && distToPlayer <= enemy.attackRange + 0.12) {
    damagePlayer(enemy.damage, enemy);
  }
  enemy.attackState = "recover";
  enemy.attackTimer = getEnemyRecoveryDuration(enemy);
}

function runMeleeChaserBehavior(enemy, context) {
  const { clearPath, distToPlayer, directionX, directionY, flowDirection, angleToPlayer } = context;
  let moveX = 0;
  let moveY = 0;
  if (distToPlayer > enemy.attackRange * 0.9) {
    moveX = clearPath ? directionX : flowDirection.x;
    moveY = clearPath ? directionY : flowDirection.y;
  }
  if (
    enemy.attackState === "ready" &&
    clearPath &&
    distToPlayer <= enemy.attackRange + 0.14 &&
    enemy.attackTimer <= 0
  ) {
    startEnemyAttack(enemy, angleToPlayer);
  }
  return {
    moveX,
    moveY,
    desiredFacing: angleToPlayer,
    speedScale: 1,
    shielded: false,
  };
}

function runRangedStraferBehavior(enemy, context) {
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
    const strafeAngle = angleToPlayer + enemy.strafeDir * Math.PI / 2;
    moveX = Math.cos(strafeAngle) * 0.62;
    moveY = Math.sin(strafeAngle) * 0.62;
  }

  if (
    enemy.attackState === "ready" &&
    clearPath &&
    distToPlayer <= preferred + 0.65 &&
    enemy.attackTimer <= 0
  ) {
    startEnemyAttack(enemy, angleToPlayer);
  }

  return {
    moveX,
    moveY,
    desiredFacing: angleToPlayer,
    speedScale: 1,
    shielded: false,
  };
}

function runFlankerLungeBehavior(enemy, context) {
  const { clearPath, distToPlayer, directionX, directionY, flowDirection, angleToPlayer } = context;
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
    startEnemyAttack(enemy, angleToPlayer, "lunge");
  } else if (distToPlayer > enemy.attackRange * 0.86) {
    if (clearPath) {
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

  return {
    moveX,
    moveY,
    desiredFacing: angleToPlayer,
    speedScale: 1,
    shielded: false,
  };
}

function runSupportLinkBehavior(enemy, context) {
  const { clearPath, distToPlayer, directionX, directionY, angleToPlayer } = context;
  let moveX = 0;
  let moveY = 0;
  let desiredFacing = angleToPlayer;

  const nearestAlly = state.enemies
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
      const orbitAngle = allyAngle + enemy.strafeDir * Math.PI / 2;
      moveX = Math.cos(orbitAngle) * 0.52;
      moveY = Math.sin(orbitAngle) * 0.52;
    }
  } else if (distToPlayer > 2.3) {
    moveX = directionX * 0.44;
    moveY = directionY * 0.44;
    desiredFacing = angleToPlayer;
  }

  if (
    enemy.attackState === "ready" &&
    clearPath &&
    distToPlayer <= enemy.attackRange + 0.08 &&
    enemy.attackTimer <= 0
  ) {
    startEnemyAttack(enemy, angleToPlayer);
  }

  return {
    moveX,
    moveY,
    desiredFacing,
    speedScale: 1,
    shielded: false,
  };
}

function runShieldAdvancerBehavior(enemy, context) {
  const { clearPath, distToPlayer, directionX, directionY, flowDirection, angleToPlayer } = context;
  let moveX = 0;
  let moveY = 0;
  const shielded = enemy.attackState === "ready" && distToPlayer > enemy.attackRange * 0.94;

  if (
    enemy.attackState === "ready" &&
    clearPath &&
    distToPlayer <= enemy.attackRange + 0.18 &&
    enemy.attackTimer <= 0
  ) {
    startEnemyAttack(enemy, angleToPlayer);
  } else if (distToPlayer > enemy.attackRange * 0.9) {
    moveX = clearPath ? directionX : flowDirection.x;
    moveY = clearPath ? directionY : flowDirection.y;
  }

  return {
    moveX,
    moveY,
    desiredFacing: angleToPlayer,
    speedScale: shielded ? enemy.braceMoveScale : 1,
    shielded,
  };
}

function runHazardThrowerBehavior(enemy, context) {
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
    startEnemyAttack(enemy, angleToPlayer, "seed", {
      x: state.player.x,
      y: state.player.y,
    });
  } else if (!clearPath || distToPlayer > preferred + 0.75) {
    moveX = flowDirection.x || directionX;
    moveY = flowDirection.y || directionY;
  } else if (distToPlayer < preferred - 1.05) {
    moveX = -directionX;
    moveY = -directionY;
  } else if (enemy.attackState === "ready" || enemy.attackState === "recover") {
    const strafeAngle = angleToPlayer + enemy.strafeDir * Math.PI / 2;
    moveX = Math.cos(strafeAngle) * 0.58;
    moveY = Math.sin(strafeAngle) * 0.58;
  }

  return {
    moveX,
    moveY,
    desiredFacing: angleToPlayer,
    speedScale: 1,
    shielded: false,
  };
}

function runEnemyBehavior(enemy, context) {
  switch (enemy.behavior) {
    case "ranged_strafer":
      return runRangedStraferBehavior(enemy, context);
    case "flanker_lunge":
      return runFlankerLungeBehavior(enemy, context);
    case "support_link":
      return runSupportLinkBehavior(enemy, context);
    case "shield_advancer":
      return runShieldAdvancerBehavior(enemy, context);
    case "hazard_thrower":
      return runHazardThrowerBehavior(enemy, context);
    default:
      return runMeleeChaserBehavior(enemy, context);
  }
}

function updatePlayer(dt) {
  state.player.fireCooldown = Math.max(0, state.player.fireCooldown - dt);
  state.player.meleeCooldown = Math.max(0, state.player.meleeCooldown - dt);
  state.player.meleeSwingTimer = Math.max(0, state.player.meleeSwingTimer - dt);
  state.weaponSwapTimer = Math.max(0, state.weaponSwapTimer - dt);

  const move =
    (state.keys.has("KeyW") || state.keys.has("ArrowUp") ? 1 : 0) -
    (state.keys.has("KeyS") ? 1 : 0);
  const strafe =
    (state.keys.has("KeyD") ? 1 : 0) -
    (state.keys.has("KeyA") ? 1 : 0);
  const turn =
    (state.keys.has("KeyE") || state.keys.has("ArrowRight") ? 1 : 0) -
    (state.keys.has("KeyQ") || state.keys.has("ArrowLeft") ? 1 : 0);

  state.player.angle += state.mouseDelta * 0.0024 + turn * dt * 2.4;
  state.player.angle = normalizeAngle(state.player.angle);
  state.mouseDelta = 0;

  const forwardX = Math.cos(state.player.angle);
  const forwardY = Math.sin(state.player.angle);
  const rightX = Math.cos(state.player.angle + Math.PI / 2);
  const rightY = Math.sin(state.player.angle + Math.PI / 2);
  const dx = forwardX * move + rightX * strafe;
  const dy = forwardY * move + rightY * strafe;
  const magnitude = Math.hypot(dx, dy) || 1;
  const speed = state.player.moveSpeed * getPlayerHazardSlowMultiplier();
  const travelled = moveWithCollision(
    state.player,
    (dx / magnitude) * speed,
    (dy / magnitude) * speed,
    dt,
    PLAYER_RADIUS,
  );

  if (Math.hypot(dx, dy) > 0.01 && travelled > 0.004) {
    state.player.stepAccumulator += travelled;
    const stepThreshold = 0.8;
    if (state.player.stepAccumulator >= stepThreshold) {
      state.player.stepAccumulator %= stepThreshold;
      playSfx("footstep", {
        volumeScale: clamp(speed / BASE_PLAYER_STATS.moveSpeed, 0.7, 1.2) * 0.9,
        playbackRate: rand(0.94, 1.03),
      });
    }
  } else {
    state.player.stepAccumulator = Math.min(state.player.stepAccumulator, 0.18);
  }

  if (
    state.time - state.player.lastDamageAt > state.player.regenDelay &&
    state.player.health < state.player.maxHealth &&
    state.player.regenRate > 0
  ) {
    state.player.health = Math.min(
      state.player.maxHealth,
      state.player.health + state.player.regenRate * dt,
    );
  }
}

function updateEnemies(dt) {
  applyRelaySupportLinks();

  for (const enemy of state.enemies) {
    enemy.attackTimer -= dt;
    enemy.flash = Math.max(0, enemy.flash - dt);
    enemy.bob += dt * 2.2;
    enemy.rerouteCooldown = Math.max(0, enemy.rerouteCooldown - dt);

    const dx = state.player.x - enemy.x;
    const dy = state.player.y - enemy.y;
    const distToPlayer = Math.hypot(dx, dy);
    const directionX = dx / (distToPlayer || 1);
    const directionY = dy / (distToPlayer || 1);
    const angleToPlayer = Math.atan2(directionY, directionX);
    const clearPath = hasClearPath(enemy.x, enemy.y, state.player.x, state.player.y);
    const flowDirection = getFlowDirection(enemy.x, enemy.y);
    const slowMultiplier =
      enemy.slowUntil > state.time ? enemy.slowFactor || 0.85 : 1;

    if (enemy.attackState === "windup" || enemy.attackState === "burst_pause") {
      if (enemy.attackTimer <= 0) {
        resolveEnemyAttack(enemy, distToPlayer, clearPath);
      }
    } else if (enemy.attackState === "recover" && enemy.attackTimer <= 0) {
      enemy.attackState = "ready";
      enemy.attackKind = "standard";
      enemy.attackTimer = 0;
    }

    const behaviorState = runEnemyBehavior(enemy, {
      clearPath,
      distToPlayer,
      directionX,
      directionY,
      angleToPlayer,
      flowDirection,
    });

    enemy.shielded = behaviorState.shielded;
    enemy.braceStrength = lerp(enemy.braceStrength || 0, enemy.shielded ? 1 : 0, clamp(dt * 7, 0, 1));
    let moveX = behaviorState.moveX;
    let moveY = behaviorState.moveY;
    updateEnemyFacing(enemy, behaviorState.desiredFacing ?? angleToPlayer, dt);

    const phasing = isEnemyPhasing(enemy);
    const moveMagnitude = Math.hypot(moveX, moveY);
    if (moveMagnitude > 0.001) {
      const baseX = moveX / moveMagnitude;
      const baseY = moveY / moveMagnitude;
      const crowd = getCrowdSteering(enemy, baseX, baseY);
      const flankX = -baseY * enemy.routeBias;
      const flankY = baseX * enemy.routeBias;
      const avoidStrength = enemy.ranged ? 0.52 : 0.72;
      const flankStrength = Math.min(
        enemy.ranged ? 0.28 : 0.42,
        0.08 + crowd.strength * (enemy.ranged ? 0.14 : 0.26),
      );
      const jamBackoff =
        !enemy.ranged && enemy.blockedTime > 0.12 && !phasing
          ? Math.min(0.22, enemy.blockedTime * 0.8)
          : 0;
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
        ? enemy.ranged ? 0.08 : 0.58
        : enemy.attackState === "recover"
          ? enemy.ranged ? 0.84 : 0.9
          : 1;
    const movedDistance = moveWithCollision(
      enemy,
      moveX * enemy.speed * slowMultiplier * stateSpeedMultiplier * (enemy.supportSpeedScale || 1) * (behaviorState.speedScale || 1),
      moveY * enemy.speed * slowMultiplier * stateSpeedMultiplier * (enemy.supportSpeedScale || 1) * (behaviorState.speedScale || 1),
      dt,
      enemy.size,
    );

    if (moveMagnitude > 0.12 && movedDistance < 0.012) {
      enemy.blockedTime = Math.min(0.5, enemy.blockedTime + dt);
    } else {
      enemy.blockedTime = Math.max(0, enemy.blockedTime - dt * 1.6);
    }

    const trafficPressure = hasTrafficPressure(enemy);
    if (enemy.blockedTime > 0.12 && trafficPressure) {
      enemy.phaseUntil = Math.max(enemy.phaseUntil || 0, state.time + 0.72);
    }

    if (
      enemy.blockedTime > (state.enemies.length <= 3 ? 0.16 : 0.24) &&
      enemy.rerouteCooldown <= 0 &&
      trafficPressure
    ) {
      if (releaseEnemyTraffic(enemy, state.enemies.length <= 3 ? 7 : 6)) {
        continue;
      }
    }

    if (
      state.enemies.length <= 3 &&
      enemy.blockedTime > 0.34 &&
      trafficPressure &&
      forceAdvanceEnemy(enemy)
    ) {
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
  separateEnemies();
}

function updateHazards(dt) {
  for (const hazard of state.hazards) {
    hazard.life -= dt;
    hazard.tickTimer -= dt;
    const insideHazard = distance(hazard.x, hazard.y, state.player.x, state.player.y) <= hazard.radius;
    if (insideHazard && hazard.tickTimer <= 0) {
      damagePlayer(hazard.damage, hazard);
      hazard.tickTimer = hazard.tickInterval;
      createBurst(state.player.x, state.player.y, hazard.color, 4);
    }
  }
  state.hazards = state.hazards.filter((hazard) => hazard.life > 0);
}

function updateProjectiles(dt) {
  for (const projectile of state.projectiles) {
    projectile.life -= dt;
    projectile.x += projectile.vx * dt;
    projectile.y += projectile.vy * dt;

    if (isWallAt(projectile.x, projectile.y)) {
      projectile.life = 0;
      createBurst(projectile.x, projectile.y, projectile.color, 4);
      continue;
    }

    if (
      distance(projectile.x, projectile.y, state.player.x, state.player.y) <
      PLAYER_RADIUS + projectile.radius
    ) {
      damagePlayer(projectile.damage, projectile);
      projectile.life = 0;
      createBurst(projectile.x, projectile.y, projectile.color, 4);
    }
  }

  state.projectiles = state.projectiles.filter((projectile) => projectile.life > 0);
}

function updatePickups(dt) {
  for (const pickup of state.pickups) {
    pickup.bob += dt * 2.4;
    if (distance(pickup.x, pickup.y, state.player.x, state.player.y) < 0.68) {
      collectPickup(pickup);
      pickup.collected = true;
    }
  }
  state.pickups = state.pickups.filter((pickup) => !pickup.collected);
}

function updateParticles(dt) {
  for (const particle of state.particles) {
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
  }
  state.particles = state.particles.filter((particle) => particle.life > 0);
}

function updateDamageNumbers(dt) {
  for (const number of state.damageNumbers) {
    number.life -= dt;
  }
  state.damageNumbers = state.damageNumbers.filter((number) => number.life > 0);
}

function updateShotFeedback(dt) {
  for (const trace of state.shotTraces) {
    trace.life -= dt;
  }
  state.shotTraces = state.shotTraces.filter((trace) => trace.life > 0);
  for (const indicator of state.damageIndicators) {
    indicator.life -= dt;
  }
  state.damageIndicators = state.damageIndicators.filter((indicator) => indicator.life > 0);
  state.hitConfirmTimer = Math.max(0, state.hitConfirmTimer - dt * 1.8);
  state.recoilKick = Math.max(0, state.recoilKick - dt * 72);
  state.recoilTilt = lerp(state.recoilTilt, 0, clamp(dt * 10, 0, 1));
}

function updateWaveState(dt) {
  if (state.enemies.length === 0 && state.running && !state.awaitingBuffPick) {
    state.waveDelay += dt;
    if (state.waveDelay > 1.15) {
      state.waveDelay = 0;
      openIntermission();
    }
  } else {
    state.waveDelay = 0;
  }

  if (state.bannerTimer > 0) {
    state.bannerTimer -= dt;
    if (state.bannerTimer <= 0) {
      banner.classList.add("hidden");
    }
  }

  state.screenShake = Math.max(0, state.screenShake - dt * 1.2);
  state.hitFlash = Math.max(0, state.hitFlash - dt * 1.8);
  state.muzzleFlash = Math.max(0, state.muzzleFlash - dt * 4.5);
}

function updateHud() {
  waveLabel.textContent = state.wave;
  enemyLabel.textContent = state.enemies.length;
  scoreLabel.textContent = state.score;
  bestLabel.textContent = Math.max(state.bestScore, state.score);
  weaponReadout.innerHTML = getWeaponHudMarkup();
  const healthPercent = clamp(state.player.health / state.player.maxHealth, 0, 1);
  healthValue.textContent = `${Math.ceil(state.player.health)} / ${state.player.maxHealth}`;
  healthFill.style.width = `${healthPercent * 100}%`;

  const regenElapsed = state.time - state.player.lastDamageAt;
  const regenDelay = Math.max(state.player.regenDelay, 0.01);
  const regenPercent = clamp(regenElapsed / regenDelay, 0, 1);
  regenFill.style.width = `${regenPercent * 100}%`;
  regenValue.textContent = state.player.regenRate <= 0
    ? "Disabled"
    : regenElapsed > regenDelay
      ? "Regenerating"
      : `${(regenDelay - regenElapsed).toFixed(1)}s`;

  const slottedBuffs = RUN_BUFF_LANES.map((lane) => {
    const slotEntry = state.runBuffs[lane];
    if (!slotEntry) {
      return `<div class="powerup-chip">
        <span>${RUN_BUFF_LANE_LABELS[lane]}</span>
        <span>Open</span>
      </div>`;
    }
    const buff = getRunBuff(slotEntry.id);
    return `<div class="powerup-chip" style="border-color:${buff.color}; box-shadow: inset 0 0 0 1px ${buff.color}33;">
      <span>${RUN_BUFF_LANE_LABELS[lane]}</span>
      <span>${buff.label} // ${formatPercent(getRunBuffOutputScale(lane, buff, slotEntry) * 100)}</span>
    </div>`;
  }).join("");

  const timedBuffs = state.activePowerups
    .sort((a, b) => a.expiresAt - b.expiresAt)
    .map((buff) => {
      const remaining = Math.max(0, buff.expiresAt - state.time).toFixed(1);
      return `<div class="powerup-chip" style="border-color:${buff.color}; box-shadow: inset 0 0 0 1px ${buff.color}33;">
        <span>${buff.label}</span>
        <span>${remaining}s</span>
      </div>`;
    })
    .join("");

  if (!timedBuffs) {
    powerupsNode.innerHTML = `${slottedBuffs}<p class="empty-copy">No field tools.</p>`;
  } else {
    powerupsNode.innerHTML = `${slottedBuffs}${timedBuffs}`;
  }
}

function castRay(angle) {
  const rayDirX = Math.cos(angle);
  const rayDirY = Math.sin(angle);

  let mapX = Math.floor(state.player.x);
  let mapY = Math.floor(state.player.y);

  const deltaDistX = Math.abs(1 / (rayDirX || 0.00001));
  const deltaDistY = Math.abs(1 / (rayDirY || 0.00001));

  let stepX = 1;
  let stepY = 1;
  let sideDistX;
  let sideDistY;

  if (rayDirX < 0) {
    stepX = -1;
    sideDistX = (state.player.x - mapX) * deltaDistX;
  } else {
    sideDistX = (mapX + 1 - state.player.x) * deltaDistX;
  }

  if (rayDirY < 0) {
    stepY = -1;
    sideDistY = (state.player.y - mapY) * deltaDistY;
  } else {
    sideDistY = (mapY + 1 - state.player.y) * deltaDistY;
  }

  let side = 0;
  let hit = false;

  while (!hit) {
    if (sideDistX < sideDistY) {
      sideDistX += deltaDistX;
      mapX += stepX;
      side = 0;
    } else {
      sideDistY += deltaDistY;
      mapY += stepY;
      side = 1;
    }

    if (!isInsideMap(mapX, mapY) || state.map[mapY][mapX] === 0) {
      hit = true;
    }
  }

  let distanceToWall;
  if (side === 0) {
    distanceToWall = (mapX - state.player.x + (1 - stepX) / 2) / (rayDirX || 0.00001);
  } else {
    distanceToWall = (mapY - state.player.y + (1 - stepY) / 2) / (rayDirY || 0.00001);
  }

  distanceToWall = clamp(distanceToWall, 0.0001, MAX_VIEW_DISTANCE);

  let hitOffset;
  if (side === 0) {
    hitOffset = state.player.y + distanceToWall * rayDirY;
  } else {
    hitOffset = state.player.x + distanceToWall * rayDirX;
  }

  return {
    distance: distanceToWall,
    side,
    offset: hitOffset - Math.floor(hitOffset),
    hitCellX: mapX,
    hitCellY: mapY,
    hitX: state.player.x + distanceToWall * rayDirX,
    hitY: state.player.y + distanceToWall * rayDirY,
  };
}

function renderBackground(viewBob) {
  const ceiling = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT / 2);
  ceiling.addColorStop(0, "#37253a");
  ceiling.addColorStop(1, "#11111d");
  ctx.fillStyle = ceiling;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT / 2 + viewBob);

  const floor = ctx.createLinearGradient(0, VIEW_HEIGHT / 2, 0, VIEW_HEIGHT);
  floor.addColorStop(0, "#2b1614");
  floor.addColorStop(1, "#080c13");
  ctx.fillStyle = floor;
  ctx.fillRect(0, VIEW_HEIGHT / 2 + viewBob, VIEW_WIDTH, VIEW_HEIGHT / 2);
}

function renderWalls(viewBob) {
  for (let rayIndex = 0; rayIndex < NUM_RAYS; rayIndex += 1) {
    const rayAngle = state.player.angle - HALF_FOV + (rayIndex / NUM_RAYS) * FOV;
    const ray = castRay(rayAngle);
    const correctedDistance = ray.distance * Math.cos(rayAngle - state.player.angle);
    state.rayDepths[rayIndex] = correctedDistance;

    const wallHeight = Math.min(
      VIEW_HEIGHT * 1.45,
      (PROJECTION_PLANE * 1.05) / correctedDistance,
    );
    const wallTop = VIEW_HEIGHT / 2 - wallHeight / 2 + viewBob;
    const shade = clamp(1 - correctedDistance / MAX_VIEW_DISTANCE, 0.12, 1);
    const brightness = ray.side === 0 ? 0.95 : 0.72;
    const secretGate = isHiddenSecretGate(ray.hitCellX, ray.hitCellY);
    const wallColor = secretGate
      ? {
          r: Math.floor(116 * shade * brightness),
          g: Math.floor(214 * shade * brightness),
          b: Math.floor(122 * shade * brightness),
        }
      : {
          r: Math.floor(255 * shade * brightness),
          g: Math.floor(140 * shade * brightness),
          b: Math.floor(88 * shade * brightness),
        };

    ctx.fillStyle = `rgba(${wallColor.r}, ${wallColor.g}, ${wallColor.b}, 1)`;
    ctx.fillRect(rayIndex * RAY_WIDTH, wallTop, RAY_WIDTH + 1, wallHeight);

    ctx.fillStyle = secretGate
      ? `rgba(210,255,222,${0.08 + ray.offset * 0.14})`
      : `rgba(255,255,255,${0.04 + ray.offset * 0.1})`;
    ctx.fillRect(rayIndex * RAY_WIDTH, wallTop, RAY_WIDTH + 1, 4);
  }
}

function projectSprite(worldX, worldY, size) {
  const dx = worldX - state.player.x;
  const dy = worldY - state.player.y;
  const distanceToSprite = Math.hypot(dx, dy);
  const angleToSprite = normalizeAngle(Math.atan2(dy, dx) - state.player.angle);

  if (Math.abs(angleToSprite) > HALF_FOV + 0.35) {
    return null;
  }

  const correctedDistance = distanceToSprite * Math.cos(angleToSprite);
  const screenX = VIEW_WIDTH / 2 + Math.tan(angleToSprite) * PROJECTION_PLANE;
  const projectedSize = (PROJECTION_PLANE * size) / correctedDistance;
  const rayIndex = clamp(Math.floor(screenX / RAY_WIDTH), 0, NUM_RAYS - 1);

  if (correctedDistance > state.rayDepths[rayIndex] + 0.1) {
    return null;
  }

  return {
    x: screenX,
    y: VIEW_HEIGHT / 2,
    size: projectedSize,
    distance: correctedDistance,
  };
}

function renderEntities(viewBob) {
  const sprites = [];

  for (const hazard of state.hazards) {
    const projection = projectSprite(hazard.x, hazard.y, hazard.radius * 1.5);
    if (projection) {
      sprites.push({ kind: "hazard", projection, data: hazard });
    }
  }

  for (const enemy of state.enemies) {
    const projection = projectSprite(enemy.x, enemy.y, 0.9 + enemy.size);
    if (projection) {
      sprites.push({ kind: "enemy", projection, data: enemy });
    }
  }

  for (const pickup of state.pickups) {
    const projection = projectSprite(
      pickup.x,
      pickup.y,
      0.38 + Math.sin(pickup.bob) * 0.02,
    );
    if (projection) {
      sprites.push({ kind: "pickup", projection, data: pickup });
    }
  }

  for (const projectile of state.projectiles) {
    const projection = projectSprite(projectile.x, projectile.y, 0.2);
    if (projection) {
      sprites.push({ kind: "projectile", projection, data: projectile });
    }
  }

  sprites.sort((a, b) => b.projection.distance - a.projection.distance);

  if (state.relayLinks.length) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.lineCap = "round";
    for (const link of state.relayLinks) {
      const fromProjection = projectSprite(link.from.x, link.from.y, 0.9 + link.from.size);
      const toProjection = projectSprite(link.to.x, link.to.y, 0.9 + link.to.size);
      if (!fromProjection || !toProjection) {
        continue;
      }
      ctx.strokeStyle = `${link.color}88`;
      ctx.lineWidth = 2.4;
      ctx.shadowBlur = 14;
      ctx.shadowColor = link.color;
      ctx.beginPath();
      ctx.moveTo(fromProjection.x, fromProjection.y + viewBob - fromProjection.size * 0.12);
      ctx.lineTo(toProjection.x, toProjection.y + viewBob - toProjection.size * 0.12);
      ctx.stroke();
    }
    ctx.restore();
  }

  for (const sprite of sprites) {
    const { projection } = sprite;
    const x = projection.x;
    const size = projection.size;
    const y = projection.y + viewBob;

    if (sprite.kind === "hazard") {
      const hazard = sprite.data;
      const hazardPulse = 0.72 + Math.sin(state.time * 8 + hazard.life * 2.8) * 0.1;
      ctx.save();
      ctx.translate(x, y + size * 0.3);
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = clamp(hazard.life / Math.max(hazard.maxLife, 0.001), 0.2, 0.9);
      ctx.fillStyle = `${hazard.color}33`;
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.38 * hazardPulse, size * 0.12 * hazardPulse, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hazard.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.42 * hazardPulse, size * 0.14 * hazardPulse, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (sprite.kind === "enemy") {
      const enemy = sprite.data;
      const telegraphDuration = getEnemyTelegraphDuration(enemy);
      const telegraphProgress =
        enemy.attackState === "windup"
          ? 1 - clamp(enemy.attackTimer / Math.max(telegraphDuration, 0.001), 0, 1)
          : enemy.attackState === "burst_pause"
            ? 1
            : 0;
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = 0.95;
      if (telegraphProgress > 0) {
        const telegraphColor =
          enemy.attackKind === "lunge"
            ? "#8effc8"
            : enemy.attackKind === "seed"
              ? "#ff9ec2"
              : enemy.isElite
                ? enemy.eliteAccent
                : "rgba(255,255,255,0.85)";
        ctx.strokeStyle = telegraphColor;
        ctx.lineWidth = 2.4;
        ctx.globalAlpha = 0.5 + telegraphProgress * 0.35;
        ctx.beginPath();
        ctx.ellipse(0, size * 0.05, size * (0.2 + telegraphProgress * 0.2), size * 0.1, 0, 0, Math.PI * 2);
        ctx.stroke();
        if (enemy.attackKind === "lunge") {
          ctx.beginPath();
          ctx.moveTo(0, size * 0.14);
          ctx.lineTo(0, size * (0.34 + telegraphProgress * 0.18));
          ctx.stroke();
        }
        ctx.globalAlpha = 0.95;
      }

      ctx.fillStyle = enemy.color;
      ctx.shadowBlur = enemy.flash > 0 ? 22 : enemy.isElite ? 18 : 12;
      ctx.shadowColor = enemy.isElite ? enemy.eliteAccent : enemy.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.32, size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();

      if (enemy.isElite) {
        ctx.strokeStyle = enemy.eliteAccent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, size * 0.38, size * 0.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = "#0d1020";
      ctx.beginPath();
      ctx.ellipse(0, size * 0.05, size * 0.16, size * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = enemy.flash > 0 ? "#ffffff" : enemy.isElite ? enemy.eliteAccent : "#fef7c4";
      ctx.fillRect(-size * 0.14, -size * 0.08, size * 0.28, size * 0.05);

      if (enemy.behavior === "support_link") {
        ctx.strokeStyle = enemy.isElite ? enemy.eliteAccent : "#ffdca8";
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(0, -size * 0.04, size * 0.18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 0.95;
      }

      if (enemy.type === "bulwark" && enemy.braceStrength > 0.05) {
        ctx.fillStyle = `rgba(152, 216, 255, ${0.12 + enemy.braceStrength * 0.2})`;
        ctx.strokeStyle = `rgba(190, 236, 255, ${0.44 + enemy.braceStrength * 0.36})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-size * 0.24, -size * 0.2, size * 0.48, size * 0.34, size * 0.09);
        ctx.fill();
        ctx.stroke();
      }

      if (enemy.markedIntensity > 0 && enemy.isElite) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.45 + enemy.markedIntensity * 0.55;
        ctx.beginPath();
        ctx.moveTo(0, -size * 0.62);
        ctx.lineTo(size * 0.08, -size * 0.48);
        ctx.lineTo(0, -size * 0.34);
        ctx.lineTo(-size * 0.08, -size * 0.48);
        ctx.closePath();
        ctx.stroke();
        ctx.globalAlpha = 0.95;
      }
      ctx.restore();

      if (enemy.behavior === "hazard_thrower" && enemy.attackState === "windup" && enemy.attackKind === "seed") {
        const reticle = projectSprite(enemy.attackTargetX, enemy.attackTargetY, 0.18);
        if (reticle) {
          const pulse = 0.85 + telegraphProgress * 0.4;
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          ctx.strokeStyle = enemy.isElite ? enemy.eliteAccent : "#ff9ec2";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.ellipse(
            reticle.x,
            reticle.y + viewBob + reticle.size * 0.16,
            reticle.size * 0.22 * pulse,
            reticle.size * 0.07 * pulse,
            0,
            0,
            Math.PI * 2,
          );
          ctx.stroke();
          ctx.restore();
        }
      }
    } else if (sprite.kind === "pickup") {
      const pickup = sprite.data;
      const definition = POWERUP_DEFS[pickup.type];
      ctx.save();
      ctx.translate(x, y + Math.sin(pickup.bob) * size * 0.12);
      ctx.rotate(pickup.bob * 0.6);
      ctx.fillStyle = definition.color;
      ctx.shadowBlur = 18;
      ctx.shadowColor = definition.color;
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.3);
      ctx.lineTo(size * 0.24, 0);
      ctx.lineTo(0, size * 0.3);
      ctx.lineTo(-size * 0.24, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      const projectile = sprite.data;
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = projectile.color;
      ctx.shadowBlur = 18;
      ctx.shadowColor = projectile.color;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

function renderParticles(viewBob) {
  for (const particle of state.particles) {
    const projection = projectSprite(particle.x, particle.y, 0.08);
    if (!projection) {
      continue;
    }
    ctx.save();
    ctx.globalAlpha = clamp(particle.life / 0.35, 0, 1);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(projection.x, projection.y + viewBob, projection.size * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function renderDamageNumbers(viewBob) {
  if (state.damageNumbers.length === 0) {
    return;
  }

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (const number of state.damageNumbers) {
    const projection = projectSprite(number.x, number.y, 0.26);
    if (!projection) {
      continue;
    }
    const progress = 1 - number.life / number.maxLife;
    const alpha = clamp(1 - progress * 0.92, 0, 1);
    const rise = number.rise * progress;
    const drawX = projection.x + number.driftX * projection.size * 8;
    const drawY = projection.y + viewBob - projection.size * 0.8 - rise;
    const fontSize = Math.max(10, Math.min(18, projection.size * (number.kill ? 0.3 : 0.25)));

    ctx.font = `600 ${fontSize}px "SF Mono", "Menlo", "Monaco", "Consolas", monospace`;
    ctx.lineWidth = Math.max(1, fontSize * 0.06);
    ctx.strokeStyle = `rgba(9, 12, 18, ${alpha * 0.72})`;
    ctx.fillStyle = number.kill
      ? `rgba(255, 181, 99, ${alpha})`
      : `rgba(${parseInt(number.color.slice(1, 3), 16)}, ${parseInt(number.color.slice(3, 5), 16)}, ${parseInt(number.color.slice(5, 7), 16)}, ${alpha})`;
    const text = `${number.amount}`;
    ctx.strokeText(text, drawX, drawY);
    ctx.fillText(text, drawX, drawY);
  }

  ctx.restore();
}

function renderWeapon(viewBob) {
  const weapon = getCurrentWeapon();
  const recoil = state.muzzleFlash * 48 + state.recoilKick * (weapon.id === "shotgun" ? 1.22 : 0.42);
  const sway = Math.sin(state.time * 7) * 8;
  const swingProgress =
    state.player.meleeSwingTimer > 0
      ? 1 - state.player.meleeSwingTimer / MELEE_SWING_DURATION
      : 0;
  const swingArc = Math.sin(swingProgress * Math.PI);
  const swapDrop = clamp(
    state.weaponSwapTimer / Math.max(getCurrentWeapon().swapTime || 0.22, 0.001),
    0,
    1,
  ) * 56;
  const baseY = VIEW_HEIGHT - 46 + viewBob + recoil - swingArc * 26 + swapDrop;
  const centerX = VIEW_WIDTH / 2 + sway + swingArc * 54;

  ctx.save();
  ctx.translate(centerX, baseY);
  ctx.rotate(swingArc * 0.48 + state.recoilTilt);
  if (weapon.id === "shotgun") {
    ctx.fillStyle = "#141826";
    ctx.beginPath();
    ctx.moveTo(-94, 40);
    ctx.lineTo(-54, -18);
    ctx.lineTo(40, -20);
    ctx.lineTo(92, 40);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = ARMAMENT_FAMILY.accent;
    ctx.fillRect(-22, -24, 44, 24);
    ctx.fillStyle = "#d9deec";
    ctx.fillRect(-18, -58, 16, 34);
    ctx.fillRect(2, -58, 16, 34);
    ctx.fillStyle = "#2a3142";
    ctx.fillRect(-12, -72, 28, 14);
  } else {
    ctx.fillStyle = "#171d29";
    ctx.beginPath();
    ctx.moveTo(-82, 40);
    ctx.lineTo(-30, -32);
    ctx.lineTo(34, -26);
    ctx.lineTo(78, 40);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#ff8c42";
    ctx.fillRect(-18, -34, 36, 28);
    ctx.fillStyle = "#292f3f";
    ctx.fillRect(-10, -58, 20, 24);
  }
  ctx.restore();

  if (state.muzzleFlash > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle =
      weapon.id === "shotgun"
        ? `rgba(255, 140, 190, ${state.muzzleFlash * 1.5})`
        : `rgba(255, 228, 170, ${state.muzzleFlash * 1.8})`;
    ctx.beginPath();
    ctx.moveTo(centerX, baseY - (weapon.id === "shotgun" ? 92 : 78));
    ctx.lineTo(centerX - (weapon.id === "shotgun" ? 36 : 28), baseY - 32);
    ctx.lineTo(centerX + (weapon.id === "shotgun" ? 36 : 28), baseY - 32);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  if (swingArc > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = swingArc * 0.72;
    ctx.strokeStyle = "#ffdca8";
    ctx.lineWidth = 14 + swingArc * 10;
    ctx.lineCap = "round";
    ctx.shadowBlur = 28;
    ctx.shadowColor = "rgba(255, 220, 168, 0.7)";
    ctx.beginPath();
    ctx.arc(
      centerX + 14,
      baseY - 120,
      108,
      -1.18 + swingProgress * 0.24,
      -0.16 + swingProgress * 0.44,
    );
    ctx.stroke();
    ctx.restore();
  }
}

function renderShotTraces(viewBob) {
  if (state.shotTraces.length === 0) {
    return;
  }

  const startX = VIEW_WIDTH / 2 + Math.sin(state.time * 13) * 5;
  const startY = VIEW_HEIGHT - 112 + viewBob;

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (const trace of state.shotTraces) {
    const alpha = clamp(trace.life / trace.maxLife, 0, 1);
    const outerWidth = Math.max(trace.width * 0.88, trace.width * (0.54 + alpha * 0.52));
    const coreWidth = Math.max(trace.width * 0.52, trace.width * (0.3 + alpha * 0.5));
    ctx.lineCap = "round";
    ctx.shadowBlur = 14 + outerWidth * 0.6;
    ctx.shadowColor = `rgba(255, 230, 176, ${alpha * 0.34})`;
    ctx.strokeStyle = `rgba(255, 224, 170, ${alpha * 0.34})`;
    ctx.lineWidth = outerWidth;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(trace.x, trace.y);
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = `rgba(255, 244, 218, ${alpha * 0.92})`;
    ctx.lineWidth = coreWidth;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(trace.x, trace.y);
    ctx.stroke();

    const impactColor = trace.hit ? trace.impactColor || "#ffffff" : "#ffb563";
    ctx.globalAlpha = alpha * (trace.hit ? 0.95 : 0.78);
    ctx.fillStyle = impactColor;
    ctx.beginPath();
    ctx.arc(trace.x, trace.y, 4 + alpha * 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function renderCrosshair() {
  const pulse = state.muzzleFlash * 18 + state.recoilKick * 0.26;
  ctx.save();
  ctx.translate(VIEW_WIDTH / 2, VIEW_HEIGHT / 2);
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14 - pulse, 0);
  ctx.lineTo(-4, 0);
  ctx.moveTo(4, 0);
  ctx.lineTo(14 + pulse, 0);
  ctx.moveTo(0, -14 - pulse);
  ctx.lineTo(0, -4);
  ctx.moveTo(0, 4);
  ctx.lineTo(0, 14 + pulse);
  ctx.stroke();

  if (state.hitConfirmTimer > 0) {
    const confirmAlpha = clamp(state.hitConfirmTimer / 0.2, 0, 1);
    ctx.strokeStyle = state.hitConfirmColor;
    ctx.lineWidth = 2.5;
    ctx.globalAlpha = confirmAlpha;
    ctx.beginPath();
    ctx.moveTo(-12, -12);
    ctx.lineTo(-4, -4);
    ctx.moveTo(12, -12);
    ctx.lineTo(4, -4);
    ctx.moveTo(-12, 12);
    ctx.lineTo(-4, 4);
    ctx.moveTo(12, 12);
    ctx.lineTo(4, 4);
    ctx.stroke();
  }
  ctx.restore();
}

function renderMinimap() {
  const cellSize = clamp(170 / Math.max(state.mapWidth, state.mapHeight, 1), 4, 6);
  const mapWidth = state.mapWidth * cellSize;
  const mapHeight = state.mapHeight * cellSize;
  const originX = VIEW_WIDTH - mapWidth - 18;
  const originY = 18;

  ctx.save();
  ctx.globalAlpha = 0.88;
  ctx.fillStyle = "rgba(6, 10, 18, 0.74)";
  ctx.fillRect(originX - 8, originY - 8, mapWidth + 16, mapHeight + 16);

  for (let y = 0; y < state.mapHeight; y += 1) {
    for (let x = 0; x < state.mapWidth; x += 1) {
      ctx.fillStyle = state.map[y][x] === 1 ? "rgba(141,255,216,0.1)" : "rgba(255,140,66,0.16)";
      ctx.fillRect(originX + x * cellSize, originY + y * cellSize, cellSize - 1, cellSize - 1);
    }
  }

  for (const pickup of state.pickups) {
    ctx.fillStyle = POWERUP_DEFS[pickup.type].color;
    ctx.beginPath();
    ctx.arc(
      originX + pickup.x * cellSize,
      originY + pickup.y * cellSize,
      2.2,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  for (const hazard of state.hazards) {
    ctx.fillStyle = `${hazard.color}44`;
    ctx.beginPath();
    ctx.arc(
      originX + hazard.x * cellSize,
      originY + hazard.y * cellSize,
      Math.max(2.6, hazard.radius * cellSize * 0.9),
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.strokeStyle = hazard.color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(
      originX + hazard.x * cellSize,
      originY + hazard.y * cellSize,
      Math.max(3.2, hazard.radius * cellSize),
      0,
      Math.PI * 2,
    );
    ctx.stroke();
  }

  for (const enemy of state.enemies) {
    ctx.fillStyle = enemy.color;
    ctx.beginPath();
    ctx.arc(
      originX + enemy.x * cellSize,
      originY + enemy.y * cellSize,
      enemy.isElite ? 3.1 : 2.4,
      0,
      Math.PI * 2,
    );
    ctx.fill();

    if (enemy.isElite || enemy.attackState === "windup" || enemy.markedIntensity > 0) {
      ctx.strokeStyle = enemy.isElite ? enemy.eliteAccent : "#ffffff";
      ctx.lineWidth = 1.4;
      ctx.globalAlpha = enemy.markedIntensity > 0 ? 0.55 + enemy.markedIntensity * 0.35 : 0.9;
      ctx.beginPath();
      ctx.arc(
        originX + enemy.x * cellSize,
        originY + enemy.y * cellSize,
        enemy.markedIntensity > 0 || enemy.isElite ? 4.1 + enemy.markedIntensity * 1.4 : 3.4,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
      ctx.globalAlpha = 0.88;
    }
  }

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(
    originX + state.player.x * cellSize,
    originY + state.player.y * cellSize,
    3.2,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(originX + state.player.x * cellSize, originY + state.player.y * cellSize);
  ctx.lineTo(
    originX + (state.player.x + Math.cos(state.player.angle) * 1.3) * cellSize,
    originY + (state.player.y + Math.sin(state.player.angle) * 1.3) * cellSize,
  );
  ctx.stroke();
  ctx.restore();
}

function renderDamageIndicators() {
  if (state.damageIndicators.length === 0) {
    return;
  }
  const edgeStrength = {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  };

  for (const indicator of state.damageIndicators) {
    const progress = 1 - indicator.life / indicator.maxLife;
    const alpha = Math.sin(progress * Math.PI) * 1.08;
    const relativeAngle = normalizeAngle(indicator.worldAngle - state.player.angle);
    const horizontal = Math.sin(relativeAngle);
    const vertical = -Math.cos(relativeAngle);

    edgeStrength.top = Math.min(1, edgeStrength.top + Math.max(0, -vertical) * alpha);
    edgeStrength.bottom = Math.min(1, edgeStrength.bottom + Math.max(0, vertical) * alpha);
    edgeStrength.left = Math.min(1, edgeStrength.left + Math.max(0, -horizontal) * alpha);
    edgeStrength.right = Math.min(1, edgeStrength.right + Math.max(0, horizontal) * alpha);
  }

  const verticalDepth = VIEW_HEIGHT * 0.4;
  const horizontalDepth = VIEW_WIDTH * 0.3;

  const drawVerticalEdge = (edge, strength) => {
    if (strength <= 0.01) {
      return;
    }
    const alpha = strength * 0.94;
    const gradient = edge === "top"
      ? ctx.createLinearGradient(0, 0, 0, verticalDepth)
      : ctx.createLinearGradient(0, VIEW_HEIGHT, 0, VIEW_HEIGHT - verticalDepth);
    gradient.addColorStop(0, `rgba(255, 40, 40, ${alpha})`);
    gradient.addColorStop(0.32, `rgba(255, 48, 48, ${alpha * 0.58})`);
    gradient.addColorStop(0.72, `rgba(255, 72, 72, ${alpha * 0.18})`);
    gradient.addColorStop(1, "rgba(255, 90, 90, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, edge === "top" ? 0 : VIEW_HEIGHT - verticalDepth, VIEW_WIDTH, verticalDepth);
  };

  const drawHorizontalEdge = (edge, strength) => {
    if (strength <= 0.01) {
      return;
    }
    const alpha = strength * 0.88;
    const gradient = edge === "left"
      ? ctx.createLinearGradient(0, 0, horizontalDepth, 0)
      : ctx.createLinearGradient(VIEW_WIDTH, 0, VIEW_WIDTH - horizontalDepth, 0);
    gradient.addColorStop(0, `rgba(255, 40, 40, ${alpha})`);
    gradient.addColorStop(0.34, `rgba(255, 52, 52, ${alpha * 0.54})`);
    gradient.addColorStop(0.72, `rgba(255, 72, 72, ${alpha * 0.16})`);
    gradient.addColorStop(1, "rgba(255, 96, 96, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(edge === "left" ? 0 : VIEW_WIDTH - horizontalDepth, 0, horizontalDepth, VIEW_HEIGHT);
  };

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  drawVerticalEdge("top", edgeStrength.top);
  drawVerticalEdge("bottom", edgeStrength.bottom);
  drawHorizontalEdge("left", edgeStrength.left);
  drawHorizontalEdge("right", edgeStrength.right);
  ctx.restore();
}

function render() {
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const viewBob =
    Math.sin(state.time * 8) * 2.5 +
    (Math.random() - 0.5) * state.screenShake * 28 +
    state.recoilKick;

  renderBackground(viewBob);
  if (state.map.length) {
    renderWalls(viewBob);
    renderEntities(viewBob);
    renderParticles(viewBob);
    renderDamageNumbers(viewBob);
    renderWeapon(viewBob);
    renderShotTraces(viewBob);
    renderCrosshair();
    renderMinimap();
    renderDamageIndicators();
  }

  if (state.hitFlash > 0) {
    ctx.fillStyle = `rgba(255, 98, 98, ${state.hitFlash * 0.12})`;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  }
}

function update(dt) {
  state.time += dt;
  applyPowerups();
  updatePlayer(dt);
  if (state.flowTimer <= 0) {
    rebuildFlowField();
  } else {
    state.flowTimer -= dt;
  }
  updateEnemies(dt);
  updateHazards(dt);
  updateProjectiles(dt);
  updatePickups(dt);
  updateParticles(dt);
  updateDamageNumbers(dt);
  updateShotFeedback(dt);
  updateWaveState(dt);
  updateHud();
}

function frame(timestamp) {
  if (!state.lastTime) {
    state.lastTime = timestamp;
  }
  const dt = Math.min((timestamp - state.lastTime) / 1000, 0.033);
  state.lastTime = timestamp;

  updateAudio(dt);

  if (state.running && !state.paused) {
    update(dt);
  } else {
    updateHud();
  }

  render();
  requestAnimationFrame(frame);
}

function handleKeyDown(event) {
  processCheatKey(event);

  if (event.code === "Space" || event.code === "Tab") {
    event.preventDefault();
  }

  if (event.code === "KeyP" && state.running && !state.gameOver) {
    if (state.paused) {
      resumeRun();
    } else {
      pauseRun();
    }
    return;
  }

  if (event.code === "Escape") {
    if (!state.running && (state.overlayMode === "foundry" || state.overlayMode === "wiki" || state.overlayMode === "controls")) {
      showOverlay("start");
      return;
    }
    if (state.paused) {
      resumeRun();
      return;
    }
    if (state.running && !state.gameOver && !state.pointerLocked) {
      pauseRun();
      return;
    }
  }

  if (state.paused && event.code === "Enter") {
    resumeRun();
    return;
  }

  if (!state.running && event.code === "Enter") {
    beginRun();
    return;
  }

  if (!state.running || state.paused) {
    return;
  }

  if (event.code === "Digit1") {
    switchWeapon("rifle");
    return;
  }

  if (event.code === "Digit2") {
    switchWeapon("shotgun");
    return;
  }

  if (event.code === "Tab") {
    cycleWeapons(1);
    return;
  }

  if (event.code === "Space") {
    if (!event.repeat) {
      fireActiveWeapon();
    }
    return;
  }

  if (event.code === "KeyF") {
    performMelee();
    return;
  }

  state.keys.add(event.code);
}

function handleKeyUp(event) {
  state.keys.delete(event.code);
}

function handleUiHover(event) {
  const target = event.target.closest(UI_HOVER_SELECTOR);
  if (!target || target.matches(":disabled")) {
    audioState.lastHoverTarget = null;
    return;
  }
  if (target === audioState.lastHoverTarget) {
    return;
  }
  audioState.lastHoverTarget = target;
  const now = performance.now();
  if (now - audioState.lastHoverAt < 45) {
    return;
  }
  audioState.lastHoverAt = now;
  playSfx("uiHover");
}

for (const button of [primaryButton, secondaryButton, tertiaryButton, quaternaryButton, quinaryButton]) {
  button.addEventListener("click", () => {
    playSfx("moduleSelect", { volumeScale: 0.55 });
    handleOverlayAction(button.dataset.action);
  });
}

for (const tab of [foundryTab, archiveTab, controlsTab]) {
  tab.addEventListener("click", () => {
    playSfx("moduleSelect", { volumeScale: 0.45 });
    handleOverlayAction(tab.dataset.overlayAction);
  });
}

shopList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-upgrade-id]");
  if (!button) {
    return;
  }
  purchaseUpgrade(button.dataset.upgradeId);
});

buffOffersNode.addEventListener("click", (event) => {
  const button = event.target.closest("[data-offer-button-id]");
  if (button) {
    chooseOfferedBuff(button.dataset.offerButtonId, "button");
    return;
  }
  const card = event.target.closest("[data-offer-card-id]");
  if (!card) {
    return;
  }
  chooseOfferedBuff(card.dataset.offerCardId, "card");
});

slottedBuffsNode.addEventListener("click", (event) => {
  const slot = event.target.closest("[data-slot-key]");
  if (!slot) {
    return;
  }
  chooseBuffSlot(slot.dataset.slotKey);
});

canvas.addEventListener("contextmenu", (event) => {
  event.preventDefault();
});

canvas.addEventListener("mousedown", (event) => {
  if (!state.running || state.paused) {
    return;
  }
  requestGameplayFocus();

  if (event.button === 2) {
    performMelee();
    return;
  }

  if (event.button !== 0) {
    return;
  }

  fireActiveWeapon();
});

canvas.addEventListener("wheel", (event) => {
  if (!state.running || state.paused) {
    return;
  }
  event.preventDefault();
  requestGameplayFocus();
  cycleWeapons(event.deltaY > 0 ? 1 : -1);
});

document.addEventListener("pointerlockchange", () => {
  const wasLocked = state.pointerLocked;
  state.pointerLocked = document.pointerLockElement === canvas;
  if (
    wasLocked &&
    !state.pointerLocked &&
    state.running &&
    !state.paused &&
    !state.gameOver
  ) {
    pauseRun("pointerlock");
  }
});

document.addEventListener("mousemove", (event) => {
  if (state.pointerLocked && state.running && !state.paused) {
    state.mouseDelta += event.movementX;
  }
});

window.addEventListener("keydown", handleKeyDown);
window.addEventListener("keyup", handleKeyUp);
window.addEventListener("pointerdown", markAudioInteractive, { passive: true });
window.addEventListener("keydown", markAudioInteractive, { capture: true });
document.addEventListener("mouseover", handleUiHover);
window.addEventListener("blur", () => {
  pauseRun("pointerlock");
});

bestLabel.textContent = state.bestScore;
recomputePlayerStats();
showOverlay("start");
updateHud();
requestAnimationFrame(frame);
