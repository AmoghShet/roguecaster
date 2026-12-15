# Measurement: m-siege-ablativePlates

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat ablativePlates, without none, elites 1, formation siege, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 302 s, middle half 289 to 320 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 14 | 6 | 2.0 | 70.5 | 100% | 100% (100% to 100%) | 11.6 / 19.9 | 0.0 |
| 8 | 40 | 0 | 15 | 6 | 2.0 | 69.5 | 100% | 100% (100% to 100%) | 9.3 / 20.0 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 76.9 | 100% | 100% (100% to 100%) | 11.9 / 17.3 | 0.0 |
| 10 | 40 | 0 | 21 | 7 | 3.0 | 81.6 | 100% | 100% (100% to 100%) | 11.6 / 23.3 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 27% / 57% / 16% | 38% / 51% / 11% | 18% / 59% / 22% | 7% | 2.3 |
| 8 | 1175 | 16% / 43% / 41% | 32% / 56% / 12% | 43% / 51% / 6% | 19% / 64% / 17% | 5% | 2.3 |
| 9 | 1213 | 16% / 42% / 42% | 38% / 51% / 12% | 51% / 44% / 5% | 23% / 61% / 16% | 5% | 1.9 |
| 10 | 1393 | 13% / 41% / 46% | 38% / 50% / 12% | 47% / 46% / 7% | 24% / 57% / 19% | 5% | 2.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 99%, Quench Hall 1% | Foundry 98%, Quench Hall 2% |
| 8 | 6% | 7% | 7% | 7% | Foundry 70%, Quench Hall 30% | Foundry 92%, Quench Hall 8% | Foundry 93%, Quench Hall 7% |
| 9 | 3% | 3% | 5% | 4% | Foundry 68%, Quench Hall 32% | Foundry 93%, Quench Hall 7% | Foundry 93%, Quench Hall 7% |
| 10 | 13% | 3% | 2% | 3% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 88%, Quench Hall 10%, Slag Deep 3% | Foundry 90%, Quench Hall 8%, Slag Deep 2% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 280 | strike 84%, shot 14%, floor 1% | brute 37%, bulwark 28%, spitter 14%, skulker 8%, scout 8% | 28% | 2% | brute 40%, bulwark 21%, scout 12%, spitter 11% | 85% / 14% / 1% / 0% |
| 8 | 572 | strike 77%, floor 12%, shot 11% | brute 42%, bulwark 21%, pod:seeder 12%, spitter 11%, scout 7% | 26% | 1% | brute 53%, bulwark 20%, spitter 10%, scout 10% | 81% / 16% / 3% / 0% |
| 9 | 1110 | strike 78%, shot 12%, floor 10% | brute 45%, bulwark 21%, spitter 12%, pod:seeder 10%, scout 6% | 31% | 1% | brute 57%, bulwark 19%, spitter 10%, scout 6% | 78% / 18% / 3% / 0% |
| 10 | 1563 | strike 72%, shot 15%, floor 13% | brute 42%, bulwark 17%, spitter 15%, pod:seeder 13%, scout 9% | 29% | 1% | brute 58%, bulwark 14%, scout 14%, spitter 9% | 77% / 18% / 4% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 6% | 32% | 0% | 0.0 |
| 8 | 6% | 25% | 0% | 0.0 |
| 9 | 5% | 23% | 0% | 0.0 |
| 10 | 5% | 20% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 89%, melee 11% |
| 8 | 0.0 | rifle 100% | rifle 86%, melee 14% |
| 9 | 0.0 | rifle 100% | rifle 83%, melee 17% |
| 10 | 0.0 | rifle 100% | rifle 82%, melee 18% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 33%, scout 15%, spitter 14%, bulwark 14%, skulker 12%, relay 12%, seeder 0% |
| 8 | brute 35%, scout 14%, bulwark 13%, skulker 11%, spitter 10%, relay 10%, seeder 6% |
| 9 | brute 36%, scout 14%, bulwark 13%, spitter 11%, skulker 11%, relay 9%, seeder 5% |
| 10 | brute 34%, scout 16%, spitter 14%, bulwark 12%, skulker 10%, relay 9%, seeder 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reservoirMesh | 49 | 0 | 0 |
| kitingProtocol | 46 | 0 | 0 |
| burstChamber | 41 | 0 | 0 |
| reverbChamber | 37 | 0 | 0 |
| disruptor | 37 | 0 | 0 |
| glassChamber | 36 | 0 | 0 |
| nanosplice | 35 | 0 | 0 |
| ablativePlates | 30 | 0 | 0 |
| slipstreamBaffles | 26 | 0 | 0 |
| shotgun | 23 | 0 | 0 |
