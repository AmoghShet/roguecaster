# Measurement: depth/breach-foundry

40 seeded runs from seed 1. Options: max-wave 9, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground foundry, wagers 0, temper 0, seat none, without none, elites 1, formation breach, start-wave 7, cache 0, intercept 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 9.00 (standard error 0.00), median 9, middle half 9 to 9, range 9 to 9.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 192 s, middle half 176 to 217 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 2. Different modules offered in a run: median 6. Runs ending with three sockets full: 100%. Different socket sets at the end: 20 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 6 | 2.0 | 58.9 | 100% | 100% (100% to 100%) | 10.7 / 21.8 | 0.0 |
| 8 | 40 | 0 | 17 | 7 | 2.0 | 70.2 | 100% | 100% (100% to 100%) | 12.6 / 23.4 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 65.8 | 100% | 100% (100% to 100%) | 10.5 / 19.3 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 28% / 57% / 14% | 37% / 52% / 10% | 16% / 56% / 28% | 4% | 2.2 |
| 8 | 1175 | 16% / 43% / 41% | 39% / 51% / 10% | 47% / 47% / 7% | 24% / 59% / 17% | 4% | 2.0 |
| 9 | 1213 | 16% / 42% / 42% | 48% / 46% / 7% | 56% / 38% / 5% | 28% / 60% / 12% | 3% | 1.9 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 100%, Quench Hall 0% | Foundry 100%, Quench Hall 0% |
| 8 | 6% | 2% | 1% | 1% | Foundry 70%, Quench Hall 30% | Foundry 99%, Quench Hall 1% | Foundry 100%, Quench Hall 0% |
| 9 | 3% | 0% | 0% | 0% | Foundry 68%, Quench Hall 32% | Foundry 100%, Quench Hall 0% | Foundry 100%, Quench Hall 0% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 263 | strike 77%, shot 12%, floor 12% | scout 30%, brute 16%, bulwark 13%, spitter 12%, pod:seeder 12% | 32% | 2% | scout 49%, brute 16%, skulker 10%, spitter 8% | 79% / 18% / 3% / 0% |
| 8 | 408 | strike 83%, shot 10%, floor 7% | scout 40%, brute 15%, bulwark 10%, spitter 10%, skulker 9% | 34% | 1% | scout 51%, brute 15%, skulker 8%, spitter 8% | 79% / 17% / 4% / 0% |
| 9 | 669 | strike 71%, floor 17%, shot 12% | scout 33%, pod:seeder 17%, brute 15%, spitter 12%, bulwark 9% | 28% | 1% | scout 52%, brute 19%, skulker 8%, ram 7% | 80% / 16% / 4% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 33% | 0% | 0.0 |
| 8 | 6% | 33% | 0% | 0.0 |
| 9 | 6% | 24% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 5.4 | rifle 88%, shotgun 12% | rifle 58%, shotgun 27%, melee 13%, aux 2% |
| 8 | 7.7 | rifle 84%, shotgun 16% | rifle 55%, shotgun 25%, melee 18%, aux 3% |
| 9 | 7.8 | rifle 78%, shotgun 22% | rifle 44%, shotgun 35%, melee 19%, aux 3% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | scout 38%, ram 18%, brute 12%, skulker 10%, spitter 9%, bulwark 5%, relay 5%, seeder 3% |
| 8 | scout 40%, ram 17%, brute 11%, skulker 9%, spitter 9%, relay 7%, bulwark 5%, seeder 3% |
| 9 | scout 42%, ram 15%, skulker 10%, brute 9%, spitter 8%, bulwark 5%, seeder 5%, relay 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| disruptor | 34 | 9 | 0 |
| reverbChamber | 27 | 1 | 3 |
| nanosplice | 27 | 2 | 3 |
| ablativePlates | 26 | 5 | 1 |
| burstChamber | 25 | 4 | 1 |
| glassChamber | 25 | 2 | 3 |
| kitingProtocol | 25 | 10 | 2 |
| reservoirMesh | 23 | 3 | 6 |
| slipstreamBaffles | 20 | 3 | 4 |
| shotgun | 8 | 0 | 0 |
