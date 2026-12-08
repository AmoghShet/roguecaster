(function () {
  "use strict";
  const RC = globalThis.RC;

  // V3's own data. The tables v1 had are compared key for key with the old game by the tests, so
  // nothing V3 adds goes into them: it goes here.

  const V3_SAVE_KEY = "roguecaster-v3";
  const V3_SAVE_VERSION = 1;

  // What marks can unlock in the Foundry: id -> { label, cost }. Each V3 feature adds its entries
  // with the milestone that builds it.
  const LICENCES = {};

  // V3's sound effects, in the shape of v1's library plus `pitch`: the random spread per play, as
  // a fraction either side of the file's own pitch. The files are made by tools/synth-sfx.js.
  const SOUNDS = {
    frameDeath: { src: "assets/audio/v3/frame_death.wav", volume: 0.7, poolSize: 1, pitch: 0 },
    frameDerez: { src: "assets/audio/v3/frame_derez.wav", volume: 0.5, poolSize: 1, pitch: 0 },
  };

  // The frame's death as it is heard, in seconds from the killing hit. The picture's side of the
  // same moment is timed in js/ui/death.js.
  const DEATH_SOUND = {
    derezDelay: 0.12,
    // The music does not fade: it drops in pitch and winds down like a machine losing power.
    windDown: 0.9,
    windDownRate: 0.32,
  };

  // What V3 adds to v1's menu screens, by screen. v1's own lists are compared with the old game
  // by the tests, so additions are kept here and joined on when a screen is drawn.
  const SCREEN_ADDITIONS = {
    gameover: { stats: ["Marks"] },
  };

  RC.data.v3 = { V3_SAVE_KEY, V3_SAVE_VERSION, LICENCES, SOUNDS, DEATH_SOUND, SCREEN_ADDITIONS };
})();
