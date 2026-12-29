(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp, smoothstep, mat4 } = RC.core.math;
  const { createRigInstance, updateRig, emitRig } = RC.render.rig;
  const { SHAPES } = RC.render.primitives;
  const { scaled } = RC.render.draw;
  const { createStyle, createAnim, modelOf } = RC.render.actors;
  const { createWeaponStyle } = RC.render.viewmodel;
  const { getChassis } = RC.data.v3;

  const DEPTH = 1.4;
  const FILL = 0.7;
  // How far a model on show swings either side of facing the lens, and how fast, in radians and
  // radians a second of its clock: a weapon a little, a hostile or a boss far enough to show its
  // sides and most of its back.
  const SWING = { weapon: [0.85, 0.45], body: [2.1, 0.26] };
  const FRAME = [0.1, 0.095, 0.115];
  const STEEL = [0.36, 0.35, 0.38];
  const KEY_LIGHT = [1.15, 1.0, 0.88];
  const ATTACK_KIND = { skulker: "lunge", seeder: "seed" };
  // The enemy loop: walk, settle, wind up, strike, recover, rest.
  const WALK = 2.8;
  const SETTLE = 0.35;
  const WINDUP = 0.8;
  const RECOVER = 0.55;
  const REST = 2.5;
  // Weapon rigs are built in the player's view space: where each one's middle is, and how long it is.
  const WEAPON_FIT = {
    rifle: { center: [0.115, -0.13, -0.415], length: 0.62 },
    shotgun: { center: [0.118, -0.134, -0.41], length: 0.62 },
    lance: { center: [0.116, -0.12, -0.44], length: 0.74 },
    mortar: { center: [0.12, -0.13, -0.36], length: 0.6 },
    katana: { center: [0.04, 0.05, -0.375], length: 0.8 },
  };
  const WEAPON_CYCLE = 2.6;
  const LANCE_WIND = RC.data.v3.ARMAMENTS.lance.windUp;

  // The Archive's turntable: one live model drawn through the weapon lens, in front of everything,
  // where the interface has cut a window for it.
  // `portraitOf(id)` gives what a boss shows (render/bosses.js).
  function createShowcase(renderer, portraitOf) {
    const halfHeight = DEPTH * Math.tan(renderer.lens.viewmodelFov / 2);
    const root = mat4.create();
    const matrix = mat4.create();
    const point = new Float32Array(3);
    let subject = null;

    function createEnemy(id) {
      const model = modelOf(id);
      const archetype = getChassis(id);
      const style = createStyle(model, archetype.color, null, {});
      const anim = createAnim();
      anim.kind = ATTACK_KIND[id] || "standard";
      return { kind: "enemy", model, archetype, style, anim, instance: createRigInstance(model.rig), clock: 0, glow: style.colors.glow };
    }

    function createBoss(id) {
      const hex = getChassis(id).color;
      const glow = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
      return { kind: "boss", portrait: portraitOf(id), clock: 0, glow };
    }

    function createWeapon(id) {
      const model = RC.render.rigs[id];
      const fit = WEAPON_FIT[id];
      if (!model || !fit) {
        throw new Error(`No showcase for weapon "${id}".`);
      }
      const style = createWeaponStyle(id, {});
      const anim = {
        time: 0, breath: 0, bobPhase: 0, bobAmount: 0, swayX: 0, swayY: 0, kick: 0, climb: 0, twist: 0, lower: 0, stow: 0, pump: 0, wind: 0, spent: 0, cycled: 1, cut: null,
      };
      return { kind: "weapon", id, model, fit, style, anim, instance: createRigInstance(model.rig), clock: 0, glow: style.colors.glow };
    }

    function set(request) {
      if (!request) {
        subject = null;
        return;
      }
      if (!subject || subject.kind !== request.kind || subject.id !== request.id) {
        subject = { enemy: createEnemy, boss: createBoss, weapon: createWeapon }[request.kind](request.id);
        subject.id = request.id;
      }
      subject.request = request;
    }

    function animateEnemy(dt) {
      const { model, anim, archetype, style } = subject;
      const period = WALK + SETTLE + WINDUP + model.strikeTime + RECOVER + REST;
      const t = subject.clock % period;
      const windupAt = WALK + SETTLE;
      const strikeAt = windupAt + WINDUP;
      const recoverAt = strikeAt + model.strikeTime;
      anim.time = subject.clock;
      anim.walk = Math.min(clamp(t / 0.3, 0, 1), clamp(1 - (t - WALK) / SETTLE, 0, 1));
      anim.gait += dt * anim.walk * Math.PI * ((archetype.speed * (RC.data.v3.TUNE.pace[subject.id] ?? 1)) / model.stride) * 0.5;
      anim.brace = smoothstep(1.2, 1.6, t) * (1 - smoothstep(WALK - 0.4, WALK, t));
      anim.links = 2;
      if (t < windupAt) {
        anim.raise = 0;
        anim.strike = 0;
      } else if (t < strikeAt) {
        anim.raise = smoothstep(0, 1, (t - windupAt) / WINDUP);
        anim.strike = 0;
      } else if (t < recoverAt) {
        const k = (t - strikeAt) / model.strikeTime;
        anim.raise = 1 - k * k;
        anim.strike = 1 - (1 - k) * (1 - k);
      } else {
        anim.raise = 0;
        anim.strike = 1 - smoothstep(0, 1, clamp((t - recoverAt) / RECOVER, 0, 1));
      }
      model.animate(subject.instance, anim, style.channels);
    }

    function animateWeapon() {
      const { model, anim, style, id } = subject;
      const t = subject.clock % WEAPON_CYCLE;
      const shot = Math.exp(-t * 9);
      anim.time = subject.clock;
      anim.breath = Math.sin(subject.clock * 1.7 * model.rest[0]) * model.rest[1];
      anim.kick = shot * 0.03;
      anim.climb = shot * 0.1;
      anim.pump = id === "shotgun" ? Math.sin(clamp((t - 0.35) / 0.5, 0, 1) * Math.PI) : 0;
      // The lance winds up over the end of the cycle, so the shot at its start lets the charge go.
      anim.wind = id === "lance" ? Math.max(clamp((t - (WEAPON_CYCLE - LANCE_WIND)) / LANCE_WIND, 0, 1), Math.exp(-t * 9)) : 0;
      style.channels.wind = 0.05 + anim.wind * anim.wind * 1.6;
      anim.cycled = clamp(t / 1.2, 0, 1);
      style.channels.heat = Math.exp(-t * 2.2) * 1.2;
      style.channels.charge = clamp(t / 0.8, 0.15, 1);
      model.animate(subject.instance, anim);
    }

    function pedestal(y, radius, turn) {
      mat4.translate(matrix, renderer.cameraWorld, subject.x, y - 0.012, -DEPTH);
      mat4.rotateY(matrix, matrix, turn);
      mat4.scale(matrix, matrix, radius * 2, 0.024, radius * 2);
      renderer.viewBatch.add(SHAPES.hex, matrix, FRAME, 0, 0, 0.2, 0);
      mat4.translate(matrix, renderer.cameraWorld, subject.x, y + 0.002, -DEPTH);
      mat4.rotateY(matrix, matrix, turn);
      mat4.scale(matrix, matrix, radius * 1.7, 0.006, radius * 1.7);
      renderer.viewBatch.add(SHAPES.hex, matrix, STEEL, 0, 0, 0.2, 0);
      mat4.translate(matrix, renderer.cameraWorld, subject.x, y + 0.006, -DEPTH);
      mat4.rotateY(matrix, matrix, -turn * 2);
      mat4.scale(matrix, matrix, radius * 1.2, 0.004, radius * 1.2);
      renderer.viewBatch.add(SHAPES.hex, matrix, scaled(subject.glow, 0.5), 0.12, 0, 0, 0);
    }

    function light(x, y, z, color, radius) {
      mat4.transformPoint(point, renderer.cameraWorld, subject.x + x, subject.y + y, -DEPTH + z);
      renderer.addLight(point[0], point[1], point[2], color, radius);
    }

    return {
      set,

      get active() {
        return subject !== null;
      },

      // Call after the camera is set for the frame.
      draw(dt) {
        subject.clock += dt;
        // Placed here, not when asked for: the lens can change shape between the two.
        const { anchor, height } = subject.request;
        subject.x = (anchor.x * 2 - 1) * halfHeight * renderer.lens.aspect;
        subject.y = (1 - anchor.y * 2) * halfHeight;
        subject.span = height * 2 * halfHeight * FILL;
        const [most, rate] = SWING[subject.kind === "weapon" ? "weapon" : "body"];
        const turn = renderer.look.still ? 0 : Math.sin(subject.clock * rate) * most;
        const base = subject.y - subject.span / 2;
        let scale;
        if (subject.kind === "enemy") {
          animateEnemy(dt);
          scale = subject.span / subject.model.height;
          // Rig +X (its front) turned to face the lens.
          mat4.translate(root, renderer.cameraWorld, subject.x, base, -DEPTH);
          mat4.rotateY(root, root, -Math.PI / 2 + turn);
          mat4.scale(root, root, scale, scale, scale);
          pedestal(base, subject.model.shadow * scale * 1.5, turn);
        } else if (subject.kind === "boss") {
          const { portrait } = subject;
          portrait.pose(subject.clock);
          scale = subject.span / portrait.height;
          mat4.translate(root, renderer.cameraWorld, subject.x, base, -DEPTH);
          mat4.rotateY(root, root, -Math.PI / 2 + turn);
          mat4.scale(root, root, scale, scale, scale);
          pedestal(base, portrait.shadow * scale * 1.5, turn);
          for (const [instance, style] of portrait.pieces) {
            updateRig(instance, root);
            emitRig(instance, renderer.viewBatch, style);
          }
        } else {
          animateWeapon();
          const { center, length } = subject.fit;
          scale = (subject.span * 1.6) / length;
          // Left flank to the lens, muzzle to the left, turning about its middle.
          mat4.translate(root, renderer.cameraWorld, subject.x, subject.y + Math.sin(subject.clock * 1.3) * 0.006, -DEPTH);
          mat4.rotateY(root, root, Math.PI / 2 + turn);
          mat4.rotateX(root, root, 0.12);
          mat4.scale(root, root, scale, scale, scale);
          mat4.translate(root, root, -center[0], -center[1], -center[2]);
          pedestal(base, subject.span * 0.42, turn);
        }
        if (subject.kind !== "boss") {
          updateRig(subject.instance, root);
          emitRig(subject.instance, renderer.viewBatch, subject.style);
        }
        light(0.5, subject.span * 0.5, 0.75, KEY_LIGHT, 2.6);
        light(-0.55, subject.span * 0.2, -0.5, scaled(subject.glow, 0.7), 2.2);
      },
    };
  }

  RC.render.createShowcase = createShowcase;
})();
