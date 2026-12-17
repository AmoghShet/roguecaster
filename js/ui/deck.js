(function () {
  "use strict";
  const RC = globalThis.RC;
  const { TOUCH } = RC.data.copy;
  const { GRENADES, DECK_COPY } = RC.data.v3;
  const { requireElement, escapeHtml } = RC.ui.dom;

  // The handheld's base, for a phone held upright: a second screen that carries the HUD, and the
  // pad under it. The HUD's parts are the same nodes either way: they are moved onto the second
  // screen while the phone is upright and put back where the HUD built them when it is not.
  function createDeck() {
    const { hold } = RC.ui;
    requireElement("deckPad").innerHTML = `<div class="deck-wheel" id="deckWheel" data-touch="turn"><i></i></div>
      <b class="deck-stamp">${escapeHtml(DECK_COPY.turn)}</b>
      <div class="deck-stick" id="deckStick"><i></i></div>
      <div class="deck-face">
        <div class="deck-button grenade frag" data-touch="frag">${escapeHtml(GRENADES.frag.label)}</div>
        <div class="deck-button grenade shock" data-touch="shock">${escapeHtml(GRENADES.shock.label)}</div>
        <div class="deck-button fire" data-touch="fire">${escapeHtml(TOUCH.fire)}</div>
        <div class="deck-button knife" data-touch="melee">${escapeHtml(TOUCH.melee)}</div>
      </div>
      <div class="deck-keys">
        <div class="deck-key" data-touch="swap"><i></i>${escapeHtml(DECK_COPY.swap)}</div>
        <div class="deck-key" data-touch="pause"><i></i>${escapeHtml(DECK_COPY.pause)}</div>
        <div class="deck-key" data-touch="view" data-owned="no"><i></i>${escapeHtml(DECK_COPY.view)}</div>
      </div>`;

    const cell = (id) => requireElement(id).parentNode;
    // The kit shows as much as fits, from the top of this list down: what is pressed or changes
    // mid-fight first, what only names the wave or the build last.
    const places = [
      [requireElement("deckRail"), [cell("waveLabel"), cell("enemyLabel"), requireElement("vitals")]],
      [requireElement("deckPlot"), [requireElement("minimapFrame")]],
      [
        requireElement("deckKit"),
        ["weaponReadoutTouch", "beltRow", "relayTag", "powerups", "slagTag", "twistTag", "sockets"].map(requireElement),
      ],
    ];
    const homes = new Map();

    function place(portrait) {
      for (const [slot, parts] of places) {
        for (const part of parts) {
          if (portrait) {
            const home = document.createComment("");
            part.before(home);
            homes.set(part, home);
            slot.append(part);
          } else {
            homes.get(part).replaceWith(part);
            homes.delete(part);
          }
        }
      }
    }

    if (hold.portrait) {
      place(true);
    }
    hold.onChange(place);
  }

  RC.ui.createDeck = createDeck;
})();
