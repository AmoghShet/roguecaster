"use strict";

// Interface screens. ?run=ui&screen=start|hud|pause|refit|socket|foundry|archive|controls|settings|gameover|directive
//   &twists=blackout,hunter   the wave's twists, for hud, pause and directive (and "paid" marks on refit)
//   hud:      &hp=<health>  &tools=<count 0-3>  &seat=1 (seat modules)  &banner=0  &hit=1 (combat feedback)
//   hud:      &second=lance (the second armament; the shotgun if not given)  &active=1 (it is in hand)
//             &code=ironframe,lance (test codes, typed as a player would)
//   refit, socket: &seat=1 starts with modules already seated; &armament=shotgun|lance puts it on
//                  offer; &second=shotgun holds one already
//   foundry:  &marks=<banked points>  &buy=<upgrade id> (purchase once, shows the refresh hint)
//             &shelf=directives|licences|seals
//   foundry:  &licence=<id> buys it  &toggle=<id> switches a bought licence or calibration off or on
//             &levels=vitality:1,grip:2 sets calibration levels as if bought
//   foundry, refit, socket, directive: &guide=<n> presses the screen's "i" n times (a screen
//             explaining itself for the first time closes on the first press and opens in full on the second)
//   any:      &seals=<how many are broken open>  &seal=<level set>  &met=all (every record met)
//             &deepest=<the save's deepest wave>  &start=<wave> (that entry owned and set)
//   archive:  &cat=world|enemies|systems  &entry=<entry id, e.g. enemy:brute, module:glassChamber>
RCDEV.runs.ui = async function (api, params) {
  const { sim, state, RC } = api;
  const screen = params.screen || "start";
  const menu = { foundry: "open-foundry", archive: "open-wiki", controls: "open-controls", settings: "open-settings" };

  function seatModules() {
    const { RUN_BUFF_DEFS, MODULE_VARIANTS } = RC.data.modules;
    const ids = Object.keys(RUN_BUFF_DEFS);
    const pick = (lane) => ids.find((id) => RUN_BUFF_DEFS[id].lane === lane);
    const entry = (id, variant) => ({ id, powerScale: variant.scale, variantId: variant.id, variantLabel: variant.label });
    state.runBuffs.aggression = entry(pick("aggression"), MODULE_VARIANTS[2]);
    state.runBuffs.utility = entry(pick("survival"), MODULE_VARIANTS[0]);
    sim.recomputePlayerStats();
  }

  // &touch=1: the screen as a phone shows it, after the first touch has switched touch play on.
  if (params.touch) {
    document.getElementById("frame").dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", bubbles: true }));
  }

  // &notch=59: the side insets of a phone with a notch (and 21 px for its home bar), which a desk
  // browser reports as none.
  if (params.notch) {
    for (const side of ["l", "r"]) {
      document.documentElement.style.setProperty(`--safe-${side}`, `${Number(params.notch)}px`);
    }
    document.documentElement.style.setProperty("--safe-b", "21px");
  }

  if (params.marks) {
    state.bankedPoints = Number(params.marks);
  }
  // &own=openRack,lance: licences the save holds.
  // &levels=vitality:1,grip:2 sets calibration levels as if bought.
  for (const pair of (params.levels || "").split(",").filter(Boolean)) {
    const [id, level] = pair.split(":");
    state.persistentUpgrades[id] = Number(level);
  }
  for (const id of (params.own || "").split(",").filter(Boolean)) {
    sim.v3.save.licences[id] = true;
  }
  if (params.deepest) {
    state.deepestWave = Number(params.deepest);
  }
  if (params.start) {
    sim.v3.save.licences[RC.data.v3.STARTS.find((start) => start.wave === Number(params.start)).licence] = true;
    sim.v3.save.startWave = Number(params.start);
  }
  for (let level = 1; level <= Number(params.seals || 0); level += 1) {
    sim.v3.save.records[`seal:${level}`] = true;
  }
  if (params.seal) {
    sim.v3.save.seal = Number(params.seal);
  }
  if (params.met === "all") {
    const { DISTRICTS, TWISTS, WAGERS, ARMAMENTS, HOSTILES, ELITES } = RC.data.v3;
    for (const [kind, ids] of [["district", DISTRICTS.map((d) => d.id)], ["twist", Object.keys(TWISTS)], ["wager", Object.keys(WAGERS)], ["weapon", Object.keys(ARMAMENTS)], ["hostile", Object.keys(HOSTILES)], ["elite", Object.keys(ELITES)]]) {
      for (const id of ids) {
        sim.v3.save.records[`${kind}:${id}`] = true;
      }
    }
  }

  if (screen === "start") {
    sim.showOverlay("start");
    api.pump(30);
    return;
  }
  if (menu[screen]) {
    api.click(`button[data-action="${menu[screen]}"]`);
    if (screen === "foundry" && params.shelf) {
      api.click(`[data-shelf="${params.shelf}"]`);
    }
    if (screen === "foundry" && params.buy) {
      api.click(`[data-upgrade-id="${params.buy}"]`);
    }
    if (screen === "foundry" && params.licence) {
      api.click(`[data-licence-id="${params.licence}"]`);
    }
    if (screen === "foundry" && params.toggle) {
      api.click(`[data-licence-toggle="${params.toggle}"], [data-calibration-toggle="${params.toggle}"]`);
    }
    for (let press = 0; press < Number(params.guide || 0); press += 1) {
      api.click('[data-action="toggle-guide"]');
    }
    if (screen === "archive") {
      if (params.cat) {
        api.click(`[data-category="${params.cat}"]`);
      }
      if (params.entry) {
        api.click(`[data-entry="${params.entry}"]`);
      }
    }
    api.pump(30);
    return;
  }

  sim.beginRun();
  api.pump(5);
  // A few seconds of standing fight so the HUD has numbers, a banner and a field tool on it.
  for (let i = 0; i < Number(params.frames || 150); i += 1) {
    state.player.health = Math.max(state.player.health, 30);
    const target = state.enemies.find((enemy) => sim.hasClearPath(state.player.x, state.player.y, enemy.x, enemy.y));
    if (target) {
      state.player.angle = Math.atan2(target.y - state.player.y, target.x - state.player.x);
      sim.fireActiveWeapon();
    }
    api.pump(1);
  }
  if (params.seat) {
    seatModules();
  }
  // &wave=5 plays on (waves cleared at once) until that wave, for the HUD with a district open.
  while (params.wave && state.wave < Number(params.wave)) {
    for (let guard = 0; guard < 400 && !state.awaitingBuffPick; guard += 1) {
      for (const enemy of [...state.enemies]) {
        sim.applyAuxDamage(enemy, 1e6);
      }
      state.player.health = state.player.maxHealth;
      api.pump(1);
    }
    sim.skipBuffDraft();
    api.pump(30);
  }
  const twists = params.twists ? params.twists.split(",") : [];
  if (screen === "hud" || screen === "pause") {
    state.twists.active = twists;
  }
  if (screen === "hud") {
    const tools = ["overdrive", "barrier", "coolantCapsule"].slice(0, Number(params.tools ?? 1));
    for (const type of tools) {
      sim.collectPickup({ type });
      api.pump(40);
    }
    sim.rigArmament(params.second || "shotgun");
    if (params.active) {
      state.activeWeaponId = state.weaponInventory[1];
    }
    for (const letter of (params.code || "").replace(/,/g, "")) {
      sim.processCheatKey(letter);
    }
    state.player.health = Number(params.hp || 41);
    state.player.lastDamageAt = state.time - 1.2;
    if (params.banner !== "0") {
      sim.showBanner(RC.data.copy.BANNERS.waveElite(state.wave));
    }
    api.pump(20);
    if (params.hit) {
      // Combat feedback caught mid-life: hits from ahead and from the right, a kill confirm, numbers.
      const { feedback } = RC.debug;
      const { player } = state;
      const ahead = (distance, side) => [
        player.x + Math.cos(player.angle) * distance - Math.sin(player.angle) * side,
        player.y + Math.sin(player.angle) * distance + Math.cos(player.angle) * side,
      ];
      state.enemies = [];
      state.player.shotSpread = 0.4;
      feedback.damageIndicator(player.angle);
      feedback.damageIndicator(player.angle + Math.PI / 2);
      feedback.damageNumber(...ahead(2.4, -0.5), 26, { weaponId: "rifle", color: RC.data.constants.DAMAGE_NUMBER_COLORS.rifle });
      feedback.damageNumber(...ahead(2.2, 0.5), 9, { weaponId: "shotgun", color: RC.data.constants.DAMAGE_NUMBER_COLORS.shotgun });
      feedback.damageNumber(...ahead(1.8, 0.1), 41, { weaponId: "rifle", kill: true });
      api.pump(12);
      feedback.hitConfirm(true);
      api.pump(2);
    }
  } else if (screen === "pause") {
    sim.pauseRun();
    api.pump(20);
    // &then=archive opens the Archive from the pause screen; &entry= picks a file in it.
    if (params.then === "archive") {
      api.click('button[data-action="open-wiki"]');
      if (params.entry) {
        api.click(`[data-entry="${params.entry}"]`);
      }
      api.pump(20);
    }
  } else if (screen === "refit" || screen === "socket") {
    state.enemies = [];
    if (params.armament) {
      state.wave = 3;
    }
    sim.openIntermission();
    if (twists.length) {
      state.twists.paid = 12;
      sim.showOverlay("intermission");
    }
    // &wager=overpressure|doubleOrNothing puts a wager on the table; &temper=1 opens tempering.
    if (params.wager) {
      state.refit.offer = params.wager;
      state.refit.accepted = params.wager_taken === "1";
      sim.showOverlay("intermission");
    }
    if (params.temper) {
      state.refit.temperOpen = true;
      sim.showOverlay("intermission");
    }
    // &intercept=disruptor makes its lane's card the one an opened cache pays.
    if (params.intercept) {
      const lane = sim.getRunBuff(params.intercept).lane;
      const at = state.intermissionChoices.findIndex((offer) => offer.kind === "module" && sim.getRunBuff(offer.id).lane === lane);
      if (at < 0) {
        throw new Error(`No ${lane} module on this refit's table for &intercept=${params.intercept} to replace.`);
      }
      state.intermissionChoices[at] = { kind: "module", offerId: "intercept-0", id: params.intercept, powerScale: 1.18, variantId: "overclocked", variantLabel: "Overclocked", intercept: true };
      state.cache.prize = { intercept: true };
      sim.showOverlay("intermission");
    }
    // &formation=siege or siege,hunt names the wave ahead, as the refits from wave 6 do.
    if (params.formation) {
      state.formation.wave = state.wave + 1;
      state.formation.next = params.formation.split(",");
      sim.showOverlay("intermission");
    }
    if (params.second) {
      sim.rigArmament(params.second);
    }
    if (params.armament) {
      const at = state.intermissionChoices.findIndex((offer) => offer.kind === "armament");
      state.intermissionChoices[at < 0 ? 2 : at] = sim.createArmamentOffer(params.armament);
      sim.showOverlay("intermission");
    }
    // &prime=armament primes the armament card instead of a module (with &second= held, that
    // asks which weapon to give up).
    if (screen === "socket") {
      api.click(`[data-offer-id][data-kind="${params.prime || "module"}"]`);
    }
    for (let press = 0; press < Number(params.guide || 0); press += 1) {
      api.click('[data-action="toggle-guide"]');
    }
    api.pump(20);
  } else if (screen === "directive") {
    state.enemies = [];
    sim.openIntermission();
    state.twists.next = twists.length ? twists : ["blackout"];
    sim.settleScreenNotes();
    sim.showOverlay("directive");
    for (let press = 0; press < Number(params.guide || 0); press += 1) {
      api.click('[data-action="toggle-guide"]');
    }
    api.pump(20);
  } else if (screen === "gameover") {
    state.score = 4744;
    state.kills = 68;
    if (params.records) {
      state.newRecords = params.records.split(",");
    }
    sim.damagePlayer(9999, null);
    // The screen arrives once the death sequence (1.6 s) has played.
    api.pump(120);
  } else {
    throw new Error(`Unknown screen "${screen}".`);
  }
};
