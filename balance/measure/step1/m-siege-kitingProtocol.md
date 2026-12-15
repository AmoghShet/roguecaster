# Measurement: m-siege-kitingProtocol

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat kitingProtocol, without none, elites 1, formation siege, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 308 s, middle half 286 to 321 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: brute 100%.
- Where the last blow came from: in view 100%.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 14 | 6 | 2.0 | 70.8 | 100% | 100% (100% to 100%) | 10.2 / 17.8 | 0.0 |
| 8 | 40 | 0 | 15 | 6 | 2.0 | 75.2 | 100% | 100% (100% to 100%) | 8.1 / 16.6 | 0.0 |
| 9 | 40 | 0 | 19 | 6 | 3.0 | 76.5 | 100% | 100% (100% to 100%) | 9.8 / 15.4 | 0.0 |
| 10 | 40 | 1 | 20 | 7 | 3.0 | 86.9 | 100% | 100% (100% to 100%) | 11.0 / 16.2 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 25% / 59% / 15% | 34% / 56% / 11% | 15% / 59% / 25% | 7% | 2.4 |
| 8 | 1175 | 16% / 43% / 41% | 37% / 53% / 10% | 46% / 47% / 7% | 20% / 64% / 16% | 6% | 2.2 |
| 9 | 1213 | 16% / 42% / 42% | 42% / 49% / 9% | 55% / 40% / 4% | 23% / 66% / 12% | 5% | 2.0 |
| 10 | 1393 | 13% / 41% / 46% | 41% / 49% / 10% | 50% / 44% / 6% | 22% / 63% / 15% | 5% | 2.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 1% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 96%, Quench Hall 4% | Foundry 96%, Quench Hall 4% |
| 8 | 6% | 4% | 6% | 6% | Foundry 70%, Quench Hall 30% | Foundry 92%, Quench Hall 8% | Foundry 92%, Quench Hall 8% |
| 9 | 3% | 2% | 3% | 2% | Foundry 68%, Quench Hall 32% | Foundry 92%, Quench Hall 8% | Foundry 93%, Quench Hall 7% |
| 10 | 13% | 5% | 5% | 4% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 88%, Quench Hall 7%, Slag Deep 5% | Foundry 88%, Quench Hall 7%, Slag Deep 5% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 347 | strike 90%, shot 9%, floor 0% | brute 40%, bulwark 31%, spitter 9%, skulker 8%, scout 8% | 32% | 2% | brute 42%, bulwark 27%, scout 11%, relay 7% | 82% / 16% / 2% / 0% |
| 8 | 692 | strike 79%, floor 10%, shot 10% | brute 44%, bulwark 25%, pod:seeder 10%, spitter 10%, skulker 4% | 32% | 1% | brute 50%, bulwark 20%, spitter 14%, relay 6% | 78% / 19% / 3% / 0% |
| 9 | 1323 | strike 76%, shot 12%, floor 12% | brute 45%, bulwark 20%, spitter 12%, pod:seeder 12%, scout 7% | 30% | 0% | brute 57%, bulwark 18%, scout 9%, spitter 7% | 77% / 18% / 4% / 0% |
| 10 | 1649 | strike 70%, shot 18%, floor 12% | brute 41%, bulwark 19%, spitter 18%, pod:seeder 11%, scout 6% | 27% | 1% | brute 51%, bulwark 16%, spitter 15%, scout 10% | 76% / 19% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 6% | 27% | 0% | 0.0 |
| 8 | 6% | 23% | 0% | 0.0 |
| 9 | 5% | 18% | 0% | 0.0 |
| 10 | 5% | 17% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 86%, melee 14% |
| 8 | 0.0 | rifle 100% | rifle 87%, melee 13% |
| 9 | 0.0 | rifle 100% | rifle 80%, melee 20% |
| 10 | 0.0 | rifle 100% | rifle 77%, melee 23% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 33%, scout 15%, spitter 14%, bulwark 14%, skulker 12%, relay 12%, seeder 0% |
| 8 | brute 36%, scout 13%, bulwark 13%, spitter 11%, relay 11%, skulker 10%, seeder 5% |
| 9 | brute 36%, scout 16%, bulwark 13%, skulker 11%, spitter 11%, relay 9%, seeder 5% |
| 10 | brute 33%, scout 16%, spitter 12%, bulwark 12%, skulker 11%, relay 9%, seeder 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| disruptor | 42 | 0 | 0 |
| burstChamber | 40 | 0 | 0 |
| reservoirMesh | 38 | 0 | 0 |
| ablativePlates | 38 | 0 | 0 |
| glassChamber | 37 | 0 | 0 |
| slipstreamBaffles | 34 | 0 | 0 |
| reverbChamber | 34 | 0 | 0 |
| nanosplice | 33 | 0 | 0 |
| kitingProtocol | 33 | 0 | 0 |
| shotgun | 31 | 0 | 0 |
