"use strict";

// The overhead view (its code is "overhead"; OVERHEAD_RULES in js/data/v3.js), staged for a
// picture. The view is the game's own: this only switches it on and sets a fight up.
//   dev/shot.html?run=iso[&ui=off][&seed=<n>][&spot=room|corridor|pillar][&wave=<n>]
//                 [&types=scout,brute,...][&frames=95][&shoot=1][&face=<degrees>][&alone=1]
//   &spot: where the fight is staged. pillar puts a block between the lens and the player.
//   &wave: the arena as it has grown by that wave (seed 4, wave 9 is in the Quench Hall).
//   &alone=1: no hostiles, for a look at the figure. &calm=1: hostiles that stand and do not strike,
//             so the picture has no hit flash over it.
//   &die=<frame>: the frame is killed on that frame, for a look at how it comes apart.
//   &weapon=<id>: that weapon in hand. &near=<cells>: the lens that far from the figure (17 in
//                 the game), for a close look.
//   &act=fire|knife|cut|throw|swap|hold|walk at frame &at (20): the figure does that. &edge=<1..4> picks
//                 which katana cut. &strip=0,2,4,...: the frames after it to lay out as a strip
//                 (&columns across), in place of the one picture at the end.
//   &hide=<type>: one hostile of that type stood behind the nearest wall to the lens, for the
//                 pass that shows a hostile through a wall. &far=1 stands it out of the near rule.
RCDEV.runs.iso = async function (api, params) {
  const { RC, sim, state } = api;
  const { yaw } = RC.data.v3.OVERHEAD_RULES;
  const { player } = state;
  const hold = (frames) => {
    for (let i = 0; i < frames; i += 1) {
      player.health = player.maxHealth;
      api.pump(1);
    }
  };

  // &fog=<density>: the overhead view's fog, for tuning it by eye. &cut=<pixels>: the radius walls
  // are cut open by; 0 leaves them whole, which is how the report's own check is checked.
  if (params.fog) {
    RC.data.v3.OVERHEAD_RULES.fogDensity = Number(params.fog);
  }
  if (params.cut !== undefined) {
    RC.data.v3.OVERHEAD_RULES.cutRadius = Number(params.cut);
  }
  if (params.near) {
    RC.data.v3.OVERHEAD_RULES.distance = Number(params.near);
  }
  // &circle=1: the cut stays a circle in a corridor too, as it was, for a picture to compare with.
  if (params.circle) {
    RC.data.v3.OVERHEAD_RULES.run.ease = 0;
  }
  // &drop=<cells>: how far down the picture from the figure the lens looks.
  if (params.drop !== undefined) {
    RC.data.v3.OVERHEAD_RULES.drop = Number(params.drop);
  }
  // &touch=1: the page as a phone has it once it has been touched, which is what brings its
  // controls up.
  if (params.touch) {
    const frame = document.getElementById("frame");
    frame.dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", pointerId: 90, clientX: window.innerWidth - 4, clientY: 4, bubbles: true }));
    frame.dispatchEvent(new PointerEvent("pointerup", { pointerType: "touch", pointerId: 90, clientX: window.innerWidth - 4, clientY: 4, bubbles: true }));
  }
  sim.beginRun();
  // &switch=out|in: the descent begins in the frame's own view (out) or overhead (in), with the
  // licence for the view, and act=switch then switches it: for a strip of the lens's journey.
  if (params.switch) {
    sim.v3.save.licences.relaySight = true;
    sim.setOverhead(params.switch === "in");
  } else
  // &code=1: the view is turned on the way a phone does it, by its code typed into the line on
  // the pause screen, one letter at a time.
  if (params.code) {
    hold(3);
    sim.pauseRun();
    const line = document.getElementById("overlayCode");
    for (const letter of "overhead") {
      line.value += letter;
      line.dispatchEvent(new InputEvent("input", { data: letter, bubbles: true }));
    }
    if (!sim.overhead) {
      throw new Error("The code typed on the pause screen did not turn the overhead view on.");
    }
    sim.resumeRun();
  } else {
    sim.setOverhead(true);
  }
  hold(3);
  while (state.wave < Number(params.wave || 1)) {
    for (let guard = 0; guard < 600 && !state.awaitingBuffPick; guard += 1) {
      api.meetBoss();
      for (const enemy of [...state.enemies]) {
        sim.applyAuxDamage(enemy, 1e6);
      }
      hold(1);
    }
    sim.skipBuffDraft();
    hold(30);
  }
  // Walls that a new stage of the arena has just dropped are still sinking.
  hold(Number(params.wave || 1) > 1 ? 200 : 0);
  state.enemies = [];

  const { map } = state;
  const open = (x, y) => x >= 0 && y >= 0 && x < map.width && y < map.height && map.cells[y * map.width + x] === 1;
  const room = (x, y, reach) => {
    let count = 0;
    for (let dy = -reach; dy <= reach; dy += 1) {
      for (let dx = -reach; dx <= reach; dx += 1) {
        count += open(x + dx, y + dy) ? 1 : 0;
      }
    }
    return count;
  };
  const run = (x, y, dx, dy) => {
    let length = 0;
    while (open(x + dx * (length + 1), y + dy * (length + 1))) {
      length += 1;
    }
    return length;
  };
  // One grid step toward the lens.
  const cx = Math.round(-Math.cos(yaw));
  const cy = Math.round(-Math.sin(yaw));
  const scores = {
    room: (x, y) => room(x, y, 4),
    corridor(x, y) {
      const across = [run(x, y, 0, 1) + run(x, y, 0, -1), run(x, y, 1, 0) + run(x, y, -1, 0)];
      const along = [run(x, y, 1, 0) + run(x, y, -1, 0), run(x, y, 0, 1) + run(x, y, 0, -1)];
      const way = across[0] <= across[1] ? 0 : 1;
      return across[way] <= 1 && Math.min(run(x, y, way ? 0 : 1, way ? 1 : 0), run(x, y, way ? 0 : -1, way ? -1 : 0)) >= 3 ? along[way] : -1;
    },
    // A block between the lens and the spot, with floor on its other sides and room to fight.
    pillar: (x, y) => (!open(x + cx, y + cy) && open(x + cx, y) && open(x, y + cy) && open(x + 2 * cx, y + 2 * cy) ? room(x, y, 3) : -1),
  };
  const score = scores[params.spot || "room"];
  let best = null;
  for (let y = 2; y < map.height - 2; y += 1) {
    for (let x = 2; x < map.width - 2; x += 1) {
      const worth = open(x, y) ? score(x, y) : -1;
      if (worth >= 0 && (!best || worth > best.worth)) {
        best = { x: x + 0.5, y: y + 0.5, worth };
      }
    }
  }
  if (!best) {
    throw new Error(`This arena has no spot of the kind "${params.spot}". Try another &seed.`);
  }
  player.x = best.x;
  player.y = best.y;

  const place = (type, x, y) => {
    const enemy = sim.createEnemy(type, x, y, 8);
    // &mortal=1: staged hostiles keep their own health and can be killed, for a fight that thins.
    if (!params.mortal) {
      enemy.health = enemy.maxHealth = 4000;
    }
    state.enemies.push(enemy);
    return enemy;
  };
  const types = params.alone || params.hide ? [] : (params.types || "scout,brute,spitter,skulker,relay,bulwark").split(",");
  types.forEach((type, i) => {
    // Round the player, the first of them where the lens sees the player's face.
    for (let turn = 0; turn < 16; turn += 1) {
      // &reach=<cells> and &spread=<radians between neighbours>: how far off and how widely they
      // are stood. Far and close together, with &back, they come on as a crowd does.
      // &from=<degrees>: turned that far round from the lens's side, so that with 90 they come
      // on across the picture and are seen side on.
      const angle = yaw + Math.PI + (Number(params.from || 0) * Math.PI) / 180 + (i - (types.length - 1) / 2) * Number(params.spread || 0.75) + turn * 0.4;
      const reach = Number(params.reach || 2.4) + (i % 3) * 0.6;
      const x = player.x + Math.cos(angle) * reach;
      const y = player.y + Math.sin(angle) * reach;
      if (sim.canOccupyPoint(x, y, 0.3) && sim.hasClearPath(player.x, player.y, x, y)) {
        const enemy = place(type, x, y);
        // &carry=<field tool id>: the first of them carries that tool, for a look at its light.
        if (params.carry && i === 0) {
          enemy.carries = params.carry;
        }
        // &peace=1: they come on and do not strike, for a look at how they walk.
        enemy.attackTimer = params.calm || params.peace ? 1e6 : 0.2 + i * 0.12;
        enemy.speed = params.calm ? 1e-6 : enemy.speed;
        break;
      }
    }
  });
  if (params.hide) {
    // The floor cell nearest the player that has a wall between it and the lens.
    const least = params.far ? 4.5 : 1;
    let spot = null;
    for (let y = 1; y < map.height - 1; y += 1) {
      for (let x = 1; x < map.width - 1; x += 1) {
        const away = Math.hypot(x + 0.5 - player.x, y + 0.5 - player.y);
        if (open(x, y) && !open(x + cx, y + cy) && away >= least && (!spot || away < spot.away) && sim.hasClearPath(player.x, player.y, x + 0.5, y + 0.5)) {
          spot = { x: x + 0.5, y: y + 0.5, away };
        }
      }
    }
    if (!spot) {
      throw new Error("This arena has no floor behind a wall in the player's sight. Try another &seed.");
    }
    const hidden = place(params.hide, spot.x + cx * 0.2, spot.y + cy * 0.2);
    hidden.speed = 1e-6;
    hidden.attackTimer = params.attack ? 0.01 : 1e6;
  }
  player.angle = params.face !== undefined ? (Number(params.face) * Math.PI) / 180 : state.enemies.length ? Math.atan2(state.enemies[0].y - player.y, state.enemies[0].x - player.x) : yaw + Math.PI;

  if (params.weapon && params.weapon !== "rifle") {
    sim.acquireWeapon(params.weapon);
    state.activeWeaponId = params.weapon;
    state.weaponSwapTimer = 0;
  }
  const acts = {
    fire: () => sim.fireActiveWeapon(),
    knife: () => sim.performMelee(),
    cut() {
      state.armament.katana.edge = RC.data.v3.ARMAMENTS.katana.edge - Number(params.edge || 1) + 1;
      sim.fireActiveWeapon();
    },
    throw() {
      state.grenades.endless = true;
      state.grenades.belt = 2;
      if (!sim.throwGrenade("frag")) {
        throw new Error("The staged throw did not happen.");
      }
    },
    swap: () => sim.cycleWeapons(1),
    // The frame is hurt for &amount (10) from its right: for a look at how a blow is shown.
    hurt() {
      state.invincible = false;
      sim.damagePlayer(Number(params.amount || 10), { x: player.x + Math.cos(player.angle + Math.PI / 2) * 2, y: player.y + Math.sin(player.angle + Math.PI / 2) * 2 }, "brute");
    },
    // The figure walks from then on: &keys=KeyW+KeyD are held down (KeyW if not given). From
    // overhead W is up the picture, so with &face it walks ahead, sideways or backwards.
    // &keys=KeyW,KeyD,KeyS,KeyA&every=36: each in turn for that many frames, round a square.
    walk() {
      walking = (params.keys || "KeyW").split(",").map((held) => held.split("+"));
    },
    switch() {
      if (!sim.switchView()) {
        throw new Error("The staged switch of view did not begin.");
      }
    },
    // A grenade held and not let go, for a look at its landing ring. &lob=<cells>: the distance
    // a cursor would be giving.
    hold() {
      state.grenades.endless = true;
      state.grenades.belt = 2;
      sim.lobReach = params.lob === undefined ? null : Number(params.lob);
      if (!sim.holdGrenade("frag")) {
        throw new Error("The staged grenade could not be held.");
      }
    },
  };
  let walking = null;
  const actAt = Number(params.at || 20);
  const strip = params.strip ? params.strip.split(",").map(Number) : [];
  const frames = strip.length ? actAt + Math.max(...strip) : Number(params.frames || 95);
  for (let i = 1; i <= frames; i += 1) {
    // &health=<0..1>: the frame is kept at that share of its health, for a look at how it shows.
    player.health = player.maxHealth * Number(params.health || 1);
    if (params.act && i === actAt) {
      acts[params.act]();
    }
    // &back=<0..1>: the frame gives ground at that share of its speed, away from where the
    // hostiles were stood, as a player backing off a crowd does.
    if (params.back) {
      state.stick.move = (sim.overhead ? 1 : -1) * Number(params.back);
    }
    if (walking) {
      state.keys.clear();
      for (const code of walking[Math.floor((i - actAt) / Number(params.every || 1e9)) % walking.length]) {
        state.keys.add(code);
      }
    }
    if (Number(params.die) === i) {
      state.invincible = false;
      sim.damagePlayer(9999, { x: player.x + 1, y: player.y }, "brute");
    }
    // &shoot=1 fires at each hostile in turn; &shoot=near at whichever is nearest, as a player would.
    if (params.shoot && i % 9 === 0 && state.enemies.length) {
      const range = (enemy) => Math.hypot(enemy.x - player.x, enemy.y - player.y);
      const target = params.shoot === "near"
        ? state.enemies.reduce((best, enemy) => (range(enemy) < range(best) ? enemy : best))
        : state.enemies[((i / 9) | 0) % state.enemies.length];
      player.angle = Math.atan2(target.y - player.y, target.x - player.x);
      sim.fireActiveWeapon();
    }
    api.pump(1);
    if (strip.includes(i - actAt)) {
      api.capture(`${params.act}${params.act === "cut" ? ` ${params.edge || 1}` : ""} +${i - actAt}`);
    }
  }

  // &report=1: for a test that reads the page (--dump-dom) in place of a picture.
  //   hostiles    what the pass that shows hostiles through walls made of each
  //   figureSeen  how many of FIGURE_POINTS, up the figure's body, the picture shows: at each, the
  //               frame drawn with the figure differs from the next drawn without it
  if (params.report) {
    const hostiles = state.enemies.map((enemy) => ({
      type: enemy.type,
      cells: Number(Math.hypot(enemy.x - player.x, enemy.y - player.y).toFixed(2)),
      attackState: enemy.attackState,
      ghost: Number(RC.debug.scene.ghostOf(enemy).toFixed(2)),
    }));
    const FIGURE_POINTS = [0.25, 0.4, 0.55, 0.7];
    const PATCH = 5;
    const DIFFERENT = 14;
    const game = document.getElementById("game");
    const copy = document.createElement("canvas");
    copy.width = game.width;
    copy.height = game.height;
    const context = copy.getContext("2d", { willReadFrequently: true });
    const point = [0, 0, 0];
    const patches = () => {
      api.pump(1);
      context.drawImage(game, 0, 0);
      return FIGURE_POINTS.map((height) => {
        RC.debug.renderer.projectToScreen(point, player.x, height, player.y);
        const x = Math.round((point[0] * 0.5 + 0.5) * game.width) - (PATCH >> 1);
        const y = Math.round((0.5 - point[1] * 0.5) * game.height) - (PATCH >> 1);
        return context.getImageData(x, y, PATCH, PATCH).data;
      });
    };
    // There is a figure to look for only from overhead.
    let figureSeen = null;
    if (sim.overhead) {
      const shown = patches();
      RC.debug.scene.figureShown = false;
      const gone = patches();
      RC.debug.scene.figureShown = true;
      figureSeen = shown.filter((patch, at) => {
        let sum = 0;
        for (let i = 0; i < patch.length; i += 1) {
          sum += Math.abs(patch[i] - gone[at][i]);
        }
        return sum / patch.length > DIFFERENT;
      }).length;
    }
    // aim: who holds the aim. A mouse moved over the picture aims the figure at that point; a
    // turn key then turns it from there and the still cursor does not pull it back; the mouse
    // moved again takes the aim back. Angles in degrees.
    const degrees = () => Math.round((player.angle * 180) / Math.PI);
    const rect = game.getBoundingClientRect();
    const mouseTo = (across, down) => {
      document.dispatchEvent(new PointerEvent("pointermove", { pointerType: "mouse", clientX: rect.left + rect.width * across, clientY: rect.top + rect.height * down, bubbles: true }));
      api.pump(2);
      return degrees();
    };
    const aim = { cursorRight: mouseTo(0.8, 0.5) };
    window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyE", key: "e", bubbles: true }));
    api.pump(10);
    aim.afterTenFramesOfE = degrees();
    window.dispatchEvent(new KeyboardEvent("keyup", { code: "KeyE", key: "e", bubbles: true }));
    api.pump(10);
    aim.tenFramesAfterLettingGo = degrees();
    aim.cursorLeft = mouseTo(0.2, 0.5);
    aim.cursorRightAgain = mouseTo(0.8, 0.5);
    // viewKey: with &switch (the licence) or &code (the view's code, no licence), whether the C
    // key begins a switch of view, and where it ends.
    let viewKey = null;
    if (params.switch || params.code) {
      const from = sim.overhead;
      window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyC", key: "c", bubbles: true }));
      const began = state.viewSwitch !== null;
      api.pump(40);
      viewKey = { began, from, to: sim.overhead, settled: state.viewSwitch === null, counts: !state.overridden, table: state.viewed };
    }
    const pre = document.createElement("pre");
    pre.id = "isoReport";
    // tally: the scene's count of hits on the frame and of those begun off the picture.
    pre.textContent = JSON.stringify({ hostiles, figureSeen, of: FIGURE_POINTS.length, aim, tally: RC.debug.scene.overheadTally(), viewKey });
    document.body.append(pre);
  }
};
