(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp } = RC.core.math;

  // Draws a boss in its fight, and plays its film (BOSS_PLAN.md 5.5, 5.6). Each boss's model, its
  // film and how it is drawn fighting are in render/bosses/<id>.js, made with the stage kit
  // (render/stage.js) and set on the stage of that boss's own ground.
  //
  // A film is the one the owner approved: FILMS says which stretch of the film's own seconds
  // that cut kept. It comes up from black over FADE, cuts to black at its end, and the black is
  // held for BLACK before the fight is seen. It has a clock of its own, because the sim is held
  // for as long as it plays (sim.isFilmPlaying).
  const FILMS = {
    riser: { from: 0, to: 9.04 },
    blackheat: { from: 0, to: 8.8 },
    assay: { from: 0, to: 14.68 },
    die: { from: 0, to: 7.9 },
    mill: { from: 0, to: 19.78 },
    swarf: { from: 0, to: 9.7 },
    salamander: { from: 0.6, to: 8.68 },
  };
  const FADE = 0.8;
  const BLACK = 0.9;
  // The films were made with a softer glow than the game's own; these are put back when one ends.
  const FILM_LOOK = { emissiveBoost: 3.4, bloomStrength: 0.3 };
  const KEPT = ["emissiveBoost", "bloomStrength", "exposure", "vignette"];

  function createBosses(renderer, sim, eyeFov) {
    const kit = RC.render.createStage(renderer);
    const parts = {};
    const partOf = (id) => {
      if (!parts[id]) {
        if (!RC.render.bossParts[id]) {
          throw new Error(`The boss "${id}" has nothing to draw it.`);
        }
        parts[id] = RC.render.bossParts[id](kit);
      }
      return parts[id];
    };
    // film.id: the boss whose film is playing, or null. film.time: where it is, in its own seconds.
    const film = { id: null, time: 0, first: false, kept: null };

    function end() {
      const id = film.id;
      Object.assign(renderer.look, film.kept);
      film.id = null;
      // For what plays a film's sound (js/audio/boss-audio.js).
      sim.emit("filmEnded", { id });
      sim.finishFilm();
    }

    sim.on("bossFilm", ({ id, first }) => {
      if (!sim.v3.films) {
        return;
      }
      kit.set(sim.groundStage(sim.state.boss.ground));
      film.id = id;
      film.time = FILMS[id].from;
      film.first = first;
      film.kept = Object.fromEntries(KEPT.map((key) => [key, renderer.look[key]]));
      Object.assign(renderer.look, FILM_LOOK);
      sim.emit("filmBegan", { id, from: FILMS[id].from, to: FILMS[id].to });
    });
    sim.on("runReset", () => {
      if (film.id) {
        Object.assign(renderer.look, film.kept);
        film.id = null;
      }
    });

    const api = {
      kit,
      partOf,
      get filming() {
        return film.id !== null;
      },
      get film() {
        return film;
      },
      // How black the picture is, 0 to 1.
      get black() {
        if (!film.id) {
          return 0;
        }
        const { from, to } = FILMS[film.id];
        return film.time >= to ? 1 : 1 - clamp((film.time - from) / FADE, 0, 1);
      },
      // Whether the film may be skipped: not the first time a save sees it.
      get skippable() {
        return film.id !== null && !film.first;
      },
      skip() {
        if (film.id) {
          end();
        }
      },
      // Called every frame before the camera is chosen.
      update(frameDt) {
        if (!film.id) {
          return;
        }
        film.time += frameDt;
        if (film.time >= FILMS[film.id].to + BLACK) {
          end();
          return;
        }
        // `time` is the film's own; `since` is seconds since its cut began.
        sim.emit("filmClock", { id: film.id, time: film.time, since: film.time - FILMS[film.id].from, cut: film.time >= FILMS[film.id].to });
      },
      // The film's own lens, in place of the frame's.
      aim() {
        const { wander } = kit;
        const time = Math.min(film.time, FILMS[film.id].to);
        const shot = partOf(film.id).film.shot(time);
        const eye = kit.W(shot.eye[0], shot.eye[2]);
        let yaw = kit.stage.facing + (shot.yaw || 0);
        let pitch = shot.pitch || 0;
        if (shot.at) {
          const to = kit.W(shot.at[0], shot.at[2]);
          yaw = Math.atan2(to.y - eye.y, to.x - eye.x);
          pitch = Math.atan2(shot.at[1] - shot.eye[1], Math.hypot(to.x - eye.x, to.y - eye.y));
        }
        const held = shot.hand || 0;
        renderer.setLens(eyeFov * (shot.lens || 1));
        renderer.setCamera({
          x: eye.x,
          y: shot.eye[1] + 0.006 * held * wander(time, 4.1),
          z: eye.y,
          yaw: yaw + 0.006 * held * wander(time, 1),
          pitch: pitch + 0.004 * held * wander(time, 2.3),
          roll: (shot.roll || 0) + 0.003 * held * wander(time, 5.7),
        });
      },
      // What the Archive shows of a boss (render/showcase.js): { height, shadow, pieces, pose }.
      portrait(id) {
        const { portrait } = partOf(id);
        if (!portrait) {
          throw new Error(`The boss "${id}" has no portrait.`);
        }
        return portrait;
      },
      // Called every frame once the scene has set its own look: the film's picture, or the boss
      // as it fights.
      draw(dt, time) {
        if (film.id) {
          const part = partOf(film.id);
          const at = Math.min(film.time, FILMS[film.id].to);
          part.film.cast?.(at);
          part.film.draw(at);
          return;
        }
        const { boss } = sim.state;
        if (boss && sim.state.running) {
          kit.set(sim.groundStage(boss.ground));
          partOf(boss.id).fight(sim, boss, time, dt);
        }
      },
    };
    return api;
  }

  RC.render.createBosses = createBosses;
})();
