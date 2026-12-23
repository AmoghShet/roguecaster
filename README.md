# Roguecaster

## Overview

Roguecaster is a first-person roguelite shooter that runs from one HTML page. The renderer is hand-written WebGL2, the simulation is a deterministic 2D grid game underneath it, and there are no dependencies, no build step and no image or model files: every texture, enemy and weapon is generated in code when the page loads.

- **Play:** https://amoghshet.github.io/roguecaster/
- **The first version** (Canvas 2D raycaster, one file): https://amoghshet.github.io/roguecaster/v1/
- **Or locally:** clone the repository and open `index.html`. No server is needed.

| Foundry | Quench Hall | Slag Deep | Synod Vault |
|---|---|---|---|
| ![Foundry](assets/archive/foundry.jpg) | ![Quench Hall](assets/archive/quenchHall.jpg) | ![Slag Deep](assets/archive/slagDeep.jpg) | ![Synod Vault](assets/archive/synodVault.jpg) |

Current version: **v3.0** (2026-12-09). About 20,000 lines of JavaScript, 2,700 of CSS, and 6,500 of tests.

## Game Mechanics

1. **A run** is one descent into one generated site. It ends when the frame's health reaches zero. There is no last wave.
2. **Waves**: each wave is bought from a threat budget of `6.75 + 2.9 × wave` (a little more in the first three), spent on seven enemy types that are introduced in a fixed order from wave 1 to wave 6. Some hostiles arrive as elites carrying one of five modifiers (two of them arrive later: Siegebound from wave 9, Splitfeed from wave 17). An eighth type, the Arrestor, joins by schedule and not by budget: one from wave 12, two from wave 20.
3. **Weapons**: the frame holds two. It starts with a rifle (hitscan, fires while held). A shotgun, a lance (wound-up shot that destroys the first five hostiles on its line), a slag mortar (lobbed shell that leaves a burning patch) and a katana (four cuts that each kill, and a blade that breaks if all four are spent in a row) are offered between waves. There is also a knife, and a belt of two grenades (frag and shock) refilled by kills.
4. **Modules**: after every wave the game offers three modules. Each has an upside and a drawback. One may be seated in one of three sockets, at full strength in the socket of its own colour and at half strength in another. There are 18 modules in three strengths.
5. **The map grows**: a run starts on a small maze of halls, which gains two cells on every side at waves 2 and 3. Three districts open at waves 5, 10 and 15, each with its own generator, look and rules (an open pillar hall, a lake of burning slag crossed by causeways, a ring with spokes). From wave 8 smaller annexes are built onto ground that is already open, and past 24 of them one annex is rebuilt each wave, so the ground never stops changing.
6. **Directives and wagers**: from wave 7 a wave may carry a rule change (lights out, burning floor grates, a hunter that stalks the player, and others). Between some waves an optional bet is offered: a harder next wave for a better reward.
7. **The Foundry**: kills pay marks, which are kept when a run ends. They buy permanent upgrades, and licences that let weapons, directives, wagers and grenades appear in later runs. Anything bought can be switched off again before a run. Seals are optional harder difficulties that pay more. Entries let a run begin at wave 5, 10 or 15: each can be bought once the save has reached five waves past it, and a run begun there skips the waves before it (and their marks) and opens with three refits in a row.
8. **The map and the view's edge**: the map draws only ground the frame has walked within four steps of, and shows hostiles, their landing outlines and hazards only on that ground; field tools, a killbox and newly opened doors show through. A rebuilt annex goes blank again, and the last three hostiles of a wave always show. A thin white mark at the left, right or bottom of the view warns of a hostile out of sight on that side that is within five steps or winding up a strike; it points to where the hostile will appear. Ground that has just opened is lit pale on the map for a few seconds, as an area with nothing drawn inside it.
9. **Teaching**: each mechanic is explained once, in plain words, the first time it appears. The Archive holds all of it, along with every enemy, weapon and module.

## Controls

| Action | Keyboard and mouse | Touch | Controller |
|---|---|---|---|
| Move | `W` `A` `S` `D` or arrow keys (left and right arrows turn) | left thumb, anywhere | left stick |
| Aim | mouse, or `Q` / `E` | drag with the right thumb | right stick |
| Fire | mouse 1 or `Space` (hold for the rifle) | hold Fire | `RB` (hold for the rifle) |
| Knife | `V` or mouse 2 | Knife | `RT`, or click the right stick |
| Grenades | `F` frag, `G` shock | Frag and Shock, beside the map | `LT` frag, `LB` shock |
| Call the wave | `R`, while the countdown runs | tap the countdown | `X` |
| Swap weapon | `Tab`, `1` / `2`, or the wheel | tap the weapon plate | `Y` |
| Switch view | `C` (with Relay Sight) | View (with Relay Sight) | click the left stick (with Relay Sight) |
| Pause | `Esc` | Pause, top left | `Menu` |
| Menus | arrows or `W` `A` `S` `D`, then `Enter` or `Space` | tap | left stick or the direction pad, then `A`; `B` goes back |

