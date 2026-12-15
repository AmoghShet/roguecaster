# Measurement: m-breach-piercing

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat piercing, without none, elites 1, formation breach, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 228 s, middle half 211 to 253 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 19 | 5 | 2.0 | 50.6 | 100% | 100% (100% to 100%) | 11.5 / 19.0 | 0.0 |
| 8 | 40 | 0 | 21 | 6 | 2.0 | 54.3 | 100% | 100% (100% to 100%) | 10.9 / 18.7 | 0.0 |
| 9 | 40 | 0 | 25 | 6 | 3.0 | 59.3 | 100% | 100% (100% to 100%) | 9.3 / 17.1 | 0.0 |
| 10 | 40 | 0 | 26 | 6 | 3.0 | 59.7 | 100% | 100% (100% to 100%) | 8.2 / 20.1 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 25% / 60% / 15% | 34% / 57% / 10% | 18% / 59% / 23% | 4% | 2.2 |
| 8 | 1175 | 16% / 43% / 41% | 30% / 55% / 15% | 41% / 49% / 10% | 18% / 58% / 24% | 4% | 2.2 |
| 9 | 1213 | 15% / 42% / 42% | 33% / 53% / 14% | 44% / 46% / 9% | 21% / 62% / 17% | 5% | 2.1 |
| 10 | 1393 | 13% / 41% / 46% | 39% / 51% / 9% | 53% / 42% / 5% | 26% / 61% / 13% | 3% | 1.9 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 100% | Foundry 100% |
| 8 | 6% | 4% | 4% | 4% | Foundry 70%, Quench Hall 30% | Foundry 99%, Quench Hall 1% | Foundry 99%, Quench Hall 1% |
| 9 | 3% | 2% | 2% | 1% | Foundry 68%, Quench Hall 32% | Foundry 89%, Quench Hall 11% | Foundry 89%, Quench Hall 11% |
| 10 | 13% | 2% | 2% | 2% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 87%, Quench Hall 12%, Slag Deep 2% | Foundry 88%, Quench Hall 10%, Slag Deep 2% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 274 | strike 95%, shot 2%, floor 2% | scout 55%, brute 20%, bulwark 10%, skulker 8%, spitter 2% | 43% | 1% | scout 61%, brute 18%, skulker 10%, bulwark 5% | 81% / 16% / 3% / 0% |
| 8 | 483 | strike 83%, shot 9%, floor 8% | scout 49%, bulwark 13%, brute 13%, spitter 9%, pod:seeder 8% | 33% | 1% | scout 65%, brute 13%, relay 6%, bulwark 6% | 82% / 14% / 3% / 0% |
| 9 | 558 | strike 79%, floor 13%, shot 9% | scout 39%, brute 20%, pod:seeder 13%, bulwark 10%, spitter 9% | 29% | 1% | scout 52%, brute 25%, spitter 9%, skulker 6% | 82% / 14% / 3% / 0% |
| 10 | 1341 | strike 80%, shot 11%, floor 9% | scout 45%, brute 21%, spitter 11%, bulwark 9%, pod:seeder 8% | 34% | 1% | scout 56%, brute 19%, spitter 11%, skulker 8% | 78% / 17% / 4% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 8% | 29% | 0% | 0.0 |
| 8 | 8% | 26% | 0% | 0.0 |
| 9 | 7% | 23% | 0% | 0.0 |
| 10 | 7% | 19% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 84%, melee 16% |
| 8 | 0.0 | rifle 100% | rifle 80%, melee 20% |
| 9 | 0.0 | rifle 100% | rifle 81%, melee 19% |
| 10 | 0.0 | rifle 100% | rifle 75%, melee 25% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | scout 62%, brute 10%, skulker 9%, spitter 7%, relay 5%, bulwark 4%, seeder 3% |
| 8 | scout 61%, brute 9%, spitter 8%, skulker 7%, relay 6%, bulwark 5%, seeder 4% |
| 9 | scout 57%, brute 11%, skulker 9%, spitter 8%, relay 6%, bulwark 5%, seeder 4% |
| 10 | scout 54%, brute 13%, skulker 10%, spitter 9%, relay 5%, bulwark 5%, seeder 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| slipstreamBaffles | 44 | 0 | 0 |
| nanosplice | 43 | 0 | 0 |
| kitingProtocol | 43 | 0 | 0 |
| burstChamber | 42 | 0 | 0 |
| reverbChamber | 37 | 0 | 0 |
| reservoirMesh | 36 | 0 | 0 |
| ablativePlates | 36 | 0 | 0 |
| glassChamber | 33 | 0 | 0 |
| disruptor | 28 | 0 | 0 |
| shotgun | 18 | 0 | 0 |
