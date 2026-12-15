# Measurement: m-breach-reservoirMesh

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat reservoirMesh, without none, elites 1, formation breach, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 263 s, middle half 251 to 291 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 19 | 5 | 2.0 | 59.1 | 100% | 100% (100% to 100%) | 11.7 / 18.1 | 0.0 |
| 8 | 40 | 0 | 21 | 6 | 2.0 | 60.6 | 100% | 100% (100% to 100%) | 7.8 / 19.4 | 0.0 |
| 9 | 40 | 0 | 24 | 6 | 3.0 | 68.6 | 100% | 100% (100% to 100%) | 9.1 / 16.5 | 0.0 |
| 10 | 40 | 0 | 26 | 7 | 3.0 | 74.3 | 100% | 100% (100% to 100%) | 9.4 / 17.0 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 27% / 58% / 15% | 37% / 55% / 8% | 16% / 64% / 19% | 5% | 1.9 |
| 8 | 1175 | 16% / 43% / 41% | 40% / 50% / 10% | 50% / 43% / 7% | 23% / 62% / 15% | 4% | 1.6 |
| 9 | 1213 | 16% / 42% / 42% | 38% / 51% / 11% | 47% / 46% / 7% | 23% / 62% / 15% | 4% | 1.7 |
| 10 | 1393 | 13% / 41% / 46% | 40% / 48% / 12% | 48% / 43% / 9% | 25% / 53% / 21% | 4% | 1.8 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 1% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 98%, Quench Hall 2% |
| 8 | 6% | 2% | 2% | 2% | Foundry 70%, Quench Hall 30% | Foundry 95%, Quench Hall 5% | Foundry 95%, Quench Hall 5% |
| 9 | 3% | 2% | 2% | 2% | Foundry 68%, Quench Hall 32% | Foundry 90%, Quench Hall 10% | Foundry 89%, Quench Hall 11% |
| 10 | 13% | 2% | 2% | 2% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 83%, Quench Hall 15%, Slag Deep 2% | Foundry 81%, Quench Hall 17%, Slag Deep 2% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 679 | strike 92%, shot 6%, floor 2% | scout 61%, brute 17%, skulker 7%, spitter 6%, bulwark 6% | 44% | 1% | scout 69%, brute 16%, skulker 6%, relay 3% | 79% / 16% / 5% / 0% |
| 8 | 1054 | strike 87%, shot 7%, floor 6% | scout 58%, brute 19%, spitter 7%, bulwark 7%, pod:seeder 6% | 40% | 0% | scout 69%, brute 19%, skulker 4%, bulwark 4% | 74% / 20% / 5% / 1% |
| 9 | 1812 | strike 82%, shot 10%, floor 9% | scout 54%, brute 17%, spitter 10%, pod:seeder 9%, bulwark 7% | 42% | 1% | scout 68%, brute 16%, spitter 6%, bulwark 5% | 74% / 19% / 7% / 1% |
| 10 | 2528 | strike 81%, shot 10%, floor 8% | scout 50%, brute 20%, spitter 10%, pod:seeder 8%, bulwark 7% | 42% | 0% | scout 64%, brute 20%, spitter 6%, skulker 6% | 73% / 18% / 8% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 25% | 0% | 0.0 |
| 8 | 7% | 21% | 0% | 0.0 |
| 9 | 6% | 17% | 0% | 0.0 |
| 10 | 5% | 15% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 79%, melee 21% |
| 8 | 0.0 | rifle 100% | rifle 68%, melee 32% |
| 9 | 0.0 | rifle 100% | rifle 70%, melee 30% |
| 10 | 0.0 | rifle 100% | rifle 70%, melee 30% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | scout 62%, brute 10%, skulker 9%, spitter 7%, relay 5%, bulwark 4%, seeder 3% |
| 8 | scout 61%, brute 10%, spitter 7%, skulker 7%, relay 5%, bulwark 5%, seeder 4% |
| 9 | scout 57%, brute 11%, spitter 10%, skulker 7%, bulwark 5%, seeder 5%, relay 4% |
| 10 | scout 54%, brute 13%, spitter 9%, skulker 9%, bulwark 6%, relay 5%, seeder 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| disruptor | 49 | 0 | 0 |
| reverbChamber | 44 | 0 | 0 |
| glassChamber | 41 | 0 | 0 |
| reservoirMesh | 40 | 0 | 0 |
| nanosplice | 37 | 0 | 0 |
| kitingProtocol | 33 | 0 | 0 |
| ablativePlates | 33 | 0 | 0 |
| slipstreamBaffles | 32 | 0 | 0 |
| burstChamber | 30 | 0 | 0 |
| shotgun | 21 | 0 | 0 |
