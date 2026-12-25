"use strict";

// Dev only: the look-dev lab (dev/shot.html?lab=1). Loaded right after js/render/rig.js.
// Gives every part of every rig a material, chosen by the colour key the part is painted with,
// and carries it to the lab's shader in the instance's rim number as 10 x material + rim (a rim
// is always under 1). A part that glows is "glow" whatever it is painted with. Loose shapes that
// are not rig parts (tracers, floor marks, a boss's blocks) keep material 0: drawn as the game
// draws them.
(function () {
  const { rig } = window.RC.render;
  const MATERIALS = { none: 0, paint: 1, steel: 2, dark: 3, bone: 4, glow: 5 };
  const BY_KEY = {
    armor: "paint", plate: "paint", paint: "paint", slab: "paint", block: "paint", trim: "paint", crust: "paint", accent: "paint",
    steel: "steel", frame: "steel", iron: "steel", blade: "steel", roll: "steel", brace: "steel", scale: "steel",
    dark: "dark", ink: "dark", glove: "dark", visor: "dark", floor: "dark",
    bone: "bone",
  };
  const materialOf = (part) => MATERIALS[part.emissive > 0 ? "glow" : BY_KEY[String(part.color).replace(/\d+$/, "")] || "paint"];

  const emit = rig.emitRig;
  rig.emitRig = function (instance, batch, style) {
    const parts = instance.def.parts.filter((part) => !part.when || style.tags[part.when]);
    let next = 0;
    emit(instance, {
      add(shape, matrix, color, emissive, flash, rim, heat) {
        batch.add(shape, matrix, color, emissive, flash, rim + 10 * materialOf(parts[next]), heat);
        next += 1;
      },
    }, style);
  };
  window.RC.lab = { MATERIALS };
})();
