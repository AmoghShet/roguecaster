# Measurement: m-siege-magClamp

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat magClamp, without none, elites 1, formation siege, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 307 s, middle half 294 to 328 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 14 | 6 | 2.0 | 71.3 | 100% | 100% (100% to 100%) | 11.3 / 19.5 | 0.0 |
| 8 | 40 | 0 | 16 | 6 | 2.0 | 71.6 | 100% | 100% (100% to 100%) | 11.5 / 18.4 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 79.7 | 100% | 100% (100% to 100%) | 9.7 / 21.6 | 0.0 |
| 10 | 40 | 0 | 21 | 7 | 3.0 | 84.7 | 100% | 100% (100% to 100%) | 8.6 / 18.6 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 26% / 57% / 16% | 37% / 54% / 9% | 17% / 58% / 24% | 7% | 2.4 |
| 8 | 1175 | 16% / 43% / 41% | 35% / 54% / 10% | 48% / 48% / 4% | 16% / 67% / 17% | 5% | 2.1 |
| 9 | 1213 | 15% / 42% / 42% | 42% / 49% / 9% | 55% / 40% / 5% | 25% / 60% / 15% | 5% | 2.0 |
| 10 | 1393 | 13% / 41% / 46% | 44% / 46% / 10% | 55% / 39% / 5% | 27% / 59% / 14% | 4% | 1.9 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 1% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 97%, Quench Hall 3% | Foundry 97%, Quench Hall 3% |
| 8 | 6% | 3% | 2% | 2% | Foundry 70%, Quench Hall 30% | Foundry 92%, Quench Hall 8% | Foundry 93%, Quench Hall 7% |
| 9 | 3% | 0% | 0% | 0% | Foundry 68%, Quench Hall 32% | Foundry 97%, Quench Hall 3% | Foundry 96%, Quench Hall 4% |
| 10 | 13% | 0% | 0% | 0% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 92%, Quench Hall 8%, Slag Deep 0% | Foundry 92%, Quench Hall 8%, Slag Deep 0% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 330 | strike 87%, shot 11%, floor 2% | brute 38%, bulwark 31%, spitter 11%, skulker 8%, scout 7% | 32% | 1% | brute 49%, bulwark 23%, scout 7%, spitter 7% | 84% / 14% / 2% / 0% |
| 8 | 752 | strike 83%, floor 10%, shot 7% | brute 53%, bulwark 19%, pod:seeder 10%, spitter 7%, scout 5% | 28% | 1% | brute 64%, bulwark 11%, spitter 7%, relay 7% | 81% / 17% / 2% / 0% |
| 9 | 1372 | strike 75%, shot 15%, floor 11% | brute 44%, bulwark 18%, spitter 15%, pod:seeder 11%, scout 8% | 30% | 0% | brute 55%, bulwark 14%, scout 13%, spitter 10% | 76% / 20% / 4% / 0% |
| 10 | 2011 | strike 68%, shot 19%, floor 13% | brute 39%, spitter 19%, bulwark 19%, pod:seeder 13%, scout 6% | 28% | 1% | brute 49%, bulwark 21%, spitter 15%, scout 7% | 74% / 21% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 6% | 30% | 0% | 0.0 |
| 8 | 6% | 24% | 0% | 0.0 |
| 9 | 5% | 21% | 0% | 0.0 |
| 10 | 5% | 17% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 88%, melee 12% |
| 8 | 0.0 | rifle 100% | rifle 82%, melee 18% |
| 9 | 0.0 | rifle 100% | rifle 77%, melee 23% |
| 10 | 0.0 | rifle 100% | rifle 77%, melee 23% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 33%, scout 15%, spitter 14%, bulwark 14%, skulker 12%, relay 12%, seeder 0% |
| 8 | brute 36%, scout 15%, bulwark 12%, skulker 12%, relay 11%, spitter 9%, seeder 4% |
| 9 | brute 35%, scout 16%, bulwark 12%, skulker 11%, spitter 11%, relay 9%, seeder 6% |
| 10 | brute 34%, scout 16%, bulwark 12%, spitter 12%, skulker 12%, relay 9%, seeder 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reverbChamber | 42 | 0 | 0 |
| reservoirMesh | 42 | 0 | 0 |
| kitingProtocol | 41 | 0 | 0 |
| disruptor | 36 | 0 | 0 |
| slipstreamBaffles | 36 | 0 | 0 |
| ablativePlates | 35 | 0 | 0 |
| nanosplice | 34 | 0 | 0 |
| burstChamber | 33 | 0 | 0 |
| shotgun | 31 | 0 | 0 |
| glassChamber | 30 | 0 | 0 |
