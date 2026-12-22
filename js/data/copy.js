(function () {
  "use strict";
  const RC = globalThis.RC;

  // The interface's strings outside the data tables. Wording is tone canon (DOCS/04). Almost all of
  // it is v1's and is checked against the v1 sources by tests/data-parity.test.js; the few strings
  // v2 wrote itself are listed there as V2_OWN_COPY. Line refs are v1 game.js unless marked index.html.

  const BACK_TO_MENU = [{ text: "Back To Menu", action: "back-menu" }];

  // showOverlay 2757-2899. `stats` lists the overlay stat tiles in order.
  const OVERLAY_MODES = {
    start: {
      eyebrow: "Endless Descent",
      title: "Roguecaster",
      body: "Each descent casts fresh ground. Hold the killbox. Strip marks. Outlast the breach.",
      hint: "Start a descent or route through the Foundry, Archive, or Controls.",
      stats: [],
      buttons: [
        { text: "Start Run", action: "start-run" },
        { text: "Foundry", action: "open-foundry" },
        { text: "Archive", action: "open-wiki" },
        { text: "Controls", action: "open-controls" },
        { text: "Quit", action: "quit" },
      ],
    },
    foundry: {
      eyebrow: "Foundry",
      title: "The Foundry",
      body: "Recovered marks temper the frame. Calibrations harden it. Licenses widen what the Relay can surface.",
      hint: "Return to the main menu to route elsewhere.",
      stats: [],
      buttons: BACK_TO_MENU,
    },
    wiki: {
      eyebrow: "Archive",
      title: "Field Archive",
      body: "A stripped archive of cast-sites, hostile chassis, and frame systems.",
      hint: "Read the file, then route back through the main menu.",
      stats: [],
      buttons: BACK_TO_MENU,
    },
    controls: {
      eyebrow: "Controls",
      title: "Frame Handling",
      body: "Keep the frame moving, keep the lane clear, and fire with intent.",
      hint: "Bindings for movement, combat, swap logic, and menu control.",
      stats: [],
      buttons: BACK_TO_MENU,
    },
    pause: {
      eyebrow: "Run Paused",
      title: "Systems On Hold",
      body: "The cast is still hot. Step back in when ready.",
      hint: "Resume, restart, or return to the Foundry.",
      stats: ["Wave", "Score", "Health"],
      buttons: [
        { text: "Resume", action: "resume-run" },
        { text: "Restart Run", action: "restart-run" },
        { text: "Main Menu", action: "main-menu" },
      ],
    },
    intermission: {
      title(hasPendingOffer) {
        return hasPendingOffer ? "Socket The Module" : "Field Refit";
      },
      body(pendingModuleName, hasArmamentOffer) {
        return pendingModuleName
          ? `${pendingModuleName} is primed. Matched lanes keep full bias. Cross-wired lanes run at half.`
          : hasArmamentOffer
            ? "The Relay surfaced fresh systems. Modules socket in. Armaments rig live."
            : "The Relay surfaced three modules. Prime one. Seat it where the frame needs it.";
      },
      stats: [],
      buttons: [{ text: "Skip Refit", action: "skip-buff" }],
    },
    gameover: {
      eyebrow: "Descent Lost",
      title: "Frame Collapse",
      body: "This descent is lost. Your marks remain.",
      hint: "Cast fresh ground or return to the Foundry.",
      stats: ["Wave", "Score", "Kills"],
      buttons: [
        { text: "Start New Run", action: "start-run" },
        { text: "Main Menu", action: "main-menu" },
      ],
    },
  };

  // index.html 148-185.
  const CONTROLS = {
    label: "Controls",
    title: "Frame Handling",
    bindings: [
      { label: "Move", keys: "WASD or Arrows" },
      { label: "Aim", keys: "Mouse, Q / E, or Left / Right" },
      { label: "Fire", keys: "Mouse 1 or Space; hold for the rifle" },
      { label: "Melee", keys: "V or Mouse 2" },
      { label: "Grenades", keys: "F frag, G shock (with the Belt)" },
      { label: "Call The Wave", keys: "R, while the countdown runs" },
      { label: "Swap Weapon", keys: "Tab, 1 / 2, or Wheel" },
      { label: "Switch View", keys: "C (with Relay Sight)" },
      { label: "Pause", keys: "Esc" },
      { label: "Menus", keys: "Arrows or WASD, then Enter or Space" },
    ],
    note: "Click the frame to lock view control. Press Esc to release it and open the pause hold.",
    touchBindings: [
      { label: "Move", keys: "left thumb, anywhere" },
      { label: "Aim", keys: "drag with the right thumb" },
      { label: "Fire", keys: "hold Fire" },
      { label: "Melee", keys: "Knife" },
      { label: "Grenades", keys: "Frag and Shock, beside the map (with the Belt)" },
      { label: "Call The Wave", keys: "tap the countdown" },
      { label: "Swap Weapon", keys: "tap the weapon plate" },
      { label: "Switch View", keys: "View (with Relay Sight)" },
      { label: "Pause", keys: "Pause, top left" },
    ],
    touchNote: "The move stick appears where the left thumb lands. A drag that starts on Fire turns the view too.",
  };

  const TOUCH = {
    fire: "Fire",
    melee: "Knife",
    rotate: "Turn the phone on its side",
    code: "Override code",
    codeAccepted: "Override accepted",
  };

  // index.html 187-198, renderShop 2507-2533, purchaseUpgrade 3106-3109, attemptQuit 3272-3279.
  const FOUNDRY = {
    label: "Foundry",
    title: "Permanent Upgrades",
    pointsLabel: "Banked Points",
    maxed: "Maxed",
    level(level, maxLevel) {
      return `Lv ${level} / ${maxLevel}`;
    },
    buy(cost) {
      return `Buy ${cost}`;
    },
    purchasedLicense(upgradeLabel, laneLabel) {
      return `${upgradeLabel} stamped. New ${laneLabel.toLowerCase()} modules can surface later.`;
    },
    purchasedCalibration(upgradeLabel) {
      return `${upgradeLabel} complete. The frame holds tighter.`;
    },
  };

  const QUIT = {
    attempting: "Attempting to close the chamber...",
    refused: "The browser refused the shutdown. Close the tab or window to leave the chamber.",
    refusedDelayMs: 250,
  };

  // index.html 210-222, renderIntermissionPanel 2654-2755. v2 shows fewer of v1's lines here.
  const REFIT = {
    slotLabel(laneLabel) {
      return `${laneLabel} Slot`;
    },
    openSocket: "Open socket",
    armamentTag: "Armament",
    armamentFit: "Rare surface",
    moduleTag(laneLabel) {
      return `${laneLabel} Module`;
    },
    moduleBias(biasPercent) {
      return `${biasPercent} bias`;
    },
  };

  // index.html 22-78, updateHud 5524-5575, getWeaponHudMarkup 1450-1470.
  const HUD = {
    waveLabel: "Wave",
    enemyLabel: "Hostiles",
    scoreLabel: "Score",
    bestLabel: "Best",
    healthLabel: "Health",
    regenLabel: "Regen",
    powerupsLabel: "Powerups",
    health(health, maxHealth) {
      return `${Math.ceil(health)} / ${maxHealth}`;
    },
    regenInitial: "Stable",
    regenDisabled: "Disabled",
    regenActive: "Regenerating",
    regenCountdown(secondsLeft) {
      return `${secondsLeft.toFixed(1)}s`;
    },
    slotOpen: "Open",
    slotFilled(moduleLabel, outputPercent) {
      return `${moduleLabel} // ${outputPercent}`;
    },
    fieldToolRemaining(secondsLeft) {
      return `${secondsLeft.toFixed(1)}s`;
    },
    noFieldTools: "No field tools.",
    weaponLive: "Live",
    weaponStowed: "Stowed",
  };

  // showBanner call sites: nextWave 3838-3844, cheat 155.
  const BANNERS = {
    waveNewHostile(wave) {
      return `Wave ${wave} • New hostile sighted`;
    },
    waveElite(wave) {
      return `Wave ${wave} • Elite pressure`;
    },
    waveDefault(wave) {
      return `Wave ${wave} • Hold the line`;
    },
  };

  // updateStatus call sites.
  const STATUS = {
    menuReturn: "Foundry quiet. Cast fresh ground when ready.",
    secretShortcut: "Hidden seam opened.",
    secretCache: "Hidden cache breached.",
    weaponReady(weaponLabel) {
      return `${weaponLabel} ready.`;
    },
    resumed(wave) {
      return `Back in the site. Wave ${wave} remains live.`;
    },
    pickupApplied(toolLabel) {
      return `${toolLabel} applied.`;
    },
    pickupDischarged(toolLabel) {
      return `${toolLabel} discharged.`;
    },
    pickupLive(toolLabel) {
      return `${toolLabel} is live.`;
    },
    armamentRigged(weaponLabel) {
      return `${weaponLabel} rigged. Tap 2 or Tab to bring it live.`;
    },
    moduleSeated(moduleName, laneLabel, powerLabel) {
      return `${moduleName} seated in ${laneLabel}. ${powerLabel}.`;
    },
    moduleReplaced(strippedName, moduleName, laneLabel, powerLabel) {
      return `${strippedName} stripped. ${moduleName} seated in ${laneLabel}. ${powerLabel}.`;
    },
    refitSkipped(nextWave) {
      return `Refit skipped. Wave ${nextWave} is already moving.`;
    },
    // nextWave 3845-3864. `elites` is [{ eliteLabel, typeLabel }] (v1 lists the first 3);
    // `firstContacts` is the type labels (v1 followed each with its Archive summary, which made the
    // line a paragraph); `expanded` is { width, height } or null.
    eliteSummary(elites) {
      return elites.length
        ? ` Elite pressure from ${elites
            .slice(0, 3)
            .map((elite) => `${elite.eliteLabel} ${elite.typeLabel}`)
            .join(", ")}.`
        : "";
    },
    firstContactSummary(firstContacts) {
      return firstContacts.length
        ? ` First sighting: ${firstContacts.join(", ")}.`
        : "";
    },
    firstWave(hostileCount, budget, elites, firstContacts) {
      return `Ground is hot. ${hostileCount} hostiles are live. Threat ${budget.toFixed(1)}.${STATUS.eliteSummary(elites)}${STATUS.firstContactSummary(firstContacts)}`;
    },
    waveLive(wave, budget, expanded, elites, firstContacts) {
      return `Wave ${wave} is live. Threat ${budget.toFixed(1)}.${expanded ? ` Cast-space widened to ${expanded.width}x${expanded.height}.` : ""}${STATUS.eliteSummary(elites)}${STATUS.firstContactSummary(firstContacts)}`;
    },
  };

  RC.data.copy = { OVERLAY_MODES, CONTROLS, TOUCH, FOUNDRY, QUIT, REFIT, HUD, BANNERS, STATUS };
})();
