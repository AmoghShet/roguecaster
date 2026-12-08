(function () {
  "use strict";
  const RC = globalThis.RC;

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

  // Durations (seconds) v1 passes to fadeMusicTo. Fade easing is 1 - (1 - t)^2 (v1 line 1242).
  const MUSIC_FADES = {
    trackIn: 0.45,
    trackSwapOut: 0.2,
    pauseOut: 0.22,
    resumeIn: 0.38,
    stopOut: 0.22,
  };

  // v2 only. Random pitch spread per play, as a fraction either side of the file's own pitch.
  // Footsteps are zero because the sim already varies them, as v1 did.
  const SFX_PITCH_VARIANCE = {
    rifleShot: 0.03,
    shotgunShot: 0.03,
    swapWeapon: 0.02,
    footstep: 0,
    fieldRefit: 0,
    meleeSwing: 0.04,
    enemyHit: 0.05,
    enemyKill: 0.04,
    playerHurt: 0.03,
    pickupCollect: 0.02,
    moduleSelect: 0,
    uiHover: 0,
  };

  // v2 only. How a sound with a place in the arena is heard. Distances are in cells.
  const SFX_SPATIAL = {
    fullDistance: 1.5,
    farDistance: 14,
    farGain: 0.12,
    panWidth: 0.7,
    panFullDistance: 1.2,
    nearCutoffHz: 18000,
    farCutoffHz: 2800,
    rearCutoffScale: 0.65,
  };

  RC.data.audio = { AUDIO_LIBRARY, ALT_MUSIC_TRACK_IDS, MUSIC_FADES, SFX_PITCH_VARIANCE, SFX_SPATIAL };
})();
