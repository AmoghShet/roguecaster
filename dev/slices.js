"use strict";

// Dev only. Moments of a seeded descent, played by V3's sim, for the v1/v3 comparison. Both pages
// play the same slice with the same seed on V3's rules: dev/runs/compare.js shows it with V3's
// renderer and interface, dev/v1.js copies it into the first game and shows it with v1's. So the
// two pictures are one map, one frame and one set of hostiles, each where the other has them.
//   fight      a fight in the Foundry at wave 3
//   boomstick  a fight in the Foundry at wave 6, with the shotgun in hand
//   hall       a fight in Quench Hall at wave 8
//   refit      the refit after wave 3
//   lance, mortar, katana   V3's weapons, in Quench Hall, Slag Deep and the Synod Vault: V3 only,
//              as are the waves that far in, with hostiles and modifiers the first game never had
// In a fight the frame is stood at the district's longest view.
(function () {
  const SEED = 11;
  const SLICES = {
    fight: { wave: 3, zone: "foundry", weapon: "rifle" },
    boomstick: { wave: 6, zone: "foundry", weapon: "shotgun" },
    hall: { wave: 8, zone: "quenchHall", weapon: "rifle" },
    refit: { wave: 3, refit: true },
    lance: { wave: 9, zone: "quenchHall", weapon: "lance", v3Only: true },
    mortar: { wave: 12, zone: "slagDeep", weapon: "mortar", v3Only: true },
    katana: { wave: 16, zone: "synodVault", weapon: "katana", v3Only: true },
  };
  // A hostile counts as in view within this much of the line of sight, between these distances.
  const VIEW_CONE = 0.42;
  const VIEW_NEAREST = 2.5;
  const VIEW_FARTHEST = 16;
  // Nothing may be nearer the frame than this when the picture is taken: a hostile or shot at the
  // lens hides the view.
  const CLEAR_AROUND = 3;
  // How many frames after the trigger each weapon's picture is taken: past the muzzle flash and the
  // tracers' first glare, with the hit still up. The lance fires at the end of its wind-up; the
  // mortar's shell is let land and burn.
  const ACTION_FRAMES = { rifle: 7, shotgun: 20, lance: 47, mortar: 75, katana: 12 };
  // How long a fight is watched for its moment, in ticks, and how often it is looked at.
  const LONGEST_WAIT = 900;
  const LOOK_EVERY = 6;
  const CARDINALS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  // The sim's random streams, as a new sim with `seed` has them.
  function reseed(sim, seed) {
    const RC = globalThis.RC;
    const fresh = RC.sim.createV3(seed, sim.storage);
    sim.rng = RC.core.createRng(seed);
    sim.v3.rng = fresh.rng;
    sim.v3.growthRng = fresh.growthRng;
    sim.v3.nextId = 1;
    sim.state.nextEntityId = 1;
  }

  // The floor of the district with the longest straight view from it, clear on every side.
  function lookout(sim, zoneId) {
    const { state } = sim;
    const zone = globalThis.RC.data.v3.DISTRICTS.findIndex((district) => district.id === zoneId);
    const clear = (x, y) => !sim.isWallAt(x, y) && !sim.isSlagAt(x, y);
    const run = (cell, [dx, dy]) => {
      let steps = 0;
      while (steps < 40 && clear(cell.x + 0.5 + dx * (steps + 1), cell.y + 0.5 + dy * (steps + 1))) {
        steps += 1;
      }
      return steps;
    };
    let best = null;
    for (const cell of state.floorCells) {
      if (state.zones[cell.y * state.mapWidth + cell.x] !== zone || ![-1, 0, 1].every((dy) => [-1, 0, 1].every((dx) => clear(cell.x + 0.5 + dx, cell.y + 0.5 + dy)))) {
        continue;
      }
      for (const dir of CARDINALS) {
        const steps = run(cell, dir);
        if (!best || steps > best.steps) {
          best = { x: cell.x + 0.5, y: cell.y + 0.5, angle: Math.atan2(dir[1], dir[0]), steps };
        }
      }
    }
    if (!best) {
      throw new Error(`No open floor in ${zoneId} at wave ${state.wave}.`);
    }
    return best;
  }

  function clearWave(sim) {
    const { state } = sim;
    for (let guard = 0; guard < 600 && !state.awaitingBuffPick; guard += 1) {
      for (const enemy of [...state.enemies]) {
        sim.applyAuxDamage(enemy, 1e6);
      }
      state.player.health = state.player.maxHealth;
      sim.step();
    }
    if (!state.awaitingBuffPick) {
      throw new Error(`Wave ${state.wave} would not clear.`);
    }
  }

  // A descent from the start to `wave`, every wave cleared at once and every refit skipped.
  function advance(sim, wave) {
    const { state } = sim;
    reseed(sim, SEED);
    sim.v3.castIn = 0;
    sim.beginRun();
    while (state.wave < wave) {
      clearWave(sim);
      sim.acknowledgeDirective();
      sim.skipBuffDraft();
    }
  }

  // The frame is stood at the district's longest view as the refit before the wave closes, so the
  // wave is cast in around it there, and holds still while the wave closes in. Steps to `stopAt`
  // ticks into the wave, turned to where the most of it can be seen. Without `stopAt`, steps to
  // the longest wait and returns the tick with the most of the wave in view and nothing at the lens.
  function fight(sim, slice, stopAt) {
    const { state } = sim;
    advance(sim, slice.wave - 1);
    clearWave(sim);
    sim.acknowledgeDirective();
    if (slice.weapon !== "rifle") {
      sim.acquireWeapon(slice.weapon);
      state.activeWeaponId = slice.weapon;
      state.weaponSwapTimer = 0;
    }
    Object.assign(state.player, lookout(sim, slice.zone));
    sim.skipBuffDraft();
    // Unbreakable while the wave closes in, so no blow lands in the moments before the picture.
    state.invincible = true;
    const { player } = state;
    const inView = (angle) =>
      state.enemies.filter((enemy) => {
        const off = Math.atan2(enemy.y - player.y, enemy.x - player.x) - angle;
        const away = Math.hypot(enemy.x - player.x, enemy.y - player.y);
        return Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) < VIEW_CONE && away > VIEW_NEAREST && away < VIEW_FARTHEST && sim.hasClearPath(player.x, player.y, enemy.x, enemy.y);
      }).length;
    const angles = Array.from({ length: 72 }, (_, n) => (n / 72) * Math.PI * 2);
    const facing = () => angles.reduce((best, angle) => (inView(angle) > inView(best) ? angle : best), player.angle);
    const clearAround = () => [...state.enemies, ...state.projectiles].every((thing) => Math.hypot(thing.x - player.x, thing.y - player.y) > CLEAR_AROUND);
    let best = { tick: 0, seen: -1 };
    for (let tick = 1; tick <= (stopAt ?? LONGEST_WAIT); tick += 1) {
      player.health = player.maxHealth;
      sim.step();
      if (stopAt === undefined && tick % LOOK_EVERY === 0 && clearAround()) {
        const seen = inView(facing());
        if (seen > best.seen) {
          best = { tick, seen };
        }
      }
    }
    player.angle = facing();
    state.invincible = false;
    return best.tick;
  }

  // Plays the slice on `sim` with sim.step() alone, so any sim given the same slice ends in the
  // same state whatever is drawing it. A fight is played twice: once to find its moment, then again
  // from the start to it.
  function play(sim, name) {
    const slice = SLICES[name];
    if (!slice) {
      throw new Error(`There is no slice "${name}".`);
    }
    if (slice.refit) {
      advance(sim, slice.wave);
      clearWave(sim);
      return;
    }
    fight(sim, slice, fight(sim, slice));
  }

  // What both pages print when asked, to show the two slices are one.
  function fingerprint(state) {
    const sum = state.enemies.reduce((total, enemy) => total + enemy.x * 7 + enemy.y * 13, 0);
    return `wave ${state.wave}  map ${state.mapWidth}x${state.mapHeight}  frame ${state.player.x.toFixed(3)},${state.player.y.toFixed(3)} @${state.player.angle.toFixed(3)}  ${state.enemies.length} hostiles  ${sum.toFixed(3)}`;
  }

  globalThis.RCDEV_SLICES = { SEED, SLICES, ACTION_FRAMES, advance, play, fingerprint };
})();
