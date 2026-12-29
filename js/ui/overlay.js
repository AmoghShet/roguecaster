(function () {
  "use strict";
  const RC = globalThis.RC;
  const { RUN_BUFF_LANES, RUN_BUFF_SLOT_LIMIT, RUN_BUFF_LANE_LABELS, RUN_BUFF_LANE_COLORS, ARMAMENT_FAMILY } =
    RC.data.constants;
  const { OVERLAY_MODES, CONTROLS, TOUCH, FOUNDRY, REFIT, HUD } = RC.data.copy;
  const {
    SCREEN_ADDITIONS, LICENCES, FOUNDRY_COPY, FOUNDRY_SHELVES, TWISTS, TWIST_COPY, FORMATIONS, FORMATION_COPY, CACHE_COPY, HOSTILES, ELITES, WAGERS, TEMPER_RULES, REFIT_COPY,
    SEALS, SEAL_RULES, SEAL_COPY, ARCHIVE_COPY, DISTRICTS, ARMAMENTS, PAUSE_ARCHIVE, KIT_COPY, LICENCE_COPY, SETTINGS_COPY, VIEW_COPY, BACK_COPY, INTRO_RULES, INTRO_COPY, FIRST_GUIDES, FIRST_GUIDE_COPY, FOUNDRY_GUIDES,
    GRENADES, DISTRICT_COPY, STARTS, START_RULES, ENTRY_COPY, PAD_COPY, DEATH_COPY,
  } = RC.data.v3;
  const { WEAPON_DEFS } = RC.data.weapons;
  const { TEMPER_STEP } = RC.data.modules;
  const { PERMANENT_UPGRADES } = RC.data.upgrades;
  const { getRunBuffDisplayName, getRunBuffScale, getRunBuffOutputScale, getSlotPowerLabel, formatPercent } = RC.data.modules;
  const { requireElement, escapeHtml, replay, motionMs } = RC.ui.dom;

  // menu: title and breakers over the idle cast-site. compact: one stacked console.
  // wide: head, bay and control rail across the whole stage.
  const LAYOUT_BY_MODE = {
    start: "menu",
    pause: "compact",
    gameover: "compact",
    foundry: "wide",
    wiki: "wide",
    controls: "wide",
    settings: "wide",
    intermission: "wide",
    directive: "compact",
  };
  const SECTION_BY_MODE = {
    controls: "controlsSection",
    foundry: "shopSection",
    wiki: "wikiSection",
    settings: "settingsSection",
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
    [SEAL_COPY.statLabel]: (state) => SEALS[state.seal.level - 1].label,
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
  // keys ("Mouse 1" is one key, and so is a name of several words, "Relay Sight"), a run of
  // capitals is one key per letter. A controller's bumpers, triggers and stick presses are one
  // key each, as they are printed on it ("RB", "L3").
  const PAD_KEY = /^[LR][BTS1-3]$/;
  const KEY_TOKEN = /Mouse \d|[LR][BTS1-3](?![A-Za-z0-9])|[A-Z][a-z]+(?: [A-Z][a-z]+)*|[A-Z]+|\d+|[a-z]+|[^\sA-Za-z0-9]/g;
  const KEY_JOIN = /^[a-z]+$|^[^A-Za-z0-9]$/;
  const KEY_RUN = /^[A-Z]{2,}$/;

  function keyCapsMarkup(keys) {
    return keys
      .match(KEY_TOKEN)
      .map((token) => {
        if (KEY_JOIN.test(token)) {
          return `<span class="key-join">${escapeHtml(token)}</span>`;
        }
        return (KEY_RUN.test(token) && !PAD_KEY.test(token) ? [...token] : [token])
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

  // The Controls screen carries every set (keys, touch, and a controller's by its make); the
  // stylesheet shows the one its tabs have chosen, in the words of the device or of the
  // controller last used.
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
        <button type="button" class="head-back hidden" id="overlayBack"><i class="chevron"></i><span>${escapeHtml(BACK_COPY.label)}</span></button>
        <div class="head-title">
          <p class="eyebrow" id="overlayEyebrow"></p>
          <h1 id="overlayTitle"></h1>
          <p class="head-callout hidden" id="overlayCallout"></p>
        </div>
        <p class="lede" id="overlayBody"></p>
        <button type="button" class="guide-toggle hidden" id="overlayGuideToggle" data-action="toggle-guide" aria-pressed="false" aria-label="${escapeHtml(FIRST_GUIDE_COPY.againLabel)}"><span>${escapeHtml(FIRST_GUIDE_COPY.again)}</span></button>
      </header>
      <div class="console-guide plate hidden" id="overlayGuide"><span class="label">${escapeHtml(FIRST_GUIDE_COPY.tag)}</span><div class="guide-lines" id="overlayGuideText"></div></div>
      <div class="console-bay" id="overlayContent">
        <section class="bay-section plate riveted hidden" id="controlsSection">
          <div class="bay-scroll">
            <nav class="shop-shelves control-sets">
              <button type="button" class="shop-tab" data-control-set="own"><i class="lamp"></i><span data-for="keys">${escapeHtml(PAD_COPY.sets.keys)}</span><span data-for="touch">${escapeHtml(PAD_COPY.sets.touch)}</span></button>
              <button type="button" class="shop-tab" data-control-set="pad"><i class="lamp"></i><span>${escapeHtml(PAD_COPY.sets.pad)}</span></button>
            </nav>
            ${bindingsMarkup("keys", CONTROLS.bindings, CONTROLS.note)}
            ${bindingsMarkup("touch", CONTROLS.touchBindings, CONTROLS.touchNote)}
            ${Object.entries(PAD_COPY.names).map(([make, names]) => bindingsMarkup(`pad:${make}`, PAD_COPY.bindings(names), PAD_COPY.note)).join("")}
          </div>
        </section>
        <section class="bay-section plate riveted hidden" id="shopSection">
          <div class="bay-scroll">
            ${bayHead(
              FOUNDRY.label,
              escapeHtml(FOUNDRY.title),
              FOUNDRY.pointsLabel,
              `<b class="mark"></b><span id="shopPoints">0</span><span class="spent" id="shopSpent" aria-hidden="true"></span>`,
            )}
            <div class="shop-list" id="shopList"></div>
          </div>
        </section>
        <section class="codex hidden" id="wikiSection"></section>
        <section class="settings bay-section plate riveted hidden" id="settingsSection"></section>
        <section class="refit hidden" id="intermissionSection">
          <div class="offer-grid" id="buffOffers"></div>
          <div class="socket-rail" id="slottedBuffs"></div>
          <div class="wager-row hidden" id="wagerRow"></div>
        </section>
      </div>
      <aside class="console-rail plate" id="overlayRail">
        <div class="overlay-stats hidden" id="overlayStats"></div>
        <div class="button-column" id="overlayActions"></div>
        <p class="fine-print console-line" id="overlayHint"></p>
        <input class="code-line" id="overlayCode" type="text" autocomplete="off" autocapitalize="none" autocorrect="off"
          spellcheck="false" enterkeyhint="done" placeholder="${escapeHtml(TOUCH.code)}" aria-label="${escapeHtml(TOUCH.code)}" />
      </aside>
    </div>
    <div class="record-strip plate hidden" id="startRecord"></div>
    <button type="button" class="corner-gear hidden" id="overlaySettings" data-action="open-settings" aria-label="${escapeHtml(SETTINGS_COPY.open)}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M10.3 2h3.4l.5 2.6 1.7.7 2.2-1.5 2.4 2.4-1.5 2.2.7 1.7 2.6.5v3.4l-2.6.5-.7 1.7 1.5 2.2-2.4 2.4-2.2-1.5-1.7.7-.5 2.6h-3.4l-.5-2.6-1.7-.7-2.2 1.5-2.4-2.4 1.5-2.2-.7-1.7L2 13.7v-3.4l2.6-.5.7-1.7-1.5-2.2 2.4-2.4 2.2 1.5 1.7-.7zM12 8.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2z" /></svg>
    </button>`;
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
    const { showcase, settings } = hooks;
    const { hold } = RC.ui;
    const root = requireElement("overlay");
    const stage = requireElement("stage");
    root.innerHTML = shellMarkup();

    const card = requireElement("overlayCard");
    const eyebrowNode = requireElement("overlayEyebrow");
    const titleNode = requireElement("overlayTitle");
    const calloutNode = requireElement("overlayCallout");
    const bodyNode = requireElement("overlayBody");
    const hintNode = requireElement("overlayHint");
    const guideNode = requireElement("overlayGuide");
    const guideText = requireElement("overlayGuideText");
    const guideToggle = requireElement("overlayGuideToggle");
    const backNode = requireElement("overlayBack");
    const railNode = requireElement("overlayRail");
    const gearNode = requireElement("overlaySettings");
    const settingsNode = requireElement("settingsSection");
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
    const shopSpent = requireElement("shopSpent");
    const shopList = requireElement("shopList");
    const slottedBuffsNode = requireElement("slottedBuffs");
    const buffOffersNode = requireElement("buffOffers");
    const wagerRow = requireElement("wagerRow");
    const sections = Object.fromEntries(
      Object.entries(SECTION_BY_MODE).map(([mode, id]) => [mode, requireElement(id)]),
    );
    // A press that cannot do what it asks is answered: the control jolts (styles: .refused), and
    // it is heard. One that only came too soon, before the screen takes presses, jolts and is
    // not heard: a shot still being fired as a refit comes up would knock at every refit.
    function refuse(control, heard) {
      replay(control, "refused");
      if (heard) {
        sim.playSfx("uiRefuse");
      }
    }
    const nav = RC.ui.createNav(
      root,
      sim,
      (row, direction, held) => {
        const id = row.dataset.setting;
        const next = settings.position(id) + direction;
        if (next < 0 || next > settings.definitions.find((each) => each.id === id).steps) {
          // The end of the bar. A key held down against it knocks once, not at every repeat.
          if (!held) {
            refuse(row, true);
          }
        } else if (!changeSetting(id, next)) {
          sim.playSfx("uiMove");
        }
      },
      (control) => refuse(control, false),
    );
    const archive = RC.ui.createArchive(root, showcase, () => nav.sync("wiki"), (record) => sim.hasRecord(record), (id) => sim.hasLicence(id));
    let shownMode = null;
    // The page's first screen, the start screen, powers on: its plates come on one after another
    // as the frame's instruments do (styles: .overlay[data-power]), with presses counting
    // throughout, and any press ends it. Once: every later arrival there is the ordinary one.
    const POWER_MS = 650;
    let powered = false;
    function endPower() {
      delete root.dataset.power;
    }
    // A screen that closes into play is hidden at once, as far as anything that asks is told,
    // and is drawn leaving over the play for this long (styles: .overlay.leaving, --move-leave);
    // it takes no press. Play is the player's from the press that closed it.
    // Between two screens nothing leaves: the next one arrives at once.
    const leaveMs = motionMs("leave");
    let leaving = 0;
    function endLeaving() {
      clearTimeout(leaving);
      root.classList.remove("leaving");
    }
    // What the Foundry last drew: the shelf, the marks, and each row's lit pips and level by
    // key; null until it has drawn once. A press that changes one of them has it drawn hot as it
    // is redrawn (styles: .glow), and marks spent fall away under the total (.spent).
    let shopShown = null;
    let shelf = FOUNDRY_SHELVES[0].id;
    // The Controls screen's set in view: "own" (the device's keys or touch) or "pad".
    let controlSet = "own";
    // The Foundry's first visit: "on" while one row is being pointed out, "done" once it has been
    // bought, "off" otherwise.
    let guided = "off";
    // A screen's guide plate: "auto" shows what the screen is explaining for the first time, if
    // anything; "open" shows all of the screen's guides because the player asked; "closed" none.
    let help = "auto";
    let lastPrimedOffer = null;

    // The shelf that holds the licence the Foundry is introduced with.
    function introShelf() {
      return LICENCES[INTRO_RULES.licence].shelf || "licences";
    }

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
    // The guide the refit now open carries, at the step it is on; none while an armament waits
    // for the weapon it replaces, which that screen says for itself.
    function refitGuide(step) {
      const guide = FIRST_GUIDES[sim.state.notes.refit];
      const { pendingOffer } = refitContext();
      return (guide && pendingOffer?.kind !== "armament" && guide[step]) || "";
    }

    // Every guide that bears on the refit as it stands, for when the player asks to read them.
    function refitHelp(step) {
      const { refit, intermissionChoices } = sim.state;
      if (step === "seat") {
        return [FIRST_GUIDES.sockets.seat];
      }
      return [
        FIRST_GUIDES.sockets.pick,
        ...(intermissionChoices.some((offer) => offer.kind === "armament") ? [FIRST_GUIDES.armamentOffer.pick] : []),
        ...(refit.offer ? [FIRST_GUIDES.wager.pick] : []),
        ...(intermissionChoices.some((offer) => offer.intercept) ? [FIRST_GUIDES.intercept.pick] : []),
        FIRST_GUIDES.variants.pick,
      ];
    }

    // The wave ahead, where the Relay has drawn a formation for it.
    function forecast() {
      const { formation, wave } = sim.state;
      // A capstone's wave is forecast by its name (sim/bosses.js).
      const capstone = sim.capstoneAt(wave + 1);
      if (capstone) {
        return FORMATION_COPY.forecast([RC.data.bosses.BOSSES[capstone].label]);
      }
      return formation.wave === wave + 1 && formation.next.length ? FORMATION_COPY.forecast(formation.next.map((id) => FORMATIONS[id].label)) : "";
    }

    function refitNews() {
      const { twists, refit, arrival, wave } = sim.state;
      const lines = [];
      if (arrival.refits > 0) {
        lines.push(ENTRY_COPY.refit(arrival.of - arrival.refits + 1, arrival.of, wave + 1));
      }
      if (refit.result?.id === "overpressure") {
        lines.push(REFIT_COPY.overclocked);
      } else if (refit.result) {
        lines.push(refit.result.won ? REFIT_COPY.wagerWon(refit.result.marks) : REFIT_COPY.wagerLost(refit.result.marks));
      }
      if (twists.paid > 0) {
        lines.push(TWIST_COPY.paid(twists.paid));
      }
      // What the wave's cache paid, if it was opened.
      const { formation, cache } = sim.state;
      if (cache.prize.intercept) {
        const led = formation.next.filter((id) => FORMATIONS[id].answers.length > 0).map((id) => FORMATIONS[id].label);
        lines.push(led.length ? CACHE_COPY.news(led) : CACHE_COPY.newsAny);
      }
      return lines.join(" ");
    }

    // What a record is called where the game lists what a run first met.
    function recordLabel(id) {
      const [kind, key] = id.split(":");
      const labels = {
        district: () => DISTRICTS.find((district) => district.id === key).label,
        twist: () => TWISTS[key].label,
        formation: () => FORMATIONS[key].label,
        hostile: () => HOSTILES[key].label,
        elite: () => ELITES[key].label,
        wager: () => WAGERS[key].label,
        weapon: () => ARMAMENTS[key].label,
        grenade: () => GRENADES[key].label,
        seal: () => SEAL_COPY.broken(SEALS[Number(key) - 1].label),
      };
      if (!labels[kind]) {
        throw new Error(`No name for record "${id}".`);
      }
      return labels[kind]();
    }

    function describeMode(mode) {
      if (mode === "settings") {
        // Reached from the start menu or from the pause hold, and it leads back to whichever.
        const back = sim.state.running ? { text: SETTINGS_COPY.backToPause, action: "back-pause" } : { text: SETTINGS_COPY.back, action: "back-menu" };
        return { eyebrow: "", title: SETTINGS_COPY.title, body: SETTINGS_COPY.body, hint: "", stats: [], buttons: [back, { text: SETTINGS_COPY.reset, action: "reset-settings" }] };
      }
      if (mode === "directive") {
        const note = sim.state.notes.directive;
        return { ...describeDirective(sim.state.twists.next), guide: note ? FIRST_GUIDES[note] : "", help: [FIRST_GUIDES.directive] };
      }
      if (!OVERLAY_MODES[mode]) {
        throw new Error(`Unknown overlay mode "${mode}".`);
      }
      // V3: under its title the game-over screen calls out what broke the frame, and it does not
      // restate its buttons.
      const definition = mode === "gameover" && !sim.v3.classic
        ? { ...OVERLAY_MODES[mode], callout: DEATH_COPY.callout(sim.state.lastHurt.cause), body: DEATH_COPY.body, hint: "" }
        : OVERLAY_MODES[mode];
      // During a paused run the Archive is a side trip from the pause screen.
      if (mode === "wiki" && sim.state.running) {
        return { ...definition, ...PAUSE_ARCHIVE };
      }
      // A save with marks for its first licence is pointed at the Foundry from both menus it
      // can be reached from, and on that first visit at the one row.
      if (mode === "gameover" && sim.isFoundryDue()) {
        return { ...definition, hint: INTRO_COPY.due, buttons: [{ text: INTRO_COPY.button, action: "foundry-after-run", due: true }, ...definition.buttons] };
      }
      if (mode === "start" && sim.isFoundryDue()) {
        return { ...definition, hint: INTRO_COPY.due, buttons: definition.buttons.map((button) => (button.action === "open-foundry" ? { ...button, due: true } : button)) };
      }
      if (mode === "foundry") {
        const said = guided === "off" ? "" : INTRO_COPY[guided === "on" ? "guide" : "done"](LICENCES[INTRO_RULES.licence].label, FOUNDRY_SHELVES.find(({ id }) => id === introShelf()).label);
        return { ...definition, guide: said, help: [FOUNDRY_GUIDES.foundry, FOUNDRY_GUIDES[shelf]] };
      }
      if (mode === "gameover" && sim.state.newRecords.length) {
        const met = ARCHIVE_COPY.firstMet(sim.state.newRecords.map(recordLabel));
        return { ...definition, hint: definition.hint ? `${definition.hint} ${met}` : met };
      }
      if (mode !== "intermission") {
        return definition;
      }
      const { pendingOffer, pendingBuff, hasArmamentOffer } = refitContext();
      if (pendingOffer?.kind === "armament") {
        return {
          eyebrow: "",
          title: REFIT_COPY.rigTitle,
          body: REFIT_COPY.rigBody(sim.getWeapon(pendingOffer.id).label),
          hint: "",
          stats: definition.stats,
          buttons: definition.buttons,
        };
      }
      return {
        eyebrow: forecast(),
        title: definition.title(Boolean(pendingOffer)),
        body: `${definition.body(
          pendingOffer && pendingBuff ? getRunBuffDisplayName(pendingOffer) : null,
          hasArmamentOffer,
        )}${!pendingOffer && sim.state.refit.temperOpen ? ` ${REFIT_COPY.temperBody}` : ""}`,
        hint: pendingOffer ? "" : refitNews(),
        guide: refitGuide(pendingOffer ? "seat" : "pick"),
        help: refitHelp(pendingOffer ? "seat" : "pick"),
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

    // The cursor starts on the first button, or on the one the player is being pointed at.
    function renderButtons(buttons) {
      const home = Math.max(0, buttons.findIndex((button) => button.due));
      actionsNode.innerHTML = buttons
        .map(
          (button, index) =>
            `<button type="button"${index === home ? " data-cursor-home" : ""}${button.due ? ' class="due"' : ""} data-action="${escapeHtml(button.action)}">
              <i class="lamp"></i><span>${escapeHtml(button.text)}</span>
            </button>`,
        )
        .join("");
    }

    // The HUD is put away behind the menus, so the standing record is shown on the start screen.
    function renderRecord() {
      recordNode.innerHTML =
        statMarkup(HUD.bestLabel, sim.state.bestScore) +
        (sim.ownsOverhead() ? statMarkup(VIEW_COPY.bestLabel, sim.v3.save.bests.overhead.score) : "") +
        `<div class="overlay-stat">
          <p class="label">${escapeHtml(FOUNDRY.pointsLabel)}</p>
          <p class="readout"><b class="mark"></b>${escapeHtml(sim.state.bankedPoints)}</p>
        </div>` +
        (sim.v3.save.startWave > 1 ? statMarkup(ENTRY_COPY.statLabel, ENTRY_COPY.statValue(sim.v3.save.startWave)) : "") +
        (sim.v3.save.seal ? statMarkup(SEAL_COPY.statLabel, SEALS[sim.v3.save.seal - 1].label) : "");
    }

    // The Foundry shows one shelf at a time. `home` hands the cursor to the first row that can be
    // acted on.
    // key: what the row is, for telling what a press changed on it. pips: [lit, of].
    function shopRow({ key, pips: [lit, of], name, description, level, button, accent = "", classes = "" }) {
      const pips = Array.from({ length: of }, (_, index) => `<i${index < lit ? ' class="on"' : ""} data-value="${escapeHtml(key)}:pip:${index}"></i>`).join("");
      return `<article class="shop-row plate inset spined${classes}"${accent}>
        <div class="pips">${pips}</div>
        <div class="shop-copy">
          <p class="shop-name">${escapeHtml(name)}</p>
          <p class="shop-desc">${escapeHtml(description)}</p>
        </div>
        <p class="shop-level" data-value="${escapeHtml(key)}:level">${escapeHtml(level)}</p>
        ${button}
      </article>`;
    }

    function calibrationRows(home) {
      const state = sim.state;
      return Object.entries(PERMANENT_UPGRADES).map(([id, upgrade]) => {
        const level = state.persistentUpgrades[id] || 0;
        const cost = sim.getUpgradeCost(id);
        const isMaxed = cost === null;
        const canAfford = cost !== null && state.bankedPoints >= cost;
        const on = sim.isCalibrationOn(id);
        // Bought at any level, it has a switch; while there is a level left to buy, a button for that.
        const toggle = level > 0
          ? `<button type="button" class="shop-buy shop-switch" data-calibration-toggle="${escapeHtml(id)}" aria-pressed="${on}">
              <i class="lamp"></i><span>${escapeHtml(on ? LICENCE_COPY.on : LICENCE_COPY.off)}</span>
            </button>`
          : "";
        const buy = isMaxed
          ? ""
          : `<button type="button" class="shop-buy" data-upgrade-id="${escapeHtml(id)}"${home(canAfford)} ${canAfford ? "" : 'aria-disabled="true"'}>
              <span>${escapeHtml(FOUNDRY.buy(cost))}</span><b class="mark"></b>
            </button>`;
        return shopRow({
          key: id,
          pips: [level, upgrade.costs.length],
          name: upgrade.label,
          description: upgrade.description,
          level: FOUNDRY.level(level, upgrade.costs.length),
          accent: upgrade.lane ? ` style="--accent:${RUN_BUFF_LANE_COLORS[upgrade.lane]};"` : "",
          classes: `${isMaxed && on ? " maxed" : ""}${level > 0 && !on ? " switched-off" : ""}`,
          button: `<div class="shop-actions">${toggle}${buy}</div>`,
        });
      });
    }

    // Licences are spread over three shelves; a licence names its own, and the rest are on Licenses.
    function licenceRows(home, onShelf) {
      return Object.entries(LICENCES).filter(([, licence]) => (licence.shelf || "licences") === onShelf).map(([id, licence]) => {
        const owned = sim.ownsLicence(id);
        const on = sim.hasLicence(id);
        const wave = sim.getLicenceWave(id);
        const need = sim.getLicenceNeed(id) || (wave ? id : null);
        const canAfford = !owned && !need && sim.state.bankedPoints >= licence.cost;
        const lock = wave ? LICENCE_COPY.fromWave(wave) : need ? LICENCE_COPY.needs(LICENCES[need].label) : "";
        return shopRow({
          key: id,
          pips: [on ? 1 : 0, 1],
          name: licence.label,
          description: lock ? `${licence.description} ${lock}` : licence.description,
          level: need ? SEAL_COPY.sealed : owned ? LICENCE_COPY.owned : "",
          classes: `${on ? " maxed" : ""}${owned && !on ? " switched-off" : ""}${need ? " sealed" : ""}${guided === "on" && id === INTRO_RULES.licence ? " guided" : ""}`,
          // Bought, the row's button switches the licence off and on.
          button: owned
            ? `<button type="button" class="shop-buy shop-switch" data-licence-toggle="${escapeHtml(id)}" aria-pressed="${on}">
                <i class="lamp"></i><span>${escapeHtml(on ? LICENCE_COPY.on : LICENCE_COPY.off)}</span>
              </button>`
            : `<button type="button" class="shop-buy" data-licence-id="${escapeHtml(id)}"${home(canAfford)} ${canAfford ? "" : 'aria-disabled="true"'}>
                <span>${escapeHtml(FOUNDRY.buy(licence.cost))}</span><b class="mark"></b>
              </button>`,
        });
      });
    }

    // "Unsealed", then each seal: its terms, and how to break it while it is still sealed.
    function sealRows(home) {
      const open = sim.getSealsOpen();
      const set = sim.v3.save.seal;
      return [null, ...SEALS].map((seal, level) => {
        const broken = level <= open;
        const active = level === set;
        const terms = seal ? SEAL_COPY.terms(seal) : SEAL_COPY.noneTerms;
        const lock = broken ? "" : ` ${SEAL_COPY.locked(SEAL_RULES.openWave, level > 1 ? SEALS[level - 2].label : "")}`;
        return shopRow({
          key: `seal:${level}`,
          pips: [active ? 1 : 0, 1],
          name: seal ? seal.label : SEAL_COPY.none,
          description: terms + lock,
          level: active ? SEAL_COPY.active : broken ? "" : SEAL_COPY.sealed,
          classes: `${active ? " maxed" : ""}${broken ? "" : " sealed"}`,
          // The seal in force is a readout; one not yet broken can be pressed, and refuses.
          button: `<button type="button" class="shop-buy" data-seal="${level}"${home(broken && !active)} ${active ? "disabled" : broken ? "" : 'aria-disabled="true"'}>
            <span>${escapeHtml(active ? SEAL_COPY.active : SEAL_COPY.set)}</span>
          </button>`,
        });
      });
    }

    // The weapon a descent begins with: the rifle, or with the Open Rack any weapon licensed.
    function kitRows(home) {
      const set = sim.v3.save.startWeapon;
      const starters = [...Object.values(WEAPON_DEFS), ...Object.values(ARMAMENTS)].filter((weapon) => weapon.starter !== false);
      return starters.map((weapon) => {
        const need = sim.getStartWeaponNeed(weapon.id);
        const active = weapon.id === set;
        return shopRow({
          key: weapon.id,
          pips: [active ? 1 : 0, 1],
          name: weapon.label,
          description: need ? `${weapon.summary} ${LICENCE_COPY.needs(LICENCES[need].label)}` : weapon.summary,
          level: active ? KIT_COPY.starting : need ? SEAL_COPY.sealed : "",
          accent: ` style="--accent:${weapon.color};"`,
          classes: `${active ? " maxed" : ""}${need ? " sealed" : ""}`,
          button: `<button type="button" class="shop-buy" data-start-weapon="${escapeHtml(weapon.id)}"${home(!need && !active)} ${active ? "disabled" : need ? 'aria-disabled="true"' : ""}>
            <span>${escapeHtml(active ? KIT_COPY.starting : KIT_COPY.set)}</span>
          </button>`,
        });
      });
    }

    // The wave a descent begins at: wave 1, then each entry. One not yet bought says what it
    // costs, and while the save has not come far enough for it, how far that is.
    function entryRows(home) {
      const set = sim.v3.save.startWave;
      const setButton = (wave, active) =>
        `<button type="button" class="shop-buy" data-start-wave="${wave}"${home(!active)} ${active ? "disabled" : ""}>
          <span>${escapeHtml(active ? ENTRY_COPY.active : ENTRY_COPY.set)}</span>
        </button>`;
      const first = shopRow({
        key: "start:1",
        pips: [set === 1 ? 1 : 0, 1],
        name: DISTRICTS[0].label,
        description: ENTRY_COPY.first,
        level: set === 1 ? ENTRY_COPY.active : "",
        classes: set === 1 ? " maxed" : "",
        button: setButton(1, set === 1),
      });
      return [first, ...STARTS.map((start) => {
        const licence = LICENCES[start.licence];
        const owned = sim.ownsStart(start.wave);
        const open = owned || sim.isStartOpen(start.wave);
        const active = owned && set === start.wave;
        const canAfford = open && sim.state.bankedPoints >= licence.cost;
        return shopRow({
          key: `start:${start.wave}`,
          pips: [active ? 1 : 0, 1],
          name: start.label,
          description: open ? licence.description : `${licence.description} ${ENTRY_COPY.locked(start.wave + START_RULES.lead)}`,
          level: active ? ENTRY_COPY.active : owned ? LICENCE_COPY.owned : open ? "" : SEAL_COPY.sealed,
          classes: `${active ? " maxed" : ""}${open ? "" : " sealed"}`,
          button: owned
            ? setButton(start.wave, active)
            : `<button type="button" class="shop-buy" data-start-buy="${start.wave}"${home(canAfford)} ${canAfford ? "" : 'aria-disabled="true"'}>
                <span>${escapeHtml(FOUNDRY.buy(licence.cost))}</span><b class="mark"></b>
              </button>`,
        });
      })];
    }

    const SHELF_ROWS = {
      calibrations: calibrationRows,
      directives: (home) => licenceRows(home, "directives"),
      licences: (home) => licenceRows(home, "licences"),
      armaments: (home) => licenceRows(home, "armaments"),
      kit: kitRows,
      entry: entryRows,
      seals: sealRows,
    };

    function renderShop() {
      const marks = sim.state.bankedPoints;
      shopPoints.textContent = marks;
      let homeGiven = false;
      const home = (usable) => {
        const give = usable && !homeGiven;
        homeGiven = homeGiven || give;
        return give ? " data-cursor-home" : "";
      };
      // A shelf not yet opened keeps its lamp blinking until it is; not while one row is being
      // pointed out, when nothing else should ask to be looked at.
      sim.tell(`shelf:${shelf}`);
      // The row being pointed out is on one shelf; the others are as they always are.
      shopList.dataset.guided = guided === "on" && shelf === introShelf() ? "on" : "";
      const rows = SHELF_ROWS[shelf](home).join("");
      // A shelf with nothing to act on hands the cursor to its own tab.
      const tabs = FOUNDRY_SHELVES.map(
        ({ id, label }) =>
          `<button type="button" class="shop-tab${guided === "on" || sim.isTold(`shelf:${id}`) ? "" : " unseen"}" data-shelf="${id}"${id === shelf ? home(true) : ""} aria-pressed="${id === shelf}"><i class="lamp"></i><span>${escapeHtml(label)}</span></button>`,
      ).join("");
      shopList.innerHTML = `<nav class="shop-shelves">${tabs}</nav>
        <p class="shop-shelf-note">${escapeHtml(FOUNDRY_SHELVES.find(({ id }) => id === shelf).note)}</p>
        ${rows}`;
      // A pip is its lamp, lit or not; a level is its words. What is newly lit, or newly says
      // something, glows; what went dark does not.
      const values = new Map();
      for (const node of shopList.querySelectorAll("[data-value]")) {
        const value = node.matches(".pips i") ? (node.classList.contains("on") ? "on" : "") : node.textContent;
        values.set(node.dataset.value, value);
        if (shopShown?.shelf === shelf && value && shopShown.values.has(node.dataset.value) && shopShown.values.get(node.dataset.value) !== value) {
          node.classList.add("glow");
        }
      }
      if (shopShown && marks !== shopShown.marks) {
        replay(shopPoints, "glow");
      }
      if (shopShown && marks < shopShown.marks) {
        shopSpent.textContent = FOUNDRY_COPY.spent(shopShown.marks - marks);
        replay(shopSpent, "falling");
      }
      shopShown = { shelf, marks, values };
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
      // What the seated module does, shown on hover or under the cursor: what would be lost. It
      // sits beside the socket, not in it: a plate's cut corners clip whatever it holds.
      const cell = (socket) => `<div class="socket-cell">${socket}${detail}</div>`;
      const detail = seatedBuff
        ? `<span class="socket-detail plate"><span class="offer-up">${escapeHtml(seatedBuff.summary)}</span><span class="offer-down">${escapeHtml(seatedBuff.drawback)}</span></span>`
        : "";
      const classes = `refit-socket plate inset${seated ? " seated" : ""}`;
      const style = `style="--lane-accent:${laneColor};${fill}"`;

      const temperable = !primedBuff && sim.state.refit.temperOpen && seated && (seated.temper || 0) < TEMPER_RULES.maxLevel;
      if (temperable) {
        const output = formatPercent(getRunBuffOutputScale(lane, seatedBuff, seated) * TEMPER_STEP * 100);
        const mark = `Mk ${"I".repeat((seated.temper || 0) + 2)}`;
        return cell(`<button type="button" class="${classes} temperable" ${style} data-temper-lane="${lane}">
          ${head}<span class="socket-power">${escapeHtml(REFIT_COPY.temperTo(mark, output))}</span>
        </button>`);
      }
      if (!primedBuff) {
        const power = seated
          ? `<span class="socket-power" data-fit="${fitState(lane, seatedBuff)}">${escapeHtml(getSlotPowerLabel(lane, seatedBuff, seated))}</span>`
          : "";
        return cell(`<div class="${classes}" ${style}>${head}${power}</div>`);
      }
      const home = lane === primedBuff.lane ? " data-cursor-home" : "";
      return cell(`<button type="button" class="${classes}" ${style} data-slot-key="${lane}"${home}>
        ${head}<span class="socket-power" data-fit="${fitState(lane, primedBuff)}">${escapeHtml(getSlotPowerLabel(lane, primedBuff, primedOffer))}</span>
      </button>`);
    }

    // A held weapon, as a socket to give up for the armament that is primed.
    function weaponSlotMarkup(weaponId, index, primedOffer) {
      // Neither slot is picked beforehand: the cursor stays on the card until one is chosen.
      const weapon = sim.getWeapon(weaponId);
      return `<div class="socket-cell">
        <button type="button" class="refit-socket plate inset seated" style="--lane-accent:${ARMAMENT_FAMILY.accent}; --slot-fill:${weapon.color};" data-weapon-slot="${escapeHtml(weaponId)}">
          <i class="socket-pip"></i>
          <span class="label">${escapeHtml(REFIT_COPY.weaponSlot(index + 1))}</span>
          <span class="socket-name">${escapeHtml(weapon.label)}</span>
          <span class="socket-power">${escapeHtml(REFIT_COPY.giveUp(sim.getWeapon(primedOffer.id).label))}</span>
        </button>
        <span class="socket-detail plate"><span class="offer-up">${escapeHtml(weapon.summary)}</span><span class="offer-down">${escapeHtml(weapon.drawback)}</span></span>
      </div>`;
    }

    function offerMarkup(offer, index) {
      const offerId = escapeHtml(offer.offerId);
      const stepsBackTo = lastPrimedOffer ? lastPrimedOffer === offer.offerId : index === 0;
      const home = !sim.state.pendingBuffChoice && stepsBackTo ? " data-cursor-home" : "";
      if (offer.kind === "armament") {
        const weapon = sim.getWeapon(offer.id);
        const fit = sim.state.weaponInventory.length > 1 ? REFIT_COPY.replacesChoice : REFIT.armamentFit;
        const primedCard = sim.state.pendingBuffChoice === offer.offerId ? " primed" : "";
        return `<button type="button" class="offer-card plate spined${primedCard}" data-kind="armament" data-offer-id="${offerId}"${home} style="--lane-accent:${ARMAMENT_FAMILY.accent}; --accent:${ARMAMENT_FAMILY.accent};">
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
        <span class="offer-tag">${escapeHtml(offer.intercept ? CACHE_COPY.tag(RUN_BUFF_LANE_LABELS[buff.lane]) : REFIT.moduleTag(RUN_BUFF_LANE_LABELS[buff.lane]))}</span>
        <span class="offer-name">${escapeHtml(buff.label)}</span>
        <span class="offer-grade" data-variant="${escapeHtml(offer.variantId)}">${escapeHtml(grade)}</span>
        <span class="offer-up">${escapeHtml(buff.summary)}</span>
        <span class="offer-down">${escapeHtml(buff.drawback)}</span>
      </button>`;
    }

    function renderIntermissionPanel() {
      const state = sim.state;
      const { pendingOffer, pendingBuff } = refitContext();
      sections.intermission.dataset.state = pendingOffer ? "primed" : "idle";
      buffOffersNode.innerHTML = state.intermissionChoices.map(offerMarkup).join("");
      slottedBuffsNode.innerHTML =
        pendingOffer?.kind === "armament"
          ? state.weaponInventory.map((id, index) => weaponSlotMarkup(id, index, pendingOffer)).join("")
          : RUN_BUFF_LANES.map((lane) => socketMarkup(lane, pendingOffer, pendingBuff)).join("");
      // The wager is a matter for before a card is chosen. Once one is, the screen is about where
      // it goes, and on a phone there is no room for both.
      const { offer, accepted } = state.refit;
      wagerRow.classList.toggle("hidden", !offer || Boolean(pendingOffer));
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

    // A setting is a row: its name, a bar with a segment for each step, and what it now reads.
    const shownSettings = settings.definitions.filter((definition) => !definition.hidden);
    function settingReads(definition) {
      return SETTINGS_COPY[definition.reads](settings.value(definition.id));
    }

    function renderSettings() {
      settingsNode.innerHTML = shownSettings
        .map((definition, index) => {
          const position = settings.position(definition.id);
          const bar = Array.from({ length: definition.steps }, (_, step) => `<i${step < position ? ' class="on"' : ""}></i>`).join("");
          // The cursor starts on the first row, not on Reset.
          return `<button type="button" class="setting"${index === 0 ? " data-cursor-home" : ""} data-setting="${escapeHtml(definition.id)}" role="slider" aria-label="${escapeHtml(definition.label)}"
            aria-valuemin="0" aria-valuemax="${definition.steps}" aria-valuenow="${position}" aria-valuetext="${escapeHtml(settingReads(definition))}">
            <span class="setting-name">${escapeHtml(definition.label)}</span><span class="setting-bar">${bar}</span><span class="setting-value">${escapeHtml(settingReads(definition))}</span>
          </button>`;
        })
        .join("");
    }

    // The row as it stands is repainted, not rebuilt: a finger may be holding its bar.
    function paintSetting(id) {
      const row = settingsNode.querySelector(`[data-setting="${id}"]`);
      if (!row) {
        return;
      }
      const definition = settings.definitions.find((each) => each.id === id);
      const position = settings.position(id);
      // What a change lights, and what the row now reads, are drawn hot (styles: .glow).
      [...row.querySelector(".setting-bar").children].forEach((segment, step) => {
        const on = step < position;
        if (on && !segment.classList.contains("on")) {
          replay(segment, "glow");
        }
        segment.classList.toggle("on", on);
      });
      const reads = row.querySelector(".setting-value");
      if (reads.textContent !== settingReads(definition)) {
        reads.textContent = settingReads(definition);
        replay(reads, "glow");
      }
      row.setAttribute("aria-valuenow", String(position));
      row.setAttribute("aria-valuetext", settingReads(definition));
    }
    settings.onChange(paintSetting);

    // A change to what is heard is answered with a sound at the new level. Returns whether it was.
    function changeSetting(id, position) {
      const { steps } = settings.definitions.find((each) => each.id === id);
      const heard = settings.place(id, Math.max(0, Math.min(steps, position))) && (id === "sounds" || id === "master");
      if (heard) {
        sim.playSfx("uiConfirm");
      }
      return heard;
    }

    const PANEL_RENDERERS = {
      start: renderRecord,
      settings: renderSettings,
      foundry: renderShop,
      wiki: () => archive.open(),
      intermission: renderIntermissionPanel,
    };

    function render(mode) {
      root.dataset.mode = mode;
      root.dataset.directive = mode === "directive" && sim.state.twists.next.includes("hunter") ? "hunter" : "";
      stage.dataset.overlay = mode;
      if (mode !== "wiki") {
        archive.close();
      }
      if (mode !== shownMode) {
        help = "auto";
      }
      // The Controls screen opens on the controls in use.
      if (mode === "controls" && shownMode !== "controls") {
        controlSet = document.documentElement.dataset.pad ? "pad" : "own";
      }
      if (mode !== "foundry") {
        shopShown = null;
        guided = "off";
      } else if (shownMode !== "foundry" && sim.isFoundryDue()) {
        guided = "on";
        shelf = introShelf();
        sim.tell("foundry");
      }
      if (mode === "hidden") {
        const intoPlay = shownMode !== null && sim.state.running;
        shownMode = null;
        lastPrimedOffer = null;
        nav.clear();
        endLeaving();
        root.classList.add("hidden");
        if (intoPlay) {
          root.classList.add("leaving");
          leaving = setTimeout(endLeaving, leaveMs);
        }
        return;
      }
      endLeaving();
      const view = describeMode(mode);
      root.classList.remove("hidden");
      // Held upright, Settings is on the handheld like the menus a run needs: its title on the
      // picture, its rows and its way back on the second screen under the thumbs.
      const onHandheld = hold.portrait && mode === "settings";
      root.dataset.layout = onHandheld ? "compact" : LAYOUT_BY_MODE[mode];
      contentNode.classList.toggle("hidden", !SECTION_BY_MODE[mode]);
      for (const [sectionMode, node] of Object.entries(sections)) {
        node.classList.toggle("hidden", sectionMode !== mode);
      }
      sections.controls.dataset.show = controlSet;
      for (const tab of sections.controls.querySelectorAll("[data-control-set]")) {
        tab.setAttribute("aria-pressed", String(tab.dataset.controlSet === controlSet));
      }
      recordNode.classList.toggle("hidden", mode !== "start");
      eyebrowNode.textContent = view.eyebrow;
      eyebrowNode.classList.toggle("hidden", !view.eyebrow);
      titleNode.textContent = view.title;
      calloutNode.textContent = view.callout || "";
      calloutNode.classList.toggle("hidden", !view.callout);
      bodyNode.textContent = view.body;
      bodyNode.classList.remove("said");
      hintNode.textContent = view.hint;
      hintNode.classList.toggle("hidden", !view.hint);
      // A screen met for the first time explains itself, under its title; after that it does so
      // when its small "i" is pressed.
      const guides = view.help || [];
      const lines = help === "open" ? guides : help === "auto" && view.guide ? [view.guide] : [];
      guideText.innerHTML = lines.map((line) => `<p>${escapeHtml(line)}</p>`).join("");
      guideNode.classList.toggle("hidden", lines.length === 0);
      // The refit has no room to spare, so its guides, opened in full, lie over its cards until
      // they are closed; the cards cannot be chosen meanwhile.
      const sheet = help === "open" && mode === "intermission";
      root.dataset.guide = lines.length ? (sheet ? "sheet" : "on") : "";
      contentNode.inert = sheet;
      guideToggle.classList.toggle("hidden", guides.length === 0);
      guideToggle.setAttribute("aria-pressed", String(lines.length > 0));
      codeNode.placeholder = TOUCH.code;
      renderStats([
        ...view.stats,
        ...(SCREEN_ADDITIONS[mode]?.stats || []),
        ...(mode === "pause" && sim.state.twists.active.length ? [TWIST_COPY.statLabel] : []),
        ...(mode === "pause" && sim.state.seal.level ? [SEAL_COPY.statLabel] : []),
      ]);
      const added = SCREEN_ADDITIONS[mode] || {};
      const back = onHandheld ? null : view.buttons.find((button) => BACK_COPY.actions.includes(button.action));
      const [firstButton, ...otherButtons] = view.buttons.filter((button) => button !== back && !added.without?.includes(button.action));
      const listed = firstButton ? [firstButton, ...(added.buttons || []), ...otherButtons] : [];
      backNode.classList.toggle("hidden", !back);
      if (back) {
        backNode.dataset.action = back.action;
        backNode.setAttribute("aria-label", back.text);
      }
      // A screen whose only button was its way back has no rail, and says its news in its lede.
      railNode.classList.toggle("hidden", listed.length === 0);
      root.dataset.rail = listed.length ? "on" : "none";
      gearNode.classList.toggle("hidden", !added.settings);
      renderButtons(listed);
      PANEL_RENDERERS[mode]?.();
      if (mode !== shownMode) {
        shownMode = mode;
        if (!powered && mode === "start") {
          root.dataset.power = "";
          setTimeout(endPower, POWER_MS);
          for (const press of ["keydown", "pointerdown"]) {
            window.addEventListener(press, endPower, { once: true, capture: true });
          }
        } else {
          replay(card, "arriving");
        }
        powered = true;
      }
      nav.sync(mode === "intermission" ? `intermission:${sim.state.pendingBuffChoice}` : mode);
    }

    const ACTIONS = {
      "start-run": () => sim.beginRun(),
      "restart-run": () => sim.beginRun(),
      "open-settings": () => sim.showOverlay("settings"),
      "reset-settings": () => shownSettings.forEach(({ id }) => settings.restore(id)),
      "open-foundry": () => sim.showOverlay("foundry"),
      "foundry-after-run": () => {
        sim.returnToMainMenu();
        sim.showOverlay("foundry");
      },
      "open-wiki": () => sim.showOverlay("wiki"),
      "open-controls": () => sim.showOverlay("controls"),
      "back-menu": () => sim.showOverlay("start"),
      "back-pause": () => sim.showOverlay("pause"),
      "resume-run": () => sim.resumeRun(),
      "main-menu": () => sim.returnToMainMenu(),
      "skip-buff": () => sim.skipBuffDraft(),
      "acknowledge-directive": () => sim.acknowledgeDirective(),
      "toggle-guide": () => {
        help = guideNode.classList.contains("hidden") ? "open" : "closed";
        render(shownMode);
      },
    };

    root.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-action]");
      if (!button) {
        return;
      }
      const action = ACTIONS[button.dataset.action];
      if (!action) {
        throw new Error(`Unknown overlay action "${button.dataset.action}".`);
      }
      sim.playSfx(BACK_COPY.actions.includes(button.dataset.action) ? "uiBack" : "uiConfirm");
      action();
    });

    // A press on a bar sets it to where the press is, and a drag from there carries on doing so
    // wherever on the page it goes. A press on the rest of a row only brings the cursor to it.
    let heldSetting = null;
    function setFromPointer(event) {
      const bar = heldSetting.querySelector(".setting-bar").getBoundingClientRect();
      const { steps } = settings.definitions.find((each) => each.id === heldSetting.dataset.setting);
      changeSetting(heldSetting.dataset.setting, Math.round(((event.clientX - bar.left) / bar.width) * steps));
    }
    settingsNode.addEventListener("pointerdown", (event) => {
      if (!event.target.closest(".setting-bar")) {
        return;
      }
      heldSetting = event.target.closest("[data-setting]");
      nav.place(heldSetting);
      setFromPointer(event);
    });
    window.addEventListener("pointermove", (event) => {
      if (heldSetting) {
        setFromPointer(event);
      }
    });
    for (const type of ["pointerup", "pointercancel"]) {
      window.addEventListener(type, () => {
        heldSetting = null;
      });
    }
    // Turning the phone moves Settings between its two layouts.
    hold.onChange(() => {
      if (shownMode === "settings") {
        render("settings");
      }
    });

    function shopHint(text) {
      render("foundry");
      bodyNode.textContent = text;
      bodyNode.classList.add("said");
    }

    sections.controls.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-control-set]");
      if (tab && tab.dataset.controlSet !== controlSet) {
        controlSet = tab.dataset.controlSet;
        sim.playSfx("uiConfirm", { volumeScale: 0.55 });
        render("controls");
      }
    });

    // The Archive's lists show whatever the cursor lands on, so a key's move there is its own
    // press and has the move's sound. A pointer's press on one is a tab's. Heard before the
    // Archive acts, while the item still says whether it was the one already showing.
    sections.wiki.addEventListener(
      "click",
      (event) => {
        const item = event.target.closest("[data-category], [data-entry]");
        if (item && event.detail > 0 && item.getAttribute("aria-pressed") !== "true") {
          sim.playSfx("uiConfirm", { volumeScale: 0.55 });
        }
      },
      true,
    );

    shopList.addEventListener("click", (event) => {
      const cannot = event.target.closest('button[aria-disabled="true"]');
      if (cannot) {
        refuse(cannot, true);
        return;
      }
      const tab = event.target.closest("[data-shelf]");
      if (tab) {
        if (tab.dataset.shelf !== shelf) {
          shelf = tab.dataset.shelf;
          sim.playSfx("uiConfirm", { volumeScale: 0.55 });
          render("foundry");
        }
        return;
      }
      const start = event.target.closest("[data-start-weapon]");
      if (start) {
        if (sim.setStartWeapon(start.dataset.startWeapon)) {
          sim.playSfx("uiConfirm");
          shopHint(KIT_COPY.chosen(sim.getWeapon(start.dataset.startWeapon).label));
        }
        return;
      }
      const entryBuy = event.target.closest("[data-start-buy]");
      if (entryBuy) {
        const wave = Number(entryBuy.dataset.startBuy);
        if (sim.buyStart(wave)) {
          sim.playSfx("uiPurchase");
          shopHint(ENTRY_COPY.bought(LICENCES[STARTS.find((each) => each.wave === wave).licence].label));
        }
        return;
      }
      const entrySet = event.target.closest("[data-start-wave]");
      if (entrySet) {
        const wave = Number(entrySet.dataset.startWave);
        if (sim.setStartWave(wave)) {
          sim.playSfx("uiConfirm");
          shopHint(ENTRY_COPY.chosen(wave === 1 ? DISTRICTS[0].label : STARTS.find((each) => each.wave === wave).label, wave));
        }
        return;
      }
      const seal = event.target.closest("[data-seal]");
      if (seal) {
        const level = Number(seal.dataset.seal);
        if (sim.setSeal(level)) {
          sim.playSfx("uiConfirm");
          shopHint(level ? SEAL_COPY.chosen(SEALS[level - 1].label) : SEAL_COPY.cleared);
        }
        return;
      }
      const calibration = event.target.closest("[data-calibration-toggle]");
      if (calibration) {
        const id = calibration.dataset.calibrationToggle;
        const on = !sim.isCalibrationOn(id);
        if (sim.setCalibrationEnabled(id, on)) {
          sim.playSfx("uiConfirm");
          shopHint(LICENCE_COPY.switched(PERMANENT_UPGRADES[id].label, on));
        }
        return;
      }
      const toggle = event.target.closest("[data-licence-toggle]");
      if (toggle) {
        const id = toggle.dataset.licenceToggle;
        const on = !sim.hasLicence(id);
        if (sim.setLicenceEnabled(id, on)) {
          sim.playSfx("uiConfirm");
          shopHint(LICENCE_COPY.switched(LICENCES[id].label, on));
        }
        return;
      }
      const licence = event.target.closest("[data-licence-id]");
      if (licence) {
        const id = licence.dataset.licenceId;
        if (sim.buyLicence(id)) {
          guided = guided === "on" && id === INTRO_RULES.licence ? "done" : "off";
          sim.playSfx("uiPurchase");
          shopHint(FOUNDRY_COPY.bought(LICENCES[id].label));
        }
        return;
      }
      const button = event.target.closest("[data-upgrade-id]");
      if (!button) {
        return;
      }
      guided = "off";
      sim.purchaseUpgrade(button.dataset.upgradeId);
    });

    buffOffersNode.addEventListener("click", (event) => {
      const card = event.target.closest("[data-offer-id]");
      if (card) {
        // A press on the card already primed puts it back: a step back, and it sounds like one.
        if (card.dataset.offerId === sim.state.pendingBuffChoice) {
          sim.playSfx("uiBack");
        }
        sim.chooseOfferedBuff(card.dataset.offerId, "card");
      }
    });

    slottedBuffsNode.addEventListener("click", (event) => {
      const temper = event.target.closest("[data-temper-lane]");
      if (temper) {
        sim.temperModule(temper.dataset.temperLane);
        return;
      }
      const weapon = event.target.closest("[data-weapon-slot]");
      if (weapon) {
        sim.chooseWeaponToReplace(weapon.dataset.weaponSlot);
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
    sim.on("overlayRefresh", ({ hint }) => shopHint(hint));

    render(sim.state.overlayMode);

    return {
      // A controller's press comes here and not as a key.
      handleKey(event) {
        endPower();
        return nav.handleKey(event);
      },
    };
  }

  RC.ui.createOverlay = createOverlay;
})();
