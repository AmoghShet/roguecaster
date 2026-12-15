# Measurement: m-hunt-burstChamber

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat burstChamber, without none, elites 1, formation hunt, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 238 s, middle half 225 to 250 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 5 | 2.0 | 50.8 | 100% | 100% (100% to 100%) | 10.6 / 19.2 | 0.0 |
| 8 | 40 | 0 | 17 | 6 | 2.0 | 54.7 | 100% | 100% (100% to 100%) | 10.9 / 17.7 | 0.0 |
| 9 | 40 | 0 | 20 | 6 | 3.0 | 60.6 | 100% | 100% (100% to 100%) | 9.9 / 19.3 | 0.0 |
| 10 | 40 | 0 | 22 | 7 | 3.0 | 66.5 | 100% | 100% (100% to 100%) | 11.2 / 15.2 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 25% / 57% / 18% | 36% / 52% / 13% | 18% / 57% / 25% | 5% | 2.6 |
| 8 | 1175 | 16% / 43% / 41% | 31% / 56% / 13% | 38% / 54% / 8% | 23% / 59% / 18% | 4% | 2.2 |
| 9 | 1213 | 15% / 42% / 42% | 40% / 49% / 10% | 49% / 44% / 7% | 25% / 63% / 12% | 5% | 2.1 |
| 10 | 1393 | 13% / 41% / 46% | 41% / 50% / 9% | 55% / 40% / 5% | 26% / 60% / 14% | 4% | 2.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 1% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 99%, Quench Hall 1% | Foundry 98%, Quench Hall 2% |
| 8 | 6% | 0% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 100%, Quench Hall 0% | Foundry 100%, Quench Hall 0% |
| 9 | 3% | 1% | 1% | 1% | Foundry 68%, Quench Hall 32% | Foundry 96%, Quench Hall 4% | Foundry 97%, Quench Hall 3% |
| 10 | 13% | 0% | 1% | 1% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 91%, Quench Hall 8%, Slag Deep 1% | Foundry 91%, Quench Hall 9%, Slag Deep 1% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 224 | strike 84%, shot 9%, floor 7% | skulker 42%, brute 19%, bulwark 14%, spitter 9%, pod:seeder 7% | 41% | 2% | skulker 38%, brute 23%, bulwark 17%, spitter 10% | 82% / 15% / 3% / 0% |
| 8 | 360 | strike 86%, shot 8%, floor 6% | skulker 33%, brute 26%, bulwark 12%, scout 12%, spitter 8% | 40% | 2% | skulker 37%, brute 29%, scout 14%, bulwark 10% | 80% / 15% / 4% / 1% |
| 9 | 702 | strike 73%, floor 14%, shot 13% | skulker 27%, brute 27%, pod:seeder 14%, spitter 13%, bulwark 11% | 33% | 2% | brute 35%, skulker 33%, bulwark 11%, spitter 9% | 80% / 15% / 5% / 0% |
| 10 | 1014 | strike 68%, shot 19%, floor 12% | brute 28%, skulker 20%, spitter 19%, pod:seeder 12%, bulwark 11% | 30% | 1% | brute 31%, skulker 24%, spitter 20%, bulwark 13% | 78% / 16% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 8% | 32% | 0% | 0.0 |
| 8 | 7% | 28% | 0% | 0.0 |
| 9 | 7% | 25% | 0% | 0.0 |
| 10 | 6% | 20% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 90%, melee 10% |
| 8 | 0.0 | rifle 100% | rifle 86%, melee 14% |
| 9 | 0.0 | rifle 100% | rifle 82%, melee 18% |
| 10 | 0.0 | rifle 100% | rifle 81%, melee 19% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | skulker 46%, brute 14%, scout 13%, spitter 12%, relay 6%, bulwark 6%, seeder 3% |
| 8 | skulker 42%, brute 15%, scout 14%, spitter 11%, relay 7%, bulwark 6%, seeder 5% |
| 9 | skulker 45%, brute 15%, scout 12%, spitter 11%, bulwark 6%, relay 6%, seeder 5% |
| 10 | skulker 42%, brute 15%, scout 13%, spitter 11%, relay 7%, bulwark 7%, seeder 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| kitingProtocol | 44 | 0 | 0 |
| burstChamber | 39 | 0 | 0 |
| slipstreamBaffles | 39 | 0 | 0 |
| ablativePlates | 39 | 0 | 0 |
| glassChamber | 38 | 0 | 0 |
| reservoirMesh | 37 | 0 | 0 |
| nanosplice | 34 | 0 | 0 |
| disruptor | 31 | 0 | 0 |
| reverbChamber | 30 | 0 | 0 |
| shotgun | 29 | 0 | 0 |
