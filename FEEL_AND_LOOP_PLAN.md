# Feel and loop plan

*22 December 2026. A plan for the owner to rule on. Nothing in it is built unless section 1 says so.*

## 0. What this is

Two things, and only these:

1. **Three small changes to the loop**, each agreed by the owner on 22 December.
2. **Everything that would make playing feel better**, in both views. Five of these are agreed. The rest are offered and each needs a yes.

**What stays exactly as it is:** the 8-second countdown, waves landing round the frame, the health refill, the endless run, three sockets, and the cache on the newest ground only.

**Left out on the owner's word:**

| Idea | Ruling |
|---|---|
| Bosses, and a marked hostile standing in each new room | On hold until the owner brings bosses back |
| A cache in every open district | Rejected: rewards everywhere remove the reason to explore |
| The wave starting at a door | Rejected: the game is relentless and stays so |
| Health that does not refill | Rejected: the game is already very hard |
| Districts leaning their waves toward their own hostiles | Not ruled on, so not in this plan |

**How the research is used here:** as a source of options and first numbers to try. Every number in this plan is a starting point. It is tuned by eye, in the game, and kept only if the owner likes it.

## 1. Where things stand (after the build of 22 December)

The owner said "build me everything according to this plan". Where the plan left a decision open, its own default was built, and each is listed in section 6.

**Built, committed locally, not published:**

| Item | Built as |
|---|---|
| L1 | The cache's card is a fourth; the refit screen holds four |
| L2 | Carriers (option A): a small light in the tool's colour, dropped where the carrier dies |
| L3 | A Hunter on waves 10, 15, 20 and every fifth after, paying its 30% |
| F1 | At the quiet strength, about 5 degrees for a rifle shot on a Scout |
| F2, F3, F6, F7 | As described below |
| F4, F14, F15 | The mortar's drum and the lance's rails end when ready; a spring per gun; the spent lance. The shotgun's pump was tried ending when ready and put back to its original timing on the owner's word (23 December): it made the shotgun play slower |
| F5, F10, F11, F12, F13 | The mix, the levels, the blocked-hit knock, four wind-up sounds |
| F8, F9, F20 | The blade path, health on the ring, recoil and charge in the body. The owner finds the ring hard to notice, and is content since the health bar is still shown |
| F16, F17, F18 | One number per blast; the break-up by the last blow; a hold on heavy kills, at most once a second, never for a shotgun's kill |
| F19 | Hostiles' planted feet, for the eight that walk on two legs |
| F22 | Settings for screen shake and flashes |
| F23 | Sound is woken on return to the page. The ring switch is not overridden |

**Not built, by this plan's own terms:**

| Item | Why |
|---|---|
| F21, a blade's swing that shows what it met | Needs three sketches and a yes first |
| F23, playing through a phone's ring switch | The owner's call |
| F24, a slower view bob | The owner's call |

**Changed from what the research suggested, and why:**

- **No stronger white flash on a hit.** Today's flash already whites a hostile out for about 80 ms; the pictures were the same with and without.
- **F18's gap is one second, not half.** Large hostiles die often in late waves, and a hold twice a second would stutter.
- **Springs step in sixtieths, not by the exact formula.** The exact formula changes how every gun moves at 60 frames a second; stepping fixes the fault and changes nothing there.

**Not yet judged by a person:** all sound (levels were measured from the files, nothing was listened to), and everything on a real phone.

## 2. The three loop changes

### L1. An opened cache adds a fourth card

**Agreed.**

- **Today:** opening the cache swaps one of the refit's three cards for a module that answers the wave ahead. Each district's cache also adds its own extra: Quench Hall overclocks the card, Slag Deep gives a chance of a weapon, Synod Vault opens tempering.
- **Change:** the cache's card is added as a fourth. The three ordinary cards stay. The district extras are unchanged.
- **Code:** `offerIntercept` in `js/sim/caches.js` adds the card in place of replacing one. The refit screen (`js/ui/overlay.js`, `.offer-grid` in `styles/main.css`) must hold four cards.
- **Words:** the cache's first-time note and the refit's "Cache paid" line say "a fourth card".
- **Risk:** four cards on a phone. The layout is checked at every size the audit covers, upright included.
- **Tests:** with an opened cache the refit holds four cards and the three ordinary ones are what they would have been; without one it holds three.
- **How we tell:** the scripted player found going to the cache worth about 0.28 waves and its card worth nothing. Run that again and see whether the card now counts. The owner's own play is the real test.

### L2. Marked hostiles carry the field tools

**Agreed in principle.** The owner doubts it will change much, because a marked hostile comes to the frame anyway. That doubt is recorded, not answered.

- **Today:** every kill outside the Foundry has the same 10% chance of dropping a field tool, marked or not.
- **A problem with "a marked hostile always drops one":** measured over twelve seeds, it would hand out far more tools than today.

| Wave | Hostiles | Marked | Tools a wave today |
|---|---|---|---|
| 5 | 12 | 1 | 1.2 |
| 11 | 20 | 4 | 2.0 |
| 15 | 28 | 6 | 2.8 |
| 20 | 33 | 8 | 3.3 |
| 30 | 33 | 13 | 3.3 |

