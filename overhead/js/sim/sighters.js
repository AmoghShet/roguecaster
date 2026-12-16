(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { PLAYER_RADIUS, MAX_VIEW_DISTANCE } = RC.data.constants;
  const { SIGHTER_RULES } = RC.data.v3;

  // The Sighter (V3, SIGHTER_RULES). hostile.sight, for as long as it aims:
  //   x, y     where its beam is aimed: the frame, until the aim is fixed
  //   locked   whether the aim is fixed
  //   health   its health when it began to aim
  //   blind    seconds the frame has been out of its sight
  // hostile.beam, for a moment after it fires: { x, y, until } (where the beam ended).
  // Events: "sighterAimed", "sighterFired" { hit }, "sighterStopped" { reason }, each with { sighter }.

  // It keeps its distance with a line of sight, backs off when approached, and aims whenever it may.
  proto.runLineMarksmanBehavior = function (enemy, context) {
    const { clearPath, distToPlayer, directionX, directionY, flowDirection, angleToPlayer } = context;
    const { near, far } = SIGHTER_RULES;
    let moveX = 0;
    let moveY = 0;
    if (enemy.sight) {
      return { moveX, moveY, desiredFacing: Math.atan2(enemy.sight.y - enemy.y, enemy.sight.x - enemy.x), speedScale: 1, shielded: false };
    }
    if (!clearPath || distToPlayer > far) {
      moveX = flowDirection.x || directionX;
      moveY = flowDirection.y || directionY;
    } else if (distToPlayer < near) {
      moveX = -directionX;
      moveY = -directionY;
    } else {
      const strafeAngle = angleToPlayer + (enemy.strafeDir * Math.PI) / 2;
      moveX = Math.cos(strafeAngle) * 0.4;
      moveY = Math.sin(strafeAngle) * 0.4;
    }
    if (enemy.attackState === "ready" && enemy.attackTimer <= 0 && clearPath && !this.isDazed(enemy)) {
      const { player } = this.state;
      this.startEnemyAttack(enemy, angleToPlayer, "beam");
      enemy.sight = { x: player.x, y: player.y, locked: false, health: enemy.health, blind: 0 };
      this.emit("sighterAimed", { sighter: enemy });
      this.playSfx("sighterAim", {}, enemy);
    }
    return { moveX, moveY, desiredFacing: angleToPlayer, speedScale: 1, shielded: false };
  };

  function stop(sim, sighter, reason) {
    sighter.sight = null;
    sighter.attackState = "recover";
    sighter.attackKind = "standard";
    sighter.attackTimer = sim.getEnemyRecoveryDuration(sighter);
    sim.emit("sighterStopped", { sighter, reason });
  }

  // The end of its wind-up: the beam lands along the line it fixed, as far as the first wall.
  proto.resolveBeam = function (sighter) {
    const { player } = this.state;
    const { sight } = sighter;
    const angle = Math.atan2(sight.y - sighter.y, sight.x - sighter.x);
    const reach = this.castRayFrom(sighter.x, sighter.y, angle);
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const along = (player.x - sighter.x) * dx + (player.y - sighter.y) * dy;
    const off = Math.abs((player.x - sighter.x) * dy - (player.y - sighter.y) * dx);
    const hit = along > 0 && along <= reach + PLAYER_RADIUS && off <= PLAYER_RADIUS + SIGHTER_RULES.width;
    sighter.sight = null;
    sighter.beam = { x: sighter.x + dx * reach, y: sighter.y + dy * reach, until: this.state.time + SIGHTER_RULES.flash };
    sighter.attackState = "recover";
    sighter.attackTimer = this.getEnemyRecoveryDuration(sighter);
    this.playSfx("sighterShot", {}, sighter);
    if (hit) {
      this.damagePlayer(sighter.damage, { kind: "beam", x: sighter.x, y: sighter.y, sighter });
    }
    this.emit("sighterFired", { sighter, hit });
    this.emit("enemyAttackResolved", { enemy: sighter, kind: "beam" });
  };

  // How far a line from a point runs before it meets a wall.
  proto.castRayFrom = function (x, y, angle) {
    return RC.core.grid.castRay(this.state.map, x, y, angle, MAX_VIEW_DISTANCE, {}).distance;
  };

  RC.sim.wiring.push((sim) => {
    sim.on("tick", ({ dt }) => {
      if (sim.v3.classic) {
        return;
      }
      const { player } = sim.state;
      for (const sighter of sim.state.enemies) {
        const { sight } = sighter;
        if (!sight || sighter.health <= 0) {
          continue;
        }
        // A daze takes the wind-up with it.
        if (sighter.attackState !== "windup") {
          sighter.sight = null;
          sim.emit("sighterStopped", { sighter, reason: "dazed" });
          continue;
        }
        sight.blind = sim.hasClearPath(sighter.x, sighter.y, player.x, player.y) ? 0 : sight.blind + dt;
        if (sight.blind >= SIGHTER_RULES.sightGrace) {
          stop(sim, sighter, "sight");
          continue;
        }
        if (sight.health - sighter.health >= sighter.maxHealth * SIGHTER_RULES.stopShare) {
          stop(sim, sighter, "hurt");
          continue;
        }
        if (!sight.locked) {
          sight.x = player.x;
          sight.y = player.y;
          sight.locked = sighter.attackTimer <= SIGHTER_RULES.lock;
        }
      }
    });
  });
})();
