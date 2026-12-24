# Measurement: boss/bosses-deeper

150 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own all, upgrades 1, second none, stall 0, heal 1, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 15, cache 0, intercept 0, module-gain game, frame-health game, slope game. Scripted player: tools/balance/pilot.js.

- Last wave: mean 15.69 (standard error 0.05), median 16, middle half 15 to 16, range 15 to 19.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 100%, 15: 100%, 20: 0%.
- Run length: median 76 s, middle half 27 to 99 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: assay 38%, scout 22%, skulker 18%, brute 13%, bulwark 3%, pod:seeder 1%, ram 1%, mite 1%.
- Where the last blow came from: out of view, marked 57%, in view 39%, underfoot 3%, out of view, unmarked 2%.
- Refits per run: median 1. Different modules offered in a run: median 3. Runs ending with three sockets full: 63%. Different socket sets at the end: 128 in 150 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 15 | 150 | 57 | 0 | 0 | 0.0 | 81.2 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 16 | 93 | 86 | 32 | 9 | 6.2 | 74.6 | 100% | 84% (77% to 100%) | 2.9 / 8.4 | 0.0 |
| 17 | 7 | 5 | 33 | 8 | 7.0 | 61.6 | 100% | 42% (38% to 46%) | 3.3 / 5.7 | 0.0 |
| 18 | 2 | 1 | 33 | 9 | 7.0 | 91.0 | 100% | 42% (42% to 42%) | 13.2 / 13.2 | 0.0 |
| 19 | 1 | 1 | 37 | 5 | 8.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 15 | 3094 | 6% / 31% / 62% | 0% / 53% / 47% | - / - / - | - / - / - | 2% | - |
| 16 | 3175 | 6% / 32% / 62% | 0% / 64% / 36% | 0% / 68% / 31% | 0% / 37% / 63% | 1% | 3.4 |
| 17 | 3341 | 6% / 32% / 62% | 0% / 55% / 45% | 0% / 58% / 42% | 1% / 38% / 61% | 1% | 4.3 |
| 18 | 3322 | 7% / 32% / 61% | 0% / 84% / 16% | 0% / 80% / 20% | 0% / 53% / 48% | 1% | 2.1 |
| 19 | 3446 | 8% / 34% / 59% | 0% / 51% / 49% | 0% / 59% / 41% | 0% / 23% / 77% | 0% | 5.5 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 15 | 0% | 0% | - | - | Foundry 28%, Quench Hall 52%, Slag Deep 15%, Synod Vault 5% | Quench Hall 100% | - |
| 16 | 2% | 0% | 0% | 0% | Foundry 28%, Quench Hall 51%, Slag Deep 15%, Synod Vault 7% | Quench Hall 100%, Slag Deep 0% | Quench Hall 100%, Slag Deep 0% |
| 17 | 3% | 0% | 0% | 0% | Foundry 27%, Quench Hall 50%, Slag Deep 15%, Synod Vault 8% | Quench Hall 100% | Quench Hall 100% |
| 18 | 2% | 0% | 0% | 0% | Foundry 28%, Quench Hall 47%, Slag Deep 15%, Synod Vault 10% | Quench Hall 100% | Quench Hall 100% |
| 19 | 1% | 0% | 0% | 0% | Foundry 33%, Quench Hall 44%, Slag Deep 12%, Synod Vault 11% | Quench Hall 100% | Quench Hall 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 15 | 116 | strike 100% | assay 100% | 78% | 1% | assay 100% | 94% / 6% / 0% / 0% |
| 16 | 126 | strike 88%, other 7%, shot 3%, floor 2% | skulker 33%, scout 32%, brute 17%, kind,x,y,sighter 7%, spitter 3% | 43% | 1% | skulker 46%, scout 28%, brute 17%, bulwark 3% | 64% / 25% / 10% / 1% |
| 17 | 139 | strike 77%, floor 12%, shot 7%, other 3% | skulker 40%, brute 19%, pod:seeder 12%, scout 11%, spitter 7% | 35% | 7% | skulker 62%, scout 16%, brute 13%, spitter 9% | 70% / 23% / 6% / 1% |
| 18 | 127 | strike 54%, other 24%, floor 14%, shot 8% | scout 30%, kind,x,y,sighter 24%, pod:seeder 14%, skulker 13%, brute 11% | 34% | 12% | skulker 63%, spitter 37% | 64% / 31% / 5% / 1% |
| 19 | 138 | strike 100% | skulker 57%, ram 43% | 0% | 0% | - | 92% / 7% / 1% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 15 | 27% | 3% | 1% | 0.0 |
| 16 | 16% | 2% | 1% | 0.0 |
| 17 | 9% | 3% | 1% | 0.0 |
| 18 | 7% | 0% | 0% | 0.0 |
| 19 | 14% | 0% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 15 | 6.5 | rifle 96%, shotgun 2%, lance 2%, mortar 0% | - |
| 16 | 6.3 | rifle 90%, shotgun 7%, lance 3%, mortar 0% | rifle 46%, lance 15%, katana 15%, melee 10%, shotgun 10%, aux 3% |
| 17 | 8.7 | rifle 98%, shotgun 1%, lance 0% | rifle 54%, katana 30%, aux 11%, melee 2%, shotgun 2%, lance 1% |
| 18 | 23.5 | rifle 100% | katana 63%, rifle 33%, melee 3%, aux 3% |
| 19 | 12.0 | rifle 100% | rifle 68%, katana 32% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 15 | - |
| 16 | scout 19%, brute 17%, skulker 14%, mite 13%, spitter 11%, bulwark 6%, relay 5%, seeder 5%, arrestor 3% |
| 17 | scout 20%, mite 17%, skulker 16%, brute 15%, spitter 9%, bulwark 6%, seeder 5%, relay 4%, arrestor 3% |
| 18 | scout 28%, brute 25%, spitter 12%, skulker 9%, bulwark 8%, seeder 6%, relay 6%, sighter 3%, arrestor 3% |
| 19 | mite 54%, scout 22%, skulker 14%, ram 8%, arrestor 3% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| ablativePlates | 18 | 2 | 2 |
| reverbChamber | 17 | 2 | 3 |
| glassChamber | 16 | 2 | 0 |
| slipstreamBaffles | 16 | 13 | 0 |
| execution | 15 | 4 | 1 |
| nanosplice | 13 | 1 | 2 |
| chokeChamber | 12 | 1 | 1 |
| deflectorMantle | 12 | 1 | 0 |
| threatReader | 12 | 9 | 0 |
| counterCircuit | 11 | 2 | 3 |
| magClamp | 11 | 6 | 0 |
| reaperLoop | 11 | 1 | 1 |
| aegisLattice | 10 | 1 | 2 |
| anchorCradle | 10 | 6 | 1 |
| wakeLattice | 10 | 6 | 0 |
| kitingProtocol | 10 | 6 | 0 |
| barbMesh | 10 | 2 | 1 |
| dorsalSheath | 9 | 1 | 0 |
| scavenger | 9 | 6 | 0 |
| burstChamber | 9 | 2 | 1 |
| disruptor | 9 | 7 | 0 |
| shockWeave | 9 | 0 | 0 |
| shotgun | 8 | 0 | 0 |
| mortar | 7 | 0 | 0 |
| katana | 7 | 0 | 0 |
| piercing | 6 | 0 | 3 |
| reservoirMesh | 5 | 1 | 0 |
| fractureRail | 5 | 1 | 2 |
| lance | 5 | 0 | 0 |
| sunderArray | 4 | 2 | 2 |
| strideProtocol | 3 | 3 | 1 |
