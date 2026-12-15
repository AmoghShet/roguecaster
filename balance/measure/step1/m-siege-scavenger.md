# Measurement: m-siege-scavenger

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat scavenger, without none, elites 1, formation siege, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 320 s, middle half 301 to 338 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: spitter 100%.
- Where the last blow came from: in view 100%.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 16 | 6 | 2.0 | 72.0 | 100% | 100% (100% to 100%) | 11.6 / 20.2 | 0.0 |
| 8 | 40 | 0 | 17 | 6 | 2.0 | 74.2 | 100% | 100% (100% to 100%) | 10.1 / 16.5 | 0.0 |
| 9 | 40 | 0 | 21 | 7 | 3.0 | 80.0 | 100% | 100% (100% to 100%) | 11.4 / 23.6 | 0.0 |
| 10 | 40 | 1 | 23 | 7 | 3.0 | 89.5 | 100% | 100% (100% to 100%) | 10.8 / 19.8 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 30% / 55% / 15% | 41% / 53% / 7% | 18% / 60% / 22% | 7% | 2.4 |
| 8 | 1175 | 16% / 43% / 41% | 37% / 52% / 10% | 50% / 43% / 6% | 22% / 59% / 18% | 5% | 2.3 |
| 9 | 1213 | 15% / 42% / 42% | 42% / 50% / 8% | 54% / 42% / 5% | 29% / 59% / 12% | 5% | 2.0 |
| 10 | 1393 | 13% / 41% / 46% | 44% / 48% / 8% | 55% / 39% / 6% | 21% / 63% / 16% | 5% | 2.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 1% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 98%, Quench Hall 2% |
| 8 | 6% | 1% | 1% | 1% | Foundry 70%, Quench Hall 30% | Foundry 93%, Quench Hall 7% | Foundry 94%, Quench Hall 6% |
| 9 | 3% | 2% | 3% | 2% | Foundry 68%, Quench Hall 32% | Foundry 92%, Quench Hall 8% | Foundry 93%, Quench Hall 7% |
| 10 | 13% | 3% | 4% | 5% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 88%, Quench Hall 8%, Slag Deep 4% | Foundry 89%, Quench Hall 7%, Slag Deep 4% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 354 | strike 87%, shot 13% | brute 41%, bulwark 26%, spitter 13%, scout 11%, skulker 6% | 26% | 1% | brute 44%, bulwark 16%, scout 14%, relay 11% | 86% / 13% / 1% / 0% |
| 8 | 747 | strike 79%, shot 10%, floor 10% | brute 43%, bulwark 24%, spitter 10%, pod:seeder 10%, scout 7% | 32% | 1% | brute 47%, bulwark 20%, spitter 13%, scout 12% | 79% / 18% / 3% / 0% |
| 9 | 1340 | strike 73%, shot 15%, floor 12% | brute 45%, bulwark 17%, spitter 15%, pod:seeder 12%, scout 6% | 33% | 1% | brute 58%, bulwark 14%, spitter 11%, scout 8% | 77% / 17% / 5% / 1% |
| 10 | 2189 | strike 66%, shot 19%, floor 15% | brute 40%, spitter 19%, pod:seeder 15%, bulwark 14%, scout 8% | 30% | 1% | brute 53%, bulwark 14%, spitter 14%, scout 12% | 77% / 18% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 6% | 29% | 0% | 0.0 |
| 8 | 6% | 22% | 0% | 0.0 |
| 9 | 5% | 21% | 0% | 0.0 |
| 10 | 5% | 17% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 90%, melee 10% |
| 8 | 0.0 | rifle 100% | rifle 86%, melee 14% |
| 9 | 0.0 | rifle 100% | rifle 80%, melee 20% |
| 10 | 0.0 | rifle 100% | rifle 77%, melee 23% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 35%, scout 15%, spitter 14%, bulwark 13%, relay 12%, skulker 11% |
| 8 | brute 36%, bulwark 13%, spitter 13%, scout 12%, skulker 10%, relay 10%, seeder 6% |
| 9 | brute 36%, scout 16%, bulwark 12%, skulker 11%, spitter 10%, relay 9%, seeder 6% |
| 10 | brute 33%, scout 18%, spitter 13%, bulwark 12%, skulker 10%, relay 8%, seeder 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| nanosplice | 53 | 0 | 0 |
| burstChamber | 43 | 0 | 0 |
| disruptor | 42 | 0 | 0 |
| reverbChamber | 39 | 0 | 0 |
| kitingProtocol | 38 | 0 | 0 |
| slipstreamBaffles | 36 | 0 | 0 |
| glassChamber | 33 | 0 | 0 |
| reservoirMesh | 33 | 0 | 0 |
| ablativePlates | 25 | 0 | 0 |
| shotgun | 18 | 0 | 0 |
