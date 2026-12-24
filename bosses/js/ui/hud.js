(function () {
  "use strict";
  const RC = globalThis.RC;
  const { RUN_BUFF_LANES, RUN_BUFF_LANE_LABELS, RUN_BUFF_LANE_COLORS, TUNING } = RC.data.constants;
  const { HUD, CONTROLS } = RC.data.copy;
  const {
    TWISTS, TWIST_COPY, WAGERS, REFIT_COPY, DISTRICT_COPY, CHEAT_COPY, GRENADE_RULES, GRENADE_COPY, MUSTER_COPY, PAD_COPY, CACHE_COPY, DISTRICTS,
    ARMAMENT_COPY, SLAG_COPY, SLAG_FLOOR, FIRST_NOTES, FIRST_PROMPTS,
  } = RC.data.v3;
  const { BOSSES, BOSS_RULES, BOSS_TICKS, BOSS_COPY } = RC.data.bosses;
  const HUNTER_BAND_SECONDS = 3.4;
  const { POWERUP_DEFS } = RC.data.powerups;
  const { getRunBuffOutputScale, formatPercent } = RC.data.modules;
  const { clamp } = RC.core.math;
  const { requireElement, escapeHtml, replay, createWriter } = RC.ui.dom;

  const GAUGE_STEPS = 400;
  const CRITICAL_FRACTION = 0.3;
  const BANNER_WIPE_OUT = 0.16;
  // A status line stays long enough to read, then leaves: the health plate is not a log.
  const CALLOUT_BASE = 2.2;
  const CALLOUT_PER_CHARACTER = 0.045;
  const CALLOUT_LONGEST = 6.5;
  const CALLOUT_FADE = 0.4;
  // A first-time note is read, not glanced at: it stays this long, plus the time its length earns.
  const NOTE_BASE = 3.6;
  // How long the view's edge stays flared after the frame last pushed a ring's wall.
  const RING_PRESS_SHOWN = 0.25;
  const STRIP_CELLS = [
    { id: "waveLabel", label: HUD.waveLabel, digits: 2, hot: true },
    { id: "enemyLabel", label: HUD.enemyLabel, digits: 2 },
    { id: "scoreLabel", label: HUD.scoreLabel, digits: 6 },
    { id: "bestLabel", label: HUD.bestLabel, digits: 6 },
  ];

  // Instrument readout: the value right-aligned in a fixed field, unlit leading zeros.
  function readoutMarkup(value, digits) {
    const text = String(value);
    return `<i>${"0".repeat(Math.max(0, digits - text.length))}</i>${escapeHtml(text)}`;
  }

  // A line that shows for a stretch of game time, then plays its leaving animation and goes.
  function timedNote(node, leaveTime) {
    let timer = 0;
    return {
      show(duration) {
        node.classList.remove("hidden", "leaving");
        replay(node, "entering");
        timer = duration;
      },
      tick(dt) {
        if (timer <= 0) {
          return;
        }
        const wasLeaving = timer <= leaveTime;
        timer -= dt;
        if (timer <= 0) {
          node.classList.add("hidden");
        } else if (timer <= leaveTime && !wasLeaving) {
          node.classList.add("leaving");
        }
      },
      clear() {
        timer = 0;
        node.classList.add("hidden");
      },
      get showing() {
        return timer > 0;
      },
    };
  }

  function hudMarkup() {
    const strip = STRIP_CELLS.map(
      (cell) => `<div class="strip-cell${cell.hot ? " hot" : ""}">
        <p class="label">${escapeHtml(cell.label)}</p>
        <p class="readout" id="${cell.id}"></p>
      </div>`,
    ).join("");

    const sockets = RUN_BUFF_LANES.map(
      (lane) => `<div class="socket" data-socket="${lane}" data-state="open" style="--lane-accent:${RUN_BUFF_LANE_COLORS[lane]};">
        <span class="socket-key"></span>
        <span class="label">${escapeHtml(RUN_BUFF_LANE_LABELS[lane])}</span>
        <span class="socket-value"></span>
      </div>`,
    ).join("");

    return `<div class="hud-top">
        <div class="hud-strip plate">${strip}<div class="strip-cell strip-pause" data-touch="pause"><i></i><i></i></div><div class="strip-cell strip-view" data-touch="view" data-owned="no"><i></i></div></div>
        <div class="twist-tag plate hidden" id="twistTag">
          <p class="label" id="twistKind"></p>
          <p class="twist-name" id="twistName"></p>
        </div>
        <div class="ground-tag relay plate hidden" id="relayTag" data-touch="call">
          <i class="ground-icon"></i>
          <div><p class="label" id="relayKind"></p><p class="twist-name" id="relayName"></p></div>
        </div>
        <div class="ground-tag slag plate hidden" id="slagTag">
          <i class="ground-icon"></i>
          <div><p class="label">${escapeHtml(SLAG_COPY.plate)}</p><p class="twist-name">${escapeHtml(SLAG_COPY.value(Math.round((1 - SLAG_FLOOR.slow) * 100)))}</p></div>
        </div>
      </div>
      <div class="boss-bar hidden" id="bossBar">
        <p class="label" id="bossName"></p>
        <div class="boss-gauge"><div class="boss-ghost" id="bossGhost"></div><div class="boss-fill" id="bossFill"></div><span id="bossTicks"></span></div>
      </div>
      <div class="slag-heat hidden" id="slagHeat"></div>
      <div class="hunter-edge hidden" id="hunterEdge"></div>
      <div class="ring-edge hidden" id="ringEdge"></div>
      <div class="hunter-band hidden" id="hunterBand"><span>${escapeHtml(TWIST_COPY.hunterBand)}</span></div>
      <div class="wave-banner hidden" id="banner">
        <div class="banner-plate"><span class="glyphs"></span><p id="bannerText"></p><span class="glyphs"></span></div>
      </div>
      <p class="callout hidden" id="statusCopy"></p>
      <p class="control-prompt hidden" id="controlPrompt"><span class="label" id="promptLabel"></span><span id="promptKeys"></span></p>
      <section class="hud-vitals plate" id="vitals">
        <div class="gauge-head">
          <span class="label">${escapeHtml(HUD.healthLabel)}</span>
          <span class="readout" id="healthValue"></span>
        </div>
        <div class="gauge">
          <div class="gauge-ghost" id="healthGhost"></div>
          <div class="gauge-fill" id="healthFill"></div>
        </div>
        <div class="regen-row" id="regenRow">
          <span class="label">${escapeHtml(HUD.regenLabel)}</span>
          <div class="regen-track"><div class="regen-fill" id="regenFill"></div></div>
          <span class="regen-value" id="regenValue">${escapeHtml(HUD.regenInitial)}</span>
        </div>
      </section>
      <div class="weapon-rack touch-rack" id="weaponReadoutTouch" data-touch="swap" data-for="touch"></div>
      <section class="hud-rig plate">
        <p class="label rig-tab">${escapeHtml(HUD.powerupsLabel)}</p>
        <div class="tool-list" id="powerups"></div>
        <p class="empty-copy" id="noFieldTools">${escapeHtml(HUD.noFieldTools)}</p>
        <div class="weapon-rack" id="weaponReadout" data-for="keys"></div>
        <div class="belt-row hidden" id="beltRow">
          <span class="label">${escapeHtml(GRENADE_COPY.beltLabel)}</span>
          <div class="belt-pips" id="beltPips">${"<i></i>".repeat(GRENADE_RULES.belt)}</div>
          <div class="regen-track"><div class="regen-fill" id="beltFill"></div></div>
          <span class="belt-keys">F / G</span>
        </div>
        <div class="socket-list" id="sockets">${sockets}</div>
      </section>`;
  }

  function createHud(sim) {
    const root = requireElement("hud");
    root.innerHTML = hudMarkup();

    const stripNodes = STRIP_CELLS.map((cell) => requireElement(cell.id));
    const [waveNode, enemyNode, scoreNode, bestNode] = stripNodes;
    const bossBar = requireElement("bossBar");
    const bossName = requireElement("bossName");
    const bossGhost = requireElement("bossGhost");
    const bossFill = requireElement("bossFill");
    const bossTicks = requireElement("bossTicks");
    // The boss the bar was last drawn for, and how much of it the bar shows.
    let barBoss = null;
    let barFraction = -1;
    const vitals = requireElement("vitals");
    const healthValue = requireElement("healthValue");
    const healthFill = requireElement("healthFill");
    const healthGhost = requireElement("healthGhost");
    const regenRow = requireElement("regenRow");
    const regenValue = requireElement("regenValue");
    const regenFill = requireElement("regenFill");
    const statusNode = requireElement("statusCopy");
    const promptNode = requireElement("controlPrompt");
    const promptLabel = requireElement("promptLabel");
    const promptKeys = requireElement("promptKeys");
    // The weapon plate is in the kit's plate at a desk and beside the plot on a phone.
    const weaponReadouts = [requireElement("weaponReadout"), requireElement("weaponReadoutTouch")];
    const relayTag = requireElement("relayTag");
    const relayKind = requireElement("relayKind");
    const relayName = requireElement("relayName");
    const slagTag = requireElement("slagTag");
    const slagHeat = requireElement("slagHeat");
    const hunterEdge = requireElement("hunterEdge");
    const ringEdge = requireElement("ringEdge");
    const hunterBand = requireElement("hunterBand");
    // Seconds the Hunter's warning band has left on screen.
    let hunterBandLeft = 0;
    const beltRow = requireElement("beltRow");
    const beltPips = [...requireElement("beltPips").children];
    const beltFill = requireElement("beltFill");
    const toolsNode = requireElement("powerups");
    const noToolsNode = requireElement("noFieldTools");
    const bannerNode = requireElement("banner");
    const twistTag = requireElement("twistTag");
    const twistName = requireElement("twistName");
    const twistKind = requireElement("twistKind");
    const bannerText = requireElement("bannerText");
    const sockets = RUN_BUFF_LANES.map((lane) => {
      const row = root.querySelector(`[data-socket="${lane}"]`);
      return { lane, row, value: row.querySelector(".socket-value") };
    });

    const write = createWriter();
    const toolRows = new Map();
    let gaugeFraction = -1;
    let rackKey = null;

    function setReadout(node, value, digits) {
      if (!write.changed(node, "value", value)) {
        return false;
      }
      node.innerHTML = readoutMarkup(value, digits);
      return true;
    }

    function updateGauge(player) {
      const fraction = Math.round(clamp(player.health / player.maxHealth, 0, 1) * GAUGE_STEPS) / GAUGE_STEPS;
      if (fraction !== gaugeFraction) {
        // Losses leave a ghost that drains after a beat; gains are shown at once.
        healthGhost.classList.toggle("snap", fraction > gaugeFraction);
        healthGhost.style.setProperty("--f", fraction);
        healthFill.style.setProperty("--f", fraction);
        gaugeFraction = fraction;
      }
      write.flag(vitals, "critical", fraction <= CRITICAL_FRACTION);
      write.text(healthValue, HUD.health(player.health, player.maxHealth));
    }

    // A boss's bar: its name, what is left of it, and a mark at each share of its health where
    // something about it changes. What a hit took stays a beat as a pale ghost, the bar flashes
    // as the hit lands, and it goes grey for as long as the boss cannot be hurt.
    function updateBossBar(state) {
      const boss = state.boss && state.boss.phase !== "film" ? state.boss : null;
      write.flag(bossBar, "hidden", !boss);
      if (!boss) {
        barBoss = null;
        return;
      }
      const fraction = Math.round(clamp(boss.health / boss.maxHealth, 0, 1) * GAUGE_STEPS) / GAUGE_STEPS;
      if (boss !== barBoss) {
        barBoss = boss;
        barFraction = -1;
        bossName.textContent = BOSSES[boss.id].label;
        bossTicks.innerHTML = (BOSS_TICKS[boss.id] || []).map((share) => `<i style="left:${(share * 100).toFixed(2)}%"></i>`).join("");
        bossGhost.classList.add("snap");
        replay(bossBar, "entering");
      }
      if (fraction !== barFraction) {
        bossGhost.classList.toggle("snap", barFraction < 0);
        bossGhost.style.setProperty("--f", fraction);
        bossFill.style.setProperty("--f", fraction);
        barFraction = fraction;
      }
      write.flag(bossBar, "shut", boss.phase === "fight" && !sim.isBossOpen());
      write.flag(bossBar, "hit", state.time - boss.hitAt < BOSS_RULES.hitShown);
      write.flag(bossBar, "dying", boss.phase === "dying");
    }

    function updateRegen(state, player) {
      const regenElapsed = state.time - player.lastDamageAt;
      const regenDelay = Math.max(player.regenDelay, 0.01);
      const ready = regenElapsed > regenDelay;
      write.variable(regenFill, "--f", String(Math.round(clamp(regenElapsed / regenDelay, 0, 1) * 100) / 100));
      write.text(
        regenValue,
        player.regenRate <= 0
          ? HUD.regenDisabled
          : ready
            ? HUD.regenActive
            : HUD.regenCountdown(regenDelay - regenElapsed),
      );
      write.flag(regenRow, "disabled", player.regenRate <= 0);
      write.flag(regenRow, "active", player.regenRate > 0 && ready && player.health < player.maxHealth);
    }

    function updateWeaponRack(state) {
      // The rack shows once there is a second armament to choose between.
      const held = state.weaponInventory;
      const { edge } = state.armament.katana;
      const unbreakable = sim.hasLicence("unbreakableEdge");
      const key = held.length > 1 ? `${held.join()}:${state.activeWeaponId}:${edge}:${unbreakable}` : "";
      if (key === rackKey) {
        return;
      }
      rackKey = key;
      const chips = key
        ? held.map((weaponId, index) => {
            const weapon = sim.getWeapon(weaponId);
            const live = state.activeWeaponId === weaponId;
            return `<div class="weapon-chip" data-weapon="${weaponId}" data-state="${live ? "live" : "stowed"}" style="--accent:${weapon.color};">
              <span class="key-cap">${index + 1}</span>
              <p class="weapon-chip-name">${escapeHtml(weapon.label)}</p>
              <p class="weapon-chip-state">${escapeHtml(weaponId !== "katana" ? (live ? HUD.weaponLive : HUD.weaponStowed) : unbreakable ? ARMAMENT_COPY.unbreakable : ARMAMENT_COPY.edge(edge, weapon.edge))}</p>
            </div>`;
          }).join("")
        : "";
      for (const readout of weaponReadouts) {
        readout.innerHTML = chips;
      }
    }

    function updateSockets(state) {
      for (const socket of sockets) {
        const slotEntry = state.runBuffs[socket.lane];
        if (!slotEntry) {
          write.attribute(socket.row, "data-state", "open");
          write.text(socket.value, HUD.slotOpen);
          continue;
        }
        const buff = sim.getRunBuff(slotEntry.id);
        write.attribute(socket.row, "data-state", "seated");
        write.variable(socket.row, "--accent", buff.color);
        write.text(
          socket.value,
          HUD.slotFilled(buff.label, formatPercent(getRunBuffOutputScale(socket.lane, buff, slotEntry) * 100)),
        );
      }
    }

    function createToolRow(tool) {
      const row = document.createElement("div");
      row.className = "tool-row";
      row.style.setProperty("--accent", tool.color);
      row.innerHTML = `<span class="tool-name">${escapeHtml(tool.label)}</span>
        <span class="tool-time"></span>
        <span class="tool-drain"></span>`;
      return { row, time: row.querySelector(".tool-time"), drain: row.querySelector(".tool-drain") };
    }

    // The sim keeps activePowerups sorted by soonest expiry, so rows are laid out in array order.
    function updateFieldTools(state) {
      const live = state.activePowerups;
      for (const [type, entry] of toolRows) {
        if (!live.some((tool) => tool.type === type)) {
          entry.row.remove();
          toolRows.delete(type);
        }
      }
      let expected = toolsNode.firstChild;
      for (const tool of live) {
        let entry = toolRows.get(tool.type);
        if (!entry) {
          entry = createToolRow(tool);
          toolRows.set(tool.type, entry);
        }
        if (entry.row !== expected) {
          toolsNode.insertBefore(entry.row, expected);
        }
        expected = entry.row.nextSibling;
        const remaining = HUD.fieldToolRemaining(Math.max(0, tool.expiresAt - state.time));
        if (write.changed(entry.time, "text", remaining)) {
          entry.time.textContent = remaining;
          entry.drain.style.setProperty("--f", clamp(parseFloat(remaining) / POWERUP_DEFS[tool.type].duration, 0, 1));
        }
      }
      write.flag(noToolsNode, "hidden", live.length > 0);
    }

    function update() {
      const state = sim.state;
      const player = state.player;
      if (setReadout(waveNode, state.wave, STRIP_CELLS[0].digits)) {
        replay(waveNode.parentNode, "stamp");
      }
      // A boss is one hostile, however many bodies it has.
      setReadout(enemyNode, state.boss ? 1 : state.enemies.length + state.arriving.hostiles.length, STRIP_CELLS[1].digits);
      updateBossBar(state);
      setReadout(scoreNode, state.score, STRIP_CELLS[2].digits);
      setReadout(bestNode, Math.max(sim.getStandingBest(), state.score), STRIP_CELLS[3].digits);
      // One tag for what rides on the wave: its twists, a wager if one was taken, and the
      // test codes that can be lifted, while they are on.
      const riding = state.twists.active.map((id) => TWISTS[id].label);
      if (state.refit.live) {
        riding.push(WAGERS[state.refit.live].label);
      }
      if (state.invincible) {
        riding.push(CHEAT_COPY.tag);
      }
      if (state.rapidFire) {
        riding.push(CHEAT_COPY.rapidTag);
      }
      if (state.fullPlot) {
        riding.push(CHEAT_COPY.plotTag);
      }
      // What the Relay is about: the wave it is holding back while the frame musters, and then
      // the wave's cache. Slag has a plate of its own while the frame wades it.
      // A capstone that waits for the frame has the plate; a boss being fought has its own bar.
      const awaited = state.boss ? null : state.awaited;
      const mustering = !state.boss && sim.isMustering();
      const { cache } = state;
      const cached = !state.boss && !mustering && Boolean(cache.ring) && cache.need > 0;
      write.flag(relayTag, "hidden", !awaited && !mustering && !cached);
      write.flag(relayTag, "open", cached && cache.open);
      if (awaited) {
        write.text(relayKind, BOSS_COPY.waitsPlate(BOSSES[awaited].label));
        write.text(relayName, BOSS_COPY.waits);
      } else if (mustering) {
        write.text(relayKind, MUSTER_COPY.plate);
        const { calls } = MUSTER_COPY;
        const using = controlsInUse();
        write.text(relayName, MUSTER_COPY.value(Math.ceil(state.muster.timer), using === "pad" ? calls.pad(padNames()) : calls[using]));
      } else if (cached) {
        write.text(relayKind, CACHE_COPY.plate);
        write.text(relayName, cache.open ? CACHE_COPY.openValue : CACHE_COPY.value(Math.floor(cache.kills + 1e-9), cache.need));
      }
      const wading = sim.isSlagAt(player.x, player.y);
      write.flag(slagTag, "hidden", !wading);
      write.flag(slagHeat, "hidden", !wading);
      // The view's edge pulses for as long as a Hunter is on the floor.
      write.flag(hunterEdge, "hidden", !state.twists.hunter || !state.enemies.includes(state.twists.hunter));
      // Held in a ring, the view's edge shows it, and flares while the frame leans on the wall.
      write.flag(ringEdge, "hidden", state.ring.phase !== "holding");
      write.flag(ringEdge, "pressed", state.time - state.ring.pressedAt < RING_PRESS_SHOWN);
      write.flag(twistTag, "hidden", riding.length === 0);
      write.text(
        twistKind,
        state.twists.active.length ? TWIST_COPY.statLabel : state.refit.live ? REFIT_COPY.wagerTag : CHEAT_COPY.tagKind,
      );
      write.text(twistName, riding.join(" + "));
      updateGauge(player);
      updateRegen(state, player);
      updateWeaponRack(state);
      // The belt: what is ready, and how far the kills have come toward the next.
      const { grenades } = state;
      write.flag(beltRow, "hidden", !sim.hasGrenadeBelt());
      beltPips.forEach((pip, index) => write.flag(pip, "on", index < grenades.belt));
      const toNext = grenades.belt >= GRENADE_RULES.belt ? 1 : grenades.kills / GRENADE_RULES.killsPer;
      write.style(beltFill, "width", `${Math.round(toNext * 100)}%`);
      updateSockets(state);
      updateFieldTools(state);
      // The first wave's prompt: one control, in the words of whichever controls are in use.
      const { prompt } = state.notes;
      write.flag(promptNode, "hidden", !prompt);
      if (prompt) {
        const binding = promptBinding(prompt);
        write.text(promptLabel, binding.label);
        write.text(promptKeys, binding.keys);
      }
    }

    // The controls whose words the page speaks: a controller while one is in use (ui/pad.js),
    // else touch once the page has been touched, else keys.
    function controlsInUse() {
      const { pad, input } = document.documentElement.dataset;
      return pad ? "pad" : input === "touch" ? "touch" : "keys";
    }

    function padNames() {
      return PAD_COPY.names[document.documentElement.dataset.pad];
    }

    function promptBinding(id) {
      const { binding } = FIRST_PROMPTS.find((each) => each.id === id);
      const bindings = { keys: () => CONTROLS.bindings, touch: () => CONTROLS.touchBindings, pad: () => PAD_COPY.bindings(padNames()) }[controlsInUse()]();
      const found = bindings.find((each) => each.label === binding);
      if (!found) {
        throw new Error(`The Controls screen has no "${binding}" for the prompt "${id}".`);
      }
      return found;
    }

    function firstNoteText(id) {
      const note = FIRST_NOTES[id];
      if (!note) {
        throw new Error(`There is no first-time note "${id}".`);
      }
      return typeof note === "string" ? note : note[controlsInUse()];
    }

    const banner = timedNote(bannerNode, BANNER_WIPE_OUT);
    const callout = timedNote(statusNode, CALLOUT_FADE);
    sim.on("banner", ({ text }) => {
      bannerText.textContent = text;
      banner.show(TUNING.waves.bannerDuration);
    });
    // A first-time note keeps the status line to itself while it shows: lines that come in the
    // meantime are dropped, and a second note waits its turn.
    let noteLeft = 0;
    const notesWaiting = [];
    sim.on("status", ({ text }) => {
      if (noteLeft > 0) {
        return;
      }
      statusNode.textContent = text;
      statusNode.classList.remove("note");
      callout.show(Math.min(CALLOUT_LONGEST, CALLOUT_BASE + text.length * CALLOUT_PER_CHARACTER));
    });
    sim.on("firstNote", ({ id }) => {
      notesWaiting.push(firstNoteText(id));
    });
    function showWaitingNote() {
      const text = notesWaiting.shift();
      statusNode.textContent = text;
      statusNode.classList.add("note");
      noteLeft = NOTE_BASE + text.length * CALLOUT_PER_CHARACTER;
      callout.show(noteLeft);
    }
    // A district opens as its wave begins, so its notice waits for the wave's banner to go.
    // When more than one thing happens to the ground in a wave, the one that ranks highest is told.
    // What was queued for a wave that is over is no longer news.
    let queuedBanner = null;
    let queuedRank = 0;
    let queuedWave = 0;
    function queueGroundBanner(text, rank) {
      const { wave } = sim.state;
      if (wave !== queuedWave || rank > queuedRank) {
        queuedBanner = text;
        queuedRank = rank;
        queuedWave = wave;
      }
    }
    sim.on("districtOpened", ({ district }) => {
      queueGroundBanner(DISTRICT_COPY.opened(district.label), 3);
    });
    sim.on("groundAnnexed", ({ district }) => {
      queueGroundBanner(DISTRICT_COPY.annexed(district.label), 2);
    });
    sim.on("groundRecast", ({ district }) => {
      queueGroundBanner(DISTRICT_COPY.recast(district.label), 2);
    });
    sim.on("districtWidened", ({ district }) => {
      queueGroundBanner(DISTRICT_COPY.widened(district.label), 1);
    });
    sim.on("hunterLanded", () => {
      hunterBandLeft = HUNTER_BAND_SECONDS;
      hunterBand.classList.remove("hidden");
      replay(hunterBand, "arriving");
    });
    sim.on("tick", ({ dt }) => {
      banner.tick(dt);
      callout.tick(dt);
      noteLeft = Math.max(0, noteLeft - dt);
      if (noteLeft === 0 && notesWaiting.length) {
        showWaitingNote();
      }
      if (hunterBandLeft > 0) {
        hunterBandLeft -= dt;
        hunterBand.classList.toggle("hidden", hunterBandLeft <= 0);
      }
      if (queuedBanner && queuedWave !== sim.state.wave) {
        queuedBanner = null;
      }
      if (queuedBanner && !banner.showing) {
        bannerText.textContent = queuedBanner;
        banner.show(TUNING.waves.bannerDuration);
        queuedBanner = null;
      }
    });
    sim.on("playerDamaged", () => replay(vitals, "struck"));
    sim.on("runReset", () => {
      banner.clear();
      callout.clear();
      queuedBanner = null;
      queuedWave = 0;
      noteLeft = 0;
      notesWaiting.length = 0;
      hunterBandLeft = 0;
      hunterBand.classList.add("hidden");
    });

    update();

    return { update };
  }

  RC.ui.createHud = createHud;
})();
