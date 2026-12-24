"use strict";

// The scripted player the balance harness runs. It is not a person: it aims well, moves plainly
// and never tires. It is for comparing one set of rules with another, not for judging feel.
//
// What it does: faces the nearest hostile it can see and fires when on target, backs away from
// whatever is close towards ground that is far from hostiles by foot, sidesteps shots, steps out
// of hazard pods, uses the shotgun up close when it has one, knifes what touches it, and walks
// towards hostiles it cannot see. At a refit it fills empty lanes first, takes an armament if it
// holds none, and afterwards only swaps for a stronger roll.
//
// V3: with a lance it fires down a line of two or more, or at one tough hostile, from three
// cells out; with a mortar it shells a pair or more standing together and goes back to the
// rifle. Told to (`habits`), it takes every wager and tempers its strongest module when it can.
//
// Habits that exist to ask what the rules reward (tools/measure.js):
//   stall      with one hostile left and health to win back, it stops shooting and keeps away
//              until it is whole. It flees badly, so what this gains is a floor, not a ceiling.
//   armaments  false: it never rigs a second weapon.
//   sockets    false: it seats no module.
//   turnRate   how fast it turns, in radians a second. Lower is a clumsier player.
//   ground     "any": it fights wherever the fight takes it. "foundry" or "newest": it walks to
//              that district and holds it. In a stand-off it lets go until its next kill.
//   cache      it walks to the wave's ring while the Relay holds the wave back, and holds the
//              ring until it is open.
//   intercept  it seats the card an opened cache pays, in that card's own lane.
//
// Whatever its habits, it steps off a Ram's painted line and a Sighter's fixed aim, and it calls
// a held wave in as soon as it stands where it means to fight.

