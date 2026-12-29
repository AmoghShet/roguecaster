"use strict";

// The player's settings: the store (js/core/settings.js) and its table (js/data/v3.js), turn
// sensitivity in the sim, and the music switch that saves from before the Settings page carry.
// Run: node tests/settings.test.js   (no dependencies; exits non-zero on any failure)

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { SETTINGS, SETTINGS_KEY, SETTINGS_COPY, V3_SAVE_KEY } = RC.data.v3;
const { TUNING } = RC.data.constants;
const { normalizeAngle } = RC.core.math;

const near = (a, b) => Math.abs(a - b) < 1e-9;
const throws = (action) => {
  try {
    action();
  } catch {
    return true;
  }
  return false;
};

// 1. The store
{
  const storage = createStorage();
  const settings = RC.core.createSettings(storage, SETTINGS_KEY, SETTINGS);
  check("the seven settings the page shows, in its order", SETTINGS.filter(({ hidden }) => !hidden).map(({ id }) => id).join() === "master,music,sounds,turn,fov,shake,flashes");
  check("a new device has the game as it was", near(settings.value("master"), 1) && near(settings.value("music"), 1) && near(settings.value("sounds"), 1) && near(settings.value("turn"), 1) && near(settings.value("shake"), 1) && near(settings.value("flashes"), 1));
  check("every setting starts on a whole step", SETTINGS.every(({ min, max, steps, initial }) => near(((initial - min) / (max - min)) * steps, Math.round(((initial - min) / (max - min)) * steps))));
  check("nothing is written until something changes", storage.getItem(SETTINGS_KEY) === null);

  const heard = [];
  settings.onChange((id) => heard.push(id));
  check("a step down the Music bar is 5%", settings.nudge("music", -1) === true && near(settings.value("music"), 0.95) && settings.position("music") === 19, String(settings.value("music")));
  check("and is told", heard.join() === "music");
  check("and is kept on the device", near(RC.core.createSettings(storage, SETTINGS_KEY, SETTINGS).value("music"), 0.95));
  check("a bar stops at its top", settings.place("music", 20) === true && settings.nudge("music", 1) === false && settings.position("music") === 20);
  check("and at its bottom", settings.place("music", 0) === true && settings.nudge("music", -1) === false && near(settings.value("music"), 0));
  const told = heard.length;
  check("placing a bar where it is changes nothing and tells no one", settings.place("music", 0) === false && heard.length === told);

  check("the view starts at 75 degrees across", near(settings.value("fov"), 75) && SETTINGS_COPY.degrees(settings.value("fov")) === "75\u00B0");
  check("and runs from 60 to 90 in fives", [0, 1, 6].map((position) => (settings.place("fov", position), settings.value("fov"))).join() === "60,65,90");
  settings.restore("fov");
  check("turn sensitivity runs from 0.5 to 2.5 in tenths", [0, 5, 6, 20].map((position) => (settings.place("turn", position), settings.value("turn").toFixed(1))).join() === "0.5,1.0,1.1,2.5");
  settings.place("master", 3);
  SETTINGS.forEach(({ id }) => settings.restore(id));
  check("each can be put back where it started", SETTINGS.every(({ id, initial }) => near(settings.value(id), initial)));
  check("and that is kept", SETTINGS.every(({ id, initial }) => near(RC.core.createSettings(storage, SETTINGS_KEY, SETTINGS).value(id), initial)));

  check("an unknown setting is an error", throws(() => settings.value("brightness")) && throws(() => settings.place("brightness", 1)));
  check("so is a step that is not whole, or off the bar", throws(() => settings.place("music", 2.5)) && throws(() => settings.place("music", 21)) && throws(() => settings.place("music", -1)));
  const bad = createStorage();
  bad.setItem(SETTINGS_KEY, JSON.stringify({ music: 40 }));
  check("a stored step off the bar stops the game at load", throws(() => RC.core.createSettings(bad, SETTINGS_KEY, SETTINGS)));
  bad.setItem(SETTINGS_KEY, JSON.stringify({ brightness: 3 }));
  check("and so does a stored setting the game does not have", throws(() => RC.core.createSettings(bad, SETTINGS_KEY, SETTINGS)));

  check("a volume reads as a percentage", SETTINGS_COPY.percent(0.55) === "55%" && SETTINGS_COPY.percent(1) === "100%" && SETTINGS_COPY.percent(0) === "0%");
  check("sensitivity reads as a multiple", SETTINGS_COPY.times(1) === "1.0×" && SETTINGS_COPY.times(2.5) === "2.5×");
}

// 2. Turn sensitivity: one number in the sim scales every turn made by hand
{
  const sim = RC.sim.createSim({ seed: 5, storage: createStorage() });
  sim.v3.castIn = 0;
  sim.beginRun();
  const { state } = sim;
  const turnOf = (action) => {
    const from = state.player.angle;
    action();
    return normalizeAngle(state.player.angle - from);
  };
  const drag = () => {
    state.mouseDelta = 100;
    sim.applyMouseTurn();
  };
  const key = () => {
    state.keys.add("KeyE");
    sim.updatePlayer(0.1);
    state.keys.delete("KeyE");
  };
  check("at 1.0 a mouse or thumb turns as far as it always has", sim.turnScale === 1 && near(turnOf(drag), 100 * TUNING.player.mouseTurnRate));
  check("and so does a turn key", near(turnOf(key), 0.1 * TUNING.player.keyTurnRate));
  state.mouseDelta = 40;
  check("a turn still pending is reported in radians", near(sim.pendingTurn(), 40 * TUNING.player.mouseTurnRate));
  state.mouseDelta = 0;
  sim.turnScale = 2;
  check("at 2.0 the mouse turns twice as far", near(turnOf(drag), 200 * TUNING.player.mouseTurnRate));
  check("and the keys twice as fast", near(turnOf(key), 0.2 * TUNING.player.keyTurnRate));
  sim.turnScale = 0.5;
  state.mouseDelta = 100;
  check("at 0.5 a step turns half as far as the same input at 1.0", near(turnOf(() => sim.updatePlayer(0)), 50 * TUNING.player.mouseTurnRate));
}

// 3. The music switch a save from before the Settings page may carry
{
  const storage = createStorage();
  const first = RC.sim.createSim({ seed: 9, storage });
  first.saveV3();
  check("a save without the old switch has nothing to carry", first.takeOldMusicSwitch() === false);
  storage.setItem(V3_SAVE_KEY, JSON.stringify({ ...JSON.parse(storage.getItem(V3_SAVE_KEY)), musicOff: true }));
  const second = RC.sim.createSim({ seed: 9, storage });
  check("a save with its music switched off says so", second.takeOldMusicSwitch() === true);
  check("once", second.takeOldMusicSwitch() === false);
  check("and the switch is gone from the save", !("musicOff" in JSON.parse(storage.getItem(V3_SAVE_KEY))) && RC.sim.createSim({ seed: 9, storage }).takeOldMusicSwitch() === false);
  check("the rest of that save is as it was", JSON.stringify(second.v3.save) === JSON.stringify(first.v3.save));
}

report("settings");