Aim is horizontal only. On a phone the game plays in landscape and can be added to the home screen.

A controller is picked up at its first press, and a key, the mouse or a touch takes the game back; while it is in use the touch controls leave the picture. The names above are an Xbox controller's: the Controls screen shows a PlayStation controller's own. Browsers give a page its controllers only when it is served over https or from localhost.

## How It Works

### Constraints

- **One page, opened by double-click.** Pages opened from `file://` cannot use ES modules or `fetch`, so the code is plain `<script>` files that attach to one namespace, `RC`, in a fixed order (`index.html` lists them).
- **No libraries.** WebGL2, Web Audio, the DOM and nothing else.
- **No art files.** Wall and floor textures are painted into small canvases at boot. Enemies, weapons and props are rigs of boxes and prisms. The only binary assets are sound: four music tracks, and the sound effects, which are embedded as base64 in a generated script so they can be decoded without `fetch`.

### Simulation

The game's rules live in `js/sim/` and know nothing about the DOM, WebGL or audio.

- **The world is a 2D grid.** Cells are floor or wall. Collision, line of sight (grid ray casting), hitscan and pathfinding all work on it. Only the picture is 3D.
- **Fixed step.** The sim advances in steps of 1/60 s. The frame loop accumulates real time and runs as many steps as fit; the renderer draws between steps using the leftover fraction.
- **Seeded randomness.** A run is reproducible from its seed (mulberry32). V3's content draws from a second stream, and ground growth from a third, so adding content to one never shifts the others.
- **Events out, calls in.** The sim emits events (`shotFired`, `enemyKilled`, `waveStarted`, `arenaChanged`, `grenadeBurst`, ...) and the renderer, audio and interface subscribe. Input handlers call sim methods between steps.
- **Headless.** Because of the above the whole sim runs in Node with no browser, which is what the tests and the balance harness do.

### Game Loop

One step of the sim (`update` in `js/sim/core.js`):

1. Advance time; expire field tools and recompute the player's stats.
2. Move the player (keys, analog stick, mouse turn), with wall collision.
3. Rebuild the path field if its timer has run out (every 0.22 s).
4. Update enemies: steering, crowd avoidance, attack wind-ups and strikes.
5. Update hazards, ground effects (burning patches, vents, slag), projectiles and pickups.
6. Emit `tick`: V3's systems (districts, armaments, grenades, arrivals, first-time notes) advance here.
7. Update the wave: detect that it is cleared, open the refit, start the next.

One frame (`tick` in `js/main.js`): update audio and touch input, fire the held rifle, run the sim steps that fit, update the interface, then draw.

### Map Generation

- **The first floor** is a maze-and-rooms map of 33 to 39 cells a side, generated whole when a run starts and revealed through three growing windows at waves 1 to 3. A few single walls hide shortcuts, which open when shot or struck.
- **Districts** are rectangles of 19 to 27 cells a side, placed against one side of what exists, each built by its own generator: a pillar grid with short walls; platforms and causeways over slag, with a guaranteed dry route from every platform to the shore; a ring, four spokes and a chamber. Doors are cut where there is floor on both sides of the shared wall, and anything unreachable from the spawn is filled in. A district is revealed over five waves, starting 40% open.
- **Annexes** are placed by search. For a block of the chosen size, every position against the outer edge of fully open ground is tried; positions that overlap anything, including districts that have not opened yet, are dropped; a position is kept only if at least one door can be cut. Ground beside a district is preferred to ground beside another annex, so the map fills in before it reaches out. Slag is paved wherever a door would open onto it.
- **Everything is placed in one frame of reference** that no later stage moves, so the map can grow in any direction: each new stage is composed from the district stage and the annex list, and entities are shifted by the difference in origin.
- **Recasting** regenerates one annex's inside and then repairs it: every door that touches the block gets floor behind it, joined to the rest. The outline and the doors never change, so nothing is ever sealed off.

### Waves And Enemy AI

