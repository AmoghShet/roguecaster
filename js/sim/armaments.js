(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { DAMAGE_NUMBER_COLORS, TUNING, MELEE_ARC } = RC.data.constants;
  const { ARMAMENT_RULES, ARMAMENTS, ARMAMENT_COPY } = RC.data.v3;

  const { distance } = RC.core.math;

  const BRACE_COLOR = "#9ee0ff";
  const SECRET_COLOR = "#ffd166";

  // Armaments V3 adds beside v1's shotgun. state.armament:
  //   windUp    seconds left before a wound-up shot goes, or null
  //   shells    mortar shells in flight: { id, fromX, fromY, x, y, age, flight, burn }
  //             (x, y is where it lands; burn is the hostile damage per second its patch will do)
  //   patches   the mortar's live ground effects, oldest first
  //   mortarReadyAt   the game time the mortar can next fire
  //   katana    { edge, timer }: cuts left, and seconds counted toward the next one back
  function createArmamentState() {
    return { windUp: null, shells: [], patches: [], mortarReadyAt: 0, katana: { edge: 0, timer: 0 } };
  }

  // Gives the frame a weapon. It holds two: with both slots full the new one takes the place of
  // `giveUp`, or of the weapon in hand when none is named. Returns whether it was taken.
  proto.rigArmament = function (weaponId, giveUp = this.state.activeWeaponId) {
    const state = this.state;
    if (this.hasWeapon(weaponId)) {
      return false;
    }
    if (ARMAMENTS[weaponId]) {
      this.record(`weapon:${weaponId}`);
    }
    if (weaponId === "katana") {
      state.armament.katana = { edge: ARMAMENTS.katana.edge, timer: 0 };
    }
    if (state.weaponInventory.length < 2) {
      state.weaponInventory.push(weaponId);
      return true;
    }
    const slot = state.weaponInventory.indexOf(giveUp);
    if (slot < 0) {
      throw new Error(`The frame does not hold "${giveUp}" to give up.`);
    }
    state.weaponInventory[slot] = weaponId;
    state.armament.windUp = null;
    if (state.activeWeaponId === giveUp) {
      state.activeWeaponId = weaponId;
    }
    return true;
  };

  // The refit's second step for an armament when both slots are full: which weapon it replaces.
  proto.chooseWeaponToReplace = function (weaponId) {
    const state = this.state;
    const offer = this.getIntermissionOffer(state.pendingBuffChoice);
    if (!state.awaitingBuffPick || !offer || offer.kind !== "armament" || !this.hasWeapon(weaponId)) {
      return;
    }
    const weapon = this.getWeapon(offer.id);
    if (!this.rigArmament(offer.id, weaponId)) {
      return;
    }
    this.playSfx("moduleSelect");
    this.finishIntermission(RC.data.copy.STATUS.armamentRigged(weapon.label));
  };

  // The weapon a descent begins with (the Kit shelf). The rifle is always allowed; anything else
  // needs the Open Rack licence, and its own licence if it has one. Returns the licence still
  // missing for it, or null if it can be set.
  proto.getStartWeaponNeed = function (weaponId) {
    if (ARMAMENTS[weaponId]?.starter === false) {
      throw new Error(`"${weaponId}" is not a weapon to begin a descent with.`);
    }
    if (weaponId === "rifle") {
      return null;
    }
    if (!this.hasLicence("openRack")) {
      return "openRack";
    }
    return ARMAMENTS[weaponId] && !this.hasLicence(weaponId) ? weaponId : null;
  };

  // Returns whether it was set.
  proto.setStartWeapon = function (weaponId) {
    if (this.getWeapon(weaponId).id !== weaponId) {
      throw new Error(`There is no weapon "${weaponId}".`);
    }
    const need = this.getStartWeaponNeed(weaponId);
    if (this.state.running || need || this.v3.save.startWeapon === weaponId) {
      return false;
    }
    this.v3.save.startWeapon = weaponId;
    this.saveV3();
    return true;
  };

  // Called when a wave has been cleared, after v1 has drawn its offers: one of V3's armaments may
  // take a module's place among them, as v1's shotgun does.
  proto.offerArmament = function () {
    const state = this.state;
    const offers = state.intermissionChoices;
    if (!offers.length || offers.some((offer) => offer.kind === "armament")) {
      return;
    }
    const open = Object.keys(ARMAMENTS).filter(
      (id) => this.hasLicence(id) && !this.hasWeapon(id) && state.wave + 1 >= ARMAMENTS[id].fromWave,
    );
    if (!open.length || this.v3.rng.next() >= (this.getGroundRefit().armamentChance ?? ARMAMENT_RULES.offerChance)) {
      return;
    }
    offers[this.v3.rng.int(0, offers.length - 1)] = this.createArmamentOffer(this.v3.rng.pick(open));
  };

  // The press starts the wind-up; the shot goes when it ends, wherever the frame is then looking.
  function windUpLance(sim) {
    const state = sim.state;
    const weapon = ARMAMENTS.lance;
    state.armament.windUp = weapon.windUp;
    state.player.fireCooldown = Math.max(sim.getWeaponCycleTime("lance"), weapon.windUp);
    sim.playSfx("lanceCharge");
    sim.emit("armamentWindUp", { weaponId: "lance", seconds: weapon.windUp });
  }

  function fireMortar(sim) {
    const state = sim.state;
    const { player } = state;
    const weapon = ARMAMENTS.mortar;
    if (state.time < state.armament.mortarReadyAt) {
      return;
    }
    sim.playSfx("mortarShot");
    state.armament.mortarReadyAt = state.time + sim.getWeaponCycleTime("mortar");
    player.fireCooldown = weapon.recover;
    player.lastShotAt = state.time;
    sim.emit("shotFired", { weaponId: "mortar" });
    // It lands short of a wall, which against a wall means at the frame's own feet.
    const reach = Math.max(0, Math.min(weapon.range, sim.castRay(player.angle).distance - weapon.wallInset));
    const shell = {
      id: sim.v3.nextId++,
      fromX: player.x,
      fromY: player.y,
      x: player.x + Math.cos(player.angle) * reach,
      y: player.y + Math.sin(player.angle) * reach,
      age: 0,
      flight: weapon.flightBase + reach / weapon.shellSpeed,
      burn: player.damage * weapon.patch.burnScale,
    };
    state.armament.shells.push(shell);
    sim.emit("shellFired", { shell });
  }

  function landShell(sim, shell) {
    const { armament } = sim.state;
    const weapon = ARMAMENTS.mortar;
    const { patch } = weapon;
    sim.playSfx("mortarLand", {}, shell);
    sim.emit("shellLanded", { shell });
    for (const enemy of [...sim.state.enemies]) {
      if (distance(shell.x, shell.y, enemy.x, enemy.y) <= patch.radius) {
        sim.applyAuxDamage(enemy, weapon.impactDamage, weapon.color);
      }
    }
    armament.patches.push(
      sim.spawnGroundEffect({
        kind: "slag",
        x: shell.x,
        y: shell.y,
        radius: patch.radius,
        color: weapon.color,
        life: patch.life,
        frame: { damage: patch.frameDamage, interval: patch.interval, slow: patch.frameSlow },
        hostiles: { damage: shell.burn * patch.interval, interval: patch.interval, slow: patch.slow, slowFor: patch.slowFor },
      }),
    );
    while (armament.patches.length > weapon.maxPatches) {
      sim.removeGroundEffect(armament.patches[0]);
    }
  }

  // The blade breaks: its slot is left empty and the other weapon comes to hand.
  function breakKatana(sim) {
    const state = sim.state;
    state.weaponInventory = state.weaponInventory.filter((id) => id !== "katana");
    const [left] = state.weaponInventory;
    if (!left) {
      throw new Error("The katana broke with no other weapon held.");
    }
    state.activeWeaponId = left;
    state.weaponSwapTimer = sim.getWeapon(left).swapTime;
    state.player.fireCooldown = Math.max(state.player.fireCooldown, state.weaponSwapTimer);
    sim.playSfx("katanaBreak");
    sim.showBanner(ARMAMENT_COPY.katanaBrokenBanner);
    sim.updateStatus(ARMAMENT_COPY.katanaBroken);
    sim.emit("katanaBroken", {});
  }

  // With the Unbreakable Edge the last cut does not break the blade: it is put away, where its
  // edge comes back soonest, and the other weapon comes to hand.
  function stowKatana(sim) {
    const state = sim.state;
    const other = state.weaponInventory.find((id) => id !== "katana");
    if (!other) {
      throw new Error("The katana ran out of edge with no other weapon held.");
    }
    state.activeWeaponId = other;
    state.weaponSwapTimer = sim.getWeapon(other).swapTime;
    state.player.fireCooldown = Math.max(state.player.fireCooldown, state.weaponSwapTimer);
    sim.updateStatus(ARMAMENT_COPY.katanaSpent);
  }

  function cutKatana(sim) {
    const state = sim.state;
    const { player } = state;
    const weapon = ARMAMENTS.katana;
    const { katana } = state.armament;
    // With the Unbreakable Edge it can be out of edge and drawn again: then it cuts nothing.
    if (katana.edge < 1) {
      player.fireCooldown = sim.getWeaponCycleTime("katana");
      sim.updateStatus(ARMAMENT_COPY.edgeOut);
      return;
    }
    player.fireCooldown = sim.getWeaponCycleTime("katana");
    sim.playSfx("meleeSwing");
    // Which of its four cuts this is: the first on a full edge, the fourth on the last of it.
    const number = weapon.edge - katana.edge + 1;
    const [hit] = sim.findFrontArcTargets(weapon.range, MELEE_ARC);
    const breaks = Boolean(hit) && katana.edge === 1 && !sim.hasLicence("unbreakableEdge");
    sim.emit("katanaCut", { number, hit: Boolean(hit), broke: breaks });
    // A cut at nothing spends no edge.
    if (!hit) {
      return;
    }
    const { enemy } = hit;
    const damage = enemy.health;
    enemy.health = 0;
    enemy.flash = 0.2;
    const tint = enemy.isElite ? enemy.eliteAccent : weapon.color;
    sim.createBurst(enemy.x, enemy.y, tint, 10);
    sim.addDamageNumber(enemy.x, enemy.y, damage, { color: tint, kill: true, weaponId: "katana" });
    sim.addShotTrace(enemy.x, enemy.y, { color: weapon.color, impactColor: tint, hit: true, kill: true, weaponId: "katana", cut: number });
    sim.emit("enemyHit", { enemy, damage, weaponId: "katana", braced: false });
    sim.removeEnemy(enemy);
    katana.edge -= 1;
    katana.timer = 0;
    if (breaks) {
      breakKatana(sim);
    } else if (katana.edge === 0) {
      stowKatana(sim);
    }
  }

  const FIRE = { lance: windUpLance, mortar: fireMortar, katana: cutKatana };

  // Returns whether the active weapon is one of V3's, which this then fires.
  proto.fireArmament = function () {
    const fire = FIRE[this.state.activeWeaponId];
    if (!fire) {
      return false;
    }
    fire(this);
    return true;
  };

  function fireLance(sim) {
    const state = sim.state;
    const player = state.player;
    const weapon = ARMAMENTS.lance;
    sim.playSfx("lanceShot");
    player.lastShotAt = state.time;
    sim.emit("shotFired", { weaponId: "lance" });

    const spread = sim.getWeaponSpread("lance");
    const aimAngle = player.angle + sim.v3.rng.range(-spread, spread);
    const ray = sim.castRay(aimAngle);
    const onLine = sim.findRayEnemyHits(aimAngle, ray.distance, "lance");
    const hits = onLine.slice(0, weapon.maxTargets);
    // With more on the line than it can take, the lance is spent in the last one it breaks.
    const spent = onLine.length > hits.length ? hits[hits.length - 1] : null;
    let reach = spent ? spent.distance : ray.distance;
    let landed = false;
    for (const { enemy } of hits) {
      // A Reverb echo from an earlier hostile on the line can already have killed this one.
      if (enemy.health <= 0) {
        continue;
      }
      landed = true;
      const shotContext = { weaponId: "lance", pelletsHit: 1, isBlast: false, sourceX: player.x, sourceY: player.y };
      const damage = Math.max(sim.getShotDamage(enemy, "lance", player.damage * weapon.damageScale, shotContext), enemy.health);
      enemy.health -= damage;
      enemy.flash = 0.18;
      sim.createBurst(enemy.x, enemy.y, shotContext.bracedHit ? BRACE_COLOR : enemy.isElite ? enemy.eliteAccent : enemy.color, 8);
      sim.addDamageNumber(enemy.x, enemy.y, damage, {
        color: enemy.isElite ? enemy.eliteAccent : DAMAGE_NUMBER_COLORS.rifle,
        kill: enemy.health <= 0,
        weaponId: "lance",
      });
      sim.emit("enemyHit", { enemy, damage, weaponId: "lance", braced: Boolean(shotContext.bracedHit) });
      sim.applyRunBuffHitEffects(enemy, damage, shotContext);
      sim.removeEnemy(enemy);
    }
    const opened = !spent && sim.revealSecretRoute(ray.hitCellX, ray.hitCellY);
    if (!spent) {
      reach = Math.max(reach - TUNING.combat.impactWallInset, TUNING.combat.impactMinDistance);
    }
    sim.addShotTrace(player.x + Math.cos(aimAngle) * reach, player.y + Math.sin(aimAngle) * reach, {
      color: opened ? SECRET_COLOR : weapon.color,
      impactColor: opened ? SECRET_COLOR : weapon.color,
      hit: landed,
      kill: landed,
      wall: !spent,
      width: 30,
      life: 0.42,
      weaponId: "lance",
    });
  }

  // How far through its own cycle the mortar is since its last shell, 0..1 (1: ready).
  proto.getMortarReadiness = function () {
    const left = this.state.armament.mortarReadyAt - this.state.time;
    return left <= 0 ? 1 : 1 - Math.min(1, left / this.getWeaponCycleTime("mortar"));
  };

  // What the weapon in hand does to the frame's speed: it drags while the lance winds up, and
  // runs lighter with the katana out.
  proto.getArmamentSpeedMultiplier = function () {
    const state = this.state;
    const winding = state.armament.windUp === null ? 1 : ARMAMENTS.lance.windUpSpeed;
    return winding * (state.activeWeaponId === "katana" ? ARMAMENTS.katana.handSpeed : 1);
  };

  RC.sim.wiring.push((sim) => {
    sim.state.armament = createArmamentState();
    sim.on("runReset", () => {
      const state = sim.state;
      state.armament = createArmamentState();
      // v1 has just handed the frame its rifle. With the Open Rack, it begins with what was set.
      const start = sim.v3.save.startWeapon;
      if (!sim.v3.classic && start !== "rifle" && !sim.getStartWeaponNeed(start)) {
        state.weaponInventory = [start];
        state.activeWeaponId = start;
      }
    });
    sim.on("groundEffectEnded", ({ effect }) => {
      const { armament } = sim.state;
      armament.patches = armament.patches.filter((patch) => patch !== effect);
    });
    sim.on("arenaChanged", ({ reason, offsetX, offsetY }) => {
      if (reason !== "stage") {
        return;
      }
      for (const shell of sim.state.armament.shells) {
        shell.fromX += offsetX;
        shell.fromY += offsetY;
        shell.x += offsetX;
        shell.y += offsetY;
      }
    });
    sim.on("tick", ({ dt }) => {
      const { armament } = sim.state;
      // The katana's edge comes back quicker put away than in hand. `timer` is the share of the
      // next cut that has come back.
      const { katana } = armament;
      if (sim.hasWeapon("katana") && katana.edge < ARMAMENTS.katana.edge) {
        katana.timer += dt / (sim.state.activeWeaponId === "katana" ? ARMAMENTS.katana.regenInHand : ARMAMENTS.katana.regen);
        if (katana.timer >= 1) {
          katana.timer = 0;
          katana.edge += 1;
          sim.updateStatus(ARMAMENT_COPY.edgeBack(katana.edge, ARMAMENTS.katana.edge));
          sim.emit("katanaEdge", { edge: katana.edge });
        }
      }
      for (const shell of armament.shells) {
        shell.age += dt;
      }
      for (const shell of armament.shells.filter((each) => each.age >= each.flight)) {
        armament.shells = armament.shells.filter((each) => each !== shell);
        landShell(sim, shell);
      }
      if (armament.windUp === null) {
        return;
      }
      armament.windUp -= dt;
      if (armament.windUp <= 0) {
        armament.windUp = null;
        fireLance(sim);
      }
    });
  });
})();
