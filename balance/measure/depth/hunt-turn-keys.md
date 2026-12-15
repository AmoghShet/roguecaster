# Measurement: depth/hunt-turn-keys

40 seeded runs from seed 1. Options: max-wave 15, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 2.4, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation hunt, start-wave 14, cache 0, intercept 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 14.82 (standard error 0.06), median 15, middle half 15 to 15, range 14 to 15.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 100%, 15: 83%, 20: 0%.
- Run length: median 193 s, middle half 154 to 210 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: brute 70%, spitter 20%, skulker 10%.
- Where the last blow came from: in view 60%, out of view, marked 40%.
- Refits per run: median 1. Different modules offered in a run: median 3. Runs ending with three sockets full: 93%. Different socket sets at the end: 19 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 14 | 40 | 7 | 27 | 9 | 5.0 | 99.1 | 100% | 100% (100% to 100%) | 17.5 / 24.9 | 0.0 |
| 15 | 33 | 3 | 28 | 9 | 6.0 | 98.2 | 100% | 100% (100% to 100%) | 11.9 / 21.2 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 14 | 1814 | 11% / 37% / 52% | 35% / 51% / 14% | 44% / 48% / 7% | 22% / 58% / 21% | 5% | 1.9 |
| 15 | 1953 | 10% / 38% / 52% | 39% / 50% / 10% | 53% / 40% / 7% | 28% / 55% / 17% | 4% | 1.8 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 14 | 6% | 0% | 0% | 0% | Foundry 48%, Quench Hall 26%, Slag Deep 26% | Foundry 93%, Quench Hall 5%, Slag Deep 2% | Foundry 94%, Quench Hall 4%, Slag Deep 2% |
| 15 | 7% | 7% | 7% | 6% | Foundry 45%, Quench Hall 24%, Slag Deep 24%, Synod Vault 7% | Foundry 77%, Quench Hall 5%, Slag Deep 11%, Synod Vault 7% | Foundry 79%, Quench Hall 4%, Slag Deep 10%, Synod Vault 7% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 14 | 2669 | strike 79%, shot 13%, floor 8% | brute 27%, skulker 21%, scout 15%, spitter 13%, bulwark 9% | 45% | 1% | brute 30%, skulker 26%, scout 19%, shade 9% | 71% / 16% / 10% / 2% |
| 15 | 3830 | strike 75%, shot 17%, floor 8% | brute 30%, spitter 17%, scout 16%, skulker 13%, bulwark 9% | 46% | 0% | brute 35%, scout 21%, skulker 15%, spitter 12% | 70% / 18% / 9% / 3% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 14 | 4% | 23% | 0% | 0.0 |
| 15 | 4% | 16% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 14 | 4.8 | rifle 87%, shotgun 13% | rifle 50%, melee 20%, shotgun 20%, aux 10% |
| 15 | 8.1 | rifle 83%, shotgun 17% | rifle 45%, melee 24%, shotgun 23%, aux 9% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 14 | skulker 33%, brute 14%, scout 14%, spitter 10%, shade 7%, relay 6%, bulwark 6%, seeder 5%, arrestor 4% |
| 15 | skulker 32%, brute 16%, scout 14%, spitter 12%, shade 7%, relay 6%, bulwark 5%, seeder 5%, arrestor 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reservoirMesh | 15 | 1 | 2 |
| reverbChamber | 14 | 0 | 2 |
| kitingProtocol | 13 | 6 | 1 |
| nanosplice | 11 | 2 | 1 |
| slipstreamBaffles | 11 | 5 | 0 |
| burstChamber | 10 | 3 | 1 |
| glassChamber | 8 | 1 | 1 |
| disruptor | 8 | 4 | 1 |
| ablativePlates | 6 | 2 | 2 |
| shotgun | 3 | 0 | 0 |