- **Two ways to keep the total as it is. The owner picks.**
  - **A, carriers (recommended):** when a wave is drawn, the game picks as many hostiles as today's average drop, marked ones first. Each shows its tool as a small light in the tool's colour and drops it when it dies. Nothing else drops. You can see which hostile carries the Medi Gel, so it can change who you shoot first even when it does not change where you go.
  - **B, a sized chance:** every marked hostile has the same chance, set so the total matches today: certain at wave 5, about half at wave 11, a quarter at wave 30. Nothing shows.
- **Kept under both:** kills in the Foundry drop nothing once districts are open, Mites carry nothing, and the Scavenger Protocol module still raises the number.
- **Code:** the drop in `js/sim/combat.js`, the Foundry rule in `js/sim/districts.js`, and for A a pick of carriers when the wave starts plus a light on them in `js/render/actors.js`.
- **Changes first person:** yes for A, on purpose (the light).
- **Tests:** tools per wave over many seeds match today's; no Mite carries; the Foundry rule holds.

### L3. A Hunter arrives at set waves, unbought

**Agreed.** It is not a boss.

- **Today:** the Hunter comes only with its bought directive. The game takes the costliest hostile in the wave that can be marked, gives it two marks, black plating, a red light and a quarter more size, and it hunts the frame. A Scout joins it every 6 seconds until it dies. Clearing the wave pays 30% more.
- **Change:** on set waves a Hunter arrives whether or not the directive is owned.
- **To settle with the owner:**
  - **Which waves.** My default is 10, 15, 20 and every fifth after. The owner's example was the wave each district opens, which is 5, 10 and 15. I left 5 out because Quench Hall and the first cache already arrive there.
  - **Whether it pays.** I recommend the same 30% the directive's Hunter pays.
- **Rules:** if the wave has also drawn the Hunter as a twist, there is one Hunter, not two. Owning the directive still brings Hunters on other waves. Under L2 the Hunter always carries a tool.
- **Code:** the schedule in `js/data/v3.js`, the wave's plan in `js/sim/twists.js`. How a Hunter is made does not change.
- **Words:** a first-time note in plain words for a player who has never bought the directive.
- **Tests:** a Hunter is there on the set waves without the licence, never two, the pay applies, and the first game's own mode is untouched.
- **How we tell:** the scripted player's survival at those waves before and after, then the owner's play.

## 3. Feel

### The rules every feel change follows

These are the owner's conditions.

1. **Very subtle.** The game is about many hostiles at once. A change that is fine on one hostile and noise on thirty is not kept.
2. **Judged in a full wave.** Every change is filmed in a real wave, in both views, before and after, same map and moment.
3. **Nothing addressed to the player as a reward.** No kill chimes, no slowed time, no streaks.
4. **Shown before it is kept.** Motion is filmed; a new mark on screen is shown as a picture.
5. **First person changes only on purpose.** A change meant for the overhead view must leave first person's pictures identical. A change to first person needs a yes, and a new first-person baseline is taken afterward.

### The crowd rule

How "subtle with many hostiles" is kept, in every item below:

- Only the hostile that was hit reacts.
- When one shot hits several, the strongest reaction plays in full and the rest at half.
- Shake takes the largest cause, never the sum.
- When several die within a tenth of a second, the first three get the full effect and the rest less.

### Agreed (the owner liked these on 22 December)

| | Change | View | Changes first person | Where |
|---|---|---|---|---|
| F1 | **A hit moves the hostile.** It tips and twists along the line of the shot, more for a heavier blow, and recovers in a quarter of a second. A third as much when it is braced or attacking. | Both | Yes | `js/render/actors.js` |
| F2 | **Being hurt has two weights.** A small hit shows less than today. A heavy one shows more and shoves the view a little away from the blow. A second hit within 150 ms adds only its direction. | Both | Yes | `js/ui/feedback.js`, `js/render/scene.js` |
| F3 | **A hostile's blow is drawn when it lands.** The raised pose is reached early and held, and the strike arrives with the damage. Only for wind-ups of 0.4 s or longer. Drawing only: no timing or damage changes. | Both | Yes | `updateAttack` in `js/render/actors.js` |
| F4 | **A gun's moving parts finish when it can fire.** The shotgun's pump, the mortar's drum and the lance's rails end at the moment the weapon is ready. | Both | Yes | `js/render/viewmodel.js` |
| F5 | **Warnings are heard over the music.** The Sighter, Ram, Arrestor and Shade tells are lifted above the music at the distance they act from. | Both | Sound only | `js/audio/audio.js` |
| F6 | **A mark on the hostile you hit, when there is no cursor.** With keys or touch from overhead, no hit is confirmed today. | Overhead | No | `js/ui/feedback.js` |
| F7 | **The frame's own flinch is made visible.** It exists but cannot be seen. | Overhead | No | `js/render/figure.js` |
| F8 | **The frame's blades get their own path.** The hand swings on an arc no longer than the arm, the shoulders lead, and the body leans in, so the blade reaches its true distance with no stretch. | Overhead | No | `js/render/figure.js` |
| F9 | **Health at the frame's ring.** The ring already under the frame shows health. A picture comes first. | Overhead | No | `js/render/figure.js` |

