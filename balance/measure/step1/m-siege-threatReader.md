# Measurement: m-siege-threatReader

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat threatReader, without none, elites 1, formation siege, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 295 s, middle half 273 to 323 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 14 | 6 | 2.0 | 65.7 | 100% | 100% (100% to 100%) | 11.6 / 16.3 | 0.0 |
| 8 | 40 | 0 | 15 | 6 | 2.0 | 65.3 | 100% | 100% (100% to 100%) | 11.3 / 19.0 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 76.8 | 100% | 100% (100% to 100%) | 8.4 / 19.0 | 0.0 |
| 10 | 40 | 0 | 20 | 7 | 3.0 | 81.5 | 100% | 100% (100% to 100%) | 11.7 / 20.1 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 29% / 57% / 14% | 38% / 52% / 10% | 17% / 63% / 19% | 7% | 2.3 |
| 8 | 1175 | 16% / 43% / 41% | 35% / 51% / 14% | 44% / 45% / 11% | 22% / 59% / 18% | 5% | 2.4 |
| 9 | 1213 | 15% / 42% / 42% | 41% / 50% / 8% | 53% / 43% / 5% | 26% / 61% / 13% | 5% | 1.9 |
| 10 | 1393 | 13% / 41% / 46% | 44% / 47% / 9% | 58% / 36% / 6% | 27% / 57% / 16% | 4% | 2.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 100%, Quench Hall 0% | Foundry 100%, Quench Hall 0% |
| 8 | 6% | 2% | 2% | 3% | Foundry 70%, Quench Hall 30% | Foundry 93%, Quench Hall 7% | Foundry 93%, Quench Hall 7% |
| 9 | 3% | 1% | 2% | 1% | Foundry 68%, Quench Hall 32% | Foundry 97%, Quench Hall 3% | Foundry 96%, Quench Hall 4% |
| 10 | 13% | 3% | 2% | 3% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 89%, Quench Hall 8%, Slag Deep 3% | Foundry 91%, Quench Hall 7%, Slag Deep 2% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 265 | strike 90%, shot 9%, floor 1% | brute 35%, bulwark 33%, spitter 9%, skulker 9%, scout 9% | 35% | 2% | brute 39%, bulwark 27%, scout 10%, relay 10% | 83% / 15% / 2% / 0% |
| 8 | 525 | strike 83%, shot 9%, floor 8% | brute 44%, bulwark 23%, spitter 9%, pod:seeder 8%, scout 7% | 35% | 1% | brute 47%, bulwark 22%, spitter 11%, scout 9% | 79% / 17% / 3% / 0% |
| 9 | 971 | strike 70%, floor 17%, shot 13% | brute 40%, bulwark 17%, pod:seeder 17%, spitter 13%, scout 7% | 28% | 1% | brute 48%, bulwark 15%, scout 14%, spitter 13% | 75% / 20% / 4% / 0% |
| 10 | 1567 | strike 63%, shot 20%, floor 16% | brute 36%, spitter 20%, bulwark 16%, pod:seeder 16%, scout 6% | 22% | 1% | brute 54%, spitter 17%, bulwark 12%, scout 9% | 78% / 18% / 3% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 6% | 32% | 0% | 0.0 |
| 8 | 6% | 24% | 0% | 0.0 |
| 9 | 5% | 23% | 0% | 0.0 |
| 10 | 5% | 20% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 88%, melee 12% |
| 8 | 0.0 | rifle 100% | rifle 87%, melee 13% |
| 9 | 0.0 | rifle 100% | rifle 81%, melee 19% |
| 10 | 0.0 | rifle 100% | rifle 81%, melee 19% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 33%, scout 15%, spitter 14%, bulwark 14%, skulker 12%, relay 12%, seeder 0% |
| 8 | brute 34%, bulwark 13%, spitter 13%, scout 12%, skulker 12%, relay 11%, seeder 5% |
| 9 | brute 36%, scout 14%, bulwark 13%, spitter 11%, skulker 11%, relay 10%, seeder 5% |
| 10 | brute 35%, spitter 13%, scout 13%, bulwark 13%, skulker 11%, relay 9%, seeder 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| glassChamber | 45 | 0 | 0 |
| nanosplice | 44 | 0 | 0 |
| slipstreamBaffles | 39 | 0 | 0 |
| disruptor | 37 | 0 | 0 |
| burstChamber | 36 | 0 | 0 |
| ablativePlates | 36 | 0 | 0 |
| kitingProtocol | 35 | 0 | 0 |
| reservoirMesh | 32 | 0 | 0 |
| reverbChamber | 29 | 0 | 0 |
| shotgun | 27 | 0 | 0 |
