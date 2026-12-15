# Measurement: m-mixed-burstChamber

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat burstChamber, without none, elites 1, formation mixed, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 264 s, middle half 239 to 279 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 6 | 2.0 | 55.5 | 100% | 100% (100% to 100%) | 9.0 / 19.2 | 0.0 |
| 8 | 40 | 0 | 16 | 6 | 2.0 | 63.4 | 100% | 100% (100% to 100%) | 11.5 / 19.2 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 67.0 | 100% | 100% (100% to 100%) | 7.6 / 16.1 | 0.0 |
| 10 | 40 | 0 | 21 | 7 | 3.0 | 77.5 | 100% | 100% (100% to 100%) | 8.2 / 17.0 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 26% / 55% / 19% | 34% / 53% / 13% | 17% / 55% / 28% | 5% | 2.9 |
| 8 | 1175 | 16% / 43% / 41% | 33% / 54% / 13% | 45% / 48% / 7% | 20% / 59% / 22% | 5% | 2.5 |
| 9 | 1213 | 15% / 42% / 42% | 39% / 51% / 10% | 47% / 47% / 6% | 24% / 58% / 18% | 4% | 2.1 |
| 10 | 1393 | 13% / 41% / 46% | 40% / 51% / 9% | 52% / 42% / 6% | 22% / 59% / 18% | 4% | 2.2 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 1% | 1% | 0% | Foundry 72%, Quench Hall 28% | Foundry 96%, Quench Hall 4% | Foundry 96%, Quench Hall 4% |
| 8 | 6% | 2% | 3% | 3% | Foundry 70%, Quench Hall 30% | Foundry 94%, Quench Hall 6% | Foundry 93%, Quench Hall 7% |
| 9 | 3% | 1% | 1% | 1% | Foundry 68%, Quench Hall 32% | Foundry 94%, Quench Hall 6% | Foundry 94%, Quench Hall 6% |
| 10 | 13% | 1% | 1% | 2% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 88%, Quench Hall 11%, Slag Deep 1% | Foundry 90%, Quench Hall 9%, Slag Deep 1% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 176 | strike 81%, shot 13%, floor 6% | brute 23%, bulwark 21%, skulker 18%, scout 14%, spitter 13% | 33% | 1% | bulwark 24%, brute 24%, scout 22%, relay 12% | 84% / 14% / 2% / 0% |
| 8 | 343 | strike 69%, floor 18%, shot 13% | brute 26%, pod:seeder 18%, bulwark 17%, scout 14%, spitter 13% | 30% | 2% | brute 35%, scout 22%, bulwark 13%, spitter 10% | 81% / 16% / 3% / 0% |
| 9 | 797 | strike 64%, shot 19%, floor 17% | brute 31%, spitter 19%, pod:seeder 17%, bulwark 15%, scout 8% | 30% | 1% | brute 39%, spitter 21%, bulwark 13%, scout 12% | 77% / 18% / 4% / 0% |
| 10 | 963 | strike 59%, shot 23%, floor 18% | brute 29%, spitter 23%, pod:seeder 18%, bulwark 12%, scout 11% | 29% | 1% | brute 42%, spitter 17%, scout 16%, bulwark 10% | 77% / 19% / 4% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 31% | 0% | 0.0 |
| 8 | 7% | 29% | 0% | 0.0 |
| 9 | 6% | 22% | 0% | 0.0 |
| 10 | 5% | 23% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 94%, melee 6% |
| 8 | 0.0 | rifle 100% | rifle 91%, melee 9% |
| 9 | 0.0 | rifle 100% | rifle 87%, melee 13% |
| 10 | 0.0 | rifle 100% | rifle 84%, melee 16% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 24%, scout 22%, spitter 18%, skulker 15%, bulwark 8%, relay 8%, seeder 4% |
| 8 | brute 23%, scout 20%, spitter 17%, skulker 15%, bulwark 9%, relay 9%, seeder 8% |
| 9 | brute 25%, scout 19%, spitter 16%, skulker 13%, bulwark 10%, relay 9%, seeder 7% |
| 10 | brute 26%, scout 20%, spitter 17%, skulker 13%, relay 9%, bulwark 8%, seeder 8% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| kitingProtocol | 50 | 0 | 0 |
| burstChamber | 47 | 0 | 0 |
| reservoirMesh | 41 | 0 | 0 |
| ablativePlates | 38 | 0 | 0 |
| glassChamber | 35 | 0 | 0 |
| nanosplice | 34 | 0 | 0 |
| reverbChamber | 34 | 0 | 0 |
| slipstreamBaffles | 30 | 0 | 0 |
| disruptor | 29 | 0 | 0 |
| shotgun | 22 | 0 | 0 |