const TURN_RATE = 7;
const AIM_SLACK = 0.07;
const MELEE_RANGE = 1.05;
const SHOTGUN_RANGE = 2.4;
const LANCE_RANGE = 3;
const LANCE_LINE = 0.12;
const MORTAR_NEAR = 2.2;
const MORTAR_FAR = 6.5;
const MORTAR_CLUSTER = 1.5;
const THREAT_RANGE = 5.5;
const ADVANCE_RANGE = 6.5;
const PROBE = 0.5;
const HUNT_REPLAN = 15;
const SAFETY_REPLAN = 8;
// How much being one more step (by foot) from the nearest closing hostile is worth, up to SAFE_STEPS.
const SAFETY_WEIGHT = 0.05;
const SAFE_STEPS = 10;
const SHOT_LOOKAHEAD = 0.7;
const SHOT_MARGIN = 0.18;
// What stepping out of sight of its target costs. Without it the pilot dithers in doorways:
// one step in to see, one step back out to be safe, for ever.
const LOSE_SIGHT = 0.6;
// What stepping off the ground it holds costs (habits.ground).
const OFF_GROUND = 0.6;
// How much clear floor it wants between itself and a painted line.
const LINE_MARGIN = 0.25;
// How long it keeps facing where a target was last seen before going to look for it.
const MEMORY_TICKS = 40;
// A stand-off (a hostile half behind a corner, shots landing on the wall) ends here: after this
// long without hurting anything it stops shooting and walks at the nearest hostile for a while.
const STALL_TICKS = 240;
const CLOSE_IN_TICKS = 150;
const RANGED = new Set(["ranged_strafer", "hazard_thrower", "ring_thrower"]);
// [forward, right] in the pilot's own frame.
const MOVES = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const CARDINALS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// habits: { wagers, temper, stall, armaments, sockets, turnRate, ground }
function createPilot(sim, RC, habits = {}) {
  const { wagers = false, temper = false, stall = false, armaments = true, sockets = true, turnRate = TURN_RATE, ground = "any", cache = false, intercept = false } = habits;
  if (!["any", "foundry", "newest"].includes(ground)) {
    throw new Error(`Unknown ground habit "${ground}".`);
  }
  const state = sim.state;
  const { SIGHTER_RULES } = RC.data.v3;
  const { PLAYER_RADIUS } = RC.data.constants;
  if (!(PLAYER_RADIUS > 0)) {
    throw new Error("The pilot needs PLAYER_RADIUS from the game's constants.");
  }
  const { STEP } = RC.sim;
  let hunt = null;
  let safety = null;
  let lastSeen = null;
  let lastHurtAt = 0;
  let closeInUntil = 0;
  let now = 0;
  let held = null;
  // The way to the gate of the capstone that waits: { ground, field }.
  let gate = null;
  let away = false;
  sim.on("enemyHit", () => {
    lastHurtAt = now;
  });
  sim.on("enemyKilled", () => {
    away = false;
  });
  sim.on("waveStarted", () => {
    lastHurtAt = now;
    held = null;
    away = false;
  });
  // The wait while a wave is cast in is not a stand-off.
  sim.on("arrivalsLanded", () => {
    lastHurtAt = now;
  });

  function turnToward(bearing) {
    const player = state.player;
    const off = Math.atan2(Math.sin(bearing - player.angle), Math.cos(bearing - player.angle));
    const most = turnRate * STEP;
    player.angle += Math.max(-most, Math.min(most, off));
    return Math.abs(off) <= most ? 0 : Math.abs(off) - most;
  }

  // Path steps from every floor cell to one cell, to walk towards a hostile that is out of sight.
  function stepsFrom(cells) {
    const { mapWidth, mapHeight } = state;
    const field = new Float32Array(mapWidth * mapHeight).fill(Infinity);
    const queue = [];
    for (const [cellX, cellY] of cells) {
      if (field[cellY * mapWidth + cellX] === Infinity) {
        field[cellY * mapWidth + cellX] = 0;
        queue.push(cellX, cellY);
      }
    }
    for (let at = 0; at < queue.length; at += 2) {
      const x = queue[at];
      const y = queue[at + 1];
      for (const [dx, dy] of CARDINALS) {
        const index = (y + dy) * mapWidth + x + dx;
        if (sim.isFloorCell(x + dx, y + dy) && field[index] === Infinity) {
          field[index] = field[y * mapWidth + x] + 1;
          queue.push(x + dx, y + dy);
        }
      }
    }
    return field;
  }

  function huntBearing(tick) {
    const player = state.player;
    if (!hunt || tick - hunt.at >= HUNT_REPLAN || !state.enemies.includes(hunt.prey)) {
      let prey = state.enemies[0];
      for (const enemy of state.enemies) {
        if (sim.getFlowValueAt(enemy.x, enemy.y) < sim.getFlowValueAt(prey.x, prey.y)) {
          prey = enemy;
        }
      }
      hunt = { at: tick, prey, field: stepsFrom([[Math.floor(prey.x), Math.floor(prey.y)]]) };
    }
    return downhill(hunt.field);
  }

  // The bearing to the next cell on the way a field of steps leads.
  function downhill(field) {
    const player = state.player;
    const cellX = Math.floor(player.x);
    const cellY = Math.floor(player.y);
    let next = [cellX, cellY];
    let steps = field[cellY * state.mapWidth + cellX];
    for (const [dx, dy] of CARDINALS) {
      const there = sim.isFloorCell(cellX + dx, cellY + dy) ? field[(cellY + dy) * state.mapWidth + cellX + dx] : Infinity;
      if (there < steps) {
        steps = there;
        next = [cellX + dx, cellY + dy];
      }
    }
    return Math.atan2(next[1] + 0.5 - player.y, next[0] + 0.5 - player.x);
  }

  // The ground it holds this wave: the wave's ring until it is open (habits.cache), or else a
  // district (habits.ground). { has(x, y), field }: whether a point is on it, and the steps to it
  // from anywhere.
  function holding() {
    const { ring, open } = state.cache;
    if (cache && ring && !open && !away) {
      if (!held || held.ring !== ring) {
        held = { ring, has: (x, y) => ring.inside.has(`${Math.floor(x)},${Math.floor(y)}`), field: stepsFrom(ring.cells.map((cell) => [cell.x, cell.y])) };
      }
      return held;
    }
    if (ground === "any" || away) {
      return null;
    }
    if (!held || held.ring) {
      let zone = 0;
      if (ground === "newest") {
        for (const cell of state.floorCells) {
          zone = Math.max(zone, sim.zoneAt(cell.x, cell.y));
        }
      }
      const cells = state.floorCells.filter((cell) => sim.zoneAt(cell.x, cell.y) === zone).map((cell) => [cell.x, cell.y]);
      held = { ring: null, has: (x, y) => sim.zoneAt(x, y) === zone, field: stepsFrom(cells) };
    }
    return held;
  }

  // The bearing back to held ground, or null when it stands on it (or holds none).
  function homeBearing() {
    const hold = holding();
    return hold && !hold.has(state.player.x, state.player.y) ? downhill(hold.field) : null;
  }

  // Whether a point is on a line something is about to come down: a planted or running Ram's,
  // or a Sighter's once its aim is fixed.
  function onLine(x, y) {
    for (const hostile of state.enemies) {
      const { charge, sight } = hostile;
      if (!charge && !(sight && sight.locked)) {
        continue;
      }
      const angle = charge ? charge.angle : Math.atan2(sight.y - hostile.y, sight.x - hostile.x);
      const width = charge ? hostile.size : SIGHTER_RULES.width;
      const along = (x - hostile.x) * Math.cos(angle) + (y - hostile.y) * Math.sin(angle);
      const off = Math.abs((x - hostile.x) * Math.sin(angle) - (y - hostile.y) * Math.cos(angle));
      if (along > 0 && off < width + PLAYER_RADIUS + LINE_MARGIN) {
        return true;
      }
    }
    return false;
  }

  // The move, in the pilot's own frame, that goes most nearly along a bearing.
  function moveAlong(bearing) {
    const player = state.player;
    const forwardX = Math.cos(player.angle);
    const forwardY = Math.sin(player.angle);
    let best = MOVES[0];
    let most = 0;
    for (const move of MOVES.slice(1)) {
      const length = Math.hypot(move[0], move[1]);
      const dx = (forwardX * move[0] - forwardY * move[1]) / length;
      const dy = (forwardY * move[0] + forwardX * move[1]) / length;
      const along = dx * Math.cos(bearing) + dy * Math.sin(bearing);
      if (along > most && sim.canOccupyPoint(player.x + dx * PROBE, player.y + dy * PROBE, PLAYER_RADIUS)) {
        most = along;
        best = move;
      }
    }
    return best;
  }

  // Steps by foot from the nearest hostile that closes to strike, for every floor cell.
  function safetyField(tick) {
    if (!safety || tick - safety.at >= SAFETY_REPLAN || safety.width !== state.mapWidth) {
      const closing = state.enemies.filter((enemy) => !RANGED.has(enemy.behavior));
      safety = {
        at: tick,
        width: state.mapWidth,
        field: stepsFrom(closing.map((enemy) => [Math.floor(enemy.x), Math.floor(enemy.y)])),
      };
    }
    return safety.field;
  }

  // How bad it would be to stand at a point: near hostiles, in a shot's path, in a pod, with
  // nowhere to back off to, too far to keep shooting, off the ground it holds, or in sight of
  // a hostile it is hiding from.
  function danger(x, y, threats, target, field, hideFrom) {
    let score = 0;
    const hold = holding();
    if (hold && !hold.has(x, y)) {
      score += OFF_GROUND;
    }
    if (onLine(x, y)) {
      score += 4;
    }
    if (hideFrom && sim.hasClearPath(x, y, hideFrom.x, hideFrom.y)) {
      score += LOSE_SIGHT;
    }
    for (const enemy of threats) {
      const range = Math.max(0.35, Math.hypot(enemy.x - x, enemy.y - y));
      score += (RANGED.has(enemy.behavior) ? 0.35 : 1) / (range * range);
    }
    if (threats.length) {
      const steps = field[Math.floor(y) * state.mapWidth + Math.floor(x)];
      score -= SAFETY_WEIGHT * Math.min(Number.isFinite(steps) ? steps : SAFE_STEPS, SAFE_STEPS);
    }
    for (const shot of state.projectiles) {
      const speedSquared = shot.vx * shot.vx + shot.vy * shot.vy;
      const along = speedSquared ? ((x - shot.x) * shot.vx + (y - shot.y) * shot.vy) / speedSquared : 0;
      const when = Math.max(0, Math.min(SHOT_LOOKAHEAD, along));
      if (Math.hypot(shot.x + shot.vx * when - x, shot.y + shot.vy * when - y) < shot.radius + PLAYER_RADIUS + SHOT_MARGIN) {
        score += 3;
      }
    }
    for (const hazard of state.hazards) {
      if (Math.hypot(hazard.x - x, hazard.y - y) < hazard.radius + PLAYER_RADIUS) {
        score += 4;
      }
    }
    if (target) {
      const range = Math.hypot(target.x - x, target.y - y);
      if (range > ADVANCE_RANGE) {
        score += (range - ADVANCE_RANGE) * 0.02;
      }
      if (!sim.hasClearPath(x, y, target.x, target.y)) {
        score += LOSE_SIGHT;
      }
    }
    return score;
  }

  function chooseMove(threats, target, tickNumber, hideFrom = null) {
    const player = state.player;
    const field = safetyField(tickNumber);
    const forwardX = Math.cos(player.angle);
    const forwardY = Math.sin(player.angle);
    let best = MOVES[0];
    let bestScore = Infinity;
    for (const move of MOVES) {
      const length = Math.hypot(move[0], move[1]) || 1;
      const dx = (forwardX * move[0] - forwardY * move[1]) / length;
      const dy = (forwardY * move[0] + forwardX * move[1]) / length;
      const x = player.x + dx * PROBE;
      const y = player.y + dy * PROBE;
      if (move !== MOVES[0] && !sim.canOccupyPoint(x, y, PLAYER_RADIUS)) {
        continue;
      }
      const score = danger(x, y, threats, target, field, hideFrom);
      if (score < bestScore - 1e-9) {
        bestScore = score;
        best = move;
      }
    }
    return best;
  }

  function press(move) {
    if (move[0] > 0) {
      state.keys.add("KeyW");
    } else if (move[0] < 0) {
      state.keys.add("KeyS");
    }
    if (move[1] > 0) {
      state.keys.add("KeyD");
    } else if (move[1] < 0) {
      state.keys.add("KeyA");
    }
  }

  function closeIn(tickNumber) {
    turnToward(huntBearing(tickNumber));
    state.keys.add("KeyW");
  }

  // Keeping away from the one hostile left, out of its sight if it shoots.
  function keepAway(tickNumber) {
    const player = state.player;
    const [hostile] = state.enemies;
    const near = Math.hypot(hostile.x - player.x, hostile.y - player.y) < THREAT_RANGE;
    turnToward(Math.atan2(hostile.y - player.y, hostile.x - player.x));
    press(chooseMove(near ? [hostile] : [], null, tickNumber, RANGED.has(hostile.behavior) ? hostile : null));
  }

  function tick(tickNumber) {
    const player = state.player;
    now = tickNumber;
    state.keys.clear();
    // A capstone waits behind its open gate: it walks in.
    if (state.awaited) {
      const waits = sim.groundOf(state.awaited);
      if (!gate || gate.ground !== waits) {
        const [outer, inner] = waits.block.gate;
        gate = { ground: waits, field: stepsFrom([[2 * inner.x - outer.x - state.arenaOriginX, 2 * inner.y - outer.y - state.arenaOriginY]]) };
      }
      turnToward(downhill(gate.field));
      state.keys.add("KeyW");
      lastHurtAt = tickNumber;
      return;
    }
    // The Relay is holding the wave back: it walks to the ground it means to hold, then calls it in.
    if (sim.isMustering()) {
      const home = homeBearing();
      if (home === null) {
        sim.callWave();
      } else {
        turnToward(home);
        state.keys.add("KeyW");
      }
      return;
    }
    if (!state.enemies.length) {
      return;
    }
    if (stall && state.enemies.length === 1 && !state.arriving.hostiles.length && player.health < player.maxHealth && player.regenRate > 0) {
      lastHurtAt = tickNumber;
      keepAway(tickNumber);
      return;
    }
    if (tickNumber - lastHurtAt > STALL_TICKS) {
      lastHurtAt = tickNumber;
      closeInUntil = tickNumber + CLOSE_IN_TICKS;
      // Holding ground, it lets go until its next kill: a lone Relay keeps its distance, and a
      // walk that always turns back for home never reaches it.
      away = ground !== "any";
    }
    if (tickNumber < closeInUntil) {
      closeIn(tickNumber);
      const touching = state.enemies.some((enemy) => Math.hypot(enemy.x - player.x, enemy.y - player.y) < MELEE_RANGE);
      if (touching) {
        sim.performMelee();
      }
      return;
    }
    let target = null;
    let nearest = Infinity;
    const threats = [];
    for (const enemy of state.enemies) {
      const range = Math.hypot(enemy.x - player.x, enemy.y - player.y);
      const seen = sim.hasClearPath(player.x, player.y, enemy.x, enemy.y);
      if (seen && range < THREAT_RANGE) {
        threats.push(enemy);
      }
      if (seen && range < nearest) {
        nearest = range;
        target = enemy;
      }
    }
    if (!target) {
      if (lastSeen && tickNumber - lastSeen.at < MEMORY_TICKS && state.enemies.includes(lastSeen.enemy)) {
        turnToward(Math.atan2(lastSeen.y - player.y, lastSeen.x - player.x));
        return;
      }
      // Holding ground, it walks back to it and waits there for what is coming.
      if (holding()) {
        const home = homeBearing();
        if (home !== null) {
          turnToward(home);
          state.keys.add("KeyW");
        }
        return;
      }
      closeIn(tickNumber);
      return;
    }
    lastSeen = { at: tickNumber, enemy: target, x: target.x, y: target.y };
    const off = turnToward(Math.atan2(target.y - player.y, target.x - player.x));
    const home = homeBearing();
    press(home === null ? chooseMove(threats, target, tickNumber) : moveAlong(home));
    if (nearest < MELEE_RANGE) {
      sim.performMelee();
    }
    if (off <= AIM_SLACK + Math.atan2(target.size, nearest)) {
      const want = chooseWeapon(target, nearest, threats);
      if (state.activeWeaponId !== want) {
        sim.switchWeapon(want);
      }
      sim.fireActiveWeapon();
    }
  }

  // Which of the two weapons held suits this shot.
  function chooseWeapon(target, nearest, threats) {
    const { player } = state;
    const kit = state.weaponInventory;
    // With no rifle, whatever in the kit can kill is the weapon between its other's moments.
    const plain = kit.includes("rifle") ? "rifle" : kit.find((id) => id !== "mortar" && id !== "katana") || kit[0];
    // The katana for what is in reach, and never the cut that would break it.
    if (kit.includes("katana") && nearest < RC.data.v3.ARMAMENTS.katana.range && state.armament.katana.edge > 1) {
      return "katana";
    }
    if (kit.includes("shotgun") && (nearest < SHOTGUN_RANGE || plain === "shotgun")) {
      if (nearest < SHOTGUN_RANGE || kit.length === 1) {
        return "shotgun";
      }
    }
    if (kit.includes("lance")) {
      const aim = Math.atan2(target.y - player.y, target.x - player.x);
      const inLine = threats.filter((enemy) => {
        const gap = Math.atan2(enemy.y - player.y, enemy.x - player.x) - aim;
        return Math.abs(Math.atan2(Math.sin(gap), Math.cos(gap))) < LANCE_LINE;
      }).length;
      if (plain === "lance" || (nearest >= LANCE_RANGE && (inLine >= 2 || target.health > player.damage * 1.5))) {
        return "lance";
      }
    }
    if (kit.includes("mortar")) {
      const together = threats.filter((enemy) => Math.hypot(enemy.x - target.x, enemy.y - target.y) < MORTAR_CLUSTER).length;
      const ready = sim.getMortarReadiness() === 1;
      if (ready && nearest > MORTAR_NEAR && nearest < MORTAR_FAR && together >= 2) {
        return "mortar";
      }
    }
    return plain;
  }

  function seat(offer, lane) {
    sim.chooseOfferedBuff(offer.offerId, "button");
    sim.chooseBuffSlot(lane);
  }

  function refit() {
    const offers = state.intermissionChoices;
    if (wagers && state.refit.offer && !state.refit.accepted) {
      sim.toggleWager();
    }
    const paid = offers.find((offer) => offer.intercept);
    if (intercept && paid) {
      seat(paid, sim.getRunBuff(paid.id).lane);
      return;
    }
    const armament = offers.find((offer) => offer.kind === "armament");
    if (armament && armaments && state.weaponInventory.length < 2) {
      sim.chooseOfferedBuff(armament.offerId, "button");
      return;
    }
    if (!sockets) {
      sim.skipBuffDraft();
      return;
    }
    const modules = offers
      .filter((offer) => offer.kind === "module" && !offer.intercept)
      .map((offer) => ({ offer, lane: sim.getRunBuff(offer.id).lane }));
    const open = modules.find(({ lane }) => !state.runBuffs[lane]);
    if (open) {
      seat(open.offer, open.lane);
      return;
    }
    if (temper && state.refit.temperOpen) {
      const [strongest] = Object.keys(state.runBuffs)
        .filter((lane) => state.runBuffs[lane] && (state.runBuffs[lane].temper || 0) < 2)
        .sort((a, b) => state.runBuffs[b].powerScale - state.runBuffs[a].powerScale);
      if (strongest) {
        sim.temperModule(strongest);
        if (!state.awaitingBuffPick) {
          return;
        }
      }
    }
    let best = null;
    let gain = 0;
    for (const entry of modules) {
      const better = entry.offer.powerScale - state.runBuffs[entry.lane].powerScale;
      if (better > gain) {
        gain = better;
        best = entry;
      }
    }
    if (best) {
      seat(best.offer, best.lane);
    } else {
      sim.skipBuffDraft();
    }
  }

  return { tick, refit };
}

module.exports = { createPilot };
