# Measurement: m-hunt-aegisLattice

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat aegisLattice, without none, elites 1, formation hunt, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 274 s, middle half 251 to 291 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 5 | 2.0 | 56.2 | 100% | 100% (100% to 100%) | 11.1 / 19.4 | 0.0 |
| 8 | 40 | 0 | 17 | 6 | 2.0 | 59.7 | 100% | 100% (100% to 100%) | 7.4 / 16.4 | 0.0 |
| 9 | 40 | 0 | 20 | 6 | 3.0 | 70.4 | 100% | 100% (100% to 100%) | 11.2 / 20.3 | 0.0 |
| 10 | 40 | 0 | 22 | 6 | 3.0 | 75.0 | 100% | 100% (100% to 100%) | 8.9 / 18.6 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 31% / 54% / 15% | 41% / 50% / 9% | 21% / 56% / 23% | 5% | 2.2 |
| 8 | 1175 | 16% / 43% / 41% | 43% / 48% / 8% | 56% / 39% / 5% | 28% / 60% / 12% | 4% | 1.9 |
| 9 | 1213 | 15% / 42% / 42% | 50% / 42% / 8% | 65% / 32% / 3% | 29% / 63% / 8% | 5% | 1.9 |
| 10 | 1393 | 13% / 41% / 46% | 45% / 46% / 9% | 59% / 35% / 6% | 23% / 62% / 15% | 4% | 2.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 97%, Quench Hall 3% |
| 8 | 6% | 0% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 96%, Quench Hall 4% | Foundry 96%, Quench Hall 4% |
| 9 | 3% | 0% | 0% | 1% | Foundry 68%, Quench Hall 32% | Foundry 98%, Quench Hall 2% | Foundry 98%, Quench Hall 2% |
| 10 | 13% | 3% | 2% | 3% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 83%, Quench Hall 14%, Slag Deep 3% | Foundry 86%, Quench Hall 11%, Slag Deep 3% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 258 | strike 83%, shot 11%, floor 6% | skulker 33%, brute 21%, bulwark 19%, spitter 11%, scout 7% | 33% | 2% | skulker 28%, brute 28%, bulwark 19%, spitter 11% | 82% / 15% / 3% / 0% |
| 8 | 511 | strike 83%, shot 9%, floor 8% | brute 31%, skulker 26%, bulwark 14%, scout 11%, spitter 9% | 33% | 2% | brute 38%, skulker 25%, scout 13%, bulwark 11% | 78% / 17% / 5% / 1% |
| 9 | 949 | strike 74%, shot 15%, floor 11% | brute 29%, skulker 20%, spitter 15%, bulwark 13%, pod:seeder 11% | 25% | 1% | brute 40%, skulker 28%, scout 14%, bulwark 7% | 83% / 12% / 5% / 1% |
| 10 | 1087 | strike 68%, shot 20%, floor 12% | brute 29%, spitter 20%, skulker 18%, pod:seeder 12%, scout 10% | 27% | 1% | brute 37%, skulker 27%, spitter 16%, scout 13% | 78% / 17% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 26% | 0% | 0.0 |
| 8 | 7% | 21% | 0% | 0.0 |
| 9 | 6% | 20% | 0% | 0.0 |
| 10 | 5% | 16% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 80%, melee 20% |
| 8 | 0.0 | rifle 100% | rifle 76%, melee 24% |
| 9 | 0.0 | rifle 100% | rifle 73%, melee 27% |
| 10 | 0.0 | rifle 100% | rifle 76%, melee 24% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | skulker 46%, brute 14%, scout 13%, spitter 12%, relay 6%, bulwark 6%, seeder 3% |
| 8 | skulker 42%, brute 16%, scout 15%, spitter 9%, bulwark 7%, relay 7%, seeder 4% |
| 9 | skulker 44%, scout 14%, brute 14%, spitter 11%, bulwark 7%, relay 6%, seeder 4% |
| 10 | skulker 41%, scout 14%, brute 14%, spitter 11%, bulwark 6%, relay 6%, seeder 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| kitingProtocol | 47 | 0 | 0 |
| reverbChamber | 46 | 0 | 0 |
| reservoirMesh | 39 | 0 | 0 |
| nanosplice | 38 | 0 | 0 |
| glassChamber | 36 | 0 | 0 |
| ablativePlates | 34 | 0 | 0 |
| slipstreamBaffles | 34 | 0 | 0 |
| burstChamber | 32 | 0 | 0 |
| disruptor | 32 | 0 | 0 |
| shotgun | 22 | 0 | 0 |
