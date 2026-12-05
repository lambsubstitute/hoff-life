# Don't Hassle the Hoff: design

A Christmas 2026 present for the "david hasslehof" WhatsApp group: Chris, Tim, Nick, Andy, Jen and Beef. Six parody mini games about the life and work of David Hasselhoff (decided 5 Dec 2026).

## Pillars
- **Dark and silly.** The group has a dark sense of humour. Cartoon gore, crude innuendo, drink and swearing (written as "f***") are fine. No nudity, nothing explicit.
- **Off limits:** the Hoff's kids and ex-wives. The group wouldn't get those jokes.
- **Pick up and play.** A menu of six games, all open from the start. A run lasts 30 to 90 seconds and gets harder until you fail.
- **One input per game.** Drag, steer, swipe, tap or tap in time, so a phone and a computer play the same.
- **Fills the screen.** Each game is laid out in an 800 x 800 square (the crossing game is taller) and the scenery stretches past it to the screen's edges.
- **The group is in it.** Each member has a cameo. Chris is a bit right wing: rib his politics and habits, not him. No real politicians, no slurs.
- **Original.** A cartoon Hoff drawn in code, renamed shows, home-made synth music. No photos, logos, real songs or theme tunes.

## The games

| Game | Input | How it plays | Fail | Cameos |
|---|---|---|---|---|
| Drunk Burger | Drag | Hoff lies drunk on the floor. Drag his wobbly hand to his lolling mouth and hold it there to take a bite. Bites keep him awake, and each burger makes him drunker and wobblier. | He passes out face first in the burger | Nick runs the burger van. Chris walks past and judges |
| Knight Ridiculous | Steer | Top-down drive in B.E.E.F., a talking car that hates its job. Dodge traffic and cones and get faster. Flattened pedestrians are bonus points. | Crash | Beef is the car's voice. Chris drives the car with the England flag |
| Bay Watch Out | Tap in time | Slow-motion beach run. Tap while the swinging marker is in the green to take a stride. Reach Tim before he drowns. Tim keeps drowning. | A shark gets Tim | Tim drowns, Chris moans from a sun lounger |
| Wall of Sound | Rhythm | Berlin Wall, New Year's Eve 1989, light-up jacket. Tap as each note hits the line. Misses lose the crowd and bring flying bratwurst. | Booed off the Wall | Jen is the superfan, Chris shouts "Build it back!" |
| Last Orders, Legs Akimbo | Four buttons | Walk the drunk Hoff 40 m from the pub door to Nick's burger van by working his thighs (Q, W) and calves (O, P), like Legs Akimbo. The ragdoll physics is copied from Legs Akimbo, with low rounded humps to step over, a slippery pool of sick and a stronger helping hand. The course is the same every time so it can be learnt. 70 s limit. Gold means reaching the van. | Head, torso or hands touch the ground: nosebleed, flying teeth, smashed pint | Andy waves from the pub, Chris is passed out on the pavement (an obstacle), Nick waits at the van |
| Why Did the Hoff Cross the Road? | Swipe | Hop across a road and a canal (pedalos and Baywatch lilos) to The Hoff's Head pub, then home, then back. Each pint scrambles the controls: left and right swap, then double vision, stumbles, up and down swap, blackouts and faster traffic. A message says what changed. 20 seconds per crossing. | Three lives: splatted, drowned, hugged to death by Jen, or passed out | Andy is the barman. Nick's burger van, Tim's mobility scooter, Chris's flag car and B.E.E.F. are traffic. Jen patrols the grass |

## Scoring
- Each game keeps a top-five table with names, saved in the browser (`localStorage` key `hoffLife.v1`). Scores are not shared.
- Each game has bronze, silver and gold scores. Gold in all six opens the secret Lifetime Achievement Award screen with a message for the group.
- "Share score" copies a brag line to paste into WhatsApp (it uses the phone's share sheet where there is one).

## Changes
- 5 Dec 2026: sixth game added, a reskin of Legs Akimbo (`ragdoll-poc/`). Drunk sway in the physics was tried and dropped: even a tiny sway topples any steady rhythm.
- 5 Dec 2026: the panto game (Oh Yes He Is) was dropped; the user didn't like it. Replaced by the road-crossing game.

## Speech and fail screens
- The Hoff boasts and insults in speech bubbles while you play. Cameos chip in.
- Each game has its own fail animation and its worst lines.

## Guesses to confirm
- Cameo looks (`CAMEOS` in `js/content.js`): only names were given, so hair and colours are made up.
- The award message to the group (`AWARD` in `js/content.js`) is a placeholder.
