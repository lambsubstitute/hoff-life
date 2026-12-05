# Don't Hassle the Hoff

Six parody mini games about David Hasselhoff, for the "david hasslehof" WhatsApp group. Christmas 2026. See `DESIGN.md`. No build step and no libraries.

- **Play:** `python3 -m http.server 8814 -d hoff-life` from the umbrella folder, then open http://localhost:8814
- **Test:** `npm test` (test players run every game to check run length and medal scores). `node tests/probe.mjs` prints the raw numbers when retuning.
- **Walk course:** `node tools/walk-search.mjs 120` searches for a key rhythm that reaches the van; re-run it if the course changes, and paste the result into `WALK_GOOD` in `tests/bots.js`.
- **Link preview:** `tools/make_og.sh` redraws `og.png` from `tools/og.html` (needs the preview server running).

| File | What's in it |
|---|---|
| `js/content.js` | Group name, cameo looks, every line of dialogue, the award message |
| `js/core.js` | Scores, medals, saving (no page code) |
| `js/art.js` | The Hoff, cameo heads, splats |
| `js/audio.js` | Synth sound effects and an original tune per game (`SONGS`); Wall of Sound plays its bass from its own beat |
| `js/games/*.js` | One file per game: rules (`create`, `step`) and drawing (`draw`). `walksim.js` is the ragdoll physics from Legs Akimbo |
| `js/main.js` | Screens, controls, game loop, sharing |

Every game world is 800 × 800, scaled to fit. Saves live in `localStorage` under `hoffLife.v1`. In the console: `__hoff.gold()` awards every gold (to see the award screen), `__hoff.reset()` wipes the save.
