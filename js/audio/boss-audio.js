(function () {
  "use strict";
  const RC = globalThis.RC;
  const { films, fight } = RC.data.bossCues;
  const { RISER_RULES } = RC.data.bosses;

  // A film's cue is set off this many seconds before it is due, and held back by what is left:
  // it then falls on the film's clock, however long the frames are.
  const AHEAD = 0.1;

  // Sets off the bosses' sounds (data/boss-sounds.js): a film's cues on the film's own clock
  // (render/bosses.js), and a fight's as the sim says what happened. Each is played the way the
  // sim plays any sound, so it is mixed and placed as every other is (js/audio/audio.js).
  //
  // The music is paused for as long as a film plays: the films were cut with none. Nothing
  // started here can be stopped from here, so a film that is skipped leaves what was sounding
  // to run out: no sample is longer than four seconds, and only the beds are longer than two.
  function createBossAudio(sim) {
    // The cues of the film that is playing, and how many of them have been set off.
    let cues = null;
    let done = 0;

    // The sounds of something that happened in a fight, at `place` if it has one. pace: the
    // seconds a cue written for one second is to take.
    function sound(event, place = null, pace = 1) {
      for (const cue of fight[event]) {
        sim.playSfx(cue.sound, { playbackRate: cue.rate / pace, volumeScale: cue.volume, delay: cue.at * pace }, place);
      }
    }

    sim.on("filmBegan", ({ id, from, to }) => {
      if (!films[id]) {
        throw new Error(`The film "${id}" has no sound.`);
      }
      cues = films[id];
      // A cut that begins part of the way in: what came before it is not heard.
      done = cues.findIndex((cue) => cue.at >= from);
      if (done < 0 || cues[cues.length - 1].at > to) {
        throw new Error(`The sound of the film "${id}" does not fit its cut, ${from} to ${to}.`);
      }
      sim.emit("music", { action: "pause" });
    });
    sim.on("filmClock", ({ time }) => {
      while (done < cues.length && cues[done].at <= time + AHEAD) {
        const cue = cues[done];
        sim.playSfx(cue.sound, { playbackRate: cue.rate, volumeScale: cue.volume, delay: Math.max(0, cue.at - time) });
        done += 1;
      }
    });
    sim.on("filmEnded", () => {
      cues = null;
      // Ended while the game is paused, the music is left to the pause to bring back.
      if (!sim.state.paused) {
        sim.emit("music", { action: "resume" });
      }
    });
    // A run left in the middle of a film: the film is dropped without ending.
    sim.on("runReset", () => {
      cues = null;
    });

    sim.on("riserCrack", (place) => {
      // The crack is shorter once the Riser is quick (sim/bosses/riser.js), and its sound with it.
      const { health, maxHealth } = sim.state.boss;
      sound("riserCrack", place, RISER_RULES.crack * (health / maxHealth < RISER_RULES.quickBelow ? RISER_RULES.quick : 1));
    });
    // Every other event of a fight is heard where it happened, if it happened in one place.
    for (const event of Object.keys(fight).filter((each) => !["riserCrack", "bossShrugged", "bossKilled"].includes(each))) {
      sim.on(event, (what) => sound(event, "x" in what ? what : null));
    }
    sim.on("bossShrugged", ({ body }) => sound("bossShrugged", body));
    sim.on("bossKilled", () => sound("bossKilled"));
  }

  RC.audio.createBossAudio = createBossAudio;
})();
