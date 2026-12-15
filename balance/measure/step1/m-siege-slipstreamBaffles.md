# Measurement: m-siege-slipstreamBaffles

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat slipstreamBaffles, without none, elites 1, formation siege, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 296 s, middle half 283 to 316 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 14 | 6 | 2.0 | 68.0 | 100% | 100% (100% to 100%) | 11.1 / 17.3 | 0.0 |
| 8 | 40 | 0 | 16 | 6 | 2.0 | 65.8 | 100% | 100% (100% to 100%) | 11.8 / 16.0 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 75.6 | 100% | 100% (100% to 100%) | 8.9 / 19.4 | 0.0 |
| 10 | 40 | 0 | 21 | 7 | 3.0 | 86.6 | 100% | 100% (100% to 100%) | 8.5 / 18.7 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 25% / 59% / 15% | 33% / 59% / 9% | 18% / 61% / 21% | 6% | 2.6 |
| 8 | 1175 | 16% / 43% / 41% | 33% / 55% / 12% | 44% / 49% / 6% | 22% / 60% / 18% | 5% | 2.4 |
| 9 | 1213 | 15% / 42% / 42% | 38% / 51% / 12% | 47% / 46% / 6% | 21% / 58% / 21% | 6% | 2.3 |
| 10 | 1393 | 13% / 41% / 46% | 37% / 52% / 10% | 51% / 43% / 6% | 23% / 58% / 19% | 6% | 2.2 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 95%, Quench Hall 5% | Foundry 95%, Quench Hall 5% |
| 8 | 6% | 2% | 2% | 2% | Foundry 70%, Quench Hall 30% | Foundry 90%, Quench Hall 10% | Foundry 90%, Quench Hall 10% |
| 9 | 3% | 3% | 3% | 3% | Foundry 68%, Quench Hall 32% | Foundry 91%, Quench Hall 9% | Foundry 91%, Quench Hall 9% |
| 10 | 13% | 5% | 4% | 5% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 85%, Quench Hall 10%, Slag Deep 5% | Foundry 87%, Quench Hall 8%, Slag Deep 5% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 254 | strike 89%, shot 9%, floor 2% | brute 39%, bulwark 31%, spitter 9%, skulker 7%, scout 7% | 38% | 1% | brute 41%, bulwark 30%, relay 10%, spitter 8% | 82% / 16% / 2% / 0% |
| 8 | 487 | strike 77%, floor 12%, shot 11% | brute 40%, bulwark 23%, pod:seeder 12%, spitter 11%, skulker 6% | 35% | 2% | brute 49%, bulwark 21%, skulker 8%, spitter 8% | 80% / 18% / 3% / 0% |
| 9 | 986 | strike 77%, floor 16%, shot 7% | brute 44%, bulwark 19%, pod:seeder 16%, scout 8%, spitter 7% | 29% | 1% | brute 48%, bulwark 18%, scout 14%, spitter 9% | 81% / 15% / 3% / 0% |
| 10 | 1410 | strike 69%, shot 19%, floor 13% | brute 41%, spitter 19%, bulwark 17%, pod:seeder 12%, scout 6% | 29% | 1% | brute 55%, bulwark 19%, spitter 11%, scout 7% | 76% / 19% / 4% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 6% | 30% | 0% | 0.0 |
| 8 | 6% | 25% | 0% | 0.0 |
| 9 | 5% | 21% | 0% | 0.0 |
| 10 | 5% | 18% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 88%, melee 12% |
| 8 | 0.0 | rifle 100% | rifle 88%, melee 12% |
| 9 | 0.0 | rifle 100% | rifle 82%, melee 18% |
| 10 | 0.0 | rifle 100% | rifle 83%, melee 17% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 33%, scout 15%, spitter 14%, bulwark 14%, skulker 12%, relay 12%, seeder 0% |
| 8 | brute 34%, scout 14%, bulwark 13%, skulker 12%, relay 11%, spitter 11%, seeder 6% |
| 9 | brute 34%, scout 15%, bulwark 13%, skulker 11%, spitter 11%, relay 10%, seeder 7% |
| 10 | brute 33%, scout 17%, spitter 13%, bulwark 12%, skulker 11%, relay 9%, seeder 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| burstChamber | 42 | 0 | 0 |
| disruptor | 41 | 0 | 0 |
| reverbChamber | 40 | 0 | 0 |
| reservoirMesh | 38 | 0 | 0 |
| ablativePlates | 37 | 0 | 0 |
| slipstreamBaffles | 37 | 0 | 0 |
| nanosplice | 35 | 0 | 0 |
| kitingProtocol | 35 | 0 | 0 |
| glassChamber | 29 | 0 | 0 |
| shotgun | 26 | 0 | 0 |
