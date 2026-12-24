(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { PLAYER_RADIUS, SPAWN_SECTOR_COUNT, TUNING } = RC.data.constants;
  const W = RC.data.waves;
  const { clamp, lerp, distance } = RC.core.math;
  const { HOSTILE_RULES, ELITE_RULES, ELITES, HOSTILES, ARRESTOR_RULES, HOSTILE_COPY } = RC.data.v3;

  // What V3 does to the hostiles: three changes to chassis of v1's, two elite modifiers, and the
  // Arrestor with its ring. None of it happens with sim.v3.classic on.
  //
  // state.ring, the one ring there can be:
  //   phase        "none", "closing" (being thrown: it follows the frame) or "holding"
  //   x, y, radius where it is; fixed once it holds
  //   thrower      the Arrestor whose ring it is
  //   health       the thrower's health when the throw began
  //   blind        seconds the frame has been out of the thrower's sight
  //   timer        seconds of the hold left
  //   lastX, lastY where the frame last stood inside it
  //   pressAngle, pressedAt  where on the wall the frame last pushed, and when
  //   heardAt      when the wall was last heard
  //   immuneUntil  no ring is thrown before this
  function createRing() {
    return {
      phase: "none", x: 0, y: 0, radius: 0, thrower: null, health: 0, blind: 0, timer: 0,
      lastX: 0, lastY: 0, pressAngle: 0, pressedAt: -1, heardAt: -1, immuneUntil: 0,
    };
  }

  function scheduled(schedule, wave) {
    let count = 0;
    for (const [fromWave, howMany] of schedule) {
      if (wave >= fromWave) {
        count = howMany;
      }
    }
    return count;
  }

  // From its wave, an elite that can carry one of V3's modifiers takes it in place of the one it
  // drew. It is built again from its chassis first, so nothing of the drawn modifier is left.
  proto.dealHostileElites = function (elites) {
    const state = this.state;
    if (this.v3.classic) {
      return;
    }
    for (const elite of elites) {
      const open = Object.keys(ELITES).filter(
        (id) => state.wave >= ELITES[id].fromWave && ELITES[id].carriers.includes(elite.type),
      );
      if (!open.length || this.v3.rng.next() >= ELITE_RULES.chance) {
        continue;
      }
      const { id, x, y } = elite;
      const modId = this.v3.rng.pick(open);
      Object.assign(elite, this.createEnemy(elite.type, 0, 0, state.wave), { id, x, y, attackTargetX: x, attackTargetY: y });
      this.applyEliteMod(elite, modId);
      this.record(`elite:${modId}`);
    }
  };

  // The chassis V3 adds join a wave by schedule, placed as v1 places its own.
  proto.addScheduledHostiles = function (occupied, sectorUsage) {
    const state = this.state;
    // Nor in the demo, whose waves hold its four chassis and nothing else.
    if (this.v3.classic || state.formation.demo) {
      return;
    }
    for (const [type, chassis] of Object.entries(HOSTILES)) {
      for (let i = scheduled(chassis.schedule, state.wave); i > 0; i -= 1) {
        const hostile = this.createEnemy(type, 0, 0, state.wave);
        const position = this.findSpawnPoint(
          W.getEnemySpawnMinDistance(state.wave),
          occupied,
          hostile.size + TUNING.waves.enemySpawnPadding,
          sectorUsage,
        );
        occupied.push(position);
        hostile.x = position.x;
        hostile.y = position.y;
        hostile.attackTargetX = position.x;
        hostile.attackTargetY = position.y;
        state.enemies.push(hostile);
        this.record(`hostile:${type}`);
      }
    }
  };

  // Casts one hostile into the wave being fought, placed as a wave's hostiles are.
  proto.castHostileIn = function (type) {
    const state = this.state;
    const occupied = [
      { x: state.player.x, y: state.player.y },
      ...[...state.enemies, ...state.arriving.hostiles].map((hostile) => ({ x: hostile.x, y: hostile.y })),
    ];
    const position = this.findSpawnPoint(
      W.getEnemySpawnMinDistance(state.wave),
      occupied,
      RC.data.v3.getChassis(type).size + TUNING.waves.enemySpawnPadding,
      Array.from({ length: SPAWN_SECTOR_COUNT }, () => 0),
    );
    this.record(`hostile:${type}`);
    return this.castHostile(type, position.x, position.y, this.v3.castIn);
  };

  // Whether a ring may be thrown now: one at a time, not straight after another, and never
  // while the frame stands in slag.
  proto.canThrowRing = function () {
    const state = this.state;
    return (
      state.ring.phase === "none" &&
      state.time >= state.ring.immuneUntil &&
      !this.isSlagAt(state.player.x, state.player.y)
    );
  };

  // The Arrestor: it keeps its distance with a line of sight, backs off when approached, and
  // throws its ring whenever one may be thrown. It stands still for as long as its ring holds.
  proto.runRingThrowerBehavior = function (enemy, context) {
    const { clearPath, distToPlayer, directionX, directionY, flowDirection, angleToPlayer } = context;
    const { near, far } = ARRESTOR_RULES;
    const ring = this.state.ring;
    let moveX = 0;
    let moveY = 0;
    if (ring.thrower === enemy && ring.phase === "holding") {
      return { moveX, moveY, desiredFacing: Math.atan2(ring.y - enemy.y, ring.x - enemy.x), speedScale: 1, shielded: false };
    }
    if (!clearPath || distToPlayer > far) {
      moveX = flowDirection.x || directionX;
      moveY = flowDirection.y || directionY;
    } else if (distToPlayer < near) {
      moveX = -directionX;
      moveY = -directionY;
    } else if (enemy.attackState === "ready" || enemy.attackState === "recover") {
      const strafeAngle = angleToPlayer + (enemy.strafeDir * Math.PI) / 2;
      moveX = Math.cos(strafeAngle) * 0.5;
      moveY = Math.sin(strafeAngle) * 0.5;
    }
    if (enemy.attackState === "ready" && enemy.attackTimer <= 0 && clearPath && distToPlayer <= far + 0.65 && this.canThrowRing()) {
      this.throwRing(enemy, angleToPlayer);
    }
    return { moveX, moveY, desiredFacing: angleToPlayer, speedScale: 1, shielded: false };
  };

  proto.throwRing = function (thrower, angle) {
    const state = this.state;
    this.startEnemyAttack(thrower, angle, "ring");
    Object.assign(state.ring, {
      phase: "closing",
      x: state.player.x,
      y: state.player.y,
      radius: ARRESTOR_RULES.throwRadius,
      thrower,
      health: thrower.health,
      blind: 0,
    });
    this.emit("ringThrown", { thrower });
    this.playSfx("ringThrow", {}, thrower);
  };

  // A throw that does not close. Its thrower waits out its recovery before it may try again.
  proto.failRing = function (reason) {
    const ring = this.state.ring;
    const { thrower } = ring;
    ring.phase = "none";
    ring.thrower = null;
    if (thrower.health > 0) {
      thrower.attackState = "recover";
      thrower.attackTimer = Math.max(thrower.attackTimer, this.getEnemyRecoveryDuration(thrower, "ring"));
    }
    this.emit("ringFailed", { thrower, reason });
    if (reason !== "killed") {
      this.updateStatus(HOSTILE_COPY.ringFailed);
    }
    this.playSfx("ringFail", {}, thrower);
  };

  // A ring that held, ending. `reason`: "spent", "dazed" or "killed". Killed, it discharges
  // inward: the hostiles inside it are dazed.
  proto.endRing = function (reason) {
    const state = this.state;
    const ring = state.ring;
    const { thrower, x, y, radius } = ring;
    ring.phase = "none";
    ring.thrower = null;
    ring.immuneUntil = state.time + ARRESTOR_RULES.immunity;
    if (thrower.health > 0) {
      thrower.attackState = "recover";
      thrower.attackTimer = Math.max(thrower.attackTimer, this.getEnemyRecoveryDuration(thrower, "ring"));
    }
    this.emit("ringEnded", { thrower, reason, x, y, radius });
    if (reason !== "killed") {
      this.playSfx("ringEnd");
      return;
    }
    const dazed = state.enemies
      .filter((hostile) => hostile.health > 0 && distance(hostile.x, hostile.y, x, y) <= radius)
      .filter((hostile) => this.dazeEnemy(hostile, ARRESTOR_RULES.discharge));
    this.emit("ringDischarged", { x, y, radius, dazed });
    this.playSfx("ringDischarge");
    if (dazed.length) {
      this.updateStatus(HOSTILE_COPY.ringDischarged(dazed.length));
    }
  };

  // The end of an Arrestor's wind-up, and then of its hold: v1's attack clock runs both.
  proto.resolveRingThrow = function (thrower) {
    const state = this.state;
    const ring = state.ring;
    // The frame fell earlier in this same tick: the descent is over, and its ring went with it.
    if (!state.running) {
      return;
    }
    if (ring.thrower !== thrower) {
      throw new Error("An Arrestor's throw came due with no ring of its own.");
    }
    if (ring.phase === "holding") {
      this.endRing("spent");
      this.emit("enemyAttackResolved", { enemy: thrower, kind: "ring" });
      return;
    }
    if (this.isSlagAt(state.player.x, state.player.y)) {
      this.failRing("slag");
      return;
    }
    // An Anchor Cradle shortens the hold.
    const hold = ARRESTOR_RULES.hold * (1 - state.player.holdResist);
    Object.assign(ring, {
      phase: "holding",
      x: state.player.x,
      y: state.player.y,
      radius: ARRESTOR_RULES.radius,
      timer: hold,
      lastX: state.player.x,
      lastY: state.player.y,
    });
    thrower.attackState = "burst_pause";
    thrower.attackTimer = hold;
    this.emit("ringClosed", { thrower });
    this.playSfx("ringClose");
    this.emit("enemyAttackResolved", { enemy: thrower, kind: "ring" });
    this.updateStatus(HOSTILE_COPY.ringClosed);
  };

  // The frame may go anywhere inside a ring that holds and nowhere past its wall. Pushed back to
  // the wall where there is floor to stand on, and to where it last stood where there is not.
  function holdFrame(sim) {
    const state = sim.state;
    const { ring, player } = state;
    const reach = ring.radius - PLAYER_RADIUS;
    const dx = player.x - ring.x;
    const dy = player.y - ring.y;
    const away = Math.hypot(dx, dy);
    if (away > reach) {
      const x = ring.x + (dx / away) * reach;
      const y = ring.y + (dy / away) * reach;
      const onWall = sim.canOccupyPoint(x, y, PLAYER_RADIUS);
      player.x = onWall ? x : ring.lastX;
      player.y = onWall ? y : ring.lastY;
      ring.pressAngle = Math.atan2(dy, dx);
      ring.pressedAt = state.time;
      if (state.time - ring.heardAt >= ARRESTOR_RULES.pressEvery) {
        ring.heardAt = state.time;
        sim.playSfx("ringPress");
      }
    }
    ring.lastX = player.x;
    ring.lastY = player.y;
  }

  function updateRing(sim, dt) {
    const state = sim.state;
    const { ring, player } = state;
    const { thrower } = ring;
    if (ring.phase === "closing") {
      // A daze takes the wind-up with it.
      if (thrower.attackState !== "windup") {
        sim.failRing("dazed");
        return;
      }
      ring.blind = sim.hasClearPath(thrower.x, thrower.y, player.x, player.y) ? 0 : ring.blind + dt;
      if (ring.blind >= ARRESTOR_RULES.sightGrace) {
        sim.failRing("sight");
        return;
      }
      if (ring.health - thrower.health >= thrower.maxHealth * ARRESTOR_RULES.stopShare) {
        sim.failRing("hurt");
        return;
      }
      ring.x = player.x;
      ring.y = player.y;
      ring.radius = lerp(
        ARRESTOR_RULES.throwRadius,
        ARRESTOR_RULES.radius,
        clamp(1 - thrower.attackTimer / thrower.attackDuration, 0, 1),
      );
    } else if (ring.phase === "holding") {
      if (thrower.attackState !== "burst_pause") {
        sim.endRing("dazed");
        return;
      }
      ring.timer = thrower.attackTimer;
      holdFrame(sim);
    }
  }

  // A Seeder's pod slows a hostile standing in it as it slows the frame.
  function slowInPods(sim) {
    const state = sim.state;
    for (const hazard of state.hazards) {
      for (const hostile of state.enemies) {
        if (distance(hazard.x, hazard.y, hostile.x, hostile.y) > hazard.radius) {
          continue;
        }
        hostile.slowFactor = hostile.slowUntil > state.time ? Math.min(hostile.slowFactor, hazard.slowFactor) : hazard.slowFactor;
        hostile.slowUntil = Math.max(hostile.slowUntil, state.time + HOSTILE_RULES.podWake);
      }
    }
  }

  // A Spitter killed while it winds up: its cast bursts where it stands and dazes what is near.
  function cookOff(sim, spitter) {
    const { radius } = HOSTILE_RULES.cookOff;
    const dazed = sim.state.enemies
      .filter(
        (hostile) =>
          hostile !== spitter &&
          hostile.health > 0 &&
          distance(hostile.x, hostile.y, spitter.x, spitter.y) <= radius &&
          sim.hasClearPath(spitter.x, spitter.y, hostile.x, hostile.y),
      )
      .filter((hostile) => sim.dazeEnemy(hostile, HOSTILE_RULES.cookOff));
    sim.emit("castCookedOff", { spitter, radius, dazed });
    sim.playSfx("cookOff", {}, spitter);
    if (dazed.length) {
      sim.updateStatus(HOSTILE_COPY.cookOff(dazed.length));
    }
  }

  RC.sim.wiring.push((sim) => {
    sim.state.ring = createRing();
    for (const over of ["runReset", "runEnded"]) {
      sim.on(over, () => {
        sim.state.ring = createRing();
      });
    }
    sim.on("tick", ({ dt }) => {
      if (sim.v3.classic) {
        return;
      }
      slowInPods(sim);
      updateRing(sim, dt);
    });
    sim.on("enemyKilled", ({ enemy }) => {
      if (sim.v3.classic) {
        return;
      }
      const { ring } = sim.state;
      if (ring.thrower === enemy) {
        if (ring.phase === "closing") {
          sim.failRing("killed");
        } else {
          sim.endRing("killed");
        }
      }
      if (enemy.type === "spitter" && (enemy.attackState === "windup" || enemy.attackState === "burst_pause")) {
        cookOff(sim, enemy);
      }
      if (enemy.splits) {
        sim.castHostile(enemy.splits, enemy.x, enemy.y, ELITE_RULES.splitCastIn);
      }
    });
  });
})();
