(function () {
  "use strict";
  const RC = globalThis.RC;

  // hooks.showcase(request): the renderer's Archive turntable. request is
  // { kind: "enemy" | "weapon", id, anchor: { x, y }, height } in stage fractions, or null to clear.
  // hooks.readout(): shows or hides the frame readout.
  // hooks.afterDeath(callback): runs the callback once the death sequence has played.
  // hooks.settings: the player's settings (js/core/settings.js), for the Settings page.
  function createInterface(sim, hooks) {
    RC.ui.createSkin();
    const overlay = RC.ui.createOverlay(sim, hooks);
    const hud = RC.ui.createHud(sim);
    // Before the plot is made: it reads its own size where it stands.
    RC.ui.createDeck();
    const minimap = RC.ui.createMinimap(sim);

    return {
      update() {
        hud.update();
        minimap.draw();
      },
      // Returns whether a key-down belonged to the menus.
      handleKey: overlay.handleKey,
    };
  }

  RC.ui.createInterface = createInterface;
})();
