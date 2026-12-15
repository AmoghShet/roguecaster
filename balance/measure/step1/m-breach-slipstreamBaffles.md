# Measurement: m-breach-slipstreamBaffles

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat slipstreamBaffles, without none, elites 1, formation breach, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 250 s, middle half 231 to 263 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: bulwark 50%, brute 50%.
- Where the last blow came from: in view 100%.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 19 | 5 | 2.0 | 52.4 | 100% | 100% (100% to 100%) | 11.7 / 16.6 | 0.0 |
| 8 | 40 | 0 | 21 | 6 | 2.0 | 54.7 | 100% | 100% (100% to 100%) | 9.2 / 18.1 | 0.0 |
| 9 | 40 | 0 | 25 | 6 | 3.0 | 62.5 | 100% | 100% (100% to 100%) | 7.7 / 15.4 | 0.0 |
| 10 | 40 | 2 | 26 | 7 | 3.0 | 71.8 | 100% | 100% (100% to 100%) | 7.9 / 19.6 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 28% / 57% / 15% | 42% / 51% / 6% | 19% / 61% / 19% | 5% | 2.0 |
| 8 | 1175 | 16% / 43% / 41% | 38% / 50% / 12% | 52% / 41% / 7% | 27% / 59% / 15% | 4% | 1.7 |
| 9 | 1213 | 16% / 42% / 42% | 37% / 53% / 10% | 46% / 48% / 5% | 19% / 65% / 16% | 4% | 1.7 |
| 10 | 1393 | 13% / 41% / 46% | 39% / 52% / 9% | 50% / 47% / 4% | 24% / 62% / 14% | 3% | 1.7 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 100% | Foundry 100% |
| 8 | 6% | 3% | 2% | 2% | Foundry 70%, Quench Hall 30% | Foundry 97%, Quench Hall 3% | Foundry 97%, Quench Hall 3% |
| 9 | 3% | 1% | 1% | 0% | Foundry 68%, Quench Hall 32% | Foundry 96%, Quench Hall 4% | Foundry 97%, Quench Hall 3% |
| 10 | 13% | 3% | 3% | 3% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 90%, Quench Hall 7%, Slag Deep 3% | Foundry 88%, Quench Hall 8%, Slag Deep 3% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 495 | strike 91%, shot 6%, floor 3% | scout 58%, brute 18%, skulker 8%, bulwark 7%, spitter 6% | 40% | 1% | scout 63%, brute 18%, bulwark 6%, skulker 5% | 79% / 17% / 4% / 0% |
| 8 | 1198 | strike 89%, shot 6%, floor 5% | scout 63%, brute 13%, bulwark 7%, spitter 6%, skulker 5% | 41% | 1% | scout 72%, brute 14%, skulker 5%, bulwark 4% | 75% / 18% / 6% / 1% |
| 9 | 1614 | strike 82%, floor 9%, shot 9% | scout 54%, brute 18%, pod:seeder 9%, spitter 9%, bulwark 6% | 40% | 1% | scout 66%, brute 18%, skulker 5%, bulwark 5% | 71% / 21% / 7% / 1% |
| 10 | 2324 | strike 82%, shot 9%, floor 9% | scout 49%, brute 22%, spitter 9%, pod:seeder 8%, bulwark 8% | 43% | 1% | scout 62%, brute 23%, bulwark 5%, spitter 5% | 72% / 20% / 7% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 8% | 26% | 0% | 0.0 |
| 8 | 7% | 21% | 0% | 0.0 |
| 9 | 6% | 16% | 0% | 0.0 |
| 10 | 6% | 15% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 80%, melee 20% |
| 8 | 0.0 | rifle 100% | rifle 73%, melee 27% |
| 9 | 0.0 | rifle 100% | rifle 74%, melee 26% |
| 10 | 0.0 | rifle 100% | rifle 74%, melee 26% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | scout 62%, brute 10%, skulker 9%, spitter 7%, relay 5%, bulwark 4%, seeder 3% |
| 8 | scout 61%, skulker 9%, brute 9%, spitter 8%, bulwark 5%, relay 5%, seeder 3% |
| 9 | scout 57%, brute 11%, spitter 10%, skulker 7%, relay 5%, seeder 5%, bulwark 4% |
| 10 | scout 54%, brute 14%, spitter 8%, skulker 7%, relay 6%, bulwark 6%, seeder 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| burstChamber | 47 | 0 | 0 |
| kitingProtocol | 41 | 0 | 0 |
| ablativePlates | 40 | 0 | 0 |
| disruptor | 39 | 0 | 0 |
| reservoirMesh | 39 | 0 | 0 |
| slipstreamBaffles | 36 | 0 | 0 |
| glassChamber | 35 | 0 | 0 |
| reverbChamber | 34 | 0 | 0 |
| nanosplice | 34 | 0 | 0 |
| shotgun | 15 | 0 | 0 |
