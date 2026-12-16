(function () {
  "use strict";
  const RC = globalThis.RC;

  // How the device is held. Upright on a touch screen, the page is a handheld: the picture in its
  // lid, the HUD and the controls in its base (styles/main.css, js/ui/deck.js). A desk window that
  // is taller than it is wide is not that, and keeps the stage it has.
  const query = window.matchMedia("(pointer: coarse) and (orientation: portrait)");
  const listeners = [];
  const hold = {
    portrait: false,
    onChange(listener) {
      listeners.push(listener);
    },
    set(portrait) {
      if (portrait === hold.portrait) {
        return;
      }
      hold.portrait = portrait;
      document.documentElement.toggleAttribute("data-portrait", portrait);
      for (const listener of listeners) {
        listener(portrait);
      }
    },
  };
  hold.set(query.matches);
  query.addEventListener("change", (event) => hold.set(event.matches));

  RC.ui.hold = hold;
})();
