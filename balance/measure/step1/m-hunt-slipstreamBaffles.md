# Measurement: m-hunt-slipstreamBaffles

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat slipstreamBaffles, without none, elites 1, formation hunt, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 251 s, middle half 238 to 268 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 5 | 2.0 | 57.5 | 100% | 100% (100% to 100%) | 9.8 / 18.8 | 0.0 |
| 8 | 40 | 0 | 16 | 6 | 2.0 | 54.7 | 100% | 100% (100% to 100%) | 8.7 / 16.1 | 0.0 |
| 9 | 40 | 0 | 20 | 6 | 3.0 | 66.6 | 100% | 100% (100% to 100%) | 11.7 / 19.0 | 0.0 |
| 10 | 40 | 0 | 22 | 6 | 3.0 | 72.4 | 100% | 100% (100% to 100%) | 8.5 / 18.2 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 27% / 57% / 17% | 39% / 52% / 9% | 20% / 57% / 23% | 5% | 2.5 |
| 8 | 1175 | 16% / 43% / 41% | 36% / 53% / 11% | 44% / 49% / 7% | 23% / 62% / 15% | 4% | 2.4 |
| 9 | 1213 | 15% / 42% / 42% | 42% / 46% / 12% | 56% / 36% / 8% | 22% / 65% / 13% | 5% | 2.1 |
| 10 | 1393 | 13% / 41% / 46% | 37% / 49% / 14% | 50% / 42% / 8% | 20% / 61% / 19% | 5% | 2.2 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 1% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 98%, Quench Hall 2% |
| 8 | 6% | 0% | 0% | 1% | Foundry 70%, Quench Hall 30% | Foundry 97%, Quench Hall 3% | Foundry 96%, Quench Hall 4% |
| 9 | 3% | 2% | 2% | 1% | Foundry 68%, Quench Hall 32% | Foundry 88%, Quench Hall 12% | Foundry 91%, Quench Hall 9% |
| 10 | 13% | 2% | 3% | 3% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 84%, Quench Hall 14%, Slag Deep 2% | Foundry 86%, Quench Hall 11%, Slag Deep 3% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 269 | strike 88%, shot 7%, floor 4% | skulker 37%, brute 26%, bulwark 13%, scout 10%, spitter 7% | 36% | 2% | skulker 34%, brute 24%, bulwark 17%, scout 13% | 82% / 15% / 3% / 0% |
| 8 | 443 | strike 77%, shot 15%, floor 8% | skulker 28%, brute 23%, spitter 15%, bulwark 15%, scout 10% | 31% | 2% | skulker 35%, brute 25%, bulwark 15%, scout 13% | 82% / 15% / 3% / 0% |
| 9 | 998 | strike 71%, shot 16%, floor 13% | skulker 25%, brute 24%, spitter 16%, pod:seeder 13%, scout 11% | 28% | 1% | skulker 32%, brute 27%, spitter 16%, scout 14% | 80% / 16% / 4% / 0% |
| 10 | 1199 | strike 70%, shot 18%, floor 12% | brute 31%, skulker 19%, spitter 18%, pod:seeder 11%, bulwark 11% | 29% | 1% | brute 42%, skulker 27%, spitter 13%, scout 8% | 79% / 16% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 8% | 28% | 0% | 0.0 |
| 8 | 7% | 23% | 0% | 0.0 |
| 9 | 6% | 23% | 0% | 0.0 |
| 10 | 5% | 20% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 86%, melee 14% |
| 8 | 0.0 | rifle 100% | rifle 83%, melee 17% |
| 9 | 0.0 | rifle 100% | rifle 78%, melee 22% |
| 10 | 0.0 | rifle 100% | rifle 80%, melee 20% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | skulker 46%, brute 14%, scout 13%, spitter 12%, relay 6%, bulwark 6%, seeder 3% |
| 8 | skulker 42%, brute 16%, spitter 12%, scout 12%, relay 7%, bulwark 6%, seeder 5% |
| 9 | skulker 44%, scout 15%, brute 14%, spitter 10%, relay 6%, bulwark 6%, seeder 5% |
| 10 | skulker 42%, brute 14%, scout 14%, spitter 12%, relay 7%, bulwark 7%, seeder 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| nanosplice | 44 | 0 | 0 |
| reverbChamber | 40 | 0 | 0 |
| disruptor | 38 | 0 | 0 |
| slipstreamBaffles | 36 | 0 | 0 |
| burstChamber | 36 | 0 | 0 |
| glassChamber | 36 | 0 | 0 |
| ablativePlates | 34 | 0 | 0 |
| kitingProtocol | 34 | 0 | 0 |
| reservoirMesh | 34 | 0 | 0 |
| shotgun | 28 | 0 | 0 |
