# Measurement: m-siege-glassChamber

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat glassChamber, without none, elites 1, formation siege, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 273 s, middle half 257 to 288 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 14 | 6 | 2.0 | 60.3 | 100% | 100% (100% to 100%) | 11.2 / 17.7 | 0.0 |
| 8 | 40 | 0 | 16 | 6 | 2.0 | 63.8 | 100% | 100% (100% to 100%) | 11.7 / 19.5 | 0.0 |
| 9 | 40 | 0 | 19 | 6 | 3.0 | 69.4 | 100% | 100% (100% to 100%) | 11.3 / 18.1 | 0.0 |
| 10 | 40 | 0 | 20 | 7 | 3.0 | 76.1 | 100% | 100% (100% to 100%) | 7.7 / 18.3 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 23% / 59% / 18% | 32% / 57% / 11% | 15% / 60% / 25% | 7% | 2.6 |
| 8 | 1175 | 16% / 43% / 41% | 32% / 55% / 13% | 46% / 46% / 8% | 21% / 60% / 19% | 5% | 2.7 |
| 9 | 1213 | 15% / 42% / 42% | 34% / 55% / 11% | 45% / 47% / 8% | 22% / 59% / 19% | 5% | 2.6 |
| 10 | 1393 | 13% / 41% / 46% | 38% / 51% / 11% | 50% / 44% / 6% | 29% / 54% / 17% | 5% | 2.4 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 99%, Quench Hall 1% | Foundry 98%, Quench Hall 2% |
| 8 | 6% | 3% | 3% | 4% | Foundry 70%, Quench Hall 30% | Foundry 93%, Quench Hall 7% | Foundry 92%, Quench Hall 8% |
| 9 | 3% | 1% | 1% | 0% | Foundry 68%, Quench Hall 32% | Foundry 93%, Quench Hall 7% | Foundry 94%, Quench Hall 6% |
| 10 | 13% | 0% | 0% | 0% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 91%, Quench Hall 9%, Slag Deep 0% | Foundry 91%, Quench Hall 9% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 198 | strike 91%, shot 9%, floor 0% | brute 34%, bulwark 32%, scout 11%, spitter 9%, skulker 9% | 38% | 2% | brute 34%, bulwark 31%, scout 12%, relay 11% | 84% / 14% / 1% / 0% |
| 8 | 291 | strike 82%, floor 11%, shot 8% | brute 40%, bulwark 25%, pod:seeder 11%, spitter 8%, scout 6% | 36% | 2% | brute 47%, bulwark 24%, relay 12%, scout 8% | 85% / 13% / 2% / 0% |
| 9 | 452 | strike 72%, shot 14%, floor 13% | brute 40%, bulwark 19%, spitter 14%, pod:seeder 13%, skulker 5% | 33% | 1% | brute 43%, spitter 21%, bulwark 16%, relay 8% | 79% / 17% / 3% / 0% |
| 10 | 880 | strike 70%, shot 18%, floor 12% | brute 38%, bulwark 19%, spitter 18%, pod:seeder 12%, scout 6% | 34% | 1% | brute 49%, bulwark 17%, spitter 16%, scout 9% | 78% / 17% / 4% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 35% | 0% | 0.0 |
| 8 | 6% | 31% | 0% | 0.0 |
| 9 | 6% | 25% | 0% | 0.0 |
| 10 | 5% | 22% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 93%, melee 7% |
| 8 | 0.0 | rifle 100% | rifle 93%, melee 7% |
| 9 | 0.0 | rifle 100% | rifle 92%, melee 8% |
| 10 | 0.0 | rifle 100% | rifle 89%, melee 11% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 33%, scout 15%, spitter 14%, bulwark 14%, skulker 12%, relay 12%, seeder 0% |
| 8 | brute 34%, scout 13%, bulwark 13%, spitter 12%, skulker 11%, relay 10%, seeder 6% |
| 9 | brute 35%, scout 14%, bulwark 13%, spitter 13%, skulker 10%, relay 10%, seeder 6% |
| 10 | brute 33%, scout 14%, spitter 14%, bulwark 13%, skulker 12%, relay 9%, seeder 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reverbChamber | 50 | 0 | 0 |
| ablativePlates | 39 | 0 | 0 |
| reservoirMesh | 38 | 0 | 0 |
| slipstreamBaffles | 37 | 0 | 0 |
| disruptor | 37 | 0 | 0 |
| shotgun | 36 | 0 | 0 |
| kitingProtocol | 36 | 0 | 0 |
| nanosplice | 30 | 0 | 0 |
| glassChamber | 29 | 0 | 0 |
| burstChamber | 28 | 0 | 0 |
