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

  RC.data.v3 = { V3_SAVE_KEY, V3_SAVE_VERSION, LICENCES };
})();
