# Measurement: depth/swarm-shotgun

40 seeded runs from seed 1. Options: max-wave 11, mortal-from 99, own none, upgrades 0, second shotgun, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation swarm, start-wave 9, cache 0, intercept 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 11.00 (standard error 0.00), median 11, middle half 11 to 11, range 11 to 11.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 203 s, middle half 195 to 230 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 2. Different modules offered in a run: median 5. Runs ending with three sockets full: 100%. Different socket sets at the end: 22 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 9 | 40 | 0 | 27 | 7 | 3.0 | 67.1 | 100% | 100% (100% to 100%) | 10.8 / 18.8 | 0.0 |
| 10 | 40 | 0 | 29 | 7 | 3.0 | 68.4 | 100% | 100% (100% to 100%) | 10.8 / 21.1 | 0.0 |
| 11 | 40 | 0 | 31 | 8 | 4.0 | 71.9 | 100% | 100% (100% to 100%) | 10.7 / 21.1 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 9 | 1213 | 16% / 42% / 42% | 32% / 55% / 13% | 40% / 53% / 7% | 20% / 63% / 17% | 5% | 2.1 |
| 10 | 1393 | 13% / 41% / 46% | 41% / 49% / 10% | 52% / 43% / 5% | 25% / 61% / 14% | 4% | 1.9 |
| 11 | 1552 | 12% / 40% / 48% | 44% / 47% / 9% | 55% / 40% / 5% | 26% / 61% / 14% | 4% | 1.7 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 9 | 3% | 0% | 0% | 0% | Foundry 68%, Quench Hall 32% | Foundry 100%, Quench Hall 0% | Foundry 100% |
| 10 | 13% | 3% | 3% | 3% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 90%, Quench Hall 7%, Slag Deep 4% | Foundry 91%, Quench Hall 6%, Slag Deep 3% |
| 11 | 6% | 2% | 3% | 3% | Foundry 55%, Quench Hall 28%, Slag Deep 17% | Foundry 93%, Quench Hall 4%, Slag Deep 3% | Foundry 94%, Quench Hall 3%, Slag Deep 2% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 9 | 522 | strike 74%, shot 15%, floor 11% | brute 23%, skulker 20%, spitter 15%, bulwark 12%, scout 12% | 35% | 1% | brute 26%, skulker 23%, scout 19%, spitter 12% | 76% / 18% / 5% / 1% |
| 10 | 857 | strike 74%, shot 15%, floor 11% | brute 27%, spitter 15%, skulker 14%, bulwark 14%, scout 12% | 33% | 1% | brute 32%, scout 19%, skulker 18%, spitter 10% | 77% / 17% / 5% / 1% |
| 11 | 1518 | strike 68%, shot 16%, floor 16% | brute 31%, spitter 16%, pod:seeder 15%, bulwark 11%, scout 11% | 29% | 1% | brute 40%, scout 19%, skulker 15%, bulwark 10% | 77% / 16% / 6% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 9 | 6% | 25% | 0% | 0.0 |
| 10 | 6% | 22% | 0% | 0.0 |
| 11 | 5% | 21% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 9 | 15.6 | rifle 57%, shotgun 43% | shotgun 47%, rifle 26%, melee 21%, aux 5% |
| 10 | 14.2 | rifle 56%, shotgun 44% | shotgun 45%, melee 27%, rifle 22%, aux 6% |
| 11 | 16.1 | rifle 51%, shotgun 49% | shotgun 47%, melee 28%, rifle 19%, aux 6% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 9 | mite 43%, skulker 18%, scout 9%, brute 9%, spitter 7%, relay 5%, bulwark 4%, seeder 4% |
| 10 | mite 41%, skulker 17%, brute 11%, scout 10%, spitter 7%, bulwark 5%, relay 5%, seeder 4% |
| 11 | mite 39%, skulker 16%, brute 13%, scout 12%, spitter 7%, relay 5%, bulwark 5%, seeder 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| slipstreamBaffles | 37 | 6 | 3 |
| reservoirMesh | 31 | 4 | 3 |
| ablativePlates | 30 | 3 | 3 |
| reverbChamber | 27 | 5 | 5 |
| burstChamber | 27 | 5 | 2 |
| glassChamber | 26 | 3 | 6 |
| disruptor | 23 | 2 | 1 |
| kitingProtocol | 20 | 1 | 5 |
| nanosplice | 19 | 2 | 3 |
