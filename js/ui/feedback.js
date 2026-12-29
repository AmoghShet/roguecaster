(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp } = RC.core.math;
  const { DAMAGE_NUMBER_COLORS, VIEW_HEIGHT } = RC.data.constants;

  const MAX_NUMBERS = 24;
  const MAX_INDICATORS = 8;
  // The band that points at a blow, by the blow's weight from 0 (a graze) to 1 (the heaviest):
  // how long it lasts, how strong it is at its height, and how far in from the edge it stands,
  // each from its lightest to its heaviest. It is at its height `rise` seconds after the blow,
  // stays there for `hold` of its life, and goes.
  const INDICATOR = { life: [0.45, 1.2], peak: [0.6, 1.1], depth: [0.7, 1.5], rise: 0.05, hold: 0.5 };
  const mix = (range, k) => range[0] + (range[1] - range[0]) * k;
  const NUMBER_HEIGHT = 0.95;
  const EDGES = ["top", "bottom", "left", "right"];
  // A mark comes up at once and goes down over a moment, so it does not flicker as a hostile
  // crosses a line. Per second.
  const MARK_FADE = 3.5;

  // Screen-space combat feedback over the view: damage numbers, hit confirm, damage direction.
  function createFeedback() {
    const { requireElement, createWriter, trackStage, V1_PIXEL_EM } = RC.ui.dom;
    const stage = trackStage();
    const root = requireElement("feedback");
    const crosshair = requireElement("crosshair");
    crosshair.innerHTML = `<i class="tick n"></i><i class="tick e"></i><i class="tick s"></i><i class="tick w"></i><i class="pip"></i>`;
    const write = createWriter();
    const strength = { top: 0, bottom: 0, left: 0, right: 0 };
    const depth = { top: 1, bottom: 1, left: 1, right: 1 };
    const numbers = [];
    const indicators = [];
    const projected = [0, 0, 0];
    const aim = { across: 0, up: 0, known: true };
    // Where the tick of the last hit is drawn, or null for the aim.
    let confirmAt = null;
    let confirmTimer = 0;
    let confirmLife = 0.12;

    function element(className) {
      const node = document.createElement("div");
      node.className = className;
      root.append(node);
      return node;
    }
    const edges = Object.fromEntries(EDGES.map((side) => [side, element(`damage-edge ${side}`)]));
    const marks = EDGES.map((side) => ({ side, node: element(`edge-mark ${side}`), shown: 0 }));
    const confirm = element("hit-confirm");
    confirm.innerHTML = "<i></i><i></i><i></i><i></i>";
    const numberLayer = element("damage-numbers");

    function removeNumber(index) {
      numbers[index].node.remove();
      numbers.splice(index, 1);
    }

    return {
      damageNumber(x, y, amount, options) {
        // What lands on one hostile in one moment is one number, its sum: a blast's pellets
        // used to stack as many as eight on a target.
        const same = numbers.find((number) => number.life === number.maxLife && number.x === x && number.y === y);
        if (same) {
          same.amount += amount;
          same.node.textContent = String(same.amount);
          if (options.kill) {
            same.node.className = "damage-number kill";
            same.node.style.color = DAMAGE_NUMBER_COLORS.kill;
          }
          return;
        }
        const shotgun = options.weaponId === "shotgun";
        const life = shotgun ? 0.48 : 0.52;
        const node = document.createElement("span");
        node.className = options.kill ? "damage-number kill" : "damage-number";
        node.textContent = String(amount);
        node.style.color = options.kill ? DAMAGE_NUMBER_COLORS.kill : options.color;
        numberLayer.append(node);
        numbers.push({
          x,
          y,
          amount,
          life,
          maxLife: life,
          rise: (shotgun ? 16 + Math.random() * 8 : 18 + Math.random() * 8) * V1_PIXEL_EM,
          drift: (Math.random() * 2 - 1) * (shotgun ? 0.12 : 0.08),
          node,
        });
        if (numbers.length > MAX_NUMBERS) {
          removeNumber(0);
        }
      },

      // at: [across, up] on the picture, -1 to 1, where the hit was; null for the aim itself.
      hitConfirm(kill, at) {
        confirmLife = kill ? 0.2 : 0.12;
        confirmTimer = confirmLife;
        confirmAt = at ? [at[0], at[1]] : null;
        confirm.classList.toggle("kill", kill);
      },

      // Where the aim is on the picture, -1 to 1 across and up: the middle of the frame's own
      // view, the cursor over the overhead one. aimAt(null) when there is nothing to aim by, and
      // then no hit is ticked.
      aimAt(across, up) {
        aim.known = across !== null;
        if (aim.known) {
          aim.across = across;
          aim.up = up;
        }
      },

      // weight: 0 for a graze to 1 for the heaviest blow there is.
      damageIndicator(worldAngle, weight) {
        const life = mix(INDICATOR.life, weight);
        indicators.push({ worldAngle, weight, life, span: life });
        if (indicators.length > MAX_INDICATORS) {
          indicators.shift();
        }
      },

      reset() {
        while (numbers.length) {
          removeNumber(0);
        }
        indicators.length = 0;
        confirmTimer = 0;
        for (const mark of marks) {
          mark.shown = 0;
        }
      },

      // view: { project(out, x, y, z) -> [ndcX, ndcY, w], playerAngle, spread, visible, marks }
      // marks: { level, urgent } for each side of the picture.
      update(dt, view) {
        const emPixels = stage.height / VIEW_HEIGHT / V1_PIXEL_EM;
        for (let i = numbers.length - 1; i >= 0; i -= 1) {
          const number = numbers[i];
          number.life -= dt;
          if (number.life <= 0) {
            removeNumber(i);
            continue;
          }
          const progress = 1 - number.life / number.maxLife;
          view.project(projected, number.x, NUMBER_HEIGHT, number.y);
          const style = number.node.style;
          if (projected[2] <= 0.05) {
            style.opacity = "0";
            continue;
          }
          const scale = clamp(2.4 / projected[2], 0.7, 1.35);
          const x = (projected[0] * 0.5 + 0.5) * stage.width + number.drift * 8 * scale * emPixels;
          const y = (0.5 - projected[1] * 0.5) * stage.height - number.rise * progress * emPixels;
          style.opacity = clamp(1 - progress * 0.92, 0, 1).toFixed(2);
          style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        }

        for (const side of EDGES) {
          strength[side] = 0;
          depth[side] = INDICATOR.depth[0];
        }
        for (let i = indicators.length - 1; i >= 0; i -= 1) {
          const indicator = indicators[i];
          indicator.life -= dt;
          if (indicator.life <= 0) {
            indicators.splice(i, 1);
            continue;
          }
          const age = indicator.span - indicator.life;
          const held = indicator.span * INDICATOR.hold;
          const going = clamp((age - held) / (indicator.span - held), 0, 1);
          const pulse = Math.min(1, age / INDICATOR.rise) * (1 - going * going * (3 - 2 * going)) * mix(INDICATOR.peak, indicator.weight);
          const relative = indicator.worldAngle - view.playerAngle;
          const ahead = Math.cos(relative);
          const side = Math.sin(relative);
          const reach = { top: ahead, bottom: -ahead, right: side, left: -side };
          for (const edge of EDGES) {
            strength[edge] = Math.max(strength[edge], pulse * reach[edge]);
            if (reach[edge] > 0.2) {
              depth[edge] = Math.max(depth[edge], mix(INDICATOR.depth, indicator.weight));
            }
          }
        }
        for (const side of EDGES) {
          write.style(edges[side], "opacity", clamp(strength[side], 0, 1).toFixed(2));
          write.variable(edges[side], "--depth", depth[side].toFixed(2));
        }

        for (const mark of marks) {
          const { level, urgent } = view.marks[mark.side];
          mark.shown = Math.max(level, mark.shown - dt * MARK_FADE);
          write.style(mark.node, "opacity", (view.visible ? mark.shown : 0).toFixed(2));
          write.flag(mark.node, "urgent", urgent);
        }

        confirmTimer = Math.max(0, confirmTimer - dt * 1.8);
        const [across, up] = confirmAt || [aim.across, aim.up];
        write.style(confirm, "left", `${((across * 0.5 + 0.5) * 100).toFixed(2)}%`);
        write.style(confirm, "top", `${((0.5 - up * 0.5) * 100).toFixed(2)}%`);
        write.variable(confirm, "--k", (confirmAt || aim.known ? confirmTimer / confirmLife : 0).toFixed(2));
        write.variable(crosshair, "--spread", clamp(view.spread, 0, 1.2).toFixed(2));
        write.style(crosshair, "visibility", view.visible ? "visible" : "hidden");
      },
    };
  }

  RC.ui.createFeedback = createFeedback;
})();
