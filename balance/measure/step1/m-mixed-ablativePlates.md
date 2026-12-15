# Measurement: m-mixed-ablativePlates

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat ablativePlates, without none, elites 1, formation mixed, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 286 s, middle half 263 to 312 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 6 | 2.0 | 60.7 | 100% | 100% (100% to 100%) | 11.4 / 20.1 | 0.0 |
| 8 | 40 | 0 | 16 | 7 | 2.0 | 70.3 | 100% | 100% (100% to 100%) | 12.0 / 24.4 | 0.0 |
| 9 | 40 | 0 | 20 | 7 | 3.0 | 74.7 | 100% | 100% (100% to 100%) | 12.3 / 19.8 | 0.0 |
| 10 | 40 | 0 | 22 | 7 | 3.0 | 77.8 | 100% | 100% (100% to 100%) | 11.5 / 20.1 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 29% / 56% / 15% | 37% / 54% / 10% | 20% / 58% / 22% | 5% | 2.5 |
| 8 | 1175 | 16% / 43% / 41% | 36% / 53% / 11% | 47% / 46% / 7% | 21% / 60% / 19% | 5% | 2.4 |
| 9 | 1213 | 15% / 42% / 42% | 36% / 52% / 12% | 47% / 46% / 7% | 26% / 54% / 20% | 5% | 2.3 |
| 10 | 1393 | 13% / 41% / 46% | 42% / 50% / 8% | 53% / 43% / 4% | 22% / 64% / 14% | 4% | 2.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 98%, Quench Hall 2% |
| 8 | 6% | 5% | 7% | 7% | Foundry 70%, Quench Hall 30% | Foundry 92%, Quench Hall 8% | Foundry 90%, Quench Hall 10% |
| 9 | 3% | 3% | 3% | 2% | Foundry 68%, Quench Hall 32% | Foundry 85%, Quench Hall 15% | Foundry 85%, Quench Hall 15% |
| 10 | 13% | 3% | 3% | 3% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 85%, Quench Hall 11%, Slag Deep 3% | Foundry 86%, Quench Hall 10%, Slag Deep 3% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 309 | strike 74%, shot 17%, floor 9% | brute 27%, bulwark 20%, spitter 17%, scout 14%, skulker 11% | 29% | 2% | brute 26%, scout 22%, bulwark 18%, skulker 14% | 82% / 15% / 3% / 0% |
| 8 | 472 | strike 68%, floor 16%, shot 16% | brute 29%, bulwark 19%, pod:seeder 16%, spitter 16%, scout 10% | 26% | 1% | brute 29%, scout 19%, bulwark 17%, spitter 16% | 83% / 14% / 3% / 0% |
| 9 | 962 | strike 68%, shot 19%, floor 13% | brute 34%, spitter 19%, bulwark 14%, pod:seeder 13%, scout 12% | 29% | 1% | brute 46%, scout 19%, spitter 16%, bulwark 11% | 80% / 15% / 4% / 0% |
| 10 | 1773 | strike 63%, shot 23%, floor 14% | brute 32%, spitter 23%, scout 14%, pod:seeder 13%, bulwark 12% | 25% | 1% | brute 47%, scout 23%, spitter 13%, bulwark 8% | 80% / 15% / 4% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 28% | 0% | 0.0 |
| 8 | 6% | 28% | 0% | 0.0 |
| 9 | 5% | 23% | 0% | 0.0 |
| 10 | 5% | 19% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 87%, melee 13% |
| 8 | 0.0 | rifle 100% | rifle 88%, melee 12% |
| 9 | 0.0 | rifle 100% | rifle 82%, melee 18% |
| 10 | 0.0 | rifle 100% | rifle 79%, melee 21% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 24%, scout 22%, spitter 18%, skulker 15%, bulwark 8%, relay 8%, seeder 4% |
| 8 | brute 25%, scout 18%, spitter 16%, skulker 14%, relay 11%, bulwark 9%, seeder 8% |
| 9 | brute 26%, scout 21%, spitter 17%, skulker 12%, bulwark 9%, relay 8%, seeder 6% |
| 10 | brute 26%, scout 24%, spitter 16%, skulker 13%, bulwark 8%, relay 7%, seeder 7% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| kitingProtocol | 46 | 0 | 0 |
| reservoirMesh | 42 | 0 | 0 |
| glassChamber | 41 | 0 | 0 |
| slipstreamBaffles | 37 | 0 | 0 |
| nanosplice | 37 | 0 | 0 |
| reverbChamber | 35 | 0 | 0 |
| burstChamber | 34 | 0 | 0 |
| disruptor | 33 | 0 | 0 |
| ablativePlates | 31 | 0 | 0 |
| shotgun | 24 | 0 | 0 |
