(function () {
  "use strict";
  const RC = globalThis.RC;
  const { RUN_BUFF_LANES, RUN_BUFF_LANE_LABELS, RUN_BUFF_LANE_COLORS } = RC.data.constants;
  const { WIKI_LORE_CARDS, ARCHIVE_SECTIONS, ARCHIVE_LABELS } = RC.data.archive;
  const { PERMANENT_UPGRADES } = RC.data.upgrades;
  const { ENEMY_ARCHETYPES, ENEMY_WIKI, ELITE_MODS } = RC.data.enemies;
  const { WEAPON_DEFS, WEAPON_WIKI } = RC.data.weapons;
  const { POWERUP_DEFS, FIELD_TOOL_WIKI } = RC.data.powerups;
  const { RUN_BUFF_DEFS } = RC.data.modules;
  const { DISTRICTS, DISTRICT_COPY, TWISTS, TWIST_COPY, FORMATIONS, FORMATION_COPY, MODULES, getModule, LICENCES, WAGERS, ARMAMENTS, ARCHIVE_COPY, SEAL_COPY, GRENADES, GRENADE_COPY, CHEATS, CHEAT_COPY, FIRST_NOTES, FIRST_GUIDES, FIRST_ARCHIVE, FOUNDRY_GUIDES, HOSTILES, ELITES, HOSTILE_COPY, HOSTILE_WIKI, HOSTILE_NOTES } = RC.data.v3;
  const { getEliteCount } = RC.data.waves;
  const { CHEAT_CODES } = RC.data.cheats;
  const { BOSSES, BOSS_COPY } = RC.data.bosses;
  const { requireElement, escapeHtml } = RC.ui.dom;

  const META_SEPARATOR = / • | \/\/ /;
  const OPENING_CATEGORY = "enemies";
  // The first wave v1 marks an elite in.
  let ELITE_FROM_WAVE = 1;
  while (!getEliteCount(ELITE_FROM_WAVE)) {
    ELITE_FROM_WAVE += 1;
  }

  // The Archive as a codex: category rail, entry list, and a file pane. Enemy and armament files
  // sit under a window cut through the overlay, where the main canvas shows the live model.
  // Each entry is { id, title, meta, lines: [[kind, text]], accent, model }. V3's entries may also
  // carry { record, hint }: until the player has met `record`, the entry shows as an outline
  // with `hint` in place of its file. An entry with an `image` shows that picture in the window
  // where a model would stand (the districts' are taken by tools/archive-pictures.sh).
  // A category with a `licence` is left off the rail until the save holds that licence.

  // Everything the game explains the first time it is met, for reading again. A note with
  // different words for keys and for touch is kept whole, and the right words chosen when shown.
  function basicsGroups() {
    const lines = (id) => {
      if (id === "foundry") {
        return [FOUNDRY_GUIDES.foundry];
      }
      const guide = FIRST_GUIDES[id];
      if (guide) {
        return typeof guide === "string" ? [guide] : [guide.pick, guide.seat].filter(Boolean);
      }
      if (!FIRST_NOTES[id]) {
        throw new Error(`The Archive lists a note "${id}" that does not exist.`);
      }
      return [FIRST_NOTES[id]];
    };
    return FIRST_ARCHIVE.groups.map((group) => ({
      title: group.title,
      entries: group.ids.map((id) => ({
        id: `basics:${id}`,
        title: FIRST_ARCHIVE.titles[id],
        meta: "",
        lines: lines(id).map((text) => ["lead", text]),
      })),
    }));
  }

  // V3's cards for World & Terms: the districts, the Relay's directives, wagers and seals.
  function worldGroups() {
    return [
      {
        title: ARCHIVE_COPY.districtsTitle,
        note: ARCHIVE_COPY.front,
        entries: DISTRICTS.map((district) => ({
          id: `district:${district.id}`,
          title: district.label,
          meta: ARCHIVE_COPY.opensAt(district.wave),
          lines: [
            ["lead", ARCHIVE_COPY.districts[district.id].lead],
            ["note", ARCHIVE_COPY.districts[district.id].note],
            ...(DISTRICT_COPY.cache[district.id] ? [["up", DISTRICT_COPY.cache[district.id]]] : []),
          ],
          // The district's own light, which reads on the Archive's dark plates; its map colour does not.
          accent: `rgb(${district.look.ember.map((channel) => Math.round(channel * 255)).join(" ")})`,
          image: `assets/archive/${district.id}.jpg`,
          record: district.wave ? `district:${district.id}` : null,
          hint: ARCHIVE_COPY.hints.district(district.wave),
        })),
      },
      {
        title: ARCHIVE_COPY.directivesTitle,
        note: ARCHIVE_COPY.directivesNote,
        entries: Object.entries(TWISTS).map(([id, twist]) => ({
          id: `twist:${id}`,
          title: twist.label,
          meta: ARCHIVE_COPY.directiveMeta,
          lines: [
            ["lead", twist.change],
            ["note", TWIST_COPY.pays(twist.pay)],
          ],
          record: `twist:${id}`,
          hint: ARCHIVE_COPY.hints.twist,
        })),
      },
      {
        title: FORMATION_COPY.archiveTitle,
        note: FORMATION_COPY.archiveNote,
        entries: Object.entries(FORMATIONS).map(([id, formation]) => ({
          id: `formation:${id}`,
          title: formation.label,
          meta: FORMATION_COPY.archiveMeta,
          lines: [
            ["lead", formation.file],
            ["note", formation.asks],
          ],
          record: `formation:${id}`,
          hint: FORMATION_COPY.hint,
        })),
      },
      {
        title: ARCHIVE_COPY.wagersTitle,
        note: ARCHIVE_COPY.wagersNote,
        entries: Object.entries(WAGERS).map(([id, wager]) => ({
          id: `wager:${id}`,
          title: wager.label,
          meta: ARCHIVE_COPY.wagerMeta,
          lines: [
            ["down", wager.stake],
            ["up", wager.prize],
          ],
          record: `wager:${id}`,
          hint: ARCHIVE_COPY.hints.wager,
        })),
      },
      {
        title: SEAL_COPY.statLabel,
        entries: [
          {
            id: "seals",
            title: ARCHIVE_COPY.seals.title,
            meta: "",
            lines: [
              ["lead", ARCHIVE_COPY.seals.lead],
              ["note", ARCHIVE_COPY.seals.note],
            ],
          },
        ],
      },
    ];
  }

  function buildCategories() {
    const moduleGroups = RUN_BUFF_LANES.map((lane) => {
      const laneLabel = RUN_BUFF_LANE_LABELS[lane];
      return {
        title: ARCHIVE_LABELS.moduleSectionTitle(laneLabel),
        note: ARCHIVE_LABELS.moduleSectionNote,
        // v1's, as V3 has them, and then V3's own.
        entries: [...Object.keys(RUN_BUFF_DEFS), ...Object.keys(MODULES)]
          .map((id) => [id, getModule(id)])
          .filter(([, buff]) => buff.lane === lane)
          .map(([id, buff]) => ({
            id: `module:${id}`,
            title: buff.label,
            meta: ARCHIVE_LABELS.moduleMeta(
              laneLabel,
              buff.licence
                ? ARCHIVE_LABELS.moduleRequires(LICENCES[buff.licence].label)
                : buff.unlockedBy
                  ? ARCHIVE_LABELS.moduleRequires(PERMANENT_UPGRADES[buff.unlockedBy].label)
                  : ARCHIVE_LABELS.moduleFieldReady,
            ),
            lines: [
              ["up", buff.summary],
              ["down", buff.drawback],
              ["note", buff.description],
            ],
            accent: RUN_BUFF_LANE_COLORS[lane],
          })),
      };
    });

    return [
      { id: "basics", section: { title: FIRST_ARCHIVE.title, note: FIRST_ARCHIVE.note }, groups: basicsGroups() },
      {
        id: "world",
        section: ARCHIVE_SECTIONS.world,
        groups: [
          {
            entries: WIKI_LORE_CARDS.map((card, index) => ({
              id: `lore:${index}`,
              title: card.title,
              meta: "",
              lines: [["lead", card.body]],
            })),
          },
          ...worldGroups(),
        ],
      },
      {
        id: "enemies",
        section: ARCHIVE_SECTIONS.enemies,
        groups: [
          {
            // v1's seven, then V3's: a chassis of V3's is an outline until it has been in a wave.
            entries: [...Object.entries(ENEMY_ARCHETYPES), ...Object.entries(HOSTILES)].map(([id, enemy]) => {
              const wiki = ENEMY_WIKI[id] ?? HOSTILE_WIKI[id];
              const elites = [
                ...enemy.eliteMods.map((modId) => ELITE_MODS[modId].label),
                ...Object.values(ELITES).filter((mod) => mod.carriers.includes(id)).map((mod) => mod.label),
              ];
              if (enemy.boss) {
                return {
                  id: `enemy:${id}`,
                  title: enemy.label,
                  meta: BOSS_COPY.meta(BOSSES[id]),
                  lines: [["lead", wiki.summary], ["counter", wiki.counter]],
                  accent: enemy.color,
                  model: enemy.portrait ? { kind: "boss", id } : null,
                  record: `hostile:${id}`,
                  hint: BOSS_COPY.hint(BOSSES[id]),
                };
              }
              return {
                id: `enemy:${id}`,
                title: enemy.label,
                meta: ARCHIVE_LABELS.enemyMeta(enemy),
                lines: [
                  ["lead", wiki.summary],
                  ["counter", wiki.counter],
                  ...(HOSTILE_NOTES[id] ? [["note", HOSTILE_NOTES[id]]] : []),
                  ["tags", elites.length ? ARCHIVE_LABELS.enemyEliteTags(elites) : HOSTILE_COPY.neverElite],
                ],
                accent: enemy.color,
                model: { kind: "enemy", id },
                record: HOSTILES[id] ? `hostile:${id}` : null,
                hint: HOSTILES[id] ? HOSTILE_COPY.hint(enemy.introWave) : null,
              };
            }),
          },
          {
            title: HOSTILE_COPY.elitesTitle,
            note: HOSTILE_COPY.elitesNote(ELITE_FROM_WAVE),
            entries: [...Object.entries(ELITE_MODS), ...Object.entries(ELITES)].map(([id, mod]) => {
              const carriers = Object.entries(ENEMY_ARCHETYPES)
                .filter(([type, enemy]) => enemy.eliteMods.includes(id) || mod.carriers?.includes(type))
                .map(([, enemy]) => enemy.label);
              return {
                id: `elite:${id}`,
                title: mod.label,
                meta: HOSTILE_COPY.eliteMeta(mod.fromWave ?? ELITE_FROM_WAVE, carriers),
                lines: [["lead", HOSTILE_COPY.elites[id]]],
                accent: mod.accent,
                record: ELITES[id] ? `elite:${id}` : null,
                hint: HOSTILE_COPY.eliteHint,
              };
            }),
          },
        ],
      },
      {
        id: "systems",
        section: ARCHIVE_SECTIONS.systems,
        groups: [
          {
            title: ARCHIVE_LABELS.armamentsTitle,
            // V3's armaments carry their own role and note.
            entries: [...Object.values(WEAPON_DEFS), ...Object.values(RC.data.v3.ARMAMENTS)].map((weapon) => ({
              id: `weapon:${weapon.id}`,
              title: weapon.label,
              meta: ARCHIVE_LABELS.armamentMeta(weapon.family),
              lines: [
                ["lead", (WEAPON_WIKI[weapon.id] ?? weapon).role],
                ["note", (WEAPON_WIKI[weapon.id] ?? weapon).note],
              ],
              accent: weapon.color,
              model: weapon.model === false ? null : { kind: "weapon", id: weapon.id },
              record: ARMAMENTS[weapon.id] ? `weapon:${weapon.id}` : null,
              hint: ARCHIVE_COPY.hints.weapon,
            })),
          },
          {
            title: GRENADE_COPY.groupTitle,
            note: GRENADE_COPY.groupNote,
            entries: Object.values(GRENADES).map((grenade) => ({
              id: `grenade:${grenade.id}`,
              title: grenade.label,
              meta: GRENADE_COPY.groupTitle,
              lines: [
                ["lead", grenade.role],
                ["note", grenade.note],
              ],
              accent: grenade.color,
              record: `grenade:${grenade.id}`,
              hint: GRENADE_COPY.hint,
            })),
          },
          ...moduleGroups,
          {
            title: ARCHIVE_COPY.ritesTitle,
            entries: [
              {
                id: "tempering",
                title: ARCHIVE_COPY.tempering.title,
                meta: "",
                lines: [
                  ["lead", ARCHIVE_COPY.tempering.lead],
                  ["note", ARCHIVE_COPY.tempering.note],
                ],
              },
            ],
          },
          {
            title: ARCHIVE_LABELS.fieldToolsTitle,
            entries: Object.entries(POWERUP_DEFS).map(([id, tool]) => ({
              id: `tool:${id}`,
              title: tool.label,
              meta: ARCHIVE_LABELS.fieldToolMeta,
              lines: [
                ["lead", FIELD_TOOL_WIKI[id].effect],
                ["note", FIELD_TOOL_WIKI[id].note],
              ],
              accent: tool.color,
            })),
          },
        ],
      },
      {
        id: "overrides",
        licence: "fortyTwo",
        section: { title: CHEAT_COPY.archiveTitle, note: CHEAT_COPY.archiveNote },
        groups: [
          {
            entries: [...CHEAT_CODES.map(({ sequence }) => ({ sequence, note: CHEAT_COPY[sequence] })), ...CHEATS].map(({ sequence, digits = 0, note }) => {
              if (!note) {
                throw new Error(`The code "${sequence}" has no note for the Archive.`);
              }
              return { id: `code:${sequence}`, title: `${sequence}${"#".repeat(digits)}`, meta: CHEAT_COPY.archiveMeta, lines: [["lead", note]] };
            }),
          },
        ],
      },
    ];
  }

  function accentStyle(entry) {
    return entry.accent ? ` style="--accent:${entry.accent};"` : "";
  }

  // onRedraw: called after the Archive rebuilds its own lists, so the overlay can put its cursor back.
  // isKnown(record): whether the player has met what a V3 entry is about.
  // isLicensed(id): whether the save holds a licence.
  function createArchive(overlayRoot, showcase, onRedraw, isKnown, isLicensed) {
    const categories = buildCategories();
    categories
      .flatMap((category) => category.groups)
      .flatMap((group) => group.entries)
      .forEach((entry, index) => {
        entry.inscription = index * 3;
      });
    const section = requireElement("wikiSection");
    section.innerHTML = `<nav class="codex-rail plate" id="codexRail"></nav>
      <div class="codex-list plate">
        <p class="codex-note" id="codexNote"></p>
        <div class="glyphs"></div>
        <div class="codex-entries" id="codexEntries"></div>
      </div>
      <div class="codex-detail" id="codexDetail">
        <div class="codex-window" id="codexWindow"><img class="codex-picture" id="codexPicture" alt=""><i></i><i></i><i></i><i></i></div>
        <article class="codex-file plate riveted" id="codexFile"></article>
      </div>`;

    const railNode = requireElement("codexRail");
    const noteNode = requireElement("codexNote");
    const entriesNode = requireElement("codexEntries");
    const detailNode = requireElement("codexDetail");
    const windowNode = requireElement("codexWindow");
    const pictureNode = requireElement("codexPicture");
    const fileNode = requireElement("codexFile");

    const selectedEntry = Object.fromEntries(
      categories.map((category) => [category.id, category.groups[0].entries[0].id]),
    );
    let categoryId = OPENING_CATEGORY;
    let isOpen = false;
    let showing = false;

    function currentCategory() {
      return categories.find((category) => category.id === categoryId);
    }

    // The entry as it may be shown: itself, or an outline if it has not been met.
    function shown(entry) {
      if (!entry.record || isKnown(entry.record)) {
        return entry;
      }
      return { ...entry, title: ARCHIVE_COPY.unknownTitle, meta: "", lines: [["note", entry.hint]], accent: null, model: null, image: null, unknown: true };
    }

    function currentEntry() {
      const entry = currentCategory()
        .groups.flatMap((group) => group.entries)
        .find((candidate) => candidate.id === selectedEntry[categoryId]);
      if (!entry) {
        throw new Error(`Archive entry "${selectedEntry[categoryId]}" is not in "${categoryId}".`);
      }
      return shown(entry);
    }

    function renderRail() {
      railNode.innerHTML = categories
        .filter((category) => !category.licence || isLicensed(category.licence))
        .map(
          (category) =>
            `<button type="button" class="codex-tab" data-category="${category.id}" aria-pressed="${category.id === categoryId}">
              <i class="lamp"></i><span>${escapeHtml(category.section.title)}</span>
            </button>`,
        )
        .join("");
    }

    function renderList() {
      const category = currentCategory();
      noteNode.textContent = category.section.note;
      entriesNode.innerHTML = category.groups
        .map((group) => {
          const heading = group.title
            ? `<p class="label codex-group-title">${escapeHtml(group.title)}</p>
               ${group.note ? `<p class="codex-group-note">${escapeHtml(group.note)}</p>` : ""}`
            : "";
          const entries = group.entries
            .map(shown)
            .map(
              (entry) =>
                `<button type="button" class="codex-entry${entry.unknown ? " unknown" : ""}" data-entry="${escapeHtml(entry.id)}" aria-pressed="${entry.id === selectedEntry[categoryId]}"${entry.id === selectedEntry[categoryId] ? " data-cursor-home" : ""}${accentStyle(entry)}>
                  <i class="lamp"></i><span>${escapeHtml(entry.title)}</span>
                </button>`,
            )
            .join("");
          return heading + entries;
        })
        .join("");
    }

    function renderFile() {
      const entry = currentEntry();
      detailNode.dataset.model = entry.model ? entry.model.kind : entry.image ? "image" : "none";
      if (entry.image) {
        pictureNode.src = entry.image;
      } else {
        pictureNode.removeAttribute("src");
      }
      // Files without a model carry an inscription instead; each entry reads a different stretch of it.
      detailNode.style.setProperty("--inscription", entry.inscription);
      if (entry.accent) {
        detailNode.style.setProperty("--accent", entry.accent);
      } else {
        detailNode.style.removeProperty("--accent");
      }
      const chips = entry.meta
        ? `<div class="file-meta">${entry.meta
            .split(META_SEPARATOR)
            .map((part) => `<span class="chip">${escapeHtml(part)}</span>`)
            .join("")}</div>`
        : "";
      fileNode.innerHTML = `<header class="file-head">
          <h2 class="file-title">${escapeHtml(entry.title)}</h2>
          ${chips}
        </header>
        <div class="glyphs"></div>
        ${entry.lines.map(([kind, text]) => `<p class="file-line ${kind}">${escapeHtml(typeof text === "string" ? text : text[document.documentElement.dataset.input === "touch" ? "touch" : "keys"])}</p>`).join("")}`;
    }

    // Points the scrim's cut-out and the renderer's showcase at the model window, or clears both.
    function syncShowcase() {
      const model = isOpen ? currentEntry().model : null;
      if (!model) {
        for (const side of ["l", "t", "r", "b"]) {
          overlayRoot.style.removeProperty(`--hole-${side}`);
        }
        if (showing) {
          showing = false;
          showcase(null);
        }
        return;
      }
      const bounds = overlayRoot.getBoundingClientRect();
      const rect = windowNode.getBoundingClientRect();
      const left = (rect.left - bounds.left) / bounds.width;
      const top = (rect.top - bounds.top) / bounds.height;
      const width = rect.width / bounds.width;
      const height = rect.height / bounds.height;
      overlayRoot.style.setProperty("--hole-l", `${left * 100}%`);
      overlayRoot.style.setProperty("--hole-t", `${top * 100}%`);
      overlayRoot.style.setProperty("--hole-r", `${(left + width) * 100}%`);
      overlayRoot.style.setProperty("--hole-b", `${(top + height) * 100}%`);
      showing = true;
      showcase({ kind: model.kind, id: model.id, anchor: { x: left + width / 2, y: top + height / 2 }, height });
    }

    function render() {
      renderRail();
      renderList();
      renderFile();
      syncShowcase();
    }

    railNode.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-category]");
      if (!tab || tab.dataset.category === categoryId) {
        return;
      }
      categoryId = tab.dataset.category;
      render();
      onRedraw();
    });

    entriesNode.addEventListener("click", (event) => {
      const button = event.target.closest("[data-entry]");
      if (!button || button.dataset.entry === selectedEntry[categoryId]) {
        return;
      }
      entriesNode.querySelector('[aria-pressed="true"]').setAttribute("aria-pressed", "false");
      button.setAttribute("aria-pressed", "true");
      selectedEntry[categoryId] = button.dataset.entry;
      renderFile();
      syncShowcase();
    });

    window.addEventListener("resize", () => {
      if (isOpen) {
        syncShowcase();
      }
    });

    return {
      open() {
        isOpen = true;
        // A save wiped since the Archive was last open no longer has the tab it was left on.
        const { licence } = currentCategory();
        if (licence && !isLicensed(licence)) {
          categoryId = OPENING_CATEGORY;
        }
        render();
      },
      close() {
        if (!isOpen) {
          return;
        }
        isOpen = false;
        syncShowcase();
      },
    };
  }

  RC.ui.createArchive = createArchive;
})();