**F1's strength is the first thing to settle.** The candidate tips a Scout about 8 degrees for a rifle shot. The owner asked for very subtle, so the crowd film will show two strengths, about 5 and 8 degrees, for the owner to pick.

### Offered (each needs a yes)

Ordered by how much I expect each to matter. All are small unless marked.

| | Change | View | Changes first person | Note |
|---|---|---|---|---|
| F10 | **Order in the sound mix.** Four groups and a limiter. Threats push guns and music down a little while they sound; being hurt pushes everything down for a quarter of a second. No new sounds. | Both | Sound only | F5 needs this to hold in a crowd |
| F11 | **The rifle's level raised.** It is the quietest gun today. | Both | Sound only | Level only at first |
| F12 | **A blocked hit sounds different.** A shot into the Bulwark's braced shield does 28% and sounds like a full hit today. | Both | Sound only | One new sound, for approval |
| F13 | **Wind-up sounds for the hostiles that strike in silence.** Brute, Bulwark, Skulker and Shade first. Only the nearest two or three sound at once. | Both | Sound only | New sounds, for approval |
| F14 | **One recoil spring per gun.** Today all four share one and differ only in size. | Both | Yes | Filmed per gun |
| F15 | **The lance gets a release.** A recoil as deep as its wind-up is long, and the muzzle stays low until it is ready. | Both | Yes | After F4 and F14 |
| F16 | **One damage number per hostile for a blast.** Up to eight stack on one target today. | Both | Yes | Less on screen, not more |
| F17 | **The last blow shapes how a hostile breaks.** Most kills softer than today, so the hard ones mean something. | Both | Yes | |
| F18 | **Hit stop on a few heavy kills.** A lance kill, a close shotgun kill, the death of a Brute, Bulwark or Ram. Never twice within half a second. | Both | Yes | The least subtle item here |
| F19 | **Hostiles' feet stay planted.** They slide 38 to 57% of each step today. The frame's new leg code can be reused. | Both | Yes | Medium |
| F20 | **Recoil and the lance's wind-up carried in the frame's body.** | Overhead | No | With F8 |
| F21 | **A blade's swing shows what it met.** Different for a hit, a miss and a wall, and the edge reaches the centre sooner. | First person | Yes | Larger: three sketches first |
| F22 | **Settings for shake and flashing.** | Both | No | Ships with whichever items move the picture more |
| F23 | **Phone sound repairs.** Sound resumes on return to the page. Playing through the ring switch is the owner's call, since it overrides a switch the player set. | Phone | No | |
| F24 | **A slower view bob.** The view dips 3.75 times a second at a run; other shooters dip 1.1 to 2.5 times. | First person | Yes | Owner's call |

**Not offered, and why:** slowed time, kill chimes and louder kill confirmation (rewards addressed to the player); real knockback (it buys safety); blood or cracks across the view (they hide the fight); remains left on the floor (clutter); crosshair marks for reach and landing (they make the player surer).

## 4. Order of work

| Stage | What | What the owner sees |
|---|---|---|
| 1 | The crowd film set-up. F1 at two strengths, F6, F2 with F7, F3 | A before-and-after film of a full wave in both views; picks F1's strength |
| 2 | L1, L3, then L2 once A or B is picked | A test build |
| 3 | Sound: F5 with F10 and F11 if agreed, then F12 and F13 | New sounds to approve; a test build to hear on the phone |
| 4 | The frame as a character: F8 from a strip, F20, then F9 from a picture | The strip and the picture first, then a film |
| 5 | Weapons in the hand: F4, then F14 and F15 if agreed | A film per weapon |
| 6 | The remaining offered items the owner said yes to | As each is built |

Stage 1 comes first because its items are agreed and the first is already built. The loop changes are second because they are small. The owner can reorder any of it.

## 5. How every change is checked

- **Tests:** every suite passes, with new checks for each rule changed.
- **The interface audit:** every screen at every size, upright phones included.
- **First person's pictures at seeds 3, 7 and 11:** identical for overhead-only work. For an agreed first-person change, a new baseline is taken on purpose and said so.
- **Films:** same seed, same map, same moment, a full wave, both views, labelled in the picture.
- **The scripted player:** for L1 to L3, the wave reached, marks a run and tools a wave, before and after.
- **Phones:** each effect checked at 30 frames a second.
- **Publishing:** nothing goes to the main game without the owner's word.

## 6. The owner's decisions, collected

1. **L2:** carriers (A) or a sized chance (B).
2. **L3:** which waves, and whether the Hunter pays.
3. **F1:** which strength, once the crowd film is in.
4. **The offered items F10 to F24:** which to take.
5. **F23:** whether sound should play through a phone's ring switch.
6. **Publishing** what is already committed: the Controls line, C after the code, the walk, and the clock fix.
