# Measurement: depth/gunline-foundry

40 seeded runs from seed 1. Options: max-wave 13, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground foundry, wagers 0, temper 0, seat none, without none, elites 1, formation gunline, start-wave 11, cache 0, intercept 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 12.95 (standard error 0.03), median 13, middle half 13 to 13, range 12 to 13.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 100%, 15: 0%, 20: 0%.
- Run length: median 263 s, middle half 248 to 288 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: spitter 33%, scout 33%, bulwark 17%, brute 17%.
- Where the last blow came from: in view 67%, out of view, marked 33%.
- Refits per run: median 2. Different modules offered in a run: median 5. Runs ending with three sockets full: 100%. Different socket sets at the end: 22 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 11 | 40 | 0 | 20 | 8 | 4.0 | 88.6 | 100% | 100% (100% to 100%) | 14.6 / 24.0 | 0.0 |
| 12 | 40 | 2 | 22 | 9 | 4.0 | 87.8 | 100% | 100% (100% to 100%) | 12.3 / 22.0 | 0.0 |
| 13 | 38 | 4 | 25 | 9 | 5.0 | 93.6 | 100% | 100% (100% to 100%) | 12.4 / 22.8 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 11 | 1552 | 12% / 40% / 48% | 31% / 53% / 16% | 40% / 50% / 10% | 18% / 57% / 25% | 4% | 2.8 |
| 12 | 1625 | 12% / 38% / 50% | 46% / 46% / 8% | 55% / 40% / 5% | 28% / 58% / 14% | 3% | 2.5 |
| 13 | 1690 | 11% / 37% / 52% | 42% / 48% / 9% | 52% / 42% / 6% | 23% / 61% / 16% | 3% | 2.5 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 11 | 6% | 0% | 0% | 0% | Foundry 55%, Quench Hall 28%, Slag Deep 17% | Foundry 100%, Quench Hall 0% | Foundry 100%, Quench Hall 0% |
| 12 | 5% | 0% | 0% | 0% | Foundry 53%, Quench Hall 27%, Slag Deep 20% | Foundry 100%, Quench Hall 0% | Foundry 100% |
| 13 | 4% | 0% | 0% | 0% | Foundry 50%, Quench Hall 26%, Slag Deep 24% | Foundry 100%, Quench Hall 0%, Slag Deep 0% | Foundry 100%, Quench Hall 0% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 11 | 960 | strike 46%, shot 27%, other 15%, floor 12% | spitter 27%, brute 22%, kind,x,y,sighter 15%, pod:seeder 12%, bulwark 11% | 29% | 1% | brute 35%, spitter 31%, scout 12%, skulker 10% | 75% / 18% / 6% / 1% |
| 12 | 1845 | strike 42%, shot 32%, floor 14%, other 11% | spitter 32%, brute 20%, pod:seeder 14%, kind,x,y,sighter 11%, bulwark 11% | 22% | 1% | brute 37%, spitter 27%, scout 14%, bulwark 11% | 78% / 16% / 5% / 1% |
| 13 | 2067 | strike 44%, shot 34%, other 12%, floor 10% | spitter 34%, brute 21%, kind,x,y,sighter 12%, pod:seeder 10%, scout 10% | 25% | 1% | brute 35%, spitter 30%, scout 19%, skulker 8% | 75% / 19% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 11 | 5% | 29% | 0% | 0.0 |
| 12 | 5% | 24% | 0% | 0.0 |
| 13 | 5% | 21% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 11 | 6.3 | rifle 91%, shotgun 9% | rifle 65%, shotgun 17%, melee 12%, aux 7% |
| 12 | 6.0 | rifle 86%, shotgun 14% | rifle 58%, shotgun 20%, melee 17%, aux 5% |
| 13 | 9.3 | rifle 84%, shotgun 16% | rifle 52%, shotgun 26%, melee 17%, aux 5% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 11 | spitter 24%, brute 17%, scout 15%, skulker 11%, sighter 10%, seeder 9%, relay 7%, bulwark 7% |
| 12 | spitter 21%, brute 19%, scout 15%, skulker 10%, seeder 9%, sighter 9%, relay 7%, bulwark 7%, arrestor 4% |
| 13 | spitter 22%, brute 17%, scout 17%, skulker 10%, seeder 9%, sighter 8%, relay 7%, bulwark 6%, arrestor 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reservoirMesh | 29 | 1 | 1 |
| disruptor | 27 | 7 | 1 |
| ablativePlates | 27 | 1 | 1 |
| reverbChamber | 27 | 1 | 4 |
| burstChamber | 25 | 4 | 1 |
| glassChamber | 25 | 3 | 3 |
| kitingProtocol | 25 | 9 | 2 |
| slipstreamBaffles | 24 | 9 | 6 |
| nanosplice | 19 | 2 | 2 |
| shotgun | 6 | 0 | 0 |
