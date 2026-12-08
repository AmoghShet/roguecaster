(function () {
  "use strict";
  const RC = globalThis.RC;
  const { defineRig, resetPose } = RC.render.rig;

  // A stand-in, not the katana's look. Its pose and cut are to be agreed from a sketch before they
  // are built; until then the right hand shows nothing while it is the weapon in hand, and a cut
  // plays the knife's swing.
  const katanaRig = defineRig({
    joints: [
      { name: "root", pos: [0, 0, 0] },
      { name: "gun", parent: "root", pos: [0.118, -0.122, -0.29] },
    ],
    parts: [],
  });

  function animateKatana(instance) {
    resetPose(instance);
  }

  RC.render.rigs.katana = { rig: katanaRig, animate: animateKatana, muzzle: [0, 0, -0.2], port: [0, 0, 0] };
})();
