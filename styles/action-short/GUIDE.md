# 3D Shorts · Make the cause visible

![Drop](drop.jpg)
![Opposite directions](collision.jpg)
![Replay](replay.jpg)

## Direct the shot

Put the subject in the very first frame. Pair contrasting materials with a bright simple setting. In [the two-ball film](../../examples/bounce.js), rubber grooves and a fuzzy green seam separate the balls. A basket and floor markings establish size. A small moving shadow grounds the bottom ball. Use wide, soft studio highlights. Let the background fall out of focus when the camera gets close.

Ask one question the picture can answer. Say “Watch the tennis ball.” Then show what the eye misses. Move the camera before contact. Make the cause readable by expanding a fraction of a second into a close-up. A yellow arrow points down and an orange one points up. Remove the arrows as soon as the balls touch. Follow the upper ball, then cut to a wider replay. Drop the voice briefly so the second impact can be heard.

## Change the subject

Start with [the editing card](../../.opencode/skills/greg-video-lab/references/action-short.md). The generated domino scene pivots around each lower edge. It solves the resting angle from the next tile's face. For a latch use a spring and a pin. For a pendulum use a hinge and an arc. Set local origins at physical contacts and write a single pose function. Use absolute time mapped to the same action for both shots. If a replay is unnecessary, remove its branch and use a new consequence shot.

The ball scene's `collision(u,physics)` uses a vertical impact model with configurable mass, height and restitution. Compression and screen time are exaggerated to explain direction. These poses do not predict measured heights. `cast(studio)` may supply big and small objects plus a shadow callback. `pose(u,physics)` returns floor, top, flatten and compress, while `camera(t,shot,body)` may replace the framing. For other kinds of motion use the starter's build and pose pattern instead.

## Review

Look one frame before and after every touch. If objects pass through, solve the contacting surfaces together, then apply any decorative motion. A spinning model with a sliding shadow needs one common position. If the close-up crops the important corner, increase visible camera height or move the target toward it. Check every replay returns to the same start pose. Use one dry hit and a separate lighter reply. Keep arrows, captions and the right-hand player controls away from contacts.
