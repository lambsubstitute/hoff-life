# Don't Hassle the Hoff: design

A Christmas 2026 present for the "david hasslehof" WhatsApp group: Chris, Tim, Nick, Andy, Jen and Beef. Five parody mini games about the life and work of David Hasselhoff (decided 5 Dec 2026).

## Pillars
- **Dark and silly.** The group has a dark sense of humour. Cartoon gore, crude innuendo, drink and swearing (written as "f***") are fine. No nudity, nothing explicit.
- **Off limits:** the Hoff's kids and ex-wives. The group wouldn't get those jokes.
- **Pick up and play.** A menu of five games, all open from the start. A run lasts 30 to 90 seconds and gets harder until you fail.
- **One input per game.** Drag, steer, tap or tap in time, so a phone and a computer play the same.
- **The group is in it.** Each member has a cameo. Chris is a bit right wing: rib his politics and habits, not him. No real politicians, no slurs.
- **Original.** A cartoon Hoff drawn in code, renamed shows, home-made synth music. No photos, logos, real songs or theme tunes.

## The games

| Game | Input | How it plays | Fail | Cameos |
|---|---|---|---|---|
| Drunk Burger | Drag | Hoff lies drunk on the floor. Drag his wobbly hand to his lolling mouth and hold it there to take a bite. Bites keep him awake, and each burger makes him drunker and wobblier. | He passes out face first in the burger | Nick runs the burger van. Chris walks past and judges |
| Knight Ridiculous | Steer | Top-down drive in B.E.E.F., a talking car that hates its job. Dodge traffic and cones and get faster. Flattened pedestrians are bonus points. | Crash | Beef is the car's voice. Chris drives the car with the England flag |
| Bay Watch Out | Tap in time | Slow-motion beach run. Tap while the swinging marker is in the green to take a stride. Reach Tim before he drowns. Tim keeps drowning. | A shark gets Tim | Tim drowns, Chris moans from a sun lounger |
| Wall of Sound | Rhythm | Berlin Wall, New Year's Eve 1989, light-up jacket. Tap as each note hits the line. Misses lose the crowd and bring flying bratwurst. | Booed off the Wall | Jen is the superfan, Chris shouts "Build it back!" |
| Oh Yes He Is | Reaction | Panto Captain Hook. Things creep up behind him while he faces the audience. Tap to spin round and whack them when they're close. Andy leads the shouting and sometimes lies. | Loses his hand, his leg, then his head | Andy leads the crowd |

## Scoring
- Each game keeps a top-five table with names, saved in the browser (`localStorage` key `hoffLife.v1`). Scores are not shared.
- Each game has bronze, silver and gold scores. Gold in all five opens the secret Lifetime Achievement Award screen with a message for the group.
- "Share score" copies a brag line to paste into WhatsApp (it uses the phone's share sheet where there is one).

## Speech and fail screens
- The Hoff boasts and insults in speech bubbles while you play. Cameos chip in.
- Each game has its own fail animation and its worst lines.

## Guesses to confirm
- Cameo looks (`CAMEOS` in `js/content.js`): only names were given, so hair and colours are made up.
- The award message to the group (`AWARD` in `js/content.js`) is a placeholder.
