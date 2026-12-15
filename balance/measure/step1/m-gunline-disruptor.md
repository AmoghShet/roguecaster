# Measurement: m-gunline-disruptor

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat disruptor, without none, elites 1, formation gunline, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 301 s, middle half 286 to 314 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 6 | 2.0 | 62.8 | 100% | 100% (100% to 100%) | 8.5 / 17.8 | 0.0 |
| 8 | 40 | 0 | 16 | 6 | 2.0 | 71.6 | 100% | 100% (100% to 100%) | 10.5 / 19.8 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 77.2 | 100% | 100% (100% to 100%) | 11.2 / 17.7 | 0.0 |
| 10 | 40 | 0 | 21 | 7 | 3.0 | 88.1 | 100% | 100% (100% to 100%) | 8.3 / 19.1 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 26% / 59% / 15% | 35% / 57% / 8% | 17% / 57% / 26% | 5% | 2.7 |
| 8 | 1175 | 16% / 43% / 41% | 39% / 50% / 11% | 52% / 39% / 9% | 25% / 57% / 18% | 5% | 2.7 |
| 9 | 1213 | 16% / 42% / 42% | 38% / 51% / 11% | 49% / 45% / 6% | 23% / 59% / 18% | 5% | 2.8 |
| 10 | 1393 | 13% / 41% / 46% | 37% / 50% / 13% | 45% / 47% / 9% | 19% / 56% / 24% | 5% | 2.9 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 100% | Foundry 100% |
| 8 | 6% | 2% | 2% | 3% | Foundry 70%, Quench Hall 30% | Foundry 93%, Quench Hall 7% | Foundry 92%, Quench Hall 8% |
| 9 | 3% | 3% | 4% | 2% | Foundry 68%, Quench Hall 32% | Foundry 89%, Quench Hall 11% | Foundry 90%, Quench Hall 10% |
| 10 | 13% | 6% | 5% | 6% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 85%, Quench Hall 9%, Slag Deep 6% | Foundry 86%, Quench Hall 8%, Slag Deep 6% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 316 | strike 61%, shot 24%, floor 15% | brute 27%, spitter 24%, pod:seeder 15%, scout 12%, skulker 11% | 32% | 2% | spitter 29%, brute 23%, scout 19%, skulker 12% | 79% / 17% / 3% / 0% |
| 8 | 567 | strike 48%, shot 39%, floor 13% | spitter 39%, brute 18%, bulwark 16%, pod:seeder 13%, skulker 6% | 24% | 2% | spitter 37%, brute 21%, bulwark 15%, scout 10% | 80% / 17% / 3% / 0% |
| 9 | 731 | strike 47%, shot 39%, floor 14% | spitter 39%, brute 23%, pod:seeder 14%, bulwark 12%, scout 7% | 22% | 1% | brute 41%, spitter 32%, bulwark 9%, scout 8% | 78% / 18% / 4% / 0% |
| 10 | 1233 | shot 43%, strike 40%, floor 17% | spitter 43%, brute 18%, pod:seeder 16%, bulwark 11%, scout 5% | 19% | 1% | spitter 32%, brute 30%, bulwark 12%, skulker 11% | 78% / 16% / 4% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 22% | 0% | 0.0 |
| 8 | 6% | 22% | 0% | 0.0 |
| 9 | 5% | 18% | 0% | 0.0 |
| 10 | 5% | 16% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 89%, melee 11% |
| 8 | 0.0 | rifle 100% | rifle 86%, melee 14% |
| 9 | 0.0 | rifle 100% | rifle 87%, melee 13% |
| 10 | 0.0 | rifle 100% | rifle 84%, melee 16% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | spitter 27%, brute 20%, scout 18%, skulker 14%, seeder 9%, relay 6%, bulwark 6% |
| 8 | spitter 29%, brute 19%, scout 15%, skulker 12%, seeder 9%, relay 8%, bulwark 8% |
| 9 | spitter 29%, brute 19%, scout 16%, skulker 11%, seeder 10%, relay 8%, bulwark 7% |
| 10 | spitter 28%, brute 18%, scout 16%, skulker 12%, seeder 10%, relay 8%, bulwark 8% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reverbChamber | 46 | 0 | 0 |
| ablativePlates | 42 | 0 | 0 |
| burstChamber | 42 | 0 | 0 |
| disruptor | 39 | 0 | 0 |
| kitingProtocol | 38 | 0 | 0 |
| reservoirMesh | 37 | 0 | 0 |
| nanosplice | 36 | 0 | 0 |
| slipstreamBaffles | 35 | 0 | 0 |
| glassChamber | 28 | 0 | 0 |
| shotgun | 17 | 0 | 0 |
