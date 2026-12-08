(function () {
  "use strict";
  const RC = globalThis.RC;
  const { RUN_BUFF_LANES, RUN_BUFF_SLOT_LIMIT, RUN_BUFF_LANE_LABELS, RUN_BUFF_LANE_COLORS, ARMAMENT_FAMILY } =
    RC.data.constants;
  const { OVERLAY_MODES, CONTROLS, FOUNDRY, QUIT, REFIT, HUD } = RC.data.copy;
  const { PERMANENT_UPGRADES } = RC.data.upgrades;
  const { MODULE_VARIANTS, getRunBuffDisplayName, getRunBuffScale, getSlotPowerLabel, formatPercent } =
    RC.data.modules;
  const { requireElement, escapeHtml, replay } = RC.ui.dom;

  // menu: title and breakers over the idle cast-site. compact: one stacked console.
  // wide: head, bay and control rail across the whole stage.
  const LAYOUT_BY_MODE = {
    start: "menu",
    pause: "compact",
    gameover: "compact",
    foundry: "wide",
    wiki: "wide",
    controls: "wide",
    intermission: "wide",
  };
  const SECTION_BY_MODE = {
    controls: "controlsSection",
    foundry: "shopSection",
    wiki: "wikiSection",
    intermission: "intermissionSection",
  };

  const STAT_VALUES = {
    Wave: (state) => state.wave,
    Score: (state) => state.score,
    Health: (state) => Math.ceil(state.player.health),
    Kills: (state) => state.kills,
  };

  // A binding reads as key caps joined by its small words: capitalised words and digits are
  // keys ("Mouse 1" is one key), a run of capitals is one key per letter.
  const KEY_TOKEN = /Mouse \d|[A-Z][a-z]+|[A-Z]+|\d+|[a-z]+|[^\sA-Za-z0-9]/g;
  const KEY_JOIN = /^[a-z]+$|^[^A-Za-z0-9]$/;
  const KEY_RUN = /^[A-Z]{2,}$/;

  function keyCapsMarkup(keys) {
    return keys
      .match(KEY_TOKEN)
      .map((token) => {
        if (KEY_JOIN.test(token)) {
          return `<span class="key-join">${escapeHtml(token)}</span>`;
        }
        return (KEY_RUN.test(token) ? [...token] : [token])
          .map((cap) => `<kbd class="key-cap">${escapeHtml(cap)}</kbd>`)
          .join("");
      })
      .join("");
  }

  function bayHead(label, titleHtml, readoutLabel = "", readoutHtml = "") {
    return `<div class="bay-head">
      <div>
        <p class="label">${escapeHtml(label)}</p>
        <p class="bay-title">${titleHtml}</p>
      </div>
      ${
        readoutLabel
          ? `<div class="bay-readout">
              <p class="label">${escapeHtml(readoutLabel)}</p>
              <p class="bay-value">${readoutHtml}</p>
            </div>`
          : ""
      }
    </div>
    <div class="glyphs"></div>`;
  }

  function shellMarkup() {
    const bindings = CONTROLS.bindings
      .map(
        (binding) => `<div class="binding plate inset">
          <p class="label">${escapeHtml(binding.label)}</p>
          <p class="binding-keys">${keyCapsMarkup(binding.keys)}</p>
        </div>`,
      )
      .join("");

    return `<div class="console" id="overlayCard">
      <header class="console-head plate riveted">
        <div class="head-band"></div>
        <div class="head-title">
          <p class="eyebrow" id="overlayEyebrow"></p>
          <h1 id="overlayTitle"></h1>
        </div>
        <p class="lede" id="overlayBody"></p>
      </header>
      <div class="console-bay" id="overlayContent">
        <section class="bay-section plate riveted hidden" id="controlsSection">
          <div class="bay-scroll">
            <div class="instruction-grid">${bindings}</div>
            <p class="controls-notes console-line">${escapeHtml(CONTROLS.note)}</p>
          </div>
        </section>
        <section class="bay-section plate riveted hidden" id="shopSection">
          <div class="bay-scroll">
            ${bayHead(
              FOUNDRY.label,
              escapeHtml(FOUNDRY.title),
              FOUNDRY.pointsLabel,
              `<b class="mark"></b><span id="shopPoints">0</span>`,
            )}
            <div class="shop-list" id="shopList"></div>
          </div>
        </section>
        <section class="codex hidden" id="wikiSection"></section>
        <section class="bay-section plate riveted hidden" id="intermissionSection">
          <div class="bay-scroll">
            ${bayHead(REFIT.label, `<span id="refitStageTitle"></span>`, REFIT.slotsLabel, `<span id="buffSlotCount"></span>`)}
            <div class="selected-module-banner" id="selectedModuleBanner"></div>
            <div class="buff-slot-list" id="slottedBuffs"></div>
            <div class="offer-grid" id="buffOffers"></div>
          </div>
        </section>
      </div>
      <aside class="console-rail plate">
        <div class="overlay-stats hidden" id="overlayStats"></div>
        <div class="button-column" id="overlayActions"></div>
        <p class="fine-print console-line" id="overlayHint"></p>
      </aside>
    </div>
    <div class="record-strip plate hidden" id="startRecord"></div>`;
  }

  function statMarkup(label, value) {
    return `<div class="overlay-stat">
      <p class="label">${escapeHtml(label)}</p>
      <p class="readout">${escapeHtml(value)}</p>
    </div>`;
  }

  function fitState(lane, buff) {
    return getRunBuffScale(lane, buff) === 1 ? "matched" : "cross";
  }

  function createOverlay(sim, showcase) {
    const root = requireElement("overlay");
    const stage = requireElement("stage");
    root.innerHTML = shellMarkup();

    const card = requireElement("overlayCard");
    const eyebrowNode = requireElement("overlayEyebrow");
    const titleNode = requireElement("overlayTitle");
    const bodyNode = requireElement("overlayBody");
    const hintNode = requireElement("overlayHint");
    const statsNode = requireElement("overlayStats");
    const actionsNode = requireElement("overlayActions");
    const contentNode = requireElement("overlayContent");
    const recordNode = requireElement("startRecord");
    const shopPoints = requireElement("shopPoints");
    const shopList = requireElement("shopList");
    const refitStageTitle = requireElement("refitStageTitle");
    const buffSlotCount = requireElement("buffSlotCount");
    const selectedModuleBanner = requireElement("selectedModuleBanner");
    const slottedBuffsNode = requireElement("slottedBuffs");
    const buffOffersNode = requireElement("buffOffers");
    const sections = Object.fromEntries(
      Object.entries(SECTION_BY_MODE).map(([mode, id]) => [mode, requireElement(id)]),
    );
    const archive = RC.ui.createArchive(root, showcase);
    let shownMode = null;
    let shopLevels = null;

    function refitContext() {
      const state = sim.state;
      const pendingOffer = sim.getIntermissionOffer(state.pendingBuffChoice);
      return {
        pendingOffer,
        pendingBuff: pendingOffer?.kind === "module" ? sim.getRunBuff(pendingOffer.id) : null,
        hasArmamentOffer: state.intermissionChoices.some((offer) => offer.kind === "armament"),
      };
    }

    function describeMode(mode) {
      const definition = OVERLAY_MODES[mode];
      if (!definition) {
        throw new Error(`Unknown overlay mode "${mode}".`);
      }
      if (mode !== "intermission") {
        return definition;
      }
      const { pendingOffer, pendingBuff, hasArmamentOffer } = refitContext();
      return {
        eyebrow: definition.eyebrow,
        title: definition.title(Boolean(pendingOffer)),
        body: definition.body(
          pendingOffer && pendingBuff ? getRunBuffDisplayName(pendingOffer) : null,
          hasArmamentOffer,
        ),
        hint: definition.hint(Boolean(pendingOffer), hasArmamentOffer),
        stats: definition.stats,
        buttons: definition.buttons,
      };
    }

    function renderStats(labels) {
      statsNode.classList.toggle("hidden", labels.length === 0);
      statsNode.innerHTML = labels
        .map((label) => {
          const read = STAT_VALUES[label];
          if (!read) {
            throw new Error(`No overlay stat reader for "${label}".`);
          }
          return statMarkup(label, read(sim.state));
        })
        .join("");
    }

    function renderButtons(buttons) {
      actionsNode.innerHTML = buttons
        .map(
          (button, index) =>
            `<button type="button"${index === 0 ? ' class="primary"' : ""} data-action="${escapeHtml(button.action)}">
              <i class="lamp"></i><span>${escapeHtml(button.text)}</span>
            </button>`,
        )
        .join("");
    }

    // The HUD is put away behind the menus, so the standing record is shown on the start screen.
    function renderRecord() {
      recordNode.innerHTML =
        statMarkup(HUD.bestLabel, sim.state.bestScore) +
        `<div class="overlay-stat">
          <p class="label">${escapeHtml(FOUNDRY.pointsLabel)}</p>
          <p class="readout"><b class="mark"></b>${escapeHtml(sim.state.bankedPoints)}</p>
        </div>`;
    }

    function renderShop() {
      const state = sim.state;
      const levels = {};
      shopPoints.textContent = state.bankedPoints;
      shopList.innerHTML = Object.entries(PERMANENT_UPGRADES)
        .map(([id, upgrade]) => {
          const level = state.persistentUpgrades[id] || 0;
          const cost = sim.getUpgradeCost(id);
          const isMaxed = cost === null;
          const canAfford = cost !== null && state.bankedPoints >= cost;
          const stamped = shopLevels && level > shopLevels[id];
          levels[id] = level;
          const pips = upgrade.costs.map((_, index) => `<i${index < level ? ' class="on"' : ""}></i>`).join("");
          const accent = upgrade.lane ? ` style="--accent:${RUN_BUFF_LANE_COLORS[upgrade.lane]};"` : "";
          return `<article class="shop-row plate inset spined${isMaxed ? " maxed" : ""}${stamped ? " stamped" : ""}"${accent}>
            <div class="pips">${pips}</div>
            <div class="shop-copy">
              <p class="shop-name">${escapeHtml(upgrade.label)}</p>
              <p class="shop-desc">${escapeHtml(upgrade.description)}</p>
            </div>
            <p class="shop-level">${escapeHtml(FOUNDRY.level(level, upgrade.costs.length))}</p>
            <button type="button" class="shop-buy" data-upgrade-id="${escapeHtml(id)}" ${!canAfford || isMaxed ? "disabled" : ""}>
              <span>${escapeHtml(isMaxed ? FOUNDRY.maxed : FOUNDRY.buy(cost))}</span>${isMaxed ? "" : '<b class="mark"></b>'}
            </button>
          </article>`;
        })
        .join("");
      shopLevels = levels;
    }

    function slotMarkup(lane, selectedOffer, selectedBuff) {
      const slotEntry = sim.state.runBuffs[lane];
      const laneLabel = RUN_BUFF_LANE_LABELS[lane];
      const laneColor = RUN_BUFF_LANE_COLORS[lane];
      const armed = selectedBuff ? " armed-slot" : "";
      const slotKey = selectedBuff ? ` data-slot-key="${lane}"` : "";
      const selectedName = selectedBuff ? getRunBuffDisplayName(selectedOffer) : "";
      const selectedPower = selectedBuff ? getSlotPowerLabel(lane, selectedBuff, selectedOffer) : "";
      const selectedFit = selectedBuff ? ` data-fit="${fitState(lane, selectedBuff)}"` : "";

      if (!slotEntry) {
        return `<article class="buff-slot plate inset${armed}" data-lane="${lane}" style="--lane-accent:${laneColor};"${slotKey}>
          <div class="socket-well"></div>
          <div class="slot-copy">
            <p class="label">${escapeHtml(REFIT.slotLabel(laneLabel))}</p>
            <p class="slot-name">${escapeHtml(REFIT.openSocket)}</p>
            <p class="slot-note">${escapeHtml(selectedBuff ? REFIT.openSocketArmed : REFIT.openSocketIdle(laneLabel))}</p>
            ${selectedBuff ? `<p class="slot-preview"${selectedFit}>${escapeHtml(REFIT.slotPreview(selectedName, selectedPower))}</p>` : ""}
          </div>
        </article>`;
      }

      const buff = sim.getRunBuff(slotEntry.id);
      return `<article class="buff-slot plate inset occupied-slot${armed}" data-lane="${lane}" style="--lane-accent:${laneColor}; --slot-fill:${RUN_BUFF_LANE_COLORS[buff.lane]};"${slotKey}>
        <div class="socket-well"></div>
        <div class="slot-copy">
          <p class="label">${escapeHtml(REFIT.slotLabel(laneLabel))}</p>
          <p class="slot-name">${escapeHtml(getRunBuffDisplayName(slotEntry))}</p>
          <p class="slot-fit" data-fit="${fitState(lane, buff)}">${escapeHtml(getSlotPowerLabel(lane, buff, slotEntry))}</p>
          <p class="slot-preview"${selectedFit}>${escapeHtml(selectedBuff ? REFIT.occupiedPreview(selectedName, selectedPower) : buff.drawback)}</p>
        </div>
      </article>`;
    }

    function offerMarkup(offer) {
      const offerId = escapeHtml(offer.offerId);
      if (offer.kind === "armament") {
        const weapon = sim.getWeapon(offer.id);
        return `<article class="offer-card plate spined" data-kind="armament" data-offer-card-id="${offerId}" style="--lane-accent:${ARMAMENT_FAMILY.accent}; --accent:${ARMAMENT_FAMILY.accent};">
          <div>
            <div class="offer-card-head">
              <span class="offer-tag">${escapeHtml(REFIT.armamentTag)}</span>
            </div>
            <p class="offer-name">${escapeHtml(weapon.label)}</p>
            <div class="bias"><span class="slot-fit">${escapeHtml(REFIT.armamentFit)}</span></div>
            <p class="offer-up">${escapeHtml(weapon.summary)}</p>
            <p class="offer-down">${escapeHtml(weapon.drawback)}</p>
            <p class="offer-detail">${escapeHtml(weapon.description)}</p>
          </div>
          <button type="button" class="shop-buy" data-offer-button-id="${offerId}"><span>${escapeHtml(REFIT.armamentButton)}</span></button>
        </article>`;
      }

      const buff = sim.getRunBuff(offer.id);
      const laneColor = RUN_BUFF_LANE_COLORS[buff.lane];
      const selected = sim.state.pendingBuffChoice === offer.offerId;
      const variantRank = MODULE_VARIANTS.findIndex((variant) => variant.id === offer.variantId);
      const meter = MODULE_VARIANTS.map((_, index) => `<i${index <= variantRank ? ' class="on"' : ""}></i>`).join("");
      return `<article class="offer-card plate spined${selected ? " selected" : ""}" data-lane="${buff.lane}" data-kind="module" data-offer-card-id="${offerId}" style="--lane-accent:${laneColor}; --accent:${laneColor};">
        <div>
          <div class="offer-card-head">
            <span class="offer-tag">${escapeHtml(REFIT.moduleTag(RUN_BUFF_LANE_LABELS[buff.lane]))}</span>
            ${selected ? `<span class="offer-selected-mark">${escapeHtml(REFIT.selectedMark)}</span>` : ""}
          </div>
          <p class="offer-name">${escapeHtml(getRunBuffDisplayName(offer))}</p>
          <div class="bias">
            <span class="bias-meter">${meter}</span>
            <span class="slot-fit">${escapeHtml(REFIT.moduleBias(formatPercent(offer.powerScale * 100)))}</span>
            <span class="variant-stamp" data-variant="${escapeHtml(offer.variantId)}">${escapeHtml(offer.variantLabel)}</span>
          </div>
          <p class="offer-up">${escapeHtml(buff.summary)}</p>
          <p class="offer-down">${escapeHtml(buff.drawback)}</p>
          <p class="offer-detail">${escapeHtml(buff.description)}</p>
        </div>
        <button type="button" class="shop-buy" data-offer-button-id="${offerId}" ${selected ? "disabled" : ""}><span>${escapeHtml(REFIT.moduleButton(selected))}</span></button>
      </article>`;
    }

    function renderIntermissionPanel() {
      const state = sim.state;
      const { pendingOffer, pendingBuff, hasArmamentOffer } = refitContext();
      const slotsFilled = RUN_BUFF_LANES.filter((lane) => state.runBuffs[lane]).length;
      buffSlotCount.textContent = REFIT.slotCount(slotsFilled, RUN_BUFF_SLOT_LIMIT);
      refitStageTitle.textContent = REFIT.stageTitle(Boolean(pendingBuff));
      selectedModuleBanner.dataset.state = pendingBuff ? "armed" : "idle";
      selectedModuleBanner.innerHTML = `<p class="selected-module-note">${escapeHtml(
        pendingBuff ? REFIT.selectedNote(getRunBuffDisplayName(pendingOffer)) : REFIT.idleNote(hasArmamentOffer),
      )}</p>`;
      sections.intermission.dataset.state = pendingBuff ? "armed" : "idle";
      slottedBuffsNode.innerHTML = RUN_BUFF_LANES.map((lane) => slotMarkup(lane, pendingOffer, pendingBuff)).join("");
      buffOffersNode.innerHTML = state.intermissionChoices.map(offerMarkup).join("");
    }

    const PANEL_RENDERERS = {
      start: renderRecord,
      foundry: renderShop,
      wiki: () => archive.open(),
      intermission: renderIntermissionPanel,
    };

    function render(mode) {
      root.dataset.mode = mode;
      stage.dataset.overlay = mode;
      if (mode !== "wiki") {
        archive.close();
      }
      if (mode !== "foundry") {
        shopLevels = null;
      }
      if (mode === "hidden") {
        shownMode = null;
        root.classList.add("hidden");
        return;
      }
      const view = describeMode(mode);
      root.classList.remove("hidden");
      root.dataset.layout = LAYOUT_BY_MODE[mode];
      contentNode.classList.toggle("hidden", !SECTION_BY_MODE[mode]);
      for (const [sectionMode, node] of Object.entries(sections)) {
        node.classList.toggle("hidden", sectionMode !== mode);
      }
      recordNode.classList.toggle("hidden", mode !== "start");
      eyebrowNode.textContent = view.eyebrow;
      titleNode.textContent = view.title;
      bodyNode.textContent = view.body;
      hintNode.textContent = view.hint;
      renderStats(view.stats);
      renderButtons(view.buttons);
      PANEL_RENDERERS[mode]?.();
      if (mode !== shownMode) {
        shownMode = mode;
        replay(card, "arriving");
      }
    }

    function attemptQuit() {
      hintNode.textContent = QUIT.attempting;
      window.close();
      window.setTimeout(() => {
        hintNode.textContent = QUIT.refused;
      }, QUIT.refusedDelayMs);
    }

    const ACTIONS = {
      "start-run": () => sim.beginRun(),
      "restart-run": () => sim.beginRun(),
      "open-foundry": () => sim.showOverlay("foundry"),
      "open-wiki": () => sim.showOverlay("wiki"),
      "open-controls": () => sim.showOverlay("controls"),
      "back-menu": () => sim.showOverlay("start"),
      "resume-run": () => sim.resumeRun(),
      "main-menu": () => sim.returnToMainMenu(),
      quit: attemptQuit,
      "skip-buff": () => sim.skipBuffDraft(),
    };

    actionsNode.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-action]");
      if (!button) {
        return;
      }
      const action = ACTIONS[button.dataset.action];
      if (!action) {
        throw new Error(`Unknown overlay action "${button.dataset.action}".`);
      }
      sim.playSfx("moduleSelect", { volumeScale: 0.55 });
      action();
    });

    shopList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-upgrade-id]");
      if (!button) {
        return;
      }
      sim.purchaseUpgrade(button.dataset.upgradeId);
    });

    buffOffersNode.addEventListener("click", (event) => {
      const button = event.target.closest("[data-offer-button-id]");
      if (button) {
        sim.chooseOfferedBuff(button.dataset.offerButtonId, "button");
        return;
      }
      const offerCard = event.target.closest("[data-offer-card-id]");
      if (!offerCard) {
        return;
      }
      sim.chooseOfferedBuff(offerCard.dataset.offerCardId, "card");
    });

    slottedBuffsNode.addEventListener("click", (event) => {
      const slot = event.target.closest("[data-slot-key]");
      if (!slot) {
        return;
      }
      sim.chooseBuffSlot(slot.dataset.slotKey);
    });

    sim.on("overlay", ({ mode }) => render(mode));
    sim.on("overlayRefresh", ({ hint }) => {
      render(sim.state.overlayMode);
      hintNode.textContent = hint;
    });

    render(sim.state.overlayMode);

    return { render };
  }

  RC.ui.createOverlay = createOverlay;
})();
