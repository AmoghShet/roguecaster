# Measurement: m-mixed-scavenger

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat scavenger, without none, elites 1, formation mixed, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 305 s, middle half 288 to 318 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 17 | 6 | 2.0 | 64.0 | 100% | 100% (100% to 100%) | 10.0 / 16.1 | 0.0 |
| 8 | 40 | 0 | 18 | 7 | 2.0 | 71.1 | 100% | 100% (100% to 100%) | 10.2 / 21.2 | 0.0 |
| 9 | 40 | 0 | 22 | 7 | 3.0 | 78.1 | 100% | 100% (100% to 100%) | 9.7 / 17.6 | 0.0 |
| 10 | 40 | 0 | 24 | 7 | 3.0 | 84.6 | 100% | 100% (100% to 100%) | 8.4 / 20.2 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 27% / 59% / 14% | 34% / 57% / 9% | 18% / 60% / 22% | 6% | 2.5 |
| 8 | 1175 | 16% / 43% / 41% | 38% / 53% / 10% | 48% / 48% / 4% | 25% / 63% / 12% | 5% | 2.3 |
| 9 | 1213 | 15% / 42% / 42% | 38% / 52% / 11% | 49% / 44% / 6% | 23% / 58% / 19% | 6% | 2.2 |
| 10 | 1393 | 13% / 41% / 46% | 47% / 45% / 8% | 59% / 35% / 5% | 27% / 61% / 12% | 5% | 2.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 100% | Foundry 100% |
| 8 | 6% | 6% | 6% | 5% | Foundry 70%, Quench Hall 30% | Foundry 95%, Quench Hall 5% | Foundry 95%, Quench Hall 5% |
| 9 | 3% | 3% | 3% | 2% | Foundry 68%, Quench Hall 32% | Foundry 90%, Quench Hall 10% | Foundry 91%, Quench Hall 9% |
| 10 | 13% | 0% | 1% | 0% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 94%, Quench Hall 6%, Slag Deep 1% | Foundry 95%, Quench Hall 5%, Slag Deep 1% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 322 | strike 80%, shot 14%, floor 6% | brute 33%, scout 19%, spitter 14%, bulwark 14%, skulker 10% | 38% | 1% | brute 39%, scout 25%, spitter 11%, bulwark 10% | 81% / 15% / 4% / 0% |
| 8 | 629 | strike 65%, shot 20%, floor 15% | brute 27%, spitter 20%, bulwark 17%, pod:seeder 15%, scout 12% | 27% | 1% | brute 33%, scout 21%, spitter 18%, skulker 11% | 81% / 15% / 4% / 0% |
| 9 | 1353 | strike 66%, shot 20%, floor 14% | brute 34%, spitter 20%, pod:seeder 14%, bulwark 14%, scout 12% | 30% | 1% | brute 44%, scout 20%, bulwark 14%, spitter 11% | 76% / 17% / 6% / 1% |
| 10 | 1910 | strike 62%, shot 23%, floor 16% | brute 33%, spitter 23%, pod:seeder 16%, scout 13%, bulwark 10% | 26% | 1% | brute 45%, scout 24%, spitter 17%, skulker 6% | 77% / 18% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 6% | 25% | 0% | 0.0 |
| 8 | 6% | 25% | 0% | 0.0 |
| 9 | 5% | 19% | 0% | 0.0 |
| 10 | 5% | 19% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 87%, melee 13% |
| 8 | 0.0 | rifle 100% | rifle 85%, melee 15% |
| 9 | 0.0 | rifle 100% | rifle 80%, melee 20% |
| 10 | 0.0 | rifle 100% | rifle 78%, melee 22% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | scout 26%, brute 25%, spitter 17%, skulker 15%, bulwark 8%, relay 7%, seeder 4% |
| 8 | brute 22%, scout 21%, spitter 16%, skulker 14%, relay 10%, bulwark 9%, seeder 7% |
| 9 | brute 27%, scout 20%, spitter 16%, skulker 13%, bulwark 9%, relay 8%, seeder 8% |
| 10 | brute 27%, scout 22%, spitter 16%, skulker 12%, bulwark 8%, relay 8%, seeder 7% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| burstChamber | 44 | 0 | 0 |
| disruptor | 42 | 0 | 0 |
| nanosplice | 40 | 0 | 0 |
| reverbChamber | 38 | 0 | 0 |
| slipstreamBaffles | 36 | 0 | 0 |
| ablativePlates | 35 | 0 | 0 |
| reservoirMesh | 33 | 0 | 0 |
| shotgun | 31 | 0 | 0 |
| kitingProtocol | 31 | 0 | 0 |
| glassChamber | 30 | 0 | 0 |
