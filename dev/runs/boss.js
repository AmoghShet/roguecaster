// Dev only. A boss as the game has it: its film, or its fight.
//   dev/shot.html?run=boss&ui=off&seed=7&boss=riser&film=<frames>[&step=2]   the film, a picture every `step` frames
//   dev/shot.html?run=boss&seed=7&boss=riser&hold=<seconds>   the page as it stands that far into the film
//   dev/shot.html?run=boss&ui=off&seed=7&boss=riser&fight=<seconds>[&every=<seconds>][&view=over][&walk=0]
//       the fight: the frame walks a square round its start and fires at whatever of the boss can be hit;
//       a picture every `every` seconds
RCDEV.runs.boss = async function (api, params) {
  const { RC, sim, state } = api;
  const id = params.boss || "riser";
  const rules = RC.data.bosses.BOSSES[id];
  const { bosses } = RC.debug.scene;
  if (params.view === "over") {
    sim.v3.save.licences.relaySight = true;
    sim.setOverhead(true);
  }
  // A capstone is met by reaching its wave. A hidden boss's ground is laid in a descent begun at
  // wave 13, its gate opened, and the frame walked in.
  if (rules.wave) {
    sim.beginRunAt(rules.wave);
  } else {
    sim.beginRunWithHidden(id);
  }
  const ready = () => (rules.wave ? state.boss : state.grounds.some((ground) => ground.boss === id) && !state.awaitingBuffPick && !sim.isMustering() && !state.paused);
  for (let guard = 0; !ready() && guard < 4000; guard += 1) {
    if (state.awaitingBuffPick) {
      sim.skipBuffDraft();
    } else if (sim.isMustering()) {
      sim.callWave();
    } else {
      api.pump(1);
    }
  }
  if (rules.fromWave) {
    api.pump(240);
    for (const enemy of [...state.enemies]) {
      sim.applyAuxDamage(enemy, 1e6);
    }
    sim.enterHiddenGround();
    for (let guard = 0; !state.boss && guard < 6; guard += 1) {
      api.pump(1);
    }
  }
  if (!state.boss) {
    const ground = sim.groundOf(id);
    throw new Error(`${rules.label} never came: wave ${state.wave}, running ${state.running}, paused ${state.paused}, pick ${state.awaitingBuffPick}, muster ${sim.isMustering()}, ground ${ground ? `shut ${ground.shut}, in ${sim.inGround(ground, state.player.x, state.player.y)}` : "none"}, hidden ${state.hidden}, met ${state.metBosses}`);
  }
  // &hold=<seconds> leaves the page as it stands that far into the film, for a picture of the whole page.
  if (params.hold) {
    api.pump(Math.round(Number(params.hold) * 60));
    return;
  }
  const frames = Number(params.film || 0);
  const step = Number(params.step || 2);
  if (frames) {
    for (let i = 0; i < frames && bosses.filming; i += 1) {
      api.pump(step);
      api.capture("");
    }
    return;
  }
  bosses.skip();
  const seconds = Number(params.fight || 6);
  const every = Number(params.every || 1);
  const ground = state.boss.ground;
  for (let tick = 1; tick <= seconds * 60 && state.boss && state.running; tick += 1) {
    const { player } = state;
    player.health = player.maxHealth;
    if (params.walk !== "0") {
      const stage = sim.groundStage(ground);
      const [along, across] = [[1, 0], [0, 1], [-1, 0], [0, -1]][Math.floor(tick / 150) % 4];
      const x = player.x + ((stage.way.dx * along + stage.side.dx * across) * 3) / 60;
      const y = player.y + ((stage.way.dy * along + stage.side.dy * across) * 3) / 60;
      if (sim.canOccupyPoint(x, y, 0.2)) {
        player.x = x;
        player.y = y;
      }
    }
    const body = state.enemies.find((enemy) => enemy.boss);
    if (body) {
      player.angle = Math.atan2(body.y - player.y, body.x - player.x);
      if (params.fire !== "0") {
        sim.fireActiveWeapon();
      }
    }
    api.pump(1);
    if (tick % Math.round(every * 60) === 0) {
      api.capture(`${(tick / 60).toFixed(1)} s`);
    }
  }
};
