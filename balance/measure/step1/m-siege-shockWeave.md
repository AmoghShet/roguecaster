# Measurement: m-siege-shockWeave

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat shockWeave, without none, elites 1, formation siege, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 303 s, middle half 281 to 322 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 14 | 6 | 2.0 | 67.4 | 100% | 100% (100% to 100%) | 11.4 / 19.0 | 0.0 |
| 8 | 40 | 0 | 16 | 6 | 2.0 | 75.2 | 100% | 100% (100% to 100%) | 11.7 / 19.4 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 74.6 | 100% | 100% (100% to 100%) | 11.6 / 21.9 | 0.0 |
| 10 | 40 | 0 | 21 | 7 | 3.0 | 80.2 | 100% | 100% (100% to 100%) | 8.1 / 20.1 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 26% / 59% / 15% | 34% / 57% / 9% | 15% / 62% / 23% | 6% | 2.3 |
| 8 | 1175 | 16% / 43% / 41% | 40% / 51% / 9% | 54% / 42% / 4% | 24% / 68% / 8% | 5% | 2.2 |
| 9 | 1213 | 15% / 42% / 42% | 43% / 47% / 10% | 54% / 41% / 5% | 25% / 62% / 13% | 5% | 2.1 |
| 10 | 1393 | 13% / 41% / 46% | 39% / 50% / 11% | 49% / 43% / 8% | 18% / 60% / 21% | 4% | 2.0 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 1% | 0% | Foundry 72%, Quench Hall 28% | Foundry 97%, Quench Hall 3% | Foundry 97%, Quench Hall 3% |
| 8 | 6% | 1% | 1% | 1% | Foundry 70%, Quench Hall 30% | Foundry 98%, Quench Hall 2% | Foundry 97%, Quench Hall 3% |
| 9 | 3% | 0% | 0% | 0% | Foundry 68%, Quench Hall 32% | Foundry 97%, Quench Hall 3% | Foundry 97%, Quench Hall 3% |
| 10 | 13% | 6% | 6% | 6% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 85%, Quench Hall 8%, Slag Deep 7% | Foundry 87%, Quench Hall 7%, Slag Deep 6% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 320 | strike 89%, shot 10%, floor 1% | brute 39%, bulwark 29%, spitter 10%, skulker 10%, scout 8% | 31% | 1% | brute 39%, bulwark 24%, scout 14%, skulker 9% | 84% / 14% / 2% / 0% |
| 8 | 513 | strike 76%, floor 13%, shot 11% | brute 37%, bulwark 26%, pod:seeder 13%, spitter 11%, skulker 6% | 24% | 0% | brute 45%, bulwark 22%, spitter 11%, skulker 7% | 84% / 14% / 2% / 0% |
| 9 | 1151 | strike 73%, shot 17%, floor 10% | brute 39%, bulwark 23%, spitter 17%, pod:seeder 10%, scout 6% | 29% | 1% | brute 43%, bulwark 27%, spitter 17%, scout 7% | 77% / 19% / 4% / 0% |
| 10 | 1833 | strike 71%, shot 18%, floor 11% | brute 43%, spitter 18%, bulwark 18%, pod:seeder 10%, scout 6% | 29% | 1% | brute 56%, spitter 17%, bulwark 13%, scout 8% | 73% / 21% / 6% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 6% | 32% | 0% | 0.0 |
| 8 | 6% | 29% | 0% | 0.0 |
| 9 | 5% | 23% | 0% | 0.0 |
| 10 | 5% | 17% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 89%, melee 11% |
| 8 | 0.0 | rifle 100% | rifle 89%, melee 11% |
| 9 | 0.0 | rifle 100% | rifle 84%, melee 16% |
| 10 | 0.0 | rifle 100% | rifle 81%, melee 19% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 33%, scout 15%, spitter 14%, bulwark 14%, skulker 12%, relay 12%, seeder 0% |
| 8 | brute 34%, scout 14%, bulwark 13%, spitter 11%, relay 11%, skulker 11%, seeder 6% |
| 9 | brute 35%, scout 14%, bulwark 13%, spitter 13%, skulker 11%, relay 9%, seeder 5% |
| 10 | brute 33%, scout 16%, spitter 14%, bulwark 12%, skulker 12%, relay 9%, seeder 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| burstChamber | 48 | 0 | 0 |
| kitingProtocol | 47 | 0 | 0 |
| nanosplice | 44 | 0 | 0 |
| slipstreamBaffles | 39 | 0 | 0 |
| ablativePlates | 37 | 0 | 0 |
| reservoirMesh | 34 | 0 | 0 |
| reverbChamber | 33 | 0 | 0 |
| disruptor | 29 | 0 | 0 |
| glassChamber | 28 | 0 | 0 |
| shotgun | 21 | 0 | 0 |
