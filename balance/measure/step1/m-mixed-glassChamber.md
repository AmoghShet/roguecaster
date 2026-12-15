# Measurement: m-mixed-glassChamber

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat glassChamber, without none, elites 1, formation mixed, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 252 s, middle half 237 to 275 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 6 | 2.0 | 51.9 | 100% | 100% (100% to 100%) | 10.5 / 19.0 | 0.0 |
| 8 | 40 | 0 | 16 | 7 | 2.0 | 56.0 | 100% | 100% (100% to 100%) | 9.7 / 19.1 | 0.0 |
| 9 | 40 | 0 | 20 | 7 | 3.0 | 67.8 | 100% | 100% (100% to 100%) | 11.1 / 15.7 | 0.0 |
| 10 | 40 | 0 | 21 | 7 | 3.0 | 73.1 | 100% | 100% (100% to 100%) | 11.1 / 19.0 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 24% / 54% / 21% | 32% / 52% / 16% | 16% / 55% / 29% | 5% | 2.9 |
| 8 | 1175 | 16% / 43% / 41% | 31% / 55% / 14% | 41% / 50% / 9% | 23% / 55% / 21% | 4% | 2.9 |
| 9 | 1213 | 16% / 42% / 42% | 34% / 55% / 11% | 42% / 51% / 7% | 22% / 59% / 19% | 5% | 2.3 |
| 10 | 1393 | 13% / 41% / 46% | 35% / 54% / 12% | 45% / 46% / 9% | 22% / 60% / 18% | 5% | 2.4 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 97%, Quench Hall 3% |
| 8 | 6% | 0% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 92%, Quench Hall 8% | Foundry 91%, Quench Hall 9% |
| 9 | 3% | 1% | 2% | 2% | Foundry 68%, Quench Hall 32% | Foundry 96%, Quench Hall 4% | Foundry 95%, Quench Hall 5% |
| 10 | 13% | 1% | 1% | 2% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 92%, Quench Hall 7%, Slag Deep 2% | Foundry 92%, Quench Hall 7%, Slag Deep 2% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 154 | strike 76%, shot 16%, floor 8% | brute 25%, bulwark 21%, spitter 16%, skulker 13%, scout 12% | 35% | 0% | bulwark 30%, brute 18%, scout 17%, spitter 14% | 85% / 13% / 2% / 0% |
| 8 | 278 | strike 64%, floor 20%, shot 16% | brute 23%, pod:seeder 20%, bulwark 16%, spitter 16%, scout 11% | 31% | 3% | brute 22%, scout 19%, spitter 18%, skulker 15% | 84% / 14% / 2% / 0% |
| 9 | 603 | strike 68%, shot 17%, floor 15% | brute 33%, spitter 17%, pod:seeder 15%, bulwark 14%, scout 12% | 36% | 1% | brute 42%, spitter 19%, scout 14%, bulwark 12% | 78% / 17% / 4% / 1% |
| 10 | 814 | strike 65%, shot 22%, floor 13% | brute 29%, spitter 22%, bulwark 14%, pod:seeder 13%, scout 12% | 31% | 1% | brute 33%, spitter 21%, scout 20%, bulwark 14% | 77% / 18% / 4% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 8% | 33% | 0% | 0.0 |
| 8 | 7% | 27% | 0% | 0.0 |
| 9 | 6% | 27% | 0% | 0.0 |
| 10 | 6% | 23% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 94%, melee 6% |
| 8 | 0.0 | rifle 100% | rifle 95%, melee 5% |
| 9 | 0.0 | rifle 100% | rifle 89%, melee 11% |
| 10 | 0.0 | rifle 100% | rifle 89%, melee 11% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 24%, scout 22%, spitter 18%, skulker 15%, bulwark 8%, relay 8%, seeder 4% |
| 8 | brute 23%, scout 21%, spitter 16%, skulker 14%, relay 9%, seeder 9%, bulwark 9% |
| 9 | brute 23%, scout 23%, spitter 15%, skulker 14%, relay 9%, bulwark 8%, seeder 8% |
| 10 | brute 25%, scout 21%, spitter 16%, skulker 13%, relay 8%, bulwark 8%, seeder 8% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| ablativePlates | 46 | 0 | 0 |
| slipstreamBaffles | 41 | 0 | 0 |
| reverbChamber | 40 | 0 | 0 |
| glassChamber | 38 | 0 | 0 |
| disruptor | 38 | 0 | 0 |
| kitingProtocol | 36 | 0 | 0 |
| nanosplice | 35 | 0 | 0 |
| burstChamber | 34 | 0 | 0 |
| reservoirMesh | 30 | 0 | 0 |
| shotgun | 22 | 0 | 0 |
