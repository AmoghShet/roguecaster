(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { PLAYER_RADIUS } = RC.data.constants;
  const { RAM_RULES } = RC.data.v3;
  const { distance } = RC.core.math;

  const RUN_STEP = 0.1;
  const CONTACT_SLACK = 0.08;

  // The Ram (V3, RAM_RULES). hostile.charge, from the moment it plants until its run is over:
  //   phase   "planted" (its wind-up) or "running"
  //   angle   the way it will run, fixed when it plants
  //   x, y    where it planted
  //   reach   how far along that line it could run before a wall
  //   health  its health when it planted
  //   struck  the hostiles it has knocked down on this run
  // Events: "ramPlanted", "ramLaunched", "ramCrashed" (into a wall), "ramStruck" (the frame),
  // "ramStopped" { reason: "hurt" | "dazed" } and "ramSpent" (it ran its length), each { ram }.

  // How far a body of that size can go along a line before a wall, up to `most`.
  function clearRun(sim, x, y, angle, size, most) {
    let run = 0;
    while (run + RUN_STEP <= most && sim.canOccupyPoint(x + Math.cos(angle) * (run + RUN_STEP), y + Math.sin(angle) * (run + RUN_STEP), size)) {
      run += RUN_STEP;
    }
    return run;
  }

  proto.runLineChargerBehavior = function (enemy, context) {
    const { clearWalk, distToPlayer, directionX, directionY, flowDirection, angleToPlayer } = context;
    if (enemy.charge) {
      return { moveX: 0, moveY: 0, desiredFacing: enemy.charge.angle, speedScale: 1, shielded: false };
    }
    if (enemy.attackState === "ready" && enemy.attackTimer <= 0 && clearWalk && distToPlayer <= enemy.attackRange && !this.isDazed(enemy)) {
      this.startEnemyAttack(enemy, angleToPlayer, "charge");
      enemy.charge = {
        phase: "planted",
        angle: angleToPlayer,
        x: enemy.x,
        y: enemy.y,
        reach: clearRun(this, enemy.x, enemy.y, angleToPlayer, enemy.size, RAM_RULES.run),
        health: enemy.health,
        struck: new Set(),
      };
      this.emit("ramPlanted", { ram: enemy });
      this.playSfx("ramPlant", {}, enemy);
      return { moveX: 0, moveY: 0, desiredFacing: angleToPlayer, speedScale: 1, shielded: false };
    }
    return {
      moveX: clearWalk ? directionX : flowDirection.x,
      moveY: clearWalk ? directionY : flowDirection.y,
      desiredFacing: angleToPlayer,
      speedScale: 1,
      shielded: false,
    };
  };

  function endCharge(sim, ram, event, seconds) {
    ram.charge = null;
    ram.attackState = "recover";
    ram.attackKind = "standard";
    ram.attackTimer = seconds;
    sim.emit(event, { ram });
    sim.emit("enemyAttackResolved", { enemy: ram, kind: "charge" });
  }

  // Called when a Ram's plant has run its time, and again when its run has.
  proto.resolveCharge = function (ram) {
    if (ram.charge.phase === "planted") {
      ram.charge.phase = "running";
      ram.attackState = "burst_pause";
      ram.attackTimer = RAM_RULES.run / RAM_RULES.speed;
      this.emit("ramLaunched", { ram });
      this.emit("enemyAttackResolved", { enemy: ram, kind: "charge" });
      this.playSfx("ramRun", {}, ram);
      return;
    }
    endCharge(this, ram, "ramSpent", this.getEnemyRecoveryDuration(ram));
  };

  // The frame is struck and thrown along the line, as far as there is floor.
  function strikeFrame(sim, ram) {
    const { player } = sim.state;
    const { angle } = ram.charge;
    sim.damagePlayer(ram.damage, ram);
    // A frame in an Anchor Cradle is struck and stays where it stands.
    for (let thrown = 0; thrown < RAM_RULES.shove && !(player.holdResist > 0); thrown += RUN_STEP) {
      const x = player.x + Math.cos(angle) * RUN_STEP;
      const y = player.y + Math.sin(angle) * RUN_STEP;
      if (!sim.canOccupyPoint(x, y, PLAYER_RADIUS)) {
        break;
      }
      player.x = x;
      player.y = y;
    }
  }

  function run(sim, ram, dt) {
    const state = sim.state;
    const { charge } = ram;
    const dx = Math.cos(charge.angle);
    const dy = Math.sin(charge.angle);
    for (let left = RAM_RULES.speed * dt; left > 1e-9; left -= RUN_STEP) {
      const step = Math.min(RUN_STEP, left);
      if (!sim.canOccupyPoint(ram.x + dx * step, ram.y + dy * step, ram.size)) {
        endCharge(sim, ram, "ramCrashed", RAM_RULES.stun.seconds);
        sim.dazeEnemy(ram, RAM_RULES.stun);
        sim.playSfx("ramCrash", {}, ram);
        return;
      }
      ram.x += dx * step;
      ram.y += dy * step;
      for (const hostile of state.enemies) {
        if (hostile !== ram && hostile.health > 0 && !charge.struck.has(hostile) && distance(ram.x, ram.y, hostile.x, hostile.y) <= ram.size + hostile.size) {
          charge.struck.add(hostile);
          sim.dazeEnemy(hostile, RAM_RULES.knock);
        }
      }
      if (distance(ram.x, ram.y, state.player.x, state.player.y) <= ram.size + PLAYER_RADIUS + CONTACT_SLACK) {
        strikeFrame(sim, ram);
        // The blow may have ended the descent, and with it the wave.
        if (state.running) {
          endCharge(sim, ram, "ramStruck", sim.getEnemyRecoveryDuration(ram));
        }
        return;
      }
    }
  }

  RC.sim.wiring.push((sim) => {
    sim.on("tick", ({ dt }) => {
      if (sim.v3.classic) {
        return;
      }
      for (const ram of sim.state.enemies) {
        const { charge } = ram;
        if (!charge || ram.health <= 0) {
          continue;
        }
        if (charge.phase === "planted") {
          // A daze takes the wind-up with it.
          if (ram.attackState !== "windup") {
            ram.charge = null;
            sim.emit("ramStopped", { ram, reason: "dazed" });
          } else if (charge.health - ram.health >= ram.maxHealth * RAM_RULES.stopShare) {
            endCharge(sim, ram, "ramStopped", sim.getEnemyRecoveryDuration(ram));
          }
        } else if (ram.attackState !== "burst_pause") {
          ram.charge = null;
          sim.emit("ramStopped", { ram, reason: "dazed" });
        } else {
          run(sim, ram, dt);
        }
      }
    });
  });
})();
