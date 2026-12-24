"use strict";

// What V3 does to the hostiles, each moment left live on screen to be photographed.
//   ?run=hostiles&show=throw|hold|press|low|fail|discharge|cookoff|pod|bulwark|elite|split|ram|mites|sighter|shade
//     [&wave=12] [&touch=1] [&told=1 to skip the first-time notes] [&seed=7 for the same descent each time]
//     elite: &type=brute&mod=siegebound    bulwark: &dazed=1
RCDEV.runs.hostiles = async function (api, params) {
  const { sim, state, RC } = api;
  const { ARRESTOR_RULES, GRENADES, FIRST_NOTES } = RC.data.v3;
  const { player } = state;
  sim.v3.castIn = 0;
  if (params.told) {
    for (const id of Object.keys(FIRST_NOTES)) {
      sim.tell(`note:${id}`);
    }
    sim.tell("prompts");
  }
  if (params.seed) {
    const seed = Number(params.seed);
    const fresh = RC.sim.createV3(seed, sim.storage);
    sim.rng = RC.core.createRng(seed);
    for (const stream of ["rng", "growthRng", "formationRng", "cacheRng"]) {
      sim.v3[stream] = fresh[stream];
    }
  }
  sim.beginRun();
  api.pump(3);
  if (params.touch) {
    document.getElementById("frame").dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", bubbles: true }));
  }
  const hold = (n) => api.pump(n);
  const clearWave = () => {
    for (let guard = 0; guard < 600 && !state.awaitingBuffPick; guard += 1) {
      api.meetBoss();
      for (const enemy of [...state.enemies]) {
        sim.applyAuxDamage(enemy, 1e6);
      }
      hold(1);
    }
  };
  state.invincible = true;
  const wave = Number(params.wave || 12);
  while (state.wave < wave) {
    clearWave();
    sim.skipBuffDraft();
    hold(2);
  }
  hold(240);

  // The most open floor there is, dry, and the direction with the longest view from it.
  const { map } = state;
  const floor = (x, y) => x >= 0 && y >= 0 && x < map.width && y < map.height && map.cells[y * map.width + x] === 1 && !sim.isSlagCell(x, y);
  const roomAt = (cx, cy) => {
    let room = 0;
    for (; room < 6; room += 1) {
      for (let dy = -room - 1; dy <= room + 1; dy += 1) {
        for (let dx = -room - 1; dx <= room + 1; dx += 1) {
          if (!floor(cx + dx, cy + dy)) {
            return room;
          }
        }
      }
    }
    return room;
  };
  let spot = null;
  for (let y = 1; y < map.height - 1; y += 1) {
    for (let x = 1; x < map.width - 1; x += 1) {
      const room = floor(x, y) ? roomAt(x, y) : -1;
      if (!spot || room > spot.room) {
        spot = { x: x + 0.5, y: y + 0.5, room };
      }
    }
  }
  player.x = spot.x;
  player.y = spot.y;
  let view = { distance: 0, angle: 0 };
  for (let i = 0; i < 32; i += 1) {
    const angle = (i / 32) * Math.PI * 2;
    player.angle = angle;
    const { distance } = sim.castRay(angle);
    if (distance > view.distance) {
      view = { distance, angle };
    }
  }
  player.angle = view.angle;
  state.mouseDelta = 0;
  const at = (distance, side = 0) => [
    player.x + Math.cos(view.angle) * distance - Math.sin(view.angle) * side,
    player.y + Math.sin(view.angle) * distance + Math.cos(view.angle) * side,
  ];

  state.enemies = [];
  state.projectiles = [];
  state.hazards = [];
  const place = (type, x, y) => {
    const hostile = sim.createEnemy(type, x, y, wave);
    hostile.facingAngle = Math.atan2(player.y - y, player.x - x);
    state.enemies.push(hostile);
    return hostile;
  };
  const park = (type, x, y) => {
    const hostile = place(type, x, y);
    hostile.speed = 1e-6;
    hostile.attackRange = 0;
    hostile.attackTimer = 99;
    return hostile;
  };
  const arrestor = () => {
    const hostile = place("arrestor", ...at(Math.min(5.5, view.distance - 1)));
    hostile.speed = 1e-6;
    hostile.attackTimer = 0;
    return hostile;
  };
  const frames = (seconds) => Math.round(seconds * 60);
  const show = params.show || "throw";

  if (show === "ram") {
    // &at=stand|plant|run|crash
    const ram = place("ram", ...at(Math.min(6, view.distance - 1.5)));
    ram.speed = 1e-6;
    ram.attackTimer = params.at === "stand" ? 99 : 0;
    const pose = { stand: 30, plant: frames(0.7), run: frames(0.9 + 0.25), crash: frames(0.9 + 1.4) };
    hold(pose[params.at || "plant"]);
  } else if (show === "sighter") {
    // &at=aim|locked|fire
    const sighter = place("sighter", ...at(Math.min(7.5, view.distance - 1.5), 1.2));
    sighter.speed = 1e-6;
    sighter.attackTimer = 0;
    const pose = { aim: frames(0.7), locked: frames(1.4 - 0.12), fire: frames(1.4) + 3 };
    hold(pose[params.at || "aim"]);
  } else if (show === "shade") {
    // One watched, crawling; &behind=1 puts it behind the frame instead.
    const shade = place("shade", ...at(params.behind ? -2.2 : 3.2, 0.4));
    shade.attackRange = params.behind ? shade.attackRange : 0;
    hold(frames(0.8));
  } else if (show === "mites") {
    // &near=1 stands the clutch at biting range, where a view that cannot look down must still show it.
    const first = params.near ? 0.8 : 2.6;
    for (let i = 0; i < 6; i += 1) {
      const mite = place("mite", ...at(first + (i % 3) * (params.near ? 0.35 : 0.5), (Math.floor(i / 3) - 0.5) * 0.7 + (i % 3) * 0.12));
      mite.speed = params.still ? 1e-6 : mite.speed;
      mite.attackRange = params.still ? 0 : mite.attackRange;
    }
    park("brute", ...at(4.6, 1.2));
    hold(params.still ? 70 : frames(0.35));
  } else if (show === "throw") {
    arrestor();
    hold(frames(0.75));
  } else if (show === "hold") {
    arrestor();
    hold(40 + frames(1.2 + 0.7));
  } else if (show === "press") {
    arrestor();
    hold(40 + frames(1.2 + 0.2));
    state.keys.add("KeyW");
    hold(frames(1.1));
  } else if (show === "low") {
    arrestor();
    hold(frames(1.2 + ARRESTOR_RULES.hold - 0.6));
  } else if (show === "fail") {
    const thrower = arrestor();
    hold(frames(0.8));
    sim.dazeEnemy(thrower, GRENADES.shock);
    hold(5);
  } else if (show === "discharge") {
    const thrower = arrestor();
    hold(40 + frames(1.2 + 0.6));
    park("brute", ...at(1.7, 0.7));
    park("scout", ...at(1.5, -0.9));
    park("skulker", ...at(1.9, -0.1));
    hold(50);
    sim.applyAuxDamage(thrower, 1e6);
    hold(9);
  } else if (show === "cookoff") {
    const spitter = place("spitter", ...at(3.2));
    spitter.speed = 1e-6;
    park("brute", ...at(3.4, 0.9));
    park("scout", ...at(2.7, -0.8));
    hold(45);
    sim.startEnemyAttack(spitter, Math.atan2(player.y - spitter.y, player.x - spitter.x));
    hold(20);
    sim.applyAuxDamage(spitter, 1e6);
    hold(6);
  } else if (show === "pod") {
    const seeder = sim.createEnemy("seeder", ...at(6), wave);
    hold(45);
    sim.spawnHazardPod(seeder, ...at(2.6));
    const walker = place("brute", ...at(3.1));
    walker.attackTimer = 99;
    hold(40);
  } else if (show === "bulwark") {
    const bulwark = place("bulwark", ...at(2.6));
    bulwark.speed = 1e-6;
    bulwark.attackTimer = 99;
    hold(70);
    if (params.dazed) {
      sim.dazeEnemy(bulwark, GRENADES.shock);
      hold(30);
    }
  } else if (show === "elite") {
    const elite = park(params.type || "brute", ...at(2.3));
    sim.applyEliteMod(elite, params.mod || "siegebound");
    elite.facingAngle += Number(params.turn || 0.6);
    hold(70);
  } else if (show === "split") {
    const elite = park("brute", ...at(2.6));
    sim.applyEliteMod(elite, "splitfeed");
    park("scout", ...at(7, 2));
    hold(60);
    sim.applyAuxDamage(elite, 1e6);
    hold(frames(RC.data.v3.ELITE_RULES.splitCastIn * 0.6));
  } else {
    throw new Error(`hostiles: nothing to show for "${show}".`);
  }
};
