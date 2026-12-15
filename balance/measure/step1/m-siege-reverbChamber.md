# Measurement: m-siege-reverbChamber

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat reverbChamber, without none, elites 1, formation siege, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 291 s, middle half 275 to 311 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 14 | 6 | 2.0 | 69.4 | 100% | 100% (100% to 100%) | 10.7 / 17.5 | 0.0 |
| 8 | 40 | 0 | 15 | 6 | 2.0 | 67.1 | 100% | 100% (100% to 100%) | 11.5 / 17.2 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 75.8 | 100% | 100% (100% to 100%) | 9.7 / 17.6 | 0.0 |
| 10 | 40 | 0 | 20 | 7 | 3.0 | 79.5 | 100% | 100% (100% to 100%) | 8.2 / 20.2 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 26% / 58% / 16% | 33% / 57% / 10% | 16% / 58% / 26% | 6% | 2.4 |
| 8 | 1175 | 16% / 43% / 41% | 38% / 52% / 10% | 51% / 46% / 3% | 24% / 64% / 12% | 4% | 2.2 |
| 9 | 1213 | 15% / 42% / 42% | 31% / 58% / 11% | 42% / 51% / 6% | 21% / 60% / 20% | 6% | 2.3 |
| 10 | 1393 | 13% / 41% / 46% | 29% / 58% / 13% | 38% / 52% / 10% | 15% / 60% / 26% | 5% | 2.3 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 1% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 96%, Quench Hall 4% | Foundry 96%, Quench Hall 4% |
| 8 | 6% | 3% | 3% | 3% | Foundry 70%, Quench Hall 30% | Foundry 94%, Quench Hall 6% | Foundry 93%, Quench Hall 7% |
| 9 | 3% | 3% | 4% | 4% | Foundry 68%, Quench Hall 32% | Foundry 91%, Quench Hall 9% | Foundry 90%, Quench Hall 10% |
| 10 | 13% | 4% | 3% | 3% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 75%, Quench Hall 21%, Slag Deep 4% | Foundry 77%, Quench Hall 20%, Slag Deep 3% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 283 | strike 88%, shot 10%, floor 2% | brute 35%, bulwark 31%, spitter 10%, scout 10%, skulker 9% | 33% | 1% | brute 41%, bulwark 24%, scout 12%, relay 8% | 84% / 14% / 2% / 0% |
| 8 | 615 | strike 80%, shot 11%, floor 10% | brute 38%, bulwark 29%, spitter 11%, pod:seeder 10%, skulker 5% | 29% | 1% | brute 43%, bulwark 29%, spitter 12%, scout 7% | 80% / 17% / 2% / 0% |
| 9 | 891 | strike 76%, shot 14%, floor 11% | brute 44%, bulwark 19%, spitter 14%, pod:seeder 11%, scout 7% | 34% | 1% | brute 53%, spitter 16%, bulwark 14%, scout 10% | 79% / 17% / 4% / 0% |
| 10 | 1295 | strike 72%, shot 15%, floor 13% | brute 40%, bulwark 20%, spitter 15%, pod:seeder 12%, scout 7% | 35% | 1% | brute 49%, bulwark 19%, spitter 18%, scout 7% | 71% / 23% / 6% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 6% | 30% | 0% | 0.0 |
| 8 | 6% | 25% | 0% | 0.0 |
| 9 | 5% | 22% | 0% | 0.0 |
| 10 | 5% | 16% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 84%, melee 12%, aux 4% |
| 8 | 0.0 | rifle 100% | rifle 82%, melee 14%, aux 4% |
| 9 | 0.0 | rifle 100% | rifle 81%, melee 14%, aux 6% |
| 10 | 0.0 | rifle 100% | rifle 74%, melee 19%, aux 7% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 33%, scout 15%, spitter 14%, bulwark 14%, skulker 12%, relay 12%, seeder 0% |
| 8 | brute 36%, bulwark 13%, scout 12%, skulker 11%, spitter 11%, relay 11%, seeder 6% |
| 9 | brute 35%, spitter 14%, scout 13%, bulwark 12%, skulker 11%, relay 10%, seeder 6% |
| 10 | brute 34%, scout 15%, bulwark 12%, spitter 12%, skulker 11%, relay 9%, seeder 7% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| kitingProtocol | 44 | 0 | 0 |
| reverbChamber | 41 | 0 | 0 |
| ablativePlates | 40 | 0 | 0 |
| disruptor | 40 | 0 | 0 |
| nanosplice | 38 | 0 | 0 |
| glassChamber | 34 | 0 | 0 |
| burstChamber | 34 | 0 | 0 |
| reservoirMesh | 33 | 0 | 0 |
| slipstreamBaffles | 29 | 0 | 0 |
| shotgun | 27 | 0 | 0 |
