# Measurement: depth/hunt-default

40 seeded runs from seed 1. Options: max-wave 15, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation hunt, start-wave 14, cache 0, intercept 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 14.82 (standard error 0.06), median 15, middle half 15 to 15, range 14 to 15.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 100%, 15: 83%, 20: 0%.
- Run length: median 170 s, middle half 111 to 197 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: brute 41%, spitter 24%, bulwark 18%, skulker 12%, pod:seeder 6%.
- Where the last blow came from: out of view, marked 53%, in view 35%, out of view, unmarked 6%, underfoot 6%.
- Refits per run: median 1. Different modules offered in a run: median 3. Runs ending with three sockets full: 93%. Different socket sets at the end: 23 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 14 | 40 | 7 | 27 | 9 | 5.0 | 88.5 | 100% | 100% (100% to 100%) | 14.0 / 21.1 | 0.0 |
| 15 | 33 | 10 | 28 | 9 | 6.0 | 99.0 | 100% | 100% (100% to 100%) | 9.1 / 23.5 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 14 | 1814 | 11% / 37% / 52% | 33% / 51% / 16% | 44% / 48% / 8% | 17% / 63% / 20% | 4% | 1.8 |
| 15 | 1943 | 10% / 38% / 52% | 40% / 46% / 14% | 53% / 39% / 8% | 21% / 59% / 20% | 3% | 1.8 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 14 | 6% | 0% | 0% | 0% | Foundry 48%, Quench Hall 26%, Slag Deep 26% | Foundry 92%, Quench Hall 5%, Slag Deep 3% | Foundry 95%, Quench Hall 2%, Slag Deep 3% |
| 15 | 7% | 1% | 0% | 0% | Foundry 45%, Quench Hall 24%, Slag Deep 24%, Synod Vault 7% | Foundry 76%, Quench Hall 7%, Slag Deep 16%, Synod Vault 1% | Foundry 79%, Quench Hall 6%, Slag Deep 14%, Synod Vault 0% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 14 | 2572 | strike 76%, shot 15%, floor 9% | brute 29%, skulker 19%, spitter 15%, scout 12%, pod:seeder 9% | 40% | 1% | brute 34%, skulker 24%, scout 16%, spitter 11% | 74% / 16% / 9% / 1% |
| 15 | 3415 | strike 74%, shot 14%, floor 12% | brute 29%, skulker 16%, scout 15%, spitter 14%, pod:seeder 10% | 40% | 1% | brute 37%, skulker 21%, scout 20%, shade 8% | 72% / 16% / 10% / 2% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 14 | 5% | 21% | 0% | 0.0 |
| 15 | 5% | 17% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 14 | 5.2 | rifle 87%, shotgun 13% | rifle 50%, shotgun 21%, melee 21%, aux 9% |
| 15 | 5.1 | rifle 84%, shotgun 16% | rifle 44%, melee 24%, shotgun 22%, aux 10% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 14 | skulker 33%, brute 14%, scout 14%, spitter 10%, shade 7%, relay 6%, bulwark 6%, seeder 5%, arrestor 4% |
| 15 | skulker 32%, brute 16%, scout 14%, spitter 9%, shade 7%, bulwark 6%, relay 6%, seeder 6%, arrestor 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| nanosplice | 18 | 1 | 0 |
| burstChamber | 13 | 1 | 0 |
| slipstreamBaffles | 13 | 6 | 1 |
| ablativePlates | 12 | 2 | 1 |
| disruptor | 12 | 7 | 1 |
| glassChamber | 10 | 2 | 1 |
| reverbChamber | 9 | 1 | 3 |
| kitingProtocol | 7 | 3 | 1 |
| reservoirMesh | 3 | 0 | 2 |
| shotgun | 2 | 0 | 0 |
