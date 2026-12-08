(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { DAMAGE_NUMBER_COLORS, TUNING } = RC.data.constants;
  const { ARMAMENT_RULES, ARMAMENTS } = RC.data.v3;

  const { distance } = RC.core.math;

  const BRACE_COLOR = "#9ee0ff";
  const SECRET_COLOR = "#ffd166";

  // Armaments V3 adds beside v1's shotgun. state.armament:
  //   windUp    seconds left before a wound-up shot goes, or null
  //   shells    mortar shells in flight: { id, fromX, fromY, x, y, age, flight, burn }
  //             (x, y is where it lands; burn is the hostile damage per second its patch will do)
  //   patches   the mortar's live ground effects, oldest first
  //   mortarReadyAt   the game time the mortar can next fire
  function createArmamentState() {
    return { windUp: null, shells: [], patches: [], mortarReadyAt: 0 };
  }

  // Puts an armament in the frame's second slot, in place of whatever was there.
  // Returns whether it was taken.
  proto.rigArmament = function (weaponId) {
    const state = this.state;
    if (this.hasWeapon(weaponId)) {
      return false;
    }
    if (ARMAMENTS[weaponId]) {
      this.record(`weapon:${weaponId}`);
    }
    if (state.weaponInventory.length < 2) {
      state.weaponInventory.push(weaponId);
      return true;
    }
    const [, held] = state.weaponInventory;
    state.weaponInventory[1] = weaponId;
    state.armament.windUp = null;
    if (state.activeWeaponId === held) {
      state.activeWeaponId = weaponId;
    }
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
    if (!open.length || this.v3.rng.next() >= ARMAMENT_RULES.offerChance) {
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

  const FIRE = { lance: windUpLance, mortar: fireMortar };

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
    const hits = sim.findRayEnemyHits(aimAngle, ray.distance, "lance");
    let reach = ray.distance;
    let landed = false;
    let killed = false;
    let stopped = null;
    for (const { enemy, distance } of hits) {
      // A Reverb echo from an earlier hostile on the line can already have killed this one.
      if (enemy.health <= 0) {
        continue;
      }
      landed = true;
      const shotContext = { weaponId: "lance", pelletsHit: 1, isBlast: false, sourceX: player.x, sourceY: player.y };
      let damage = sim.getShotDamage(enemy, "lance", player.damage * weapon.damageScale, shotContext);
      if (!shotContext.bracedHit) {
        damage = Math.max(damage, enemy.isElite ? enemy.maxHealth * weapon.eliteShare : enemy.health);
      }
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
      if (enemy.health <= 0) {
        killed = true;
        sim.removeEnemy(enemy);
      }
      // A Bulwark braced toward the frame stops the lance there.
      if (shotContext.bracedHit) {
        reach = distance;
        stopped = enemy;
        break;
      }
    }
    if (landed && !killed) {
      sim.playSfx("enemyHit", {}, hits[0].enemy);
    }
    const opened = !stopped && sim.revealSecretRoute(ray.hitCellX, ray.hitCellY);
    if (!stopped) {
      reach = Math.max(reach - TUNING.combat.impactWallInset, TUNING.combat.impactMinDistance);
    }
    sim.addShotTrace(player.x + Math.cos(aimAngle) * reach, player.y + Math.sin(aimAngle) * reach, {
      color: opened ? SECRET_COLOR : weapon.color,
      impactColor: stopped ? BRACE_COLOR : opened ? SECRET_COLOR : weapon.color,
      hit: landed,
      kill: killed,
      wall: !stopped,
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

  // The frame drags while an armament winds up.
  proto.getArmamentSlowMultiplier = function () {
    return this.state.armament.windUp === null ? 1 : ARMAMENTS.lance.windUpSpeed;
  };

  RC.sim.wiring.push((sim) => {
    sim.state.armament = createArmamentState();
    sim.on("runReset", () => {
      sim.state.armament = createArmamentState();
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
