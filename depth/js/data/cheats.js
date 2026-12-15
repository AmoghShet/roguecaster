(function () {
  "use strict";
  const RC = globalThis.RC;

  // v1 144-167. apply() bodies are v1 verbatim with globals routed through `sim` and
  // presentation calls turned into events.
  const CHEAT_CODES = [
    {
      sequence: "boomstick",
      apply(sim) {
        if (!sim.hasWeapon("shotgun")) {
          sim.acquireWeapon("shotgun");
        }
        sim.emit("sfx", { soundId: "pickupCollect" });
        sim.state.activeWeaponId = "shotgun";
        sim.state.weaponSwapTimer = 0;
        sim.state.player.fireCooldown = 0;
        sim.emit("banner", { text: "Boomstick override" });
        sim.emit("status", { text: "Shotgun rig forced live." });
        sim.emit("burst", {
          x: sim.state.player.x + Math.cos(sim.state.player.angle) * 0.7,
          y: sim.state.player.y + Math.sin(sim.state.player.angle) * 0.7,
          color: RC.data.constants.ARMAMENT_FAMILY.accent,
          count: 10,
        });
      },
    },
  ];

  const MAX_CHEAT_SEQUENCE_LENGTH = Math.max(...CHEAT_CODES.map((entry) => entry.sequence.length));

  RC.data.cheats = { CHEAT_CODES, MAX_CHEAT_SEQUENCE_LENGTH };
})();
