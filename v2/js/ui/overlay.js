(function () {
  "use strict";
  const RC = globalThis.RC;
  const { RUN_BUFF_LANES, RUN_BUFF_SLOT_LIMIT, RUN_BUFF_LANE_LABELS, RUN_BUFF_LANE_COLORS, ARMAMENT_FAMILY } =
    RC.data.constants;
  const { OVERLAY_MODES, CONTROLS, FOUNDRY, QUIT, REFIT } = RC.data.copy;
  const { WIKI_LORE_CARDS, ARCHIVE_SECTIONS, ARCHIVE_LABELS } = RC.data.archive;
  const { PERMANENT_UPGRADES } = RC.data.upgrades;
  const { ENEMY_ARCHETYPES, ENEMY_WIKI, ELITE_MODS } = RC.data.enemies;
  const { WEAPON_DEFS, WEAPON_WIKI } = RC.data.weapons;
  const { POWERUP_DEFS, FIELD_TOOL_WIKI } = RC.data.powerups;
  const { RUN_BUFF_DEFS, getRunBuffDisplayName, getSlotPowerLabel, formatPercent } = RC.data.modules;

  function requireElement(id) {
    const node = document.getElementById(id);
    if (!node) {
      throw new Error(`Interface element #${id} is missing.`);
    }
    return node;
  }

  const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

  function escapeHtml(value) {
    return String(value).replace(/[&<>"]/g, (character) => HTML_ESCAPES[character]);
  }

  RC.ui.dom = { requireElement, escapeHtml };

  const COMPACT_MODES = new Set(["pause", "gameover"]);
  const WIDE_MODES = new Set(["foundry", "wiki", "controls", "intermission"]);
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

  function sectionHeading(label, titleHtml, asideHtml = "") {
    return `<div class="section-heading">
      <div>
        <p class="instruction-label">${escapeHtml(label)}</p>
        <p class="section-title">${titleHtml}</p>
      </div>
      ${asideHtml}
    </div>`;
  }

  function shellMarkup() {
    const bindings = CONTROLS.bindings
      .map(
        (binding) => `<div>
          <p class="instruction-label">${escapeHtml(binding.label)}</p>
          <p>${escapeHtml(binding.keys)}</p>
        </div>`,
      )
      .join("");

    return `<div class="overlay-card" id="overlayCard">
      <p class="eyebrow" id="overlayEyebrow"></p>
      <h1 id="overlayTitle"></h1>
      <p class="lede" id="overlayBody"></p>
      <div class="overlay-shell">
        <aside class="overlay-rail">
          <div class="overlay-stats hidden" id="overlayStats"></div>
          <div class="button-column" id="overlayActions"></div>
          <p class="fine-print" id="overlayHint"></p>
        </aside>
        <div class="overlay-content" id="overlayContent">
          <section class="menu-section hidden" id="controlsSection">
            ${sectionHeading(CONTROLS.label, escapeHtml(CONTROLS.title))}
            <div class="instruction-grid">${bindings}</div>
            <div class="controls-notes"><p>${escapeHtml(CONTROLS.note)}</p></div>
          </section>
          <section class="menu-section hidden" id="shopSection">
            ${sectionHeading(
              FOUNDRY.label,
              escapeHtml(FOUNDRY.title),
              `<div class="section-points">
                <p class="instruction-label">${escapeHtml(FOUNDRY.pointsLabel)}</p>
                <p id="shopPoints">0</p>
              </div>`,
            )}
            <div class="shop-list" id="shopList"></div>
          </section>
          <section class="menu-section hidden" id="wikiSection">
            ${sectionHeading(OVERLAY_MODES.wiki.eyebrow, escapeHtml(OVERLAY_MODES.wiki.title))}
            <div class="wiki-stack" id="wikiContent"></div>
          </section>
          <section class="menu-section hidden" id="intermissionSection">
            ${sectionHeading(
              REFIT.label,
              `<span id="refitStageTitle"></span>`,
              `<div class="section-points">
                <p class="instruction-label">${escapeHtml(REFIT.slotsLabel)}</p>
                <p id="buffSlotCount"></p>
              </div>`,
            )}
            <div class="selected-module-banner" id="selectedModuleBanner"></div>
            <div class="buff-slot-list" id="slottedBuffs"></div>
            <div class="offer-grid" id="buffOffers"></div>
          </section>
        </div>
      </div>
    </div>`;
  }

  function wikiCard(title, meta, bodies, accent = "") {
    return `<article class="wiki-card"${accent ? ` style="--lane-accent:${accent};"` : ""}>
      <p class="wiki-card-title">${escapeHtml(title)}</p>
      <p class="wiki-card-meta">${escapeHtml(meta)}</p>
      ${bodies.map((body) => `<p class="wiki-card-body">${escapeHtml(body)}</p>`).join("")}
    </article>`;
  }

  function wikiEntry(section, body) {
    return `<details class="wiki-entry">
      <summary>${escapeHtml(section.title)}</summary>
      <div class="wiki-body">
        <p class="wiki-note">${escapeHtml(section.note)}</p>
        ${body}
      </div>
    </details>`;
  }

  function wikiMarkup() {
    const loreCards = WIKI_LORE_CARDS.map(
      (entry) => `<article class="wiki-card">
        <p class="wiki-card-title">${escapeHtml(entry.title)}</p>
        <p class="wiki-card-body">${escapeHtml(entry.body)}</p>
      </article>`,
    ).join("");

    const enemyCards = Object.entries(ENEMY_ARCHETYPES)
      .map(([id, enemy]) =>
        wikiCard(
          enemy.label,
          ARCHIVE_LABELS.enemyMeta(enemy),
          [
            ENEMY_WIKI[id].summary,
            ENEMY_WIKI[id].counter,
            ARCHIVE_LABELS.enemyEliteTags(enemy.eliteMods.map((modId) => ELITE_MODS[modId].label)),
          ],
          enemy.color,
        ),
      )
      .join("");

    const armamentCards = Object.values(WEAPON_DEFS)
      .map((weapon) =>
        wikiCard(weapon.label, ARCHIVE_LABELS.armamentMeta(weapon.family), [
          WEAPON_WIKI[weapon.id].role,
          WEAPON_WIKI[weapon.id].note,
        ]),
      )
      .join("");

    const moduleSections = RUN_BUFF_LANES.map((lane) => {
      const laneLabel = RUN_BUFF_LANE_LABELS[lane];
      const moduleCards = Object.values(RUN_BUFF_DEFS)
        .filter((buff) => buff.lane === lane)
        .map((buff) => {
          const requirement = buff.unlockedBy
            ? ARCHIVE_LABELS.moduleRequires(PERMANENT_UPGRADES[buff.unlockedBy].label)
            : ARCHIVE_LABELS.moduleFieldReady;
          return wikiCard(
            buff.label,
            ARCHIVE_LABELS.moduleMeta(laneLabel, requirement),
            [buff.summary, buff.drawback, buff.description],
            RUN_BUFF_LANE_COLORS[lane],
          );
        })
        .join("");
      return `<section class="wiki-subsection">
        <p class="wiki-subsection-title">${escapeHtml(ARCHIVE_LABELS.moduleSectionTitle(laneLabel))}</p>
        <p class="wiki-card-meta">${escapeHtml(ARCHIVE_LABELS.moduleSectionNote)}</p>
        <div class="wiki-grid">${moduleCards}</div>
      </section>`;
    }).join("");

    const fieldToolCards = Object.entries(POWERUP_DEFS)
      .map(([id, tool]) =>
        wikiCard(
          tool.label,
          ARCHIVE_LABELS.fieldToolMeta,
          [FIELD_TOOL_WIKI[id].effect, FIELD_TOOL_WIKI[id].note],
          tool.color,
        ),
      )
      .join("");

    return (
      wikiEntry(ARCHIVE_SECTIONS.world, `<div class="wiki-grid">${loreCards}</div>`) +
      wikiEntry(ARCHIVE_SECTIONS.enemies, `<div class="wiki-grid">${enemyCards}</div>`) +
      wikiEntry(
        ARCHIVE_SECTIONS.systems,
        `<section class="wiki-subsection">
          <p class="wiki-subsection-title">${escapeHtml(ARCHIVE_LABELS.armamentsTitle)}</p>
          <div class="wiki-grid">${armamentCards}</div>
        </section>
        ${moduleSections}
        <section class="wiki-subsection">
          <p class="wiki-subsection-title">${escapeHtml(ARCHIVE_LABELS.fieldToolsTitle)}</p>
          <div class="wiki-grid single">${fieldToolCards}</div>
        </section>`,
      )
    );
  }

  function createOverlay(sim) {
    const root = requireElement("overlay");
    root.innerHTML = shellMarkup();

    const card = requireElement("overlayCard");
    const eyebrowNode = requireElement("overlayEyebrow");
    const titleNode = requireElement("overlayTitle");
    const bodyNode = requireElement("overlayBody");
    const hintNode = requireElement("overlayHint");
    const statsNode = requireElement("overlayStats");
    const actionsNode = requireElement("overlayActions");
    const contentNode = requireElement("overlayContent");
    const shopPoints = requireElement("shopPoints");
    const shopList = requireElement("shopList");
    const wikiContent = requireElement("wikiContent");
    const refitStageTitle = requireElement("refitStageTitle");
    const buffSlotCount = requireElement("buffSlotCount");
    const selectedModuleBanner = requireElement("selectedModuleBanner");
    const slottedBuffsNode = requireElement("slottedBuffs");
    const buffOffersNode = requireElement("buffOffers");
    const sections = Object.fromEntries(
      Object.entries(SECTION_BY_MODE).map(([mode, id]) => [mode, requireElement(id)]),
    );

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
          return `<div class="overlay-stat">
            <p class="instruction-label">${escapeHtml(label)}</p>
            <p>${escapeHtml(read(sim.state))}</p>
          </div>`;
        })
        .join("");
    }

    function renderButtons(buttons) {
      actionsNode.innerHTML = buttons
        .map(
          (button) =>
            `<button type="button" data-action="${escapeHtml(button.action)}">${escapeHtml(button.text)}</button>`,
        )
        .join("");
    }

    function renderShop() {
      const state = sim.state;
      shopPoints.textContent = state.bankedPoints;
      shopList.innerHTML = Object.entries(PERMANENT_UPGRADES)
        .map(([id, upgrade]) => {
          const level = state.persistentUpgrades[id] || 0;
          const cost = sim.getUpgradeCost(id);
          const isMaxed = cost === null;
          const canAfford = cost !== null && state.bankedPoints >= cost;
          return `<article class="shop-row">
            <div class="shop-copy">
              <p>${escapeHtml(upgrade.label)}</p>
              <p>${escapeHtml(upgrade.description)}</p>
            </div>
            <div class="shop-meta">
              <p class="shop-level">${escapeHtml(FOUNDRY.level(level, upgrade.costs.length))}</p>
              <button type="button" class="shop-buy" data-upgrade-id="${escapeHtml(id)}" ${!canAfford || isMaxed ? "disabled" : ""}>
                ${escapeHtml(isMaxed ? FOUNDRY.maxed : FOUNDRY.buy(cost))}
              </button>
            </div>
          </article>`;
        })
        .join("");
    }

    function renderWikiPanel() {
      wikiContent.innerHTML = wikiMarkup();
      const entries = [...wikiContent.querySelectorAll(".wiki-entry")];
      for (const entry of entries) {
        entry.addEventListener("toggle", () => {
          if (!entry.open) {
            return;
          }
          for (const other of entries) {
            if (other !== entry) {
              other.open = false;
            }
          }
        });
      }
    }

    function slotMarkup(lane, selectedOffer, selectedBuff) {
      const slotEntry = sim.state.runBuffs[lane];
      const laneLabel = RUN_BUFF_LANE_LABELS[lane];
      const laneColor = RUN_BUFF_LANE_COLORS[lane];
      const armed = selectedBuff ? " armed-slot" : "";
      const slotKey = selectedBuff ? ` data-slot-key="${lane}"` : "";
      const selectedName = selectedBuff ? getRunBuffDisplayName(selectedOffer) : "";
      const selectedPower = selectedBuff ? getSlotPowerLabel(lane, selectedBuff, selectedOffer) : "";

      if (!slotEntry) {
        return `<article class="buff-slot${armed}" data-lane="${lane}" style="--lane-accent:${laneColor};"${slotKey}>
          <p class="instruction-label">${escapeHtml(REFIT.slotLabel(laneLabel))}</p>
          <p>${escapeHtml(REFIT.openSocket)}</p>
          <p>${escapeHtml(selectedBuff ? REFIT.openSocketArmed : REFIT.openSocketIdle(laneLabel))}</p>
          ${selectedBuff ? `<p class="slot-preview">${escapeHtml(REFIT.slotPreview(selectedName, selectedPower))}</p>` : ""}
        </article>`;
      }

      const buff = sim.getRunBuff(slotEntry.id);
      return `<article class="buff-slot occupied-slot${armed}" data-lane="${lane}" style="--lane-accent:${laneColor}; --slot-fill:${RUN_BUFF_LANE_COLORS[buff.lane]};"${slotKey}>
        <p class="instruction-label">${escapeHtml(REFIT.slotLabel(laneLabel))}</p>
        <p>${escapeHtml(getRunBuffDisplayName(slotEntry))}</p>
        <p class="slot-fit">${escapeHtml(getSlotPowerLabel(lane, buff, slotEntry))}</p>
        <p class="slot-preview">${escapeHtml(selectedBuff ? REFIT.occupiedPreview(selectedName, selectedPower) : buff.drawback)}</p>
      </article>`;
    }

    function offerMarkup(offer) {
      const offerId = escapeHtml(offer.offerId);
      if (offer.kind === "armament") {
        const weapon = sim.getWeapon(offer.id);
        return `<article class="offer-card" data-kind="armament" data-offer-card-id="${offerId}" style="--lane-accent:${ARMAMENT_FAMILY.accent};">
          <div>
            <div class="offer-card-head">
              <span class="offer-tag">${escapeHtml(REFIT.armamentTag)}</span>
            </div>
            <p class="offer-name">${escapeHtml(weapon.label)}</p>
            <p class="slot-fit">${escapeHtml(REFIT.armamentFit)}</p>
            <p>${escapeHtml(weapon.summary)}</p>
            <p class="offer-detail">${escapeHtml(weapon.drawback)}</p>
            <p class="offer-detail">${escapeHtml(weapon.description)}</p>
          </div>
          <button type="button" class="shop-buy" data-offer-button-id="${offerId}">${escapeHtml(REFIT.armamentButton)}</button>
        </article>`;
      }

      const buff = sim.getRunBuff(offer.id);
      const selected = sim.state.pendingBuffChoice === offer.offerId;
      return `<article class="offer-card${selected ? " selected" : ""}" data-lane="${buff.lane}" data-kind="module" data-offer-card-id="${offerId}" style="--lane-accent:${RUN_BUFF_LANE_COLORS[buff.lane]};">
        <div>
          <div class="offer-card-head">
            <span class="offer-tag">${escapeHtml(REFIT.moduleTag(RUN_BUFF_LANE_LABELS[buff.lane]))}</span>
            ${selected ? `<span class="offer-selected-mark">${escapeHtml(REFIT.selectedMark)}</span>` : ""}
          </div>
          <p class="offer-name">${escapeHtml(getRunBuffDisplayName(offer))}</p>
          <p class="slot-fit">${escapeHtml(REFIT.moduleBias(formatPercent(offer.powerScale * 100)))}</p>
          <p>${escapeHtml(buff.summary)}</p>
          <p class="offer-detail">${escapeHtml(buff.drawback)}</p>
          <p class="offer-detail">${escapeHtml(buff.description)}</p>
        </div>
        <button type="button" class="shop-buy" data-offer-button-id="${offerId}" ${selected ? "disabled" : ""}>${escapeHtml(REFIT.moduleButton(selected))}</button>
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
      slottedBuffsNode.innerHTML = RUN_BUFF_LANES.map((lane) => slotMarkup(lane, pendingOffer, pendingBuff)).join("");
      buffOffersNode.innerHTML = state.intermissionChoices.map(offerMarkup).join("");
    }

    const PANEL_RENDERERS = {
      foundry: renderShop,
      wiki: renderWikiPanel,
      intermission: renderIntermissionPanel,
    };

    function render(mode) {
      root.dataset.mode = mode;
      if (mode === "hidden") {
        root.classList.add("hidden");
        return;
      }
      const view = describeMode(mode);
      root.classList.remove("hidden");
      card.classList.toggle("compact", COMPACT_MODES.has(mode));
      card.classList.toggle("wide", WIDE_MODES.has(mode));
      card.classList.toggle("rail-only", !SECTION_BY_MODE[mode]);
      contentNode.classList.toggle("hidden", !SECTION_BY_MODE[mode]);
      for (const [sectionMode, node] of Object.entries(sections)) {
        node.classList.toggle("hidden", sectionMode !== mode);
      }
      eyebrowNode.textContent = view.eyebrow;
      titleNode.textContent = view.title;
      bodyNode.textContent = view.body;
      hintNode.textContent = view.hint;
      renderStats(view.stats);
      renderButtons(view.buttons);
      PANEL_RENDERERS[mode]?.();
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
