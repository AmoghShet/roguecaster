# Measurement: m-mixed-sunderArray

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat sunderArray, without none, elites 1, formation mixed, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 270 s, middle half 261 to 300 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 6 | 2.0 | 57.8 | 100% | 100% (100% to 100%) | 10.6 / 19.5 | 0.0 |
| 8 | 40 | 0 | 16 | 7 | 2.0 | 65.5 | 100% | 100% (100% to 100%) | 11.3 / 15.6 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 74.4 | 100% | 100% (100% to 100%) | 8.9 / 21.3 | 0.0 |
| 10 | 40 | 0 | 22 | 7 | 3.0 | 81.8 | 100% | 100% (100% to 100%) | 9.5 / 17.3 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 26% / 56% / 18% | 32% / 55% / 13% | 18% / 56% / 26% | 5% | 2.9 |
| 8 | 1175 | 16% / 43% / 41% | 34% / 53% / 13% | 45% / 47% / 8% | 28% / 52% / 20% | 5% | 2.7 |
| 9 | 1213 | 16% / 42% / 42% | 34% / 55% / 11% | 43% / 51% / 6% | 22% / 54% / 25% | 5% | 2.4 |
| 10 | 1393 | 13% / 41% / 46% | 40% / 49% / 11% | 53% / 39% / 8% | 23% / 61% / 16% | 5% | 2.3 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 1% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 96%, Quench Hall 4% | Foundry 97%, Quench Hall 3% |
| 8 | 6% | 0% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 90%, Quench Hall 10% | Foundry 88%, Quench Hall 12% |
| 9 | 3% | 2% | 4% | 2% | Foundry 68%, Quench Hall 32% | Foundry 89%, Quench Hall 11% | Foundry 89%, Quench Hall 11% |
| 10 | 13% | 0% | 0% | 0% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 87%, Quench Hall 13%, Slag Deep 0% | Foundry 88%, Quench Hall 12% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 161 | strike 79%, shot 15%, floor 6% | bulwark 26%, brute 21%, skulker 16%, spitter 15%, scout 11% | 34% | 1% | brute 27%, bulwark 23%, scout 17%, skulker 13% | 83% / 15% / 2% / 0% |
| 8 | 388 | strike 61%, shot 22%, floor 16% | brute 23%, spitter 22%, bulwark 17%, pod:seeder 16%, scout 10% | 31% | 2% | brute 31%, spitter 26%, scout 18%, bulwark 9% | 80% / 16% / 3% / 0% |
| 9 | 740 | strike 65%, shot 19%, floor 16% | brute 26%, spitter 19%, pod:seeder 16%, scout 16%, bulwark 13% | 34% | 1% | brute 29%, scout 23%, spitter 20%, bulwark 12% | 74% / 20% / 5% / 1% |
| 10 | 1223 | strike 63%, shot 21%, floor 16% | brute 28%, spitter 21%, pod:seeder 16%, scout 16%, bulwark 12% | 32% | 1% | brute 37%, scout 28%, spitter 15%, bulwark 10% | 78% / 17% / 4% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 29% | 0% | 0.0 |
| 8 | 6% | 26% | 0% | 0.0 |
| 9 | 6% | 21% | 0% | 0.0 |
| 10 | 5% | 20% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 90%, melee 10% |
| 8 | 0.0 | rifle 100% | rifle 88%, melee 12% |
| 9 | 0.0 | rifle 100% | rifle 86%, melee 14% |
| 10 | 0.0 | rifle 100% | rifle 85%, melee 15% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 24%, scout 22%, spitter 18%, skulker 15%, bulwark 8%, relay 8%, seeder 4% |
| 8 | brute 22%, scout 18%, spitter 16%, skulker 16%, relay 10%, bulwark 9%, seeder 8% |
| 9 | brute 25%, scout 20%, spitter 17%, skulker 13%, bulwark 9%, seeder 9%, relay 9% |
| 10 | brute 25%, scout 24%, spitter 15%, skulker 13%, relay 9%, bulwark 8%, seeder 7% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reservoirMesh | 45 | 0 | 0 |
| glassChamber | 42 | 0 | 0 |
| kitingProtocol | 42 | 0 | 0 |
| reverbChamber | 37 | 0 | 0 |
| slipstreamBaffles | 36 | 0 | 0 |
| nanosplice | 35 | 0 | 0 |
| burstChamber | 34 | 0 | 0 |
| disruptor | 33 | 0 | 0 |
| ablativePlates | 32 | 0 | 0 |
| shotgun | 24 | 0 | 0 |
