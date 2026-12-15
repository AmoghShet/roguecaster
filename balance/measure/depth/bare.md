# Measurement: depth/bare

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 1, cache 0, intercept 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.29 (standard error 0.09), median 5, middle half 4 to 6, range 1 to 9.
- Share of runs entering wave: 2: 99%, 3: 94%, 4: 87%, 5: 74%, 6: 48%, 7: 19%, 8: 7%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 160 s, middle half 114 to 199 s. Share of all play time spent in waves 1 and 2: 29%.
- What dealt the last blow: brute 41%, scout 23%, spitter 12%, skulker 8%, pod:seeder 8%, bulwark 7%, mite 1%, ram 1%.
- Where the last blow came from: in view 59%, out of view, marked 32%, underfoot 8%, out of view, unmarked 2%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (82% to 100%) | 2.8 / 7.4 | 0.0 |
| 2 | 297 | 14 | 8 | 3 | 0.0 | 25.9 | 100% | 100% (86% to 100%) | 2.8 / 7.3 | 0.0 |
| 3 | 283 | 23 | 10 | 4 | 0.0 | 31.0 | 100% | 100% (80% to 100%) | 2.9 / 7.7 | 0.0 |
| 4 | 260 | 38 | 11 | 5 | 0.0 | 41.0 | 100% | 100% (79% to 100%) | 8.1 / 15.9 | 0.0 |
| 5 | 222 | 78 | 12 | 6 | 1.0 | 46.8 | 100% | 78% (66% to 100%) | 9.3 / 15.4 | 0.0 |
| 6 | 144 | 88 | 14 | 6 | 1.0 | 45.1 | 87% | 76% (60% to 100%) | 7.6 / 16.4 | 0.0 |
| 7 | 56 | 36 | 15 | 6 | 2.0 | 56.4 | 86% | 74% (53% to 100%) | 13.9 / 18.4 | 0.0 |
| 8 | 20 | 16 | 17 | 7 | 2.0 | 66.7 | 81% | 86% (72% to 100%) | 12.5 / 18.7 | 0.0 |
| 9 | 4 | 4 | 29 | 7 | 3.0 | - | 90% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 59% / 26% | 11% / 56% / 33% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 14% / 59% / 27% | 16% / 59% / 25% | 12% / 52% / 36% | 5% | 3.4 |
| 3 | 724 | 23% / 50% / 27% | 16% / 58% / 26% | 20% / 59% / 22% | 12% / 53% / 35% | 4% | 3.3 |
| 4 | 725 | 23% / 50% / 27% | 17% / 59% / 24% | 22% / 58% / 20% | 13% / 53% / 34% | 6% | 3.2 |
| 5 | 890 | 18% / 47% / 35% | 24% / 58% / 18% | 34% / 54% / 13% | 19% / 53% / 28% | 4% | 3.0 |
| 6 | 945 | 17% / 45% / 38% | 26% / 56% / 18% | 33% / 55% / 12% | 18% / 49% / 32% | 3% | 3.0 |
| 7 | 999 | 16% / 43% / 41% | 28% / 57% / 15% | 34% / 55% / 11% | 20% / 52% / 28% | 2% | 2.9 |
| 8 | 1177 | 16% / 43% / 41% | 20% / 63% / 17% | 30% / 57% / 13% | 12% / 54% / 34% | 2% | 3.1 |
| 9 | 1273 | 16% / 43% / 40% | 12% / 64% / 24% | 23% / 68% / 10% | 10% / 40% / 50% | 1% | 2.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 3% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 8% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 4% | 5% | 5% | Foundry 81%, Quench Hall 19% | Foundry 96%, Quench Hall 4% | Foundry 95%, Quench Hall 5% |
| 6 | 6% | 3% | 4% | 2% | Foundry 77%, Quench Hall 23% | Foundry 91%, Quench Hall 9% | Foundry 90%, Quench Hall 10% |
| 7 | 7% | 6% | 7% | 6% | Foundry 71%, Quench Hall 29% | Foundry 85%, Quench Hall 15% | Foundry 84%, Quench Hall 16% |
| 8 | 7% | 2% | 6% | 6% | Foundry 70%, Quench Hall 30% | Foundry 70%, Quench Hall 30% | Foundry 66%, Quench Hall 34% |
| 9 | 3% | 6% | 18% | 15% | Foundry 70%, Quench Hall 30% | Foundry 78%, Quench Hall 22% | Foundry 80%, Quench Hall 20% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 71%, scout 29% | 76% | 3% | brute 73%, scout 27% | 93% / 7% / 1% / 0% |
| 2 | 12 | strike 85%, shot 15% | brute 56%, scout 29%, spitter 15% | 60% | 4% | brute 58%, scout 35%, spitter 6% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 90%, shot 10% | brute 53%, scout 24%, skulker 13%, spitter 10% | 54% | 3% | brute 61%, scout 29%, spitter 5%, skulker 4% | 91% / 8% / 1% / 0% |
| 4 | 35 | strike 92%, shot 8% | brute 45%, scout 23%, skulker 13%, relay 11%, spitter 8% | 54% | 5% | brute 47%, scout 28%, relay 16%, spitter 5% | 90% / 9% / 1% / 0% |
| 5 | 91 | strike 88%, shot 12% | brute 27%, bulwark 23%, skulker 16%, scout 16%, spitter 12% | 37% | 3% | brute 25%, scout 23%, bulwark 21%, relay 13% | 88% / 11% / 1% / 0% |
| 6 | 97 | strike 71%, shot 15%, floor 14% | brute 32%, skulker 16%, scout 16%, spitter 15%, pod:seeder 14% | 28% | 2% | brute 37%, scout 23%, spitter 16%, skulker 13% | 85% / 13% / 2% / 0% |
| 7 | 105 | strike 86%, shot 8%, floor 6% | scout 30%, bulwark 22%, brute 13%, skulker 10%, spitter 8% | 24% | 2% | scout 39%, brute 13%, skulker 13%, bulwark 11% | 83% / 14% / 2% / 0% |
| 8 | 98 | strike 76%, shot 17%, floor 7% | skulker 37%, brute 21%, spitter 17%, scout 12%, pod:seeder 7% | 31% | 5% | skulker 39%, spitter 23%, scout 15%, brute 10% | 82% / 15% / 3% / 0% |
| 9 | 92 | strike 100% | mite 43%, brute 23%, scout 21%, skulker 13% | 48% | 0% | mite 75%, brute 18%, skulker 7% | 79% / 16% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 16% | 39% | 8% | 0.1 |
| 3 | 13% | 37% | 9% | 1.5 |
| 4 | 10% | 42% | 12% | 3.5 |
| 5 | 10% | 30% | 11% | 2.5 |
| 6 | 11% | 23% | 11% | 2.4 |
| 7 | 9% | 19% | 9% | 2.0 |
| 8 | 11% | 20% | 9% | 0.8 |
| 9 | 17% | 16% | 8% | 0.7 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 3 | 0.0 | rifle 100% | rifle 95%, melee 5% |
| 4 | 0.0 | rifle 100% | rifle 97%, melee 3% |
| 5 | 0.0 | rifle 100% | rifle 93%, melee 7% |
| 6 | 0.0 | rifle 100% | rifle 92%, melee 8% |
| 7 | 0.0 | rifle 100% | rifle 90%, melee 10% |
| 8 | 0.0 | rifle 100% | rifle 94%, melee 6% |
| 9 | 0.0 | rifle 100% | rifle 78%, melee 23% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 50%, scout 37%, spitter 13% |
| 3 | brute 47%, scout 33%, skulker 10%, spitter 10% |
| 4 | brute 41%, scout 33%, skulker 10%, relay 9%, spitter 7% |
| 5 | brute 30%, scout 26%, skulker 14%, spitter 14%, bulwark 8%, relay 7% |
| 6 | brute 30%, scout 25%, spitter 19%, skulker 13%, seeder 7%, relay 4%, bulwark 3% |
| 7 | scout 39%, ram 17%, brute 12%, spitter 9%, skulker 9%, bulwark 5%, relay 5%, seeder 3% |
| 8 | skulker 21%, spitter 20%, brute 18%, scout 15%, relay 10%, seeder 9%, bulwark 6% |
| 9 | mite 42%, skulker 17%, scout 13%, brute 10%, spitter 9%, relay 6%, bulwark 3%, seeder 1% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| ablativePlates | 414 | 0 | 0 |
| reverbChamber | 413 | 0 | 0 |
| burstChamber | 412 | 0 | 0 |
| kitingProtocol | 411 | 0 | 0 |
| slipstreamBaffles | 401 | 0 | 0 |
| nanosplice | 396 | 0 | 0 |
| disruptor | 396 | 0 | 0 |
| glassChamber | 395 | 0 | 0 |
| reservoirMesh | 376 | 0 | 0 |
| shotgun | 247 | 0 | 0 |
