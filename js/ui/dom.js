(function () {
  "use strict";
  const RC = globalThis.RC;

  function requireElement(id) {
    const node = document.getElementById(id);
    if (!node) {
      throw new Error(`Interface element #${id} is missing.`);
    }
    return node;
  }

  const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

  function escapeHtml(value) {
    return String(value).replace(/[&<>"]/g, (character) => HTML_ESCAPES[character]);
  }

  // Restarts a CSS animation that is keyed on a class.
  function replay(node, className) {
    node.classList.remove(className);
    void node.offsetWidth;
    node.classList.add(className);
  }

  // A line that shows for a stretch of game time, then plays its leaving animation and goes.
  function timedNote(node, leaveTime) {
    let timer = 0;
    return {
      show(duration) {
        node.classList.remove("hidden", "leaving");
        replay(node, "entering");
        timer = duration;
      },
      tick(dt) {
        if (timer <= 0) {
          return;
        }
        const wasLeaving = timer <= leaveTime;
        timer -= dt;
        if (timer <= 0) {
          node.classList.add("hidden");
        } else if (timer <= leaveTime && !wasLeaving) {
          node.classList.add("leaving");
        }
      },
      clear() {
        timer = 0;
        node.classList.add("hidden");
      },
      get showing() {
        return timer > 0;
      },
    };
  }

  // One of the interface's named durations, in milliseconds, as the stylesheet has it (:root,
  // --move-<name>): the code that times something the stylesheet also moves reads it from there.
  function motionMs(name) {
    const value = getComputedStyle(document.documentElement).getPropertyValue(`--move-${name}`);
    const seconds = /^\s*([\d.]+)s\b/.exec(value);
    if (!seconds) {
      throw new Error(`The stylesheet names no duration --move-${name}.`);
    }
    return Number(seconds[1]) * 1000;
  }

  // Per-node write cache: a frame-rate caller only touches the DOM when a value changed.
  function createWriter() {
    const written = new Map();
    function changed(node, key, value) {
      let record = written.get(node);
      if (!record) {
        record = {};
        written.set(node, record);
      }
      if (record[key] === value) {
        return false;
      }
      record[key] = value;
      return true;
    }
    return {
      changed,
      text(node, value) {
        const text = String(value);
        if (changed(node, "text", text)) {
          node.textContent = text;
        }
      },
      html(node, html) {
        if (changed(node, "html", html)) {
          node.innerHTML = html;
        }
      },
      variable(node, name, value) {
        if (changed(node, name, value)) {
          node.style.setProperty(name, value);
        }
      },
      style(node, property, value) {
        if (changed(node, property, value)) {
          node.style[property] = value;
        }
      },
      flag(node, className, on) {
        if (changed(node, `.${className}`, on)) {
          node.classList.toggle(className, on);
        }
      },
      attribute(node, name, value) {
        if (changed(node, `@${name}`, value)) {
          node.setAttribute(name, value);
        }
      },
    };
  }

  // The stage's size in CSS pixels, kept current without a layout read every frame. Its height
  // sets the scale of everything on it; its width only says how far the view reaches sideways.
  let stageSize = null;
  function trackStage() {
    if (!stageSize) {
      const stage = requireElement("stage");
      const size = { width: stage.clientWidth, height: stage.clientHeight };
      new ResizeObserver(() => {
        size.width = stage.clientWidth;
        size.height = stage.clientHeight;
      }).observe(stage);
      stageSize = size;
    }
    return stageSize;
  }

  // One pixel of v1's 960x540 view in stage em; 0.026 is the .stage font-size ratio in main.css.
  const V1_PIXEL_EM = 1 / (RC.data.constants.VIEW_HEIGHT * 0.026);

  RC.ui.dom = { requireElement, escapeHtml, replay, timedNote, motionMs, createWriter, trackStage, V1_PIXEL_EM };
})();
