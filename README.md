# Ember vs Frost

[![make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![Rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/abitaceng2221-cmyk/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![Reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/abitaceng2221-cmyk/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

A two-player fighting game on a sunset dojo rooftop. Ember, the coal-fist brawler, meets Frost, the glacier striker, in a best-of-3 match — 99 seconds a round, first to 2 rounds takes the rooftop.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server). Two humans, one keyboard:

| | Player 1 — Ember | Player 2 — Frost |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S | ↓ |
| Jab (fast, short reach) | F | K |
| Roundhouse kick (long reach, heavy, slow recovery) | G | L |

Click **START MATCH** (or press Enter) to fight, **CPU vs CPU DEMO** (or press D) to watch the computer play both sides. The rematch button on the winner screen starts a new match.

## The match-up

- **Ember** is bulky with short arms: his jab is quick but stubby, his roundhouse is the hardest single hit in the game.
- **Frost** is tall and lean: her jab is weaker, but her roundhouse reaches further than anything Ember has — at the cost of a long recovery.
- **Blocking** stops most damage (only a little chip damage gets through) but roots you in place.
- **Jump attacks** let you come down on a blocking opponent.
- Hits freeze the action for a few frames (hitstop), heavy hits shake the screen, and every hit throws sparks.

## Files

- `game/index.html` — the page; loads the scripts below as classic scripts.
- `game/src/fighters.js` — the two fighters and their moves.
- `game/src/physics.js` — movement, gravity, body collision.
- `game/src/combat.js` — hit resolution, block, knockback, hitstop.
- `game/src/ai.js` — the demo CPU that plays both sides.
- `game/src/audio.js` — WebAudio-synthesized sounds (no audio files).
- `game/src/render.js` — the stage, fighters, sparks, HUD and screens.
- `game/src/shots.js` — the staged frames used for the screenshots.
- `game/src/game.js` — input, the round flow, the timer and the frame loop.
- `main.ts` — copies `game/` and `screenshots/` to the output directory and writes `dossier.json`.

Entry for the [make.fun bounty "Make the best two-player fighting game"](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200).
