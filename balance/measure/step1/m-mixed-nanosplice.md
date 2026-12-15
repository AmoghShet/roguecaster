# Measurement: m-mixed-nanosplice

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat nanosplice, without none, elites 1, formation mixed, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 284 s, middle half 269 to 299 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 6 | 2.0 | 60.2 | 100% | 100% (100% to 100%) | 10.5 / 19.4 | 0.0 |
| 8 | 40 | 0 | 16 | 7 | 2.0 | 64.1 | 100% | 100% (100% to 100%) | 10.9 / 16.5 | 0.0 |
| 9 | 40 | 0 | 20 | 7 | 3.0 | 75.9 | 100% | 100% (100% to 100%) | 11.5 / 16.2 | 0.0 |
| 10 | 40 | 0 | 22 | 7 | 3.0 | 80.9 | 100% | 100% (100% to 100%) | 11.1 / 19.5 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 25% / 58% / 18% | 29% / 59% / 12% | 16% / 55% / 29% | 6% | 2.7 |
| 8 | 1175 | 16% / 43% / 41% | 29% / 58% / 13% | 38% / 53% / 9% | 22% / 55% / 23% | 5% | 2.5 |
| 9 | 1213 | 15% / 42% / 42% | 40% / 50% / 9% | 52% / 42% / 6% | 26% / 61% / 13% | 5% | 2.1 |
| 10 | 1393 | 13% / 41% / 46% | 36% / 52% / 12% | 45% / 47% / 8% | 26% / 50% / 24% | 5% | 2.4 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 98%, Quench Hall 2% |
| 8 | 6% | 1% | 1% | 1% | Foundry 70%, Quench Hall 30% | Foundry 91%, Quench Hall 9% | Foundry 92%, Quench Hall 8% |
| 9 | 3% | 2% | 2% | 2% | Foundry 68%, Quench Hall 32% | Foundry 96%, Quench Hall 4% | Foundry 96%, Quench Hall 4% |
| 10 | 13% | 4% | 3% | 3% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 83%, Quench Hall 13%, Slag Deep 4% | Foundry 84%, Quench Hall 13%, Slag Deep 3% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 274 | strike 74%, shot 18%, floor 8% | brute 26%, bulwark 21%, spitter 18%, scout 12%, skulker 12% | 32% | 2% | scout 23%, brute 23%, bulwark 19%, skulker 14% | 80% / 16% / 3% / 0% |
| 8 | 421 | strike 70%, shot 17%, floor 13% | brute 30%, spitter 17%, bulwark 15%, pod:seeder 13%, scout 13% | 30% | 1% | brute 30%, scout 19%, bulwark 17%, skulker 15% | 81% / 16% / 3% / 0% |
| 9 | 974 | strike 65%, shot 18%, floor 17% | brute 29%, spitter 18%, pod:seeder 17%, bulwark 16%, scout 12% | 31% | 1% | brute 36%, spitter 22%, scout 18%, bulwark 13% | 75% / 21% / 4% / 0% |
| 10 | 1263 | strike 61%, shot 25%, floor 13% | brute 30%, spitter 25%, scout 13%, pod:seeder 13%, bulwark 12% | 31% | 2% | brute 37%, scout 21%, spitter 20%, bulwark 11% | 77% / 18% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 28% | 0% | 0.0 |
| 8 | 6% | 26% | 0% | 0.0 |
| 9 | 5% | 22% | 0% | 0.0 |
| 10 | 5% | 19% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 91%, melee 9% |
| 8 | 0.0 | rifle 100% | rifle 85%, melee 15% |
| 9 | 0.0 | rifle 100% | rifle 82%, melee 18% |
| 10 | 0.0 | rifle 100% | rifle 82%, melee 18% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 24%, scout 22%, spitter 18%, skulker 15%, bulwark 8%, relay 8%, seeder 4% |
| 8 | brute 24%, scout 19%, spitter 16%, skulker 14%, relay 10%, seeder 8%, bulwark 8% |
| 9 | brute 24%, scout 22%, spitter 14%, skulker 13%, relay 9%, seeder 9%, bulwark 9% |
| 10 | brute 24%, scout 22%, spitter 17%, skulker 12%, bulwark 9%, relay 9%, seeder 7% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| nanosplice | 44 | 0 | 0 |
| reverbChamber | 41 | 0 | 0 |
| kitingProtocol | 39 | 0 | 0 |
| disruptor | 38 | 0 | 0 |
| reservoirMesh | 36 | 0 | 0 |
| burstChamber | 35 | 0 | 0 |
| glassChamber | 35 | 0 | 0 |
| ablativePlates | 35 | 0 | 0 |
| slipstreamBaffles | 34 | 0 | 0 |
| shotgun | 23 | 0 | 0 |
