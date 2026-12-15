# Measurement: m-breach-execution

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat execution, without none, elites 1, formation breach, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 250 s, middle half 234 to 268 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 19 | 5 | 2.0 | 53.6 | 100% | 100% (100% to 100%) | 10.8 / 19.7 | 0.0 |
| 8 | 40 | 0 | 21 | 5 | 2.0 | 55.3 | 100% | 100% (100% to 100%) | 7.7 / 19.7 | 0.0 |
| 9 | 40 | 0 | 25 | 6 | 3.0 | 65.0 | 100% | 100% (100% to 100%) | 8.2 / 15.7 | 0.0 |
| 10 | 40 | 0 | 26 | 6 | 3.0 | 71.6 | 100% | 100% (100% to 100%) | 9.9 / 16.3 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 29% / 58% / 12% | 39% / 55% / 7% | 17% / 63% / 20% | 5% | 2.0 |
| 8 | 1175 | 16% / 43% / 41% | 35% / 54% / 11% | 45% / 48% / 7% | 21% / 59% / 19% | 4% | 2.0 |
| 9 | 1213 | 16% / 42% / 42% | 42% / 49% / 9% | 55% / 41% / 4% | 24% / 63% / 12% | 4% | 1.8 |
| 10 | 1393 | 13% / 41% / 46% | 39% / 51% / 9% | 52% / 44% / 4% | 23% / 62% / 15% | 4% | 1.8 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 100%, Quench Hall 0% | Foundry 100%, Quench Hall 0% |
| 8 | 6% | 3% | 4% | 3% | Foundry 70%, Quench Hall 30% | Foundry 96%, Quench Hall 4% | Foundry 95%, Quench Hall 5% |
| 9 | 3% | 1% | 1% | 1% | Foundry 68%, Quench Hall 32% | Foundry 95%, Quench Hall 5% | Foundry 96%, Quench Hall 4% |
| 10 | 13% | 6% | 6% | 6% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 87%, Quench Hall 7%, Slag Deep 6% | Foundry 88%, Quench Hall 6%, Slag Deep 6% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 416 | strike 90%, shot 7%, floor 4% | scout 54%, brute 16%, bulwark 10%, skulker 8%, spitter 7% | 40% | 1% | scout 65%, brute 15%, bulwark 7%, skulker 6% | 79% / 17% / 4% / 0% |
| 8 | 516 | strike 85%, shot 8%, floor 7% | scout 59%, brute 12%, spitter 8%, bulwark 7%, pod:seeder 7% | 42% | 1% | scout 73%, brute 9%, spitter 5%, skulker 5% | 78% / 16% / 5% / 1% |
| 9 | 1210 | strike 78%, floor 12%, shot 10% | scout 50%, brute 18%, pod:seeder 12%, spitter 10%, bulwark 5% | 35% | 0% | scout 67%, brute 15%, spitter 7%, skulker 6% | 76% / 18% / 5% / 1% |
| 10 | 1832 | strike 80%, shot 12%, floor 8% | scout 48%, brute 19%, spitter 12%, pod:seeder 8%, bulwark 7% | 33% | 1% | scout 64%, brute 19%, spitter 6%, skulker 6% | 76% / 19% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 8% | 27% | 0% | 0.0 |
| 8 | 7% | 21% | 0% | 0.0 |
| 9 | 6% | 17% | 0% | 0.0 |
| 10 | 6% | 16% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 80%, melee 20% |
| 8 | 0.0 | rifle 100% | rifle 76%, melee 24% |
| 9 | 0.0 | rifle 100% | rifle 70%, melee 30% |
| 10 | 0.0 | rifle 100% | rifle 71%, melee 29% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | scout 62%, brute 10%, skulker 9%, spitter 7%, relay 5%, bulwark 4%, seeder 3% |
| 8 | scout 62%, brute 9%, spitter 9%, skulker 8%, bulwark 4%, relay 4%, seeder 4% |
| 9 | scout 57%, brute 10%, spitter 9%, skulker 8%, seeder 5%, relay 5%, bulwark 5% |
| 10 | scout 54%, brute 12%, spitter 10%, skulker 8%, bulwark 6%, relay 5%, seeder 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| burstChamber | 41 | 0 | 0 |
| nanosplice | 41 | 0 | 0 |
| ablativePlates | 39 | 0 | 0 |
| slipstreamBaffles | 38 | 0 | 0 |
| kitingProtocol | 37 | 0 | 0 |
| glassChamber | 37 | 0 | 0 |
| disruptor | 36 | 0 | 0 |
| reverbChamber | 31 | 0 | 0 |
| shotgun | 30 | 0 | 0 |
| reservoirMesh | 30 | 0 | 0 |
