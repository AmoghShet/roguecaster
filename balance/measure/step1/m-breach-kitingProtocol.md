# Measurement: m-breach-kitingProtocol

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat kitingProtocol, without none, elites 1, formation breach, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 258 s, middle half 245 to 268 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: brute 100%.
- Where the last blow came from: in view 100%.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 19 | 5 | 2.0 | 56.4 | 100% | 100% (100% to 100%) | 11.4 / 16.0 | 0.0 |
| 8 | 40 | 0 | 21 | 6 | 2.0 | 55.8 | 100% | 100% (100% to 100%) | 8.9 / 15.4 | 0.0 |
| 9 | 40 | 0 | 25 | 7 | 3.0 | 66.4 | 100% | 100% (100% to 100%) | 9.1 / 14.9 | 0.0 |
| 10 | 40 | 2 | 26 | 7 | 3.0 | 77.7 | 100% | 100% (100% to 100%) | 8.7 / 16.1 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 32% / 53% / 15% | 46% / 46% / 7% | 22% / 61% / 17% | 5% | 1.9 |
| 8 | 1175 | 16% / 43% / 41% | 39% / 51% / 10% | 52% / 43% / 5% | 27% / 58% / 14% | 4% | 1.8 |
| 9 | 1213 | 16% / 42% / 42% | 38% / 52% / 10% | 46% / 49% / 5% | 25% / 63% / 12% | 4% | 1.6 |
| 10 | 1393 | 13% / 41% / 46% | 38% / 52% / 10% | 48% / 46% / 6% | 28% / 57% / 16% | 5% | 1.6 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 99%, Quench Hall 1% |
| 8 | 6% | 3% | 3% | 3% | Foundry 70%, Quench Hall 30% | Foundry 98%, Quench Hall 2% | Foundry 99%, Quench Hall 1% |
| 9 | 3% | 1% | 0% | 0% | Foundry 68%, Quench Hall 32% | Foundry 97%, Quench Hall 3% | Foundry 98%, Quench Hall 2% |
| 10 | 13% | 1% | 1% | 1% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 93%, Quench Hall 6%, Slag Deep 1% | Foundry 93%, Quench Hall 5%, Slag Deep 2% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 575 | strike 90%, shot 6%, floor 4% | scout 57%, brute 17%, bulwark 8%, skulker 6%, spitter 6% | 37% | 1% | scout 68%, brute 16%, spitter 5%, bulwark 5% | 82% / 14% / 3% / 1% |
| 8 | 959 | strike 87%, floor 7%, shot 6% | scout 54%, brute 20%, bulwark 8%, pod:seeder 7%, spitter 6% | 37% | 1% | scout 66%, brute 17%, bulwark 7%, skulker 4% | 77% / 18% / 5% / 1% |
| 9 | 2120 | strike 83%, shot 9%, floor 8% | scout 54%, brute 19%, spitter 9%, pod:seeder 8%, bulwark 5% | 46% | 1% | scout 67%, brute 21%, spitter 6%, bulwark 3% | 69% / 21% / 9% / 1% |
| 10 | 2338 | strike 86%, shot 8%, floor 5% | scout 51%, brute 25%, spitter 8%, bulwark 7%, pod:seeder 5% | 47% | 1% | scout 58%, brute 27%, spitter 6%, bulwark 4% | 68% / 21% / 9% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 25% | 0% | 0.0 |
| 8 | 7% | 19% | 0% | 0.0 |
| 9 | 6% | 16% | 0% | 0.0 |
| 10 | 5% | 17% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 74%, melee 26% |
| 8 | 0.0 | rifle 100% | rifle 70%, melee 30% |
| 9 | 0.0 | rifle 100% | rifle 67%, melee 33% |
| 10 | 0.0 | rifle 100% | rifle 68%, melee 32% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | scout 62%, brute 10%, skulker 9%, spitter 7%, relay 5%, bulwark 4%, seeder 3% |
| 8 | scout 61%, brute 10%, skulker 8%, spitter 7%, relay 6%, bulwark 4%, seeder 4% |
| 9 | scout 57%, brute 11%, spitter 9%, skulker 8%, relay 6%, bulwark 5%, seeder 5% |
| 10 | scout 53%, brute 14%, spitter 9%, skulker 9%, relay 6%, bulwark 5%, seeder 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| slipstreamBaffles | 42 | 0 | 0 |
| ablativePlates | 41 | 0 | 0 |
| reservoirMesh | 40 | 0 | 0 |
| kitingProtocol | 40 | 0 | 0 |
| glassChamber | 39 | 0 | 0 |
| reverbChamber | 39 | 0 | 0 |
| nanosplice | 36 | 0 | 0 |
| burstChamber | 32 | 0 | 0 |
| disruptor | 26 | 0 | 0 |
| shotgun | 25 | 0 | 0 |
