# Measurement: m-mixed-reverbChamber

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat reverbChamber, without none, elites 1, formation mixed, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 282 s, middle half 271 to 300 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 6 | 2.0 | 60.8 | 100% | 100% (100% to 100%) | 11.8 / 20.5 | 0.0 |
| 8 | 40 | 0 | 16 | 7 | 2.0 | 65.8 | 100% | 100% (100% to 100%) | 11.9 / 19.9 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 73.7 | 100% | 100% (100% to 100%) | 11.6 / 16.6 | 0.0 |
| 10 | 40 | 0 | 22 | 7 | 3.0 | 80.3 | 100% | 100% (100% to 100%) | 12.0 / 20.3 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 29% / 56% / 15% | 38% / 54% / 9% | 18% / 61% / 22% | 5% | 2.5 |
| 8 | 1175 | 16% / 43% / 41% | 37% / 52% / 11% | 45% / 47% / 8% | 21% / 57% / 21% | 5% | 2.5 |
| 9 | 1213 | 16% / 42% / 42% | 39% / 51% / 10% | 51% / 43% / 5% | 28% / 57% / 14% | 5% | 2.3 |
| 10 | 1393 | 13% / 41% / 46% | 34% / 54% / 11% | 48% / 45% / 8% | 24% / 55% / 21% | 5% | 2.4 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 1% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 95%, Quench Hall 5% | Foundry 96%, Quench Hall 4% |
| 8 | 6% | 4% | 5% | 5% | Foundry 70%, Quench Hall 30% | Foundry 92%, Quench Hall 8% | Foundry 87%, Quench Hall 13% |
| 9 | 3% | 2% | 2% | 2% | Foundry 68%, Quench Hall 32% | Foundry 93%, Quench Hall 7% | Foundry 93%, Quench Hall 7% |
| 10 | 13% | 3% | 3% | 3% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 85%, Quench Hall 12%, Slag Deep 3% | Foundry 86%, Quench Hall 10%, Slag Deep 3% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 290 | strike 78%, shot 16%, floor 6% | brute 28%, bulwark 21%, spitter 16%, scout 13%, skulker 13% | 30% | 2% | brute 26%, scout 22%, bulwark 21%, skulker 16% | 82% / 15% / 3% / 0% |
| 8 | 434 | strike 69%, shot 16%, floor 15% | brute 26%, bulwark 21%, spitter 16%, pod:seeder 15%, scout 11% | 28% | 1% | brute 30%, bulwark 20%, spitter 19%, scout 17% | 82% / 16% / 2% / 0% |
| 9 | 882 | strike 63%, shot 23%, floor 14% | brute 29%, spitter 23%, pod:seeder 14%, bulwark 14%, scout 13% | 30% | 1% | brute 34%, spitter 22%, scout 19%, bulwark 12% | 78% / 18% / 4% / 1% |
| 10 | 997 | strike 64%, shot 22%, floor 14% | brute 30%, spitter 22%, bulwark 14%, pod:seeder 13%, scout 12% | 30% | 1% | brute 39%, spitter 18%, scout 15%, bulwark 12% | 77% / 19% / 4% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 27% | 0% | 0.0 |
| 8 | 6% | 26% | 0% | 0.0 |
| 9 | 6% | 22% | 0% | 0.0 |
| 10 | 5% | 19% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 83%, melee 13%, aux 4% |
| 8 | 0.0 | rifle 100% | rifle 82%, melee 12%, aux 6% |
| 9 | 0.0 | rifle 100% | rifle 76%, melee 16%, aux 7% |
| 10 | 0.0 | rifle 100% | rifle 77%, melee 16%, aux 7% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 24%, scout 22%, spitter 18%, skulker 15%, bulwark 8%, relay 8%, seeder 4% |
| 8 | brute 21%, scout 20%, spitter 16%, skulker 15%, relay 10%, bulwark 9%, seeder 8% |
| 9 | brute 24%, scout 21%, spitter 18%, skulker 13%, bulwark 9%, relay 8%, seeder 7% |
| 10 | brute 24%, scout 22%, spitter 16%, skulker 13%, bulwark 9%, relay 8%, seeder 8% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| burstChamber | 48 | 0 | 0 |
| disruptor | 41 | 0 | 0 |
| reservoirMesh | 40 | 0 | 0 |
| slipstreamBaffles | 39 | 0 | 0 |
| ablativePlates | 37 | 0 | 0 |
| kitingProtocol | 36 | 0 | 0 |
| reverbChamber | 35 | 0 | 0 |
| nanosplice | 31 | 0 | 0 |
| glassChamber | 29 | 0 | 0 |
| shotgun | 24 | 0 | 0 |
