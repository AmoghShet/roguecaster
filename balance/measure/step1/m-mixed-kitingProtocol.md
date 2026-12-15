# Measurement: m-mixed-kitingProtocol

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat kitingProtocol, without none, elites 1, formation mixed, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 294 s, middle half 275 to 309 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 6 | 2.0 | 61.1 | 100% | 100% (100% to 100%) | 8.6 / 17.2 | 0.0 |
| 8 | 40 | 0 | 16 | 7 | 2.0 | 65.1 | 100% | 100% (100% to 100%) | 7.9 / 15.1 | 0.0 |
| 9 | 40 | 0 | 20 | 7 | 3.0 | 81.0 | 100% | 100% (100% to 100%) | 11.1 / 17.0 | 0.0 |
| 10 | 40 | 0 | 22 | 7 | 3.0 | 86.1 | 100% | 100% (100% to 100%) | 9.1 / 16.6 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 28% / 58% / 14% | 34% / 58% / 8% | 20% / 55% / 25% | 5% | 2.5 |
| 8 | 1175 | 16% / 43% / 41% | 34% / 57% / 9% | 47% / 48% / 5% | 23% / 58% / 19% | 4% | 2.3 |
| 9 | 1213 | 15% / 42% / 42% | 37% / 50% / 13% | 43% / 49% / 8% | 23% / 53% / 24% | 6% | 2.5 |
| 10 | 1393 | 13% / 41% / 46% | 42% / 47% / 11% | 53% / 41% / 6% | 25% / 56% / 19% | 5% | 2.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 1% | 0% | Foundry 72%, Quench Hall 28% | Foundry 99%, Quench Hall 1% | Foundry 99%, Quench Hall 1% |
| 8 | 6% | 1% | 1% | 1% | Foundry 70%, Quench Hall 30% | Foundry 95%, Quench Hall 5% | Foundry 95%, Quench Hall 5% |
| 9 | 3% | 3% | 3% | 2% | Foundry 68%, Quench Hall 32% | Foundry 87%, Quench Hall 13% | Foundry 88%, Quench Hall 12% |
| 10 | 13% | 2% | 2% | 2% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 88%, Quench Hall 10%, Slag Deep 2% | Foundry 89%, Quench Hall 9%, Slag Deep 2% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 339 | strike 77%, shot 16%, floor 7% | brute 27%, bulwark 20%, spitter 16%, scout 15%, skulker 12% | 36% | 3% | brute 24%, bulwark 19%, scout 19%, spitter 18% | 79% / 18% / 3% / 0% |
| 8 | 582 | strike 66%, shot 21%, floor 14% | brute 31%, spitter 21%, bulwark 16%, pod:seeder 14%, scout 9% | 32% | 2% | brute 38%, spitter 23%, bulwark 16%, scout 12% | 74% / 21% / 5% / 1% |
| 9 | 1016 | strike 61%, shot 22%, floor 17% | brute 31%, spitter 22%, pod:seeder 17%, bulwark 14%, scout 9% | 30% | 1% | brute 46%, spitter 18%, scout 16%, bulwark 9% | 78% / 18% / 4% / 1% |
| 10 | 1503 | strike 66%, shot 21%, floor 13% | brute 33%, spitter 21%, scout 13%, bulwark 13%, pod:seeder 13% | 33% | 1% | brute 41%, scout 20%, spitter 18%, bulwark 10% | 73% / 20% / 6% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 24% | 0% | 0.0 |
| 8 | 6% | 18% | 0% | 0.0 |
| 9 | 5% | 18% | 0% | 0.0 |
| 10 | 5% | 18% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 87%, melee 13% |
| 8 | 0.0 | rifle 100% | rifle 84%, melee 16% |
| 9 | 0.0 | rifle 100% | rifle 86%, melee 14% |
| 10 | 0.0 | rifle 100% | rifle 79%, melee 21% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 24%, scout 22%, spitter 18%, skulker 15%, bulwark 8%, relay 8%, seeder 4% |
| 8 | brute 23%, scout 19%, spitter 18%, skulker 14%, relay 10%, bulwark 9%, seeder 8% |
| 9 | brute 24%, scout 21%, spitter 16%, skulker 13%, bulwark 9%, relay 9%, seeder 7% |
| 10 | brute 25%, scout 22%, spitter 15%, skulker 14%, relay 9%, bulwark 9%, seeder 7% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reverbChamber | 47 | 0 | 0 |
| kitingProtocol | 43 | 0 | 0 |
| disruptor | 38 | 0 | 0 |
| nanosplice | 38 | 0 | 0 |
| ablativePlates | 38 | 0 | 0 |
| reservoirMesh | 35 | 0 | 0 |
| glassChamber | 34 | 0 | 0 |
| slipstreamBaffles | 34 | 0 | 0 |
| burstChamber | 33 | 0 | 0 |
| shotgun | 20 | 0 | 0 |