- **Roster**: the threat budget is spent by weighted choice among the types available at that wave, with caps per type.
- **Arrival**: once the map has grown past the first floor, a wave is cast in within 22 cells of the player, over three seconds, so it can be seen coming.
- **Pathing**: one breadth-first path field from the player's cell is shared by every enemy. Enemies follow its gradient, with steering to avoid each other and rules for queueing in corridors.
- **Behaviours**: each of the seven types has its own (a fast slash, a slow lunge with reach, a telegraphed ranged shot, a flank and short lunge, linking nearby hostiles to speed them up, bracing against fire from the front, casting a hazard pod onto where the player just stood), built from the same wind-up, strike and recover timings.
- **Consequences**: a cause the player can read and then use. A Relay's death dazes what it was feeding; a Spitter killed mid wind-up bursts and dazes its neighbours; a dazed Bulwark cannot brace; a Seeder's pod slows hostiles as it slows the player.
- **The Arrestor** (`js/sim/hostiles.js`) does no damage. It keeps five to seven cells off and throws a ring that follows the player while it closes (1.2 s), then holds them inside a two-cell circle for four seconds. The throw fails if its line of sight is broken, if it is hurt for a quarter of its health, or if it is dazed. Killed while it holds, the ring dazes every hostile inside it. It runs on the same attack clock as every other type: the wind-up is the throw, the pause between burst shots is the hold.

### Rendering

`js/render/` is a small WebGL2 engine.

- **World mesh**: built from the grid whenever the map changes. Each wall face and floor cell picks a texture layer by hashing its position in the full map, so ground that has already been shown keeps its look as the map grows.
- **Textures**: 15 layers per district, painted in code from that district's palette (plates, pipes, glass, masonry, grates, vents, inscription strips).
- **Lighting**: static lights are baked into two low-resolution maps over the floor plan (colour, and mean direction to the lights) with walls blocking light. Muzzle flashes, projectiles, explosions and pickups add live lights. Corner darkening is baked into the mesh. There are no shadow maps.
- **Rigs**: every enemy, weapon and prop is a tree of joints carrying boxes and prisms, animated in code (walk cycles tied to real speed, wind-up poses, flinches, death as the chassis breaking into its parts) and drawn with instancing.
- **Post-processing**: bloom (five levels), fog, tone mapping, vignette, grain, and the hit and damage flashes. Fog and ambient light follow the district the camera is in.
- **Lens**: fixed top to bottom (60° across at 16:9), so wider screens see further to the sides, up to 21:9.

### Audio

Sound effects are decoded once into Web Audio buffers and played with distance falloff, panning and a little pitch variance. Music is a single streaming `<audio>` element, because decoding 26 to 51 MB tracks into memory is not acceptable on a small machine. V3's own sounds are synthesised by `tools/synth-sfx.js`.

### Interface

The HUD and menus are DOM over the canvas, styled in one stylesheet. Menus have one cursor that the keyboard and the mouse both move. On touch the layout moves out from under the thumbs. Everything scales with the stage's height.

### Saves

`localStorage`, five keys: best score, deepest wave, banked marks and upgrade levels (shared with the first version, so progress carried over), and one JSON entry for everything V3 added:

```json
{
  "version": 1,
  "licences": {},
  "disabled": {},
  "records": {},
  "told": {},
  "seal": 0,
  "startWeapon": "rifle",
  "musicOff": false
}
```

`licences` is what has been bought, `disabled` what has been switched off, `records` what the player has met (for the Archive), and `told` what the game has already explained.

## Project Structure

```
index.html            the page: script order, static markup
styles/main.css       all styling
js/core/              namespace, math, grid helpers, seeded RNG
js/data/              tables only: weapons, enemies, modules, waves, copy, and v3.js for everything V3 added
js/sim/               the rules (22 files): arena, player, combat, enemies, waves, and V3's
                      districts, annexes, armaments, grenades, twists, refit, seals, arrivals, hostiles,
                      chart (what the map may draw), edges (the view's edge marks), starts (entries), notes
js/render/            the WebGL2 engine (17 files) and rigs/ (15 rigs)
js/audio/             the audio engine and the generated sound data
js/ui/                HUD, menus, refit, Archive, minimap, touch
js/main.js            the frame loop and input
assets/audio/         music and source sound effects
assets/archive/       the four district pictures above
tests/                19 headless test suites (Node)
dev/                  photo harness and interface audit (headless Chrome)
tools/                balance harness, sound synthesis, build scripts
balance/              reports written by the balance harness
v1/                   the first version, still playable, and the reference the tests compare against
DOCS/                 lore, naming and writing guides
```

