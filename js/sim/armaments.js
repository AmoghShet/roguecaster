(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { DAMAGE_NUMBER_COLORS, TUNING } = RC.data.constants;
  const { ARMAMENT_RULES, ARMAMENTS } = RC.data.v3;

  const BRACE_COLOR = "#9ee0ff";
  const SECRET_COLOR = "#ffd166";

  // Armaments V3 adds beside v1's shotgun. state.armament:
  //   windUp   seconds left before a wound-up shot goes, or null
  function createArmamentState() {
    return { windUp: null };
  }

  // Puts an armament in the frame's second slot, in place of whatever was there.
  // Returns whether it was taken.
  proto.rigArmament = function (weaponId) {
    const state = this.state;
    if (this.hasWeapon(weaponId)) {
      return false;
    }
    if (state.weaponInventory.length < 2) {
      state.weaponInventory.push(weaponId);
      return true;
    }
    const [, held] = state.weaponInventory;
    state.weaponInventory[1] = weaponId;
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

  const FIRE = { lance: windUpLance };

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
      const damage = sim.getShotDamage(enemy, "lance", player.damage * weapon.damageScale, shotContext);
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

  // The frame drags while an armament winds up.
  proto.getArmamentSlowMultiplier = function () {
    return this.state.armament.windUp === null ? 1 : ARMAMENTS.lance.windUpSpeed;
  };

  RC.sim.wiring.push((sim) => {
    sim.state.armament = createArmamentState();
    sim.on("runReset", () => {
      sim.state.armament = createArmamentState();
    });
    sim.on("tick", ({ dt }) => {
      const state = sim.state;
      const { armament } = state;
      if (armament.windUp === null) {
        return;
      }
      // Putting the lance away lets the charge go.
      if (state.activeWeaponId !== "lance") {
        armament.windUp = null;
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
