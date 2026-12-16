(function () {
  "use strict";
  const RC = globalThis.RC;

  // The player's settings, kept on the device beside the save. definitions: [{ id, min, max,
  // steps, initial }]. What is kept is each setting's position: a whole number of steps up its
  // bar, since a bar has no in-between to show.
  function createSettings(storage, key, definitions) {
    const byId = new Map(definitions.map((definition) => [definition.id, definition]));
    const listeners = [];
    const positions = {};

    function define(id) {
      const definition = byId.get(id);
      if (!definition) {
        throw new Error(`Unknown setting "${id}".`);
      }
      return definition;
    }

    function initialPosition(definition) {
      return Math.round(((definition.initial - definition.min) / (definition.max - definition.min)) * definition.steps);
    }

    function check(id, position) {
      const { steps } = define(id);
      if (!Number.isInteger(position) || position < 0 || position > steps) {
        throw new Error(`Setting "${id}" cannot be at ${JSON.stringify(position)}: it has whole steps from 0 to ${steps}.`);
      }
    }

    const stored = JSON.parse(storage.getItem(key) || "{}");
    for (const id of Object.keys(stored)) {
      check(id, stored[id]);
    }
    for (const definition of definitions) {
      positions[definition.id] = stored[definition.id] ?? initialPosition(definition);
    }

    // Returns whether the setting moved.
    function place(id, position) {
      check(id, position);
      if (positions[id] === position) {
        return false;
      }
      positions[id] = position;
      storage.setItem(key, JSON.stringify(positions));
      for (const listener of listeners) {
        listener(id);
      }
      return true;
    }

    return {
      definitions,
      position(id) {
        define(id);
        return positions[id];
      },
      value(id) {
        const { min, max, steps } = define(id);
        return min + ((max - min) * positions[id]) / steps;
      },
      place,
      // One step down (-1) or up (1) the bar, stopping at its ends.
      nudge(id, direction) {
        const { steps } = define(id);
        return place(id, Math.max(0, Math.min(steps, positions[id] + direction)));
      },
      reset() {
        for (const definition of definitions) {
          place(definition.id, initialPosition(definition));
        }
      },
      onChange(listener) {
        listeners.push(listener);
      },
    };
  }

  RC.core.createSettings = createSettings;
})();
