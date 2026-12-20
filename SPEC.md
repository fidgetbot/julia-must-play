# Julia Must Play — seven-turn playroom

## Why change the loop?

In the first prototype, keeping Julia far from the door was enough for some players. The clock rewarded waiting, the hidden queue looked like inconsistent input and stars vanished when another toy was placed. This version replaces survival time with a spatial puzzle. Every turn has one decision, a preview and a short animated payoff.

## Rules

- Collect **all ten stars in seven or fewer turns**. Julia starts at the center of a 5×5 rug. There is no timer or hidden queue. Uncollected stars stay put.
- Choose one of three toys and tap a lit square. Before committing, change either choice freely. The gold path shows exactly which stars will be collected, including the endpoint. The Play button displays the gain.
- After playing, Julia wanders toward the door without collecting. She moves up to the top row, then toward the middle, then out. A pink dashed path and flag show her stop. An exit move is red, warns on preview and cannot be committed. Passing over an uncollected star while wandering leaves it on the rug.
- Each toy rests for the next turn, swapping with the fourth toy. Play one toy at a time. Cards are temporarily disabled only during the short chase, play and drift animation or after the round ends.
- A completed final turn wins if the last star was collected. Otherwise running out of turns loses. Retry restores the exact room and opening hand. New room changes both randomly.

|Toy|Chase pattern|Steps toward door|
|---|---|---:|
|Teddy|One square in any direction|0|
|Blocks|Two straight, then one perpendicular|1|
|Duck|One to three diagonally|1|
|Ball|One to four horizontally or vertically|2|

## Difficulty and verification

The room and resting toy are randomized at the start. A bounded search checks the actual legal moves, respecting drift and cooldown. Only layouts with a complete solution are accepted; after twelve rejected deals there is a tested fallback. No random outcomes after dealing.

In a seeded 1,000-room simulation (LCG seed 93, randomized ties), always maximizing final distance from the door scored 0 wins. Maximizing immediate stars scored 304; adding 0.95 times next turn’s best gain scored 726. These are automated policies, not human success rates. The intended discovery is to leave a star behind when a better stopping square sets up a sweep.

The rules and route geometry live in game.mjs. app.mjs drives input and display, art.mjs draws the pixel art. Run `node --test puzzle.test.mjs` to check the current game. The retired real-time engine and its original regression tests are preserved under archive/realtime, not loaded by the game.
