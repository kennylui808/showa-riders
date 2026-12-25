# Rider 1 motion review

Isolated visual candidate for 3a5b9e87c5cd50213962cacceab1ee595d301bbb (v1.4.4).
Only game.mjs and r1-motion.mjs are needed for integration. No engine, stats, input, music, art file, stage or other rider edits. The finisher uses the existing renderer.

![A/B comparison](frames.png)

Each pair compares identical engine snapshots at 60 Hz. The camera follows the character vertically for comparison. A is the pinned renderer. B reuses the game's original standing and kicking artwork for the helmet, scarf, torso, gloves and boots with jointed limbs. The horizontal line follows the pose anchor, not the physical floor in midair.

- Run 06–25 shows opposite arm and leg travel.
- Punch 01–12 shows a brief load, forward arm and recovery. Frame 05 is near extension. The old extra fist and parallel trails are bypassed. Sparks read confirmed contact timers. A miss produces no spark.
- Jump 02–49 shows takeoff, kick, tuck, landing and compression.

From the candidate checkout run `node --test qa/motion.test.mjs`. For the optional frame comparison, make @napi-rs/canvas available to Node and run `node qa/compare.mjs` from the root with the pinned Git object available. It regenerates qa/frames.png and checks 840 samples across both directions at 30, 60 and 120 Hz. The committed preview uses an indexed palette for size.

Seven checks passed and all 840 frame samples ran in the isolated harness. The side-by-side uses the renderer with the stage and interface omitted. No physical phone or browser performance measurement. The original normal punch damage starts immediately, before the glove reaches full extension. Gameplay timing was intentionally preserved. Check this on device and review the transition into the old special before integrating. When releasing, include r1-motion.mjs in the offline cache and bump the game's cache version. This candidate does not change the live cache.
