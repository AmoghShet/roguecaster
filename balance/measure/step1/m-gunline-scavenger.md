# Measurement: m-gunline-scavenger

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat scavenger, without none, elites 1, formation gunline, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 296 s, middle half 281 to 321 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 16 | 6 | 2.0 | 60.3 | 100% | 100% (100% to 100%) | 10.8 / 17.3 | 0.0 |
| 8 | 40 | 0 | 18 | 7 | 2.0 | 68.0 | 100% | 100% (100% to 100%) | 10.9 / 17.2 | 0.0 |
| 9 | 40 | 0 | 22 | 7 | 3.0 | 81.7 | 100% | 100% (100% to 100%) | 12.7 / 20.0 | 0.0 |
| 10 | 40 | 0 | 23 | 7 | 3.0 | 85.8 | 100% | 100% (100% to 100%) | 8.4 / 17.3 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 29% / 54% / 18% | 36% / 52% / 12% | 20% / 55% / 25% | 4% | 2.9 |
| 8 | 1175 | 16% / 43% / 41% | 35% / 53% / 12% | 44% / 48% / 8% | 21% / 55% / 23% | 5% | 2.8 |
| 9 | 1213 | 15% / 42% / 42% | 46% / 46% / 8% | 58% / 38% / 4% | 27% / 62% / 11% | 5% | 2.3 |
| 10 | 1393 | 13% / 41% / 46% | 41% / 49% / 10% | 49% / 43% / 8% | 25% / 56% / 20% | 5% | 2.8 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 96%, Quench Hall 4% | Foundry 96%, Quench Hall 4% |
| 8 | 6% | 0% | 0% | 1% | Foundry 70%, Quench Hall 30% | Foundry 94%, Quench Hall 6% | Foundry 93%, Quench Hall 7% |
| 9 | 3% | 1% | 1% | 0% | Foundry 68%, Quench Hall 32% | Foundry 97%, Quench Hall 3% | Foundry 98%, Quench Hall 2% |
| 10 | 13% | 2% | 2% | 3% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 86%, Quench Hall 11%, Slag Deep 3% | Foundry 86%, Quench Hall 11%, Slag Deep 3% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 291 | strike 53%, shot 34%, floor 13% | spitter 34%, brute 22%, pod:seeder 13%, scout 11%, bulwark 9% | 26% | 1% | brute 29%, scout 24%, spitter 23%, skulker 12% | 80% / 16% / 4% / 0% |
| 8 | 484 | strike 49%, shot 38%, floor 13% | spitter 38%, brute 19%, bulwark 14%, pod:seeder 13%, scout 7% | 26% | 1% | spitter 42%, brute 24%, scout 13%, skulker 10% | 79% / 17% / 4% / 0% |
| 9 | 1329 | strike 40%, shot 38%, floor 22% | spitter 38%, pod:seeder 22%, brute 18%, bulwark 8%, scout 7% | 23% | 1% | spitter 40%, brute 30%, scout 13%, skulker 7% | 78% / 18% / 4% / 0% |
| 10 | 1356 | shot 41%, strike 41%, floor 19% | spitter 41%, brute 20%, pod:seeder 18%, bulwark 10%, scout 6% | 21% | 1% | brute 37%, spitter 29%, scout 11%, bulwark 9% | 77% / 18% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 23% | 0% | 0.0 |
| 8 | 6% | 24% | 0% | 0.0 |
| 9 | 5% | 23% | 0% | 0.0 |
| 10 | 5% | 16% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 89%, melee 11% |
| 8 | 0.0 | rifle 100% | rifle 90%, melee 10% |
| 9 | 0.0 | rifle 100% | rifle 82%, melee 18% |
| 10 | 0.0 | rifle 100% | rifle 86%, melee 14% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | spitter 28%, brute 20%, scout 18%, skulker 14%, seeder 10%, relay 5%, bulwark 5% |
| 8 | spitter 30%, brute 19%, scout 15%, skulker 12%, seeder 9%, relay 8%, bulwark 7% |
| 9 | spitter 28%, brute 19%, scout 17%, skulker 12%, seeder 10%, relay 7%, bulwark 7% |
| 10 | spitter 28%, brute 21%, scout 16%, seeder 11%, skulker 11%, bulwark 7%, relay 7% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| nanosplice | 47 | 0 | 0 |
| kitingProtocol | 43 | 0 | 0 |
| slipstreamBaffles | 39 | 0 | 0 |
| reverbChamber | 39 | 0 | 0 |
| burstChamber | 38 | 0 | 0 |
| glassChamber | 37 | 0 | 0 |
| reservoirMesh | 34 | 0 | 0 |
| ablativePlates | 34 | 0 | 0 |
| disruptor | 27 | 0 | 0 |
| shotgun | 22 | 0 | 0 |
