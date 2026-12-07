(function () {
  "use strict";
  const RC = globalThis.RC;
  const { RUN_BUFF_LANES, RUN_BUFF_LANE_LABELS, TUNING } = RC.data.constants;
  const { HUD, STATUS } = RC.data.copy;
  const { getRunBuffOutputScale, formatPercent } = RC.data.modules;
  const { clamp } = RC.core.math;
  const { requireElement, escapeHtml } = RC.ui.dom;

  const WEAPON_ORDER = ["rifle", "shotgun"];

  function metricPanel(label, id) {
    return `<section class="panel metric-panel">
      <p class="panel-label">${escapeHtml(label)}</p>
      <p class="panel-value" id="${id}">0</p>
    </section>`;
  }

  function barGroup(label, valueId, fillId, fillClass) {
    return `<div class="bar-group">
      <div class="bar-copy">
        <span>${escapeHtml(label)}</span>
        <span id="${valueId}"></span>
      </div>
      <div class="bar-track"><div class="bar-fill ${fillClass}" id="${fillId}"></div></div>
    </div>`;
  }

  function hudMarkup() {
    return `<div class="hud-row top-row">
        ${metricPanel(HUD.waveLabel, "waveLabel")}
        ${metricPanel(HUD.enemyLabel, "enemyLabel")}
        ${metricPanel(HUD.scoreLabel, "scoreLabel")}
        ${metricPanel(HUD.bestLabel, "bestLabel")}
      </div>
      <div class="hud-row bottom-row">
        <section class="panel status-panel">
          ${barGroup(HUD.healthLabel, "healthValue", "healthFill", "health-fill")}
          ${barGroup(HUD.regenLabel, "regenValue", "regenFill", "regen-fill")}
          <p class="status-copy" id="statusCopy"></p>
        </section>
        <section class="panel power-panel">
          <p class="panel-label">${escapeHtml(HUD.powerupsLabel)}</p>
          <div class="weapon-readout" id="weaponReadout"></div>
          <div class="powerup-list" id="powerups"></div>
        </section>
      </div>
      <div class="wave-banner hidden" id="banner"></div>`;
  }

  function chip(left, right, color = "") {
    const style = color ? ` style="border-color:${color}; box-shadow: inset 0 0 0 1px ${color}33;"` : "";
    return `<div class="powerup-chip"${style}>
      <span>${escapeHtml(left)}</span>
      <span>${escapeHtml(right)}</span>
    </div>`;
  }

  function createHud(sim) {
    requireElement("hud").innerHTML = hudMarkup();

    const waveNode = requireElement("waveLabel");
    const enemyNode = requireElement("enemyLabel");
    const scoreNode = requireElement("scoreLabel");
    const bestNode = requireElement("bestLabel");
    const healthValue = requireElement("healthValue");
    const healthFill = requireElement("healthFill");
    const regenValue = requireElement("regenValue");
    const regenFill = requireElement("regenFill");
    const statusNode = requireElement("statusCopy");
    const weaponReadout = requireElement("weaponReadout");
    const powerupsNode = requireElement("powerups");
    const bannerNode = requireElement("banner");

    // update() runs every frame; the DOM is only written when a value actually changed.
    const written = new Map();
    function changed(node, value) {
      if (written.get(node) === value) {
        return false;
      }
      written.set(node, value);
      return true;
    }
    function setText(node, value) {
      const text = String(value);
      if (changed(node, text)) {
        node.textContent = text;
      }
    }
    function setHtml(node, html) {
      if (changed(node, html)) {
        node.innerHTML = html;
      }
    }
    function setFill(node, fraction) {
      const width = `${(fraction * 100).toFixed(2)}%`;
      if (changed(node, width)) {
        node.style.width = width;
      }
    }

    function weaponMarkup() {
      if (!sim.hasWeapon("shotgun")) {
        return "";
      }
      return `<div class="weapon-rack">${WEAPON_ORDER.map((weaponId) => {
        const live = sim.state.activeWeaponId === weaponId;
        return `<div class="weapon-chip" data-weapon="${weaponId}" data-state="${live ? "live" : "stowed"}">
          <p class="weapon-chip-state">${escapeHtml(live ? HUD.weaponLive : HUD.weaponStowed)}</p>
          <p class="weapon-chip-name">${escapeHtml(sim.getWeapon(weaponId).label)}</p>
        </div>`;
      }).join("")}</div>`;
    }

    function powerupMarkup() {
      const state = sim.state;
      const slotted = RUN_BUFF_LANES.map((lane) => {
        const slotEntry = state.runBuffs[lane];
        if (!slotEntry) {
          return chip(RUN_BUFF_LANE_LABELS[lane], HUD.slotOpen);
        }
        const buff = sim.getRunBuff(slotEntry.id);
        return chip(
          RUN_BUFF_LANE_LABELS[lane],
          HUD.slotFilled(buff.label, formatPercent(getRunBuffOutputScale(lane, buff, slotEntry) * 100)),
          buff.color,
        );
      }).join("");

      const timed = [...state.activePowerups]
        .sort((a, b) => a.expiresAt - b.expiresAt)
        .map((tool) =>
          chip(tool.label, HUD.fieldToolRemaining(Math.max(0, tool.expiresAt - state.time)), tool.color),
        )
        .join("");

      return timed ? `${slotted}${timed}` : `${slotted}<p class="empty-copy">${escapeHtml(HUD.noFieldTools)}</p>`;
    }

    function update() {
      const state = sim.state;
      const player = state.player;
      setText(waveNode, state.wave);
      setText(enemyNode, state.enemies.length);
      setText(scoreNode, state.score);
      setText(bestNode, Math.max(state.bestScore, state.score));
      setHtml(weaponReadout, weaponMarkup());

      setText(healthValue, HUD.health(player.health, player.maxHealth));
      setFill(healthFill, clamp(player.health / player.maxHealth, 0, 1));

      const regenElapsed = state.time - player.lastDamageAt;
      const regenDelay = Math.max(player.regenDelay, 0.01);
      setFill(regenFill, clamp(regenElapsed / regenDelay, 0, 1));
      setText(
        regenValue,
        player.regenRate <= 0
          ? HUD.regenDisabled
          : regenElapsed > regenDelay
            ? HUD.regenActive
            : HUD.regenCountdown(regenDelay - regenElapsed),
      );

      setHtml(powerupsNode, powerupMarkup());
    }

    let bannerTimer = 0;
    sim.on("banner", ({ text }) => {
      bannerNode.textContent = text;
      bannerNode.classList.remove("hidden");
      bannerTimer = TUNING.waves.bannerDuration;
    });
    sim.on("tick", ({ dt }) => {
      if (bannerTimer <= 0) {
        return;
      }
      bannerTimer -= dt;
      if (bannerTimer <= 0) {
        bannerNode.classList.add("hidden");
      }
    });
    sim.on("status", ({ text }) => {
      statusNode.textContent = text;
    });

    statusNode.textContent = STATUS.initial;
    update();

    return { update };
  }

  RC.ui.createHud = createHud;
})();
