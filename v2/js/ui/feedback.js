(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp } = RC.core.math;
  const { DAMAGE_NUMBER_COLORS } = RC.data.constants;

  const MAX_NUMBERS = 24;
  const MAX_INDICATORS = 8;
  const INDICATOR_LIFE = 0.68;
  const NUMBER_HEIGHT = 0.95;
  // v1 measured rise in pixels on a 540-line view; the stage font is 2.6% of its height.
  const PX_TO_EM = 1 / (540 * 0.026);

  // Screen-space combat feedback over the view: damage numbers, hit confirm, damage direction.
  function createFeedback() {
    const { requireElement } = RC.ui.dom;
    const root = requireElement("feedback");
    const crosshair = requireElement("crosshair");
    const numbers = [];
    const indicators = [];
    const projected = [0, 0, 0];
    let confirmTimer = 0;
    let confirmLife = 0.12;

    function element(className) {
      const node = document.createElement("div");
      node.className = className;
      root.append(node);
      return node;
    }
    const edges = {
      top: element("damage-edge top"),
      bottom: element("damage-edge bottom"),
      left: element("damage-edge left"),
      right: element("damage-edge right"),
    };
    const confirm = element("hit-confirm");
    const numberLayer = element("damage-numbers");

    function removeNumber(index) {
      numbers[index].node.remove();
      numbers.splice(index, 1);
    }

    return {
      damageNumber(x, y, amount, options) {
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
          life,
          maxLife: life,
          rise: (shotgun ? 16 + Math.random() * 8 : 18 + Math.random() * 8) * PX_TO_EM,
          drift: (Math.random() * 2 - 1) * (shotgun ? 0.12 : 0.08),
          node,
        });
        if (numbers.length > MAX_NUMBERS) {
          removeNumber(0);
        }
      },

      hitConfirm(kill) {
        confirmLife = kill ? 0.2 : 0.12;
        confirmTimer = confirmLife;
        confirm.classList.toggle("kill", kill);
      },

      damageIndicator(worldAngle) {
        indicators.push({ worldAngle, life: INDICATOR_LIFE });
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
      },

      // view: { project(out, x, y, z) -> [ndcX, ndcY, w], playerAngle, spread, visible }
      update(dt, view) {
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
          style.opacity = String(clamp(1 - progress * 0.92, 0, 1));
          style.left = `${(projected[0] * 0.5 + 0.5) * 100}%`;
          style.top = `${(0.5 - projected[1] * 0.5) * 100}%`;
          style.transform =
            `translate(-50%, -50%) translate(${number.drift * 8 * scale}em, ${-number.rise * progress}em) scale(${scale})`;
        }

        const strength = { top: 0, bottom: 0, left: 0, right: 0 };
        for (let i = indicators.length - 1; i >= 0; i -= 1) {
          const indicator = indicators[i];
          indicator.life -= dt;
          if (indicator.life <= 0) {
            indicators.splice(i, 1);
            continue;
          }
          const pulse = Math.sin((1 - indicator.life / INDICATOR_LIFE) * Math.PI) * 1.08;
          const relative = indicator.worldAngle - view.playerAngle;
          const ahead = Math.cos(relative);
          const side = Math.sin(relative);
          strength.top = Math.max(strength.top, pulse * ahead);
          strength.bottom = Math.max(strength.bottom, pulse * -ahead);
          strength.right = Math.max(strength.right, pulse * side);
          strength.left = Math.max(strength.left, pulse * -side);
        }
        for (const side of Object.keys(edges)) {
          edges[side].style.opacity = String(clamp(strength[side], 0, 1));
        }

        confirmTimer = Math.max(0, confirmTimer - dt * 1.8);
        confirm.style.opacity = String(confirmTimer / confirmLife);
        crosshair.style.transform = `translate(-50%, -50%) scale(${1 + clamp(view.spread, 0, 1.2)})`;
        crosshair.style.visibility = view.visible ? "visible" : "hidden";
      },
    };
  }

  RC.ui.createFeedback = createFeedback;
})();
