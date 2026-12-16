(function () {
  "use strict";
  const RC = globalThis.RC;
  const { UI_HOVER_SELECTOR } = RC.data.constants;

  const HOVER_SOUND_GAP_MS = 45;

  function wireHoverSound(sim) {
    let lastHoverTarget = null;
    let lastHoverAt = 0;
    document.addEventListener("mouseover", (event) => {
      const target = event.target.closest(UI_HOVER_SELECTOR);
      if (!target || target.matches(":disabled")) {
        lastHoverTarget = null;
        return;
      }
      if (target === lastHoverTarget) {
        return;
      }
      lastHoverTarget = target;
      const now = performance.now();
      if (now - lastHoverAt < HOVER_SOUND_GAP_MS) {
        return;
      }
      lastHoverAt = now;
      sim.playSfx("uiHover");
    });
  }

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
    wireHoverSound(sim);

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
