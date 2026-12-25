"use strict";

// Dev only: the look-dev lab (dev/shot.html?lab=1). Loaded right after js/render/stage.js.
// A boss's loose shapes (the slabs, beams and darts its parts are drawn with outside any rig) get
// a material too: what glows is "glow", a dart is steel, the rest is paint. A rig part comes
// through here with its material already on it (dev/lab/materials.js) and is left as it is.
(function () {
  const { MATERIALS } = window.RC.lab;
  const { SHAPES } = window.RC.render.primitives;
  const createStage = window.RC.render.createStage;
  window.RC.render.createStage = function (renderer) {
    const seen = Object.create(renderer);
    seen.worldBatch = {
      add(shape, matrix, color, emissive, flash, rim, heat) {
        const material = rim >= 10 ? 0 : MATERIALS[emissive > 0 ? "glow" : shape === SHAPES.spike ? "steel" : "paint"];
        renderer.worldBatch.add(shape, matrix, color, emissive, flash, rim + 10 * material, heat);
      },
    };
    return createStage(seen);
  };
})();
