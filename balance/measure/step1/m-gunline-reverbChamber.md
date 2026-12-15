# Measurement: m-gunline-reverbChamber

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat reverbChamber, without none, elites 1, formation gunline, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 267 s, middle half 241 to 280 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 6 | 2.0 | 57.2 | 100% | 100% (100% to 100%) | 7.2 / 18.8 | 0.0 |
| 8 | 40 | 0 | 16 | 6 | 2.0 | 64.5 | 100% | 100% (100% to 100%) | 10.5 / 18.0 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 68.6 | 100% | 100% (100% to 100%) | 9.2 / 20.3 | 0.0 |
| 10 | 40 | 0 | 21 | 7 | 3.0 | 71.1 | 100% | 100% (100% to 100%) | 8.2 / 19.5 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 26% / 58% / 15% | 35% / 55% / 10% | 15% / 56% / 28% | 5% | 2.9 |
| 8 | 1175 | 16% / 43% / 41% | 33% / 53% / 14% | 44% / 48% / 7% | 21% / 59% / 20% | 5% | 2.8 |
| 9 | 1213 | 16% / 42% / 42% | 32% / 55% / 13% | 39% / 52% / 9% | 22% / 56% / 22% | 5% | 2.7 |
| 10 | 1393 | 13% / 41% / 46% | 38% / 54% / 9% | 48% / 46% / 6% | 21% / 63% / 16% | 4% | 2.5 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 98%, Quench Hall 2% |
| 8 | 6% | 1% | 1% | 0% | Foundry 70%, Quench Hall 30% | Foundry 90%, Quench Hall 10% | Foundry 89%, Quench Hall 11% |
| 9 | 3% | 3% | 3% | 2% | Foundry 68%, Quench Hall 32% | Foundry 86%, Quench Hall 14% | Foundry 87%, Quench Hall 13% |
| 10 | 13% | 3% | 3% | 4% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 89%, Quench Hall 8%, Slag Deep 3% | Foundry 88%, Quench Hall 9%, Slag Deep 3% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 218 | strike 67%, shot 18%, floor 15% | brute 22%, spitter 18%, skulker 15%, pod:seeder 15%, bulwark 15% | 32% | 2% | brute 23%, scout 22%, skulker 18%, spitter 17% | 82% / 15% / 3% / 0% |
| 8 | 396 | strike 57%, shot 30%, floor 13% | spitter 30%, bulwark 20%, brute 18%, pod:seeder 13%, scout 9% | 29% | 1% | spitter 30%, scout 21%, bulwark 19%, brute 16% | 78% / 18% / 4% / 0% |
| 9 | 609 | strike 49%, shot 33%, floor 17% | spitter 33%, brute 19%, pod:seeder 17%, bulwark 15%, skulker 7% | 25% | 2% | spitter 42%, brute 23%, skulker 13%, bulwark 10% | 76% / 18% / 5% / 1% |
| 10 | 857 | strike 51%, shot 33%, floor 17% | spitter 33%, brute 22%, pod:seeder 16%, bulwark 14%, scout 8% | 22% | 1% | spitter 39%, brute 25%, bulwark 12%, scout 12% | 77% / 19% / 4% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 25% | 0% | 0.0 |
| 8 | 6% | 22% | 0% | 0.0 |
| 9 | 6% | 19% | 0% | 0.0 |
| 10 | 6% | 17% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 84%, melee 12%, aux 4% |
| 8 | 0.0 | rifle 100% | rifle 83%, melee 12%, aux 5% |
| 9 | 0.0 | rifle 100% | rifle 79%, melee 12%, aux 10% |
| 10 | 0.0 | rifle 100% | rifle 75%, melee 16%, aux 9% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | spitter 27%, brute 20%, scout 18%, skulker 14%, seeder 9%, relay 6%, bulwark 6% |
| 8 | spitter 29%, brute 18%, scout 16%, skulker 11%, seeder 9%, bulwark 9%, relay 8% |
| 9 | spitter 29%, brute 18%, scout 15%, skulker 12%, seeder 10%, relay 8%, bulwark 8% |
| 10 | spitter 28%, scout 19%, brute 18%, skulker 11%, seeder 10%, relay 8%, bulwark 8% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| burstChamber | 45 | 0 | 0 |
| kitingProtocol | 44 | 0 | 0 |
| ablativePlates | 40 | 0 | 0 |
| nanosplice | 39 | 0 | 0 |
| disruptor | 37 | 0 | 0 |
| slipstreamBaffles | 36 | 0 | 0 |
| reservoirMesh | 33 | 0 | 0 |
| reverbChamber | 31 | 0 | 0 |
| glassChamber | 29 | 0 | 0 |
| shotgun | 26 | 0 | 0 |
