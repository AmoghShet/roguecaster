# Measurement: boss2-from15

120 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own all, upgrades 1, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 15, cache 0, intercept 0, module-gain game, frame-health game, slope game. Scripted player: tools/balance/pilot.js.

- Last wave: mean 15.26 (standard error 0.04), median 15, middle half 15 to 15, range 15 to 17.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 100%, 15: 100%, 20: 0%.
- Run length: median 43 s, middle half 38 to 54 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: slag 83%, scout 5%, skulker 4%, brute 3%, kind,x,y,sighter 3%, bulwark 1%, shade 1%, spitter 1%.
- Where the last blow came from: underfoot 86%, in view 9%, out of view, marked 5%.
- Refits per run: median 0. Different modules offered in a run: median 0. Runs ending with three sockets full: 43%. Different socket sets at the end: 99 in 120 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 15 | 120 | 90 | 0 | 0 | 0.0 | 52.2 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 16 | 30 | 29 | 33 | 9 | 6.2 | 65.8 | 100% | 100% (100% to 100%) | 13.4 / 13.4 | 0.0 |
| 17 | 1 | 1 | 37 | 8 | 7.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 15 | 2036 | 10% / 36% / 55% | 4% / 44% / 52% | - / - / - | - / - / - | 4% | - |
| 16 | 2272 | 9% / 37% / 55% | 0% / 46% / 54% | 0% / 45% / 55% | 0% / 25% / 74% | 0% | 5.5 |
| 17 | 2461 | 10% / 37% / 53% | 1% / 58% / 41% | 0% / 75% / 25% | 6% / 56% / 39% | 3% | 6.3 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 15 | 10% | 55% | - | - | Foundry 43%, Quench Hall 23%, Slag Deep 34% | Foundry 25%, Quench Hall 0%, Slag Deep 75% | - |
| 16 | 3% | 0% | 0% | 0% | Foundry 39%, Quench Hall 21%, Slag Deep 30%, Synod Vault 10% | Foundry 2%, Slag Deep 98% | Foundry 0%, Slag Deep 100% |
| 17 | 3% | 0% | 0% | 0% | Foundry 48%, Quench Hall 16%, Slag Deep 26%, Synod Vault 11% | Foundry 21%, Quench Hall 79% | Foundry 14%, Quench Hall 86% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 15 | 112 | floor 100% | slag 100% | - | - | - | 100% / 0% / 0% / 0% |
| 16 | 157 | floor 60%, strike 29%, other 10%, shot 0% | slag 59%, scout 12%, skulker 12%, kind,x,y,sighter 10%, brute 3% | 35% | 0% | skulker 58%, scout 17%, brute 14%, shade 7% | 79% / 17% / 4% / 0% |
| 17 | 123 | strike 100% | bulwark 100% | 67% | 0% | bulwark 100% | 94% / 6% / 0% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 15 | 48% | 0% | 0% | 0.0 |
| 16 | 19% | 3% | 1% | 0.0 |
| 17 | 6% | 25% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 15 | 0.4 | rifle 98%, lance 1%, mortar 0%, shotgun 0% | - |
| 16 | 8.2 | rifle 79%, lance 17%, shotgun 4%, mortar 0% | lance 46%, rifle 35%, aux 7%, katana 5%, melee 5%, shotgun 2% |
| 17 | 38.0 | rifle 55%, lance 45% | lance 58%, rifle 25%, aux 17% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 15 | - |
| 16 | mite 21%, scout 17%, skulker 15%, brute 14%, spitter 10%, relay 5%, bulwark 5%, seeder 5%, arrestor 3% |
| 17 | mite 54%, skulker 14%, brute 11%, bulwark 8%, relay 5%, spitter 3%, scout 3%, arrestor 3% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| chokeChamber | 7 | 0 | 0 |
| reaperLoop | 6 | 1 | 0 |
| strideProtocol | 6 | 2 | 0 |
| kitingProtocol | 5 | 4 | 0 |
| counterCircuit | 5 | 0 | 0 |
| fractureRail | 5 | 0 | 1 |
| dorsalSheath | 4 | 1 | 0 |
| katana | 4 | 0 | 0 |
| reservoirMesh | 4 | 0 | 0 |
| magClamp | 4 | 3 | 0 |
| barbMesh | 3 | 0 | 0 |
| threatReader | 3 | 3 | 0 |
| reverbChamber | 3 | 1 | 0 |
| execution | 3 | 1 | 0 |
| mortar | 3 | 0 | 0 |
| wakeLattice | 3 | 2 | 0 |
| nanosplice | 3 | 0 | 1 |
| glassChamber | 3 | 1 | 0 |
| anchorCradle | 2 | 2 | 0 |
| shockWeave | 2 | 0 | 0 |
| shotgun | 2 | 0 | 0 |
| disruptor | 2 | 1 | 0 |
| scavenger | 2 | 2 | 0 |
| deflectorMantle | 2 | 1 | 0 |
| sunderArray | 2 | 0 | 0 |
| aegisLattice | 2 | 0 | 0 |
| piercing | 1 | 0 | 1 |
| lance | 1 | 0 | 0 |
| slipstreamBaffles | 1 | 1 | 0 |
