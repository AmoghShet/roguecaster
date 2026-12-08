(function () {
  "use strict";
  const RC = globalThis.RC;
  const { RUN_BUFF_LANES, RUN_BUFF_SLOT_LIMIT, RUN_BUFF_LANE_LABELS, RUN_BUFF_LANE_COLORS, ARMAMENT_FAMILY } =
    RC.data.constants;
  const { OVERLAY_MODES, CONTROLS, TOUCH, FOUNDRY, QUIT, REFIT, HUD } = RC.data.copy;
  const { SCREEN_ADDITIONS, LICENCES, FOUNDRY_COPY, TWISTS, TWIST_COPY, WAGERS, TEMPER_RULES, REFIT_COPY } = RC.data.v3;
  const { TEMPER_STEP } = RC.data.modules;
  const { PERMANENT_UPGRADES } = RC.data.upgrades;
  const { getRunBuffDisplayName, getRunBuffScale, getRunBuffOutputScale, getSlotPowerLabel, formatPercent } = RC.data.modules;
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
    directive: "compact",
  };
  const SECTION_BY_MODE = {
    controls: "controlsSection",
    foundry: "shopSection",
    wiki: "wikiSection",
    intermission: "intermissionSection",
  };

  // run: what the overlay itself keeps about the run in progress ({ marksAtStart }).
  const STAT_VALUES = {
    Wave: (state) => state.wave,
    Score: (state) => state.score,
    Health: (state) => Math.ceil(state.player.health),
    Kills: (state) => state.kills,
    Marks: (state, run) => state.bankedPoints - run.marksAtStart,
    [TWIST_COPY.statLabel]: (state) => state.twists.active.map((id) => TWISTS[id].label).join(" + "),
  };

  // The screen before the refit that says what the next wave's twists change and pay.
  function describeDirective(ids) {
    const twists = ids.map((id) => TWISTS[id]);
    const pay = twists.reduce((sum, twist) => sum + twist.pay, 0);
    return {
      eyebrow: TWIST_COPY.eyebrow,
      title: twists.length === 1 ? twists[0].label : TWIST_COPY.two,
      body: twists.length === 1 ? twists[0].change : twists.map((twist) => `${twist.label}: ${twist.change}`).join(" "),
      hint: TWIST_COPY.pays(pay),
      stats: [],
      buttons: [{ text: TWIST_COPY.acknowledge, action: "acknowledge-directive" }],
    };
  }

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

  function bayHead(label, titleHtml, readoutLabel, readoutHtml) {
    return `<div class="bay-head">
      <div>
        <p class="label">${escapeHtml(label)}</p>
        <p class="bay-title">${titleHtml}</p>
      </div>
      <div class="bay-readout">
        <p class="label">${escapeHtml(readoutLabel)}</p>
        <p class="bay-value">${readoutHtml}</p>
      </div>
    </div>
    <div class="glyphs"></div>`;
  }

  // The Controls screen carries both sets; the stylesheet shows the one for the input in use.
  function bindingsMarkup(input, bindings, note) {
    const cells = bindings
      .map(
        (binding) => `<div class="binding plate inset">
          <p class="label">${escapeHtml(binding.label)}</p>
          <p class="binding-keys">${keyCapsMarkup(binding.keys)}</p>
        </div>`,
      )
      .join("");
    return `<div class="instruction-grid" data-for="${input}">${cells}</div>
      <p class="controls-notes console-line" data-for="${input}">${escapeHtml(note)}</p>`;
  }

  function shellMarkup() {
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
            ${bindingsMarkup("keys", CONTROLS.bindings, CONTROLS.note)}
            ${bindingsMarkup("touch", CONTROLS.touchBindings, CONTROLS.touchNote)}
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
        <section class="refit hidden" id="intermissionSection">
          <div class="offer-grid" id="buffOffers"></div>
          <div class="socket-rail" id="slottedBuffs"></div>
          <div class="wager-row hidden" id="wagerRow"></div>
        </section>
      </div>
      <aside class="console-rail plate">
        <div class="overlay-stats hidden" id="overlayStats"></div>
        <div class="button-column" id="overlayActions"></div>
        <p class="fine-print console-line" id="overlayHint"></p>
        <input class="code-line" id="overlayCode" type="text" autocomplete="off" autocapitalize="none" autocorrect="off"
          spellcheck="false" enterkeyhint="done" placeholder="${escapeHtml(TOUCH.code)}" aria-label="${escapeHtml(TOUCH.code)}" />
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

  // A phone has no keyboard to type an override on, so its pause hold carries a line to type one
  // into. The sim's own codes go to it a letter at a time, as key presses would; READOUT_CODE is
  // the interface's, and shows the frame readout.
  const READOUT_CODE = "stats";

  function wireCodeLine(node, sim, onReadout) {
    function accept() {
      node.value = "";
      node.placeholder = TOUCH.codeAccepted;
      node.blur();
    }
    node.addEventListener("input", (event) => {
      const taken = [...(event.data || "")].some((letter) => sim.processCheatKey(letter));
      if (taken) {
        accept();
      } else if (node.value.toLowerCase().endsWith(READOUT_CODE)) {
        onReadout();
        accept();
      }
    });
    node.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        node.blur();
      }
    });
    node.addEventListener("blur", () => {
      node.value = "";
      // Safari leaves the page pushed up where the keyboard was.
      window.scrollTo(0, 0);
    });
  }

  // hooks: { showcase(request), readout(), afterDeath(callback) }, see createInterface.
  function createOverlay(sim, hooks) {
    const { showcase } = hooks;
    const root = requireElement("overlay");
    const stage = requireElement("stage");
    root.innerHTML = shellMarkup();

    const card = requireElement("overlayCard");
    const eyebrowNode = requireElement("overlayEyebrow");
    const titleNode = requireElement("overlayTitle");
    const bodyNode = requireElement("overlayBody");
    const hintNode = requireElement("overlayHint");
    const codeNode = requireElement("overlayCode");
    const run = { marksAtStart: sim.state.bankedPoints };
    sim.on("runReset", () => {
      run.marksAtStart = sim.state.bankedPoints;
    });
    wireCodeLine(codeNode, sim, hooks.readout);
    const statsNode = requireElement("overlayStats");
    const actionsNode = requireElement("overlayActions");
    const contentNode = requireElement("overlayContent");
    const recordNode = requireElement("startRecord");
    const shopPoints = requireElement("shopPoints");
    const shopList = requireElement("shopList");
    const slottedBuffsNode = requireElement("slottedBuffs");
    const buffOffersNode = requireElement("buffOffers");
    const wagerRow = requireElement("wagerRow");
    const sections = Object.fromEntries(
      Object.entries(SECTION_BY_MODE).map(([mode, id]) => [mode, requireElement(id)]),
    );
    const nav = RC.ui.createNav(root, sim);
    const archive = RC.ui.createArchive(root, showcase, () => nav.sync("wiki"));
    let shownMode = null;
    let shopLevels = null;
    let lastPrimedOffer = null;

    function refitContext() {
      const state = sim.state;
      const pendingOffer = sim.getIntermissionOffer(state.pendingBuffChoice);
      return {
        pendingOffer,
        pendingBuff: pendingOffer?.kind === "module" ? sim.getRunBuff(pendingOffer.id) : null,
        hasArmamentOffer: state.intermissionChoices.some((offer) => offer.kind === "armament"),
      };
    }

    // What the wave just cleared paid or cost through V3's rules, for the refit's one line of news.
    function refitNews() {
      const { twists, refit } = sim.state;
      const lines = [];
      if (refit.result?.id === "overpressure") {
        lines.push(REFIT_COPY.overclocked);
      } else if (refit.result) {
        lines.push(refit.result.won ? REFIT_COPY.wagerWon(refit.result.marks) : REFIT_COPY.wagerLost(refit.result.marks));
      }
      if (twists.paid > 0) {
        lines.push(TWIST_COPY.paid(twists.paid));
      }
      return lines.join(" ");
    }

    function describeMode(mode) {
      if (mode === "directive") {
        return describeDirective(sim.state.twists.next);
      }
      const definition = OVERLAY_MODES[mode];
      if (!definition) {
        throw new Error(`Unknown overlay mode "${mode}".`);
      }
      if (mode !== "intermission") {
        return definition;
      }
      const { pendingOffer, pendingBuff, hasArmamentOffer } = refitContext();
      return {
        eyebrow: "",
        title: definition.title(Boolean(pendingOffer)),
        body: `${definition.body(
          pendingOffer && pendingBuff ? getRunBuffDisplayName(pendingOffer) : null,
          hasArmamentOffer,
        )}${!pendingOffer && sim.state.refit.temperOpen ? ` ${REFIT_COPY.temperBody}` : ""}`,
        hint: pendingOffer ? "" : refitNews(),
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
          return statMarkup(label, read(sim.state, run));
        })
        .join("");
    }

    function renderButtons(buttons) {
      actionsNode.innerHTML = buttons
        .map(
          (button, index) =>
            `<button type="button"${index === 0 ? " data-cursor-home" : ""} data-action="${escapeHtml(button.action)}">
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
      let homeGiven = false;
      shopList.innerHTML = Object.entries(PERMANENT_UPGRADES)
        .map(([id, upgrade]) => {
          const level = state.persistentUpgrades[id] || 0;
          const cost = sim.getUpgradeCost(id);
          const isMaxed = cost === null;
          const canAfford = cost !== null && state.bankedPoints >= cost;
          const home = canAfford && !homeGiven ? " data-cursor-home" : "";
          homeGiven = homeGiven || canAfford;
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
            <button type="button" class="shop-buy" data-upgrade-id="${escapeHtml(id)}"${home} ${!canAfford || isMaxed ? "disabled" : ""}>
              <span>${escapeHtml(isMaxed ? FOUNDRY.maxed : FOUNDRY.buy(cost))}</span>${isMaxed ? "" : '<b class="mark"></b>'}
            </button>
          </article>`;
        })
        .join("");
      shopLevels = levels;
      // V3's licences: one row each, on a shelf of their own under v1's upgrades.
      shopList.innerHTML += `<div class="shop-shelf">
          <p class="label">${escapeHtml(FOUNDRY_COPY.licences)}</p>
          <p class="shop-desc">${escapeHtml(FOUNDRY_COPY.licencesNote)}</p>
        </div>${Object.entries(LICENCES)
          .map(([id, licence]) => {
            const owned = sim.hasLicence(id);
            const canAfford = !owned && state.bankedPoints >= licence.cost;
            const home = canAfford && !homeGiven ? " data-cursor-home" : "";
            homeGiven = homeGiven || canAfford;
            return `<article class="shop-row plate inset spined${owned ? " maxed" : ""}">
              <div class="pips"><i${owned ? ' class="on"' : ""}></i></div>
              <div class="shop-copy">
                <p class="shop-name">${escapeHtml(licence.label)}</p>
                <p class="shop-desc">${escapeHtml(licence.description)}</p>
              </div>
              <p class="shop-level">${escapeHtml(FOUNDRY.level(owned ? 1 : 0, 1))}</p>
              <button type="button" class="shop-buy" data-licence-id="${escapeHtml(id)}"${home} ${canAfford ? "" : "disabled"}>
                <span>${escapeHtml(owned ? FOUNDRY.maxed : FOUNDRY.buy(licence.cost))}</span>${owned ? "" : '<b class="mark"></b>'}
              </button>
            </article>`;
          })
          .join("")}`;
    }

    // A socket is a control only while a module is primed; until then the rail just reports the frame.
    // Primed, each shows what the module would put out there, and a seated module is struck through:
    // seating over it strips it.
    function socketMarkup(lane, primedOffer, primedBuff) {
      const seated = sim.state.runBuffs[lane];
      const seatedBuff = seated ? sim.getRunBuff(seated.id) : null;
      const laneColor = RUN_BUFF_LANE_COLORS[lane];
      const fill = seatedBuff ? ` --slot-fill:${RUN_BUFF_LANE_COLORS[seatedBuff.lane]};` : "";
      const head = `<i class="socket-pip"></i>
        <span class="label">${escapeHtml(REFIT.slotLabel(RUN_BUFF_LANE_LABELS[lane]))}</span>
        <span class="socket-name">${escapeHtml(seated ? getRunBuffDisplayName(seated) : REFIT.openSocket)}</span>`;
      const classes = `refit-socket plate inset${seated ? " seated" : ""}`;
      const style = `style="--lane-accent:${laneColor};${fill}"`;

      const temperable = !primedBuff && sim.state.refit.temperOpen && seated && (seated.temper || 0) < TEMPER_RULES.maxLevel;
      if (temperable) {
        const output = formatPercent(getRunBuffOutputScale(lane, seatedBuff, seated) * TEMPER_STEP * 100);
        const mark = `Mk ${"I".repeat((seated.temper || 0) + 2)}`;
        return `<button type="button" class="${classes} temperable" ${style} data-temper-lane="${lane}">
          ${head}<span class="socket-power">${escapeHtml(REFIT_COPY.temperTo(mark, output))}</span>
        </button>`;
      }
      if (!primedBuff) {
        const power = seated
          ? `<span class="socket-power" data-fit="${fitState(lane, seatedBuff)}">${escapeHtml(getSlotPowerLabel(lane, seatedBuff, seated))}</span>`
          : "";
        return `<div class="${classes}" ${style}>${head}${power}</div>`;
      }
      const home = lane === primedBuff.lane ? " data-cursor-home" : "";
      return `<button type="button" class="${classes}" ${style} data-slot-key="${lane}"${home}>
        ${head}<span class="socket-power" data-fit="${fitState(lane, primedBuff)}">${escapeHtml(getSlotPowerLabel(lane, primedBuff, primedOffer))}</span>
      </button>`;
    }

    function offerMarkup(offer, index) {
      const offerId = escapeHtml(offer.offerId);
      const stepsBackTo = lastPrimedOffer ? lastPrimedOffer === offer.offerId : index === 0;
      const home = !sim.state.pendingBuffChoice && stepsBackTo ? " data-cursor-home" : "";
      if (offer.kind === "armament") {
        const weapon = sim.getWeapon(offer.id);
        const [, held] = sim.state.weaponInventory;
        const fit = held ? REFIT_COPY.replaces(sim.getWeapon(held).label) : REFIT.armamentFit;
        return `<button type="button" class="offer-card plate spined" data-kind="armament" data-offer-id="${offerId}"${home} style="--lane-accent:${ARMAMENT_FAMILY.accent}; --accent:${ARMAMENT_FAMILY.accent};">
          <span class="offer-tag">${escapeHtml(REFIT.armamentTag)}</span>
          <span class="offer-name">${escapeHtml(weapon.label)}</span>
          <span class="offer-grade">${escapeHtml(fit)}</span>
          <span class="offer-up">${escapeHtml(weapon.summary)}</span>
          <span class="offer-down">${escapeHtml(weapon.drawback)}</span>
        </button>`;
      }

      const buff = sim.getRunBuff(offer.id);
      const laneColor = RUN_BUFF_LANE_COLORS[buff.lane];
      const primed = sim.state.pendingBuffChoice === offer.offerId;
      const grade = `${offer.variantLabel} // ${REFIT.moduleBias(formatPercent(offer.powerScale * 100))}`;
      return `<button type="button" class="offer-card plate spined${primed ? " primed" : ""}" data-kind="module" data-offer-id="${offerId}"${home} style="--lane-accent:${laneColor}; --accent:${laneColor};">
        <span class="offer-tag">${escapeHtml(REFIT.moduleTag(RUN_BUFF_LANE_LABELS[buff.lane]))}</span>
        <span class="offer-name">${escapeHtml(buff.label)}</span>
        <span class="offer-grade" data-variant="${escapeHtml(offer.variantId)}">${escapeHtml(grade)}</span>
        <span class="offer-up">${escapeHtml(buff.summary)}</span>
        <span class="offer-down">${escapeHtml(buff.drawback)}</span>
      </button>`;
    }

    function renderIntermissionPanel() {
      const state = sim.state;
      const { pendingOffer, pendingBuff } = refitContext();
      sections.intermission.dataset.state = pendingBuff ? "primed" : "idle";
      buffOffersNode.innerHTML = state.intermissionChoices.map(offerMarkup).join("");
      slottedBuffsNode.innerHTML = RUN_BUFF_LANES.map((lane) => socketMarkup(lane, pendingOffer, pendingBuff)).join("");
      const { offer, accepted } = state.refit;
      wagerRow.classList.toggle("hidden", !offer);
      wagerRow.innerHTML = offer
        ? `<button type="button" class="wager-card plate inset" data-wager="${escapeHtml(offer)}" aria-pressed="${accepted}">
            <span class="offer-tag">${escapeHtml(REFIT_COPY.wagerTag)}</span>
            <span class="wager-name">${escapeHtml(WAGERS[offer].label)}</span>
            <span class="wager-terms"><span class="offer-down">${escapeHtml(WAGERS[offer].stake)}</span><span class="offer-up">${escapeHtml(WAGERS[offer].prize)}</span></span>
            <span class="wager-state">${escapeHtml(accepted ? REFIT_COPY.wagerTaken : REFIT_COPY.wagerTake)}</span>
          </button>`
        : "";
      lastPrimedOffer = state.pendingBuffChoice;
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
        lastPrimedOffer = null;
        root.classList.add("hidden");
        nav.clear();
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
      eyebrowNode.classList.toggle("hidden", !view.eyebrow);
      titleNode.textContent = view.title;
      bodyNode.textContent = view.body;
      hintNode.textContent = view.hint;
      hintNode.classList.toggle("hidden", !view.hint);
      codeNode.placeholder = TOUCH.code;
      renderStats([
        ...view.stats,
        ...(SCREEN_ADDITIONS[mode]?.stats || []),
        ...(mode === "pause" && sim.state.twists.active.length ? [TWIST_COPY.statLabel] : []),
      ]);
      renderButtons(view.buttons);
      PANEL_RENDERERS[mode]?.();
      if (mode !== shownMode) {
        shownMode = mode;
        replay(card, "arriving");
      }
      nav.sync(mode === "intermission" ? `intermission:${sim.state.pendingBuffChoice}` : mode);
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
      "acknowledge-directive": () => sim.acknowledgeDirective(),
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
      const licence = event.target.closest("[data-licence-id]");
      if (licence) {
        if (sim.buyLicence(licence.dataset.licenceId)) {
          sim.playSfx("moduleSelect");
          render("foundry");
          hintNode.textContent = FOUNDRY_COPY.bought(LICENCES[licence.dataset.licenceId].label);
          hintNode.classList.remove("hidden");
        }
        return;
      }
      const button = event.target.closest("[data-upgrade-id]");
      if (!button) {
        return;
      }
      sim.purchaseUpgrade(button.dataset.upgradeId);
    });

    buffOffersNode.addEventListener("click", (event) => {
      const card = event.target.closest("[data-offer-id]");
      if (card) {
        sim.chooseOfferedBuff(card.dataset.offerId, "card");
      }
    });

    slottedBuffsNode.addEventListener("click", (event) => {
      const temper = event.target.closest("[data-temper-lane]");
      if (temper) {
        sim.temperModule(temper.dataset.temperLane);
        return;
      }
      const slot = event.target.closest("[data-slot-key]");
      if (!slot) {
        return;
      }
      sim.chooseBuffSlot(slot.dataset.slotKey);
    });

    wagerRow.addEventListener("click", (event) => {
      if (event.target.closest("[data-wager]")) {
        sim.toggleWager();
      }
    });

    sim.on("overlay", ({ mode }) => {
      if (mode === "gameover") {
        // Shown once the frame has finished dying. By then the player may have moved on.
        hooks.afterDeath(() => {
          if (sim.state.overlayMode === "gameover") {
            render("gameover");
          }
        });
        return;
      }
      render(mode);
    });
    sim.on("overlayRefresh", ({ hint }) => {
      render(sim.state.overlayMode);
      hintNode.textContent = hint;
      hintNode.classList.remove("hidden");
    });

    render(sim.state.overlayMode);

    return { handleKey: nav.handleKey };
  }

  RC.ui.createOverlay = createOverlay;
})();
