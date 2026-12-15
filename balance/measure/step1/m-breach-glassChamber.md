# Measurement: m-breach-glassChamber

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat glassChamber, without none, elites 1, formation breach, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 225 s, middle half 213 to 242 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: brute 50%, spitter 50%.
- Where the last blow came from: in view 100%.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 19 | 5 | 2.0 | 48.7 | 100% | 100% (100% to 100%) | 10.4 / 15.7 | 0.0 |
| 8 | 40 | 0 | 21 | 6 | 2.0 | 53.3 | 100% | 100% (100% to 100%) | 11.2 / 19.0 | 0.0 |
| 9 | 40 | 0 | 25 | 6 | 3.0 | 54.7 | 100% | 100% (100% to 100%) | 7.6 / 15.6 | 0.0 |
| 10 | 40 | 2 | 26 | 6 | 3.0 | 65.3 | 100% | 100% (100% to 100%) | 11.4 / 19.0 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 28% / 57% / 15% | 40% / 52% / 8% | 18% / 60% / 22% | 4% | 2.2 |
| 8 | 1175 | 16% / 43% / 41% | 30% / 56% / 14% | 43% / 48% / 8% | 20% / 58% / 22% | 5% | 2.1 |
| 9 | 1213 | 15% / 42% / 42% | 40% / 48% / 11% | 51% / 41% / 7% | 23% / 56% / 21% | 3% | 2.0 |
| 10 | 1393 | 13% / 41% / 46% | 36% / 52% / 12% | 49% / 44% / 6% | 26% / 58% / 16% | 5% | 2.0 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 100% | Foundry 100% |
| 8 | 6% | 3% | 3% | 3% | Foundry 70%, Quench Hall 30% | Foundry 95%, Quench Hall 5% | Foundry 95%, Quench Hall 5% |
| 9 | 3% | 1% | 1% | 1% | Foundry 68%, Quench Hall 32% | Foundry 96%, Quench Hall 4% | Foundry 95%, Quench Hall 5% |
| 10 | 13% | 7% | 6% | 7% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 85%, Quench Hall 7%, Slag Deep 7% | Foundry 87%, Quench Hall 6%, Slag Deep 7% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 323 | strike 92%, shot 6%, floor 2% | scout 61%, brute 14%, skulker 10%, bulwark 6%, spitter 6% | 51% | 2% | scout 74%, brute 11%, skulker 7%, spitter 3% | 81% / 15% / 4% / 1% |
| 8 | 513 | strike 86%, shot 8%, floor 6% | scout 63%, brute 10%, spitter 8%, pod:seeder 6%, bulwark 5% | 43% | 1% | scout 73%, brute 9%, spitter 5%, bulwark 5% | 80% / 16% / 4% / 1% |
| 9 | 1042 | strike 82%, shot 9%, floor 8% | scout 51%, brute 19%, spitter 9%, pod:seeder 8%, bulwark 7% | 38% | 1% | scout 63%, brute 18%, bulwark 6%, spitter 6% | 75% / 18% / 5% / 1% |
| 10 | 1534 | strike 84%, shot 9%, floor 7% | scout 52%, brute 22%, spitter 9%, pod:seeder 6%, skulker 4% | 43% | 0% | scout 67%, brute 20%, spitter 5%, skulker 5% | 76% / 18% / 6% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 8% | 30% | 0% | 0.0 |
| 8 | 7% | 30% | 0% | 0.0 |
| 9 | 7% | 19% | 0% | 0.0 |
| 10 | 6% | 22% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 83%, melee 17% |
| 8 | 0.0 | rifle 100% | rifle 85%, melee 15% |
| 9 | 0.0 | rifle 100% | rifle 82%, melee 18% |
| 10 | 0.0 | rifle 100% | rifle 81%, melee 19% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | scout 62%, brute 10%, skulker 9%, spitter 7%, relay 5%, bulwark 4%, seeder 3% |
| 8 | scout 61%, brute 10%, skulker 8%, spitter 7%, relay 6%, bulwark 4%, seeder 4% |
| 9 | scout 57%, brute 12%, skulker 8%, spitter 8%, relay 5%, bulwark 5%, seeder 5% |
| 10 | scout 53%, brute 14%, spitter 9%, skulker 8%, relay 6%, bulwark 5%, seeder 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| nanosplice | 44 | 0 | 0 |
| disruptor | 44 | 0 | 0 |
| glassChamber | 42 | 0 | 0 |
| kitingProtocol | 40 | 0 | 0 |
| burstChamber | 38 | 0 | 0 |
| ablativePlates | 37 | 0 | 0 |
| slipstreamBaffles | 34 | 0 | 0 |
| reverbChamber | 30 | 0 | 0 |
| reservoirMesh | 30 | 0 | 0 |
| shotgun | 21 | 0 | 0 |