## Dependencies

- **To play:** a browser with WebGL2. Nothing to install.
- **To run the tests and tools:** Node.js. No packages; there is no `package.json`.
- **For the photo harness and the interface audit:** Google Chrome and Python 3 (to serve the folder locally), on macOS as written.

## Running the Game

```bash
git clone https://github.com/AmoghShet/roguecaster.git
```

```bash
open roguecaster/index.html
```

The clone is about 170 MB, nearly all of it music.

## Tests

Each suite is a plain Node script that exits non-zero on failure.

```bash
node tests/sim.test.js
```

```bash
for t in tests/*.test.js; do node "$t" | tail -1; done
```

| Suite | Checks | What it covers |
|---|---|---|
| `sim` | 66,703 | Runs this sim and the first version's code side by side and compares every field, every tick |
| `arena` | 22,283 | Map generation against the first version, every stage of 240 seeds, cell for cell |
| `data-parity` | 238,131 | Every weapon, enemy, module, wave and copy table against the first version |
| `traffic` | 1,632 | Crowd and corridor rules |
| `v3`, `ground`, `twists`, `refit`, `districts`, `weapons`, `seals`, `cheats`, `arrivals`, `grenades`, `growth`, `notes` | 594 | Everything V3 added |

The first version (`v1/game.js`) is the specification for the base game. The four comparison suites run the sim with `sim.v3.classic` on, which switches V3's rule changes off, so the original rules stay pinned while the shipped game moves on.

## Development Tools

All of these are for development only; the game does not need them.

- **Photo harness** (`dev/shot.sh`): loads the real page into headless Chrome with its frame loop stopped, drives it to an exact moment, and takes a picture. Runs live in `dev/runs/`.

  ```bash
  python3 -m http.server 8766 --bind 127.0.0.1
  ```

  ```bash
  dev/shot.sh "run=ui&screen=foundry&shelf=armaments" /tmp/foundry.png 1400 875
  ```

- **Interface audit** (`dev/audit.sh`): puts up 53 screen states at four sizes, two of them phones, and reports buttons that would move out from under a press, covered or overlapping controls, clipped text, controls the arrow keys cannot reach, toggles that do not toggle, screens that change size between tabs, and HUD elements lying on one another.

  ```bash
  dev/audit.sh
  ```

- **Balance harness** (`tools/balance.js`): plays seeded runs with a scripted player and no graphics, and reports per wave where runs end, time to clear, damage taken and marks earned. Used to compare one setup with another, not to judge feel.

  ```bash
  node tools/balance.js --seeds 240 --label my-run
  ```

- **Sounds** (`tools/synth-sfx.js`, `tools/build-sfx.js`): synthesise V3's sound effects and rebuild the embedded sound data.
- **Icons** (`tools/icons.js`): paints the icon as a 32 x 32 tile in the interface's own style and writes the tab and home-screen sizes into `icons/`. `favicon.svg` at the root is the first game's icon, kept for `v1/`.

## Versions

| Tag | What it is |
|---|---|
| `v1-original` | The first version: Canvas 2D raycaster in one file. Still served at `/v1/`. |
| `v2.0` | The rebuild: same rules, new WebGL2 renderer, interface, audio engine and architecture. |
| `v3.0` | Districts, ground that keeps growing, three new weapons, grenades, directives, wagers, seals, a larger Foundry, and a tutorial. |

## Documentation

- [`V3_PLAN.md`](V3_PLAN.md): the V3 design. Section 13 is the game as shipped.
- [`REBUILD_PLAN.md`](REBUILD_PLAN.md): the technical decisions behind the rebuild.
- [`PARITY_CHECKLIST.md`](PARITY_CHECKLIST.md): every rule of the first version, and how each was carried over.
- [`PLAYTEST_PLAN.md`](PLAYTEST_PLAN.md) and [`WORKING_NOTES.md`](WORKING_NOTES.md): playtest rounds and the running development log.
- [`DOCS/`](DOCS/README.md): lore, naming doctrine and the writing style guide.

## Notes

- The game is tuned to be hard from the first wave. The Foundry makes later runs easier; seals make them harder again.
- Test codes can be typed during a run. The Archive lists them once the licence "42" is owned; they are defined in `CHEATS` in `js/data/v3.js`.
- Not yet measured: frame rate and the pause between waves on a phone once the map carries all 24 annexes.
- There is no licence file in this repository yet.
