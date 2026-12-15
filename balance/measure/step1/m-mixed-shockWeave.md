# Measurement: m-mixed-shockWeave

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat shockWeave, without none, elites 1, formation mixed, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 293 s, middle half 276 to 313 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 6 | 2.0 | 61.7 | 100% | 100% (100% to 100%) | 11.0 / 20.3 | 0.0 |
| 8 | 40 | 0 | 16 | 7 | 2.0 | 70.4 | 100% | 100% (100% to 100%) | 9.4 / 23.0 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 75.7 | 100% | 100% (100% to 100%) | 11.9 / 25.7 | 0.0 |
| 10 | 40 | 0 | 21 | 7 | 3.0 | 83.4 | 100% | 100% (100% to 100%) | 8.7 / 20.2 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 26% / 59% / 15% | 32% / 58% / 9% | 18% / 58% / 23% | 5% | 2.5 |
| 8 | 1175 | 16% / 43% / 41% | 32% / 54% / 14% | 41% / 49% / 10% | 21% / 57% / 22% | 5% | 2.5 |
| 9 | 1213 | 15% / 42% / 42% | 44% / 49% / 8% | 55% / 42% / 3% | 28% / 61% / 11% | 5% | 2.2 |
| 10 | 1393 | 13% / 41% / 46% | 41% / 49% / 10% | 54% / 39% / 7% | 26% / 61% / 14% | 4% | 2.2 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 100%, Quench Hall 0% | Foundry 100% |
| 8 | 6% | 3% | 5% | 5% | Foundry 70%, Quench Hall 30% | Foundry 92%, Quench Hall 8% | Foundry 91%, Quench Hall 9% |
| 9 | 3% | 1% | 1% | 1% | Foundry 68%, Quench Hall 32% | Foundry 95%, Quench Hall 5% | Foundry 97%, Quench Hall 3% |
| 10 | 13% | 2% | 2% | 1% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 88%, Quench Hall 10%, Slag Deep 2% | Foundry 88%, Quench Hall 10%, Slag Deep 2% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 314 | strike 80%, shot 13%, floor 6% | brute 33%, bulwark 17%, skulker 14%, spitter 13%, scout 13% | 34% | 2% | brute 36%, scout 19%, spitter 13%, bulwark 13% | 82% / 15% / 3% / 0% |
| 8 | 419 | strike 65%, shot 22%, floor 13% | brute 27%, spitter 22%, bulwark 18%, pod:seeder 13%, skulker 9% | 28% | 2% | brute 31%, spitter 27%, bulwark 18%, relay 10% | 83% / 14% / 2% / 0% |
| 9 | 910 | strike 60%, shot 25%, floor 15% | brute 29%, spitter 25%, pod:seeder 15%, bulwark 15%, scout 9% | 25% | 1% | brute 33%, spitter 29%, scout 14%, bulwark 14% | 77% / 18% / 4% / 0% |
| 10 | 1580 | strike 66%, shot 21%, floor 13% | brute 36%, spitter 21%, scout 12%, pod:seeder 12%, bulwark 12% | 28% | 1% | brute 43%, spitter 20%, scout 18%, bulwark 12% | 77% / 19% / 4% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 28% | 0% | 0.0 |
| 8 | 6% | 28% | 0% | 0.0 |
| 9 | 5% | 24% | 0% | 0.0 |
| 10 | 5% | 22% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 87%, melee 13% |
| 8 | 0.0 | rifle 100% | rifle 88%, melee 12% |
| 9 | 0.0 | rifle 100% | rifle 83%, melee 17% |
| 10 | 0.0 | rifle 100% | rifle 80%, melee 20% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 24%, scout 22%, spitter 18%, skulker 15%, bulwark 8%, relay 8%, seeder 4% |
| 8 | brute 22%, scout 19%, spitter 17%, skulker 14%, relay 11%, bulwark 9%, seeder 8% |
| 9 | brute 25%, scout 19%, spitter 17%, skulker 14%, bulwark 9%, relay 9%, seeder 8% |
| 10 | brute 27%, scout 21%, spitter 15%, skulker 13%, relay 9%, bulwark 8%, seeder 7% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| disruptor | 48 | 0 | 0 |
| reservoirMesh | 42 | 0 | 0 |
| reverbChamber | 42 | 0 | 0 |
| ablativePlates | 39 | 0 | 0 |
| burstChamber | 38 | 0 | 0 |
| kitingProtocol | 37 | 0 | 0 |
| glassChamber | 36 | 0 | 0 |
| nanosplice | 30 | 0 | 0 |
| slipstreamBaffles | 29 | 0 | 0 |
| shotgun | 19 | 0 | 0 |
