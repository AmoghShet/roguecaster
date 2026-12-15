# Measurement: m-hunt-glassChamber

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat glassChamber, without none, elites 1, formation hunt, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 233 s, middle half 207 to 242 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 5 | 2.0 | 51.0 | 100% | 100% (100% to 100%) | 8.2 / 18.7 | 0.0 |
| 8 | 40 | 0 | 17 | 6 | 2.0 | 53.2 | 100% | 100% (100% to 100%) | 9.6 / 15.2 | 0.0 |
| 9 | 40 | 0 | 20 | 6 | 3.0 | 59.0 | 100% | 100% (100% to 100%) | 11.1 / 19.1 | 0.0 |
| 10 | 40 | 0 | 22 | 7 | 3.0 | 62.1 | 100% | 100% (100% to 100%) | 7.9 / 16.7 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 24% / 58% / 18% | 34% / 55% / 12% | 16% / 57% / 27% | 5% | 2.7 |
| 8 | 1175 | 16% / 43% / 41% | 32% / 56% / 12% | 41% / 49% / 10% | 23% / 58% / 19% | 4% | 2.3 |
| 9 | 1213 | 16% / 42% / 42% | 31% / 56% / 13% | 40% / 50% / 9% | 14% / 64% / 22% | 5% | 2.5 |
| 10 | 1393 | 13% / 41% / 46% | 33% / 55% / 12% | 41% / 50% / 9% | 19% / 58% / 23% | 4% | 2.3 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 1% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 97%, Quench Hall 3% |
| 8 | 6% | 1% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 97%, Quench Hall 3% | Foundry 96%, Quench Hall 4% |
| 9 | 3% | 2% | 2% | 1% | Foundry 68%, Quench Hall 32% | Foundry 92%, Quench Hall 8% | Foundry 91%, Quench Hall 9% |
| 10 | 13% | 2% | 2% | 2% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 86%, Quench Hall 12%, Slag Deep 2% | Foundry 86%, Quench Hall 12%, Slag Deep 2% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 160 | strike 82%, shot 12%, floor 6% | skulker 36%, brute 21%, bulwark 15%, spitter 12%, scout 7% | 36% | 3% | skulker 28%, brute 25%, bulwark 22%, relay 9% | 83% / 15% / 2% / 0% |
| 8 | 309 | strike 82%, floor 11%, shot 8% | skulker 36%, brute 21%, bulwark 11%, pod:seeder 11%, scout 10% | 41% | 2% | skulker 40%, brute 24%, scout 12%, spitter 10% | 78% / 18% / 4% / 1% |
| 9 | 450 | strike 82%, shot 10%, floor 8% | skulker 34%, brute 23%, bulwark 13%, spitter 10%, scout 8% | 29% | 2% | skulker 40%, brute 23%, scout 12%, bulwark 9% | 82% / 14% / 3% / 1% |
| 10 | 784 | strike 78%, shot 12%, floor 10% | skulker 27%, brute 25%, bulwark 13%, spitter 12%, scout 11% | 35% | 1% | skulker 33%, brute 30%, scout 12%, bulwark 12% | 78% / 16% / 6% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 8% | 33% | 0% | 0.0 |
| 8 | 8% | 29% | 0% | 0.0 |
| 9 | 7% | 26% | 0% | 0.0 |
| 10 | 6% | 21% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 92%, melee 8% |
| 8 | 0.0 | rifle 100% | rifle 85%, melee 15% |
| 9 | 0.0 | rifle 100% | rifle 88%, melee 12% |
| 10 | 0.0 | rifle 100% | rifle 86%, melee 14% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | skulker 46%, brute 14%, scout 13%, spitter 12%, relay 6%, bulwark 6%, seeder 3% |
| 8 | skulker 42%, scout 14%, brute 13%, spitter 10%, relay 8%, seeder 6%, bulwark 6% |
| 9 | skulker 45%, brute 15%, scout 12%, spitter 10%, relay 7%, bulwark 6%, seeder 5% |
| 10 | skulker 42%, brute 14%, scout 14%, spitter 12%, relay 7%, bulwark 7%, seeder 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| slipstreamBaffles | 48 | 0 | 0 |
| reservoirMesh | 46 | 0 | 0 |
| burstChamber | 44 | 0 | 0 |
| glassChamber | 41 | 0 | 0 |
| disruptor | 39 | 0 | 0 |
| ablativePlates | 38 | 0 | 0 |
| nanosplice | 29 | 0 | 0 |
| kitingProtocol | 29 | 0 | 0 |
| reverbChamber | 24 | 0 | 0 |
| shotgun | 22 | 0 | 0 |
