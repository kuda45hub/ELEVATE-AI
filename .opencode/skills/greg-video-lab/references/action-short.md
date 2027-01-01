# 02 · 3D Shorts

`npm run lab -- new action-short NAME` gives a complete domino chain. For stacked balls see `examples/bounce.js`. Use an object the viewer already knows. Show the surprising question immediately, move in for the hidden cause, then replay the same action quickly.

- Rewrite `build(scene)` to make the subject using groups, boxes, cylinders and curved surfaces. Put each origin on its hinge, edge or contact point. Model a real set with a bright cyan background, a floor, shadows and a few scale cues.
- Rewrite `pose(parts,u)`. Compute both sides of contact from the same parameter. A moving part should touch the other before it starts moving. Assign the full state for any u.
- Map the event times in `timeline.events` onto u with `track`. Change the normal and replay rows together. `s.draw` accepts a camera pose with height, yaw, pitch and target x/y/z. Follow the action with one close-up and one wider angle. Use a short arrow only when direction is hard to see.
- Say what hits, bends, slides or stops in everyday words. Let sound give contact its weight. Reuse `mechanical_click`, `felt_tap` or `rubber_bounce` on the actual impact. Verify one frame before, at and after contact.
- For a completely different interaction keep the camera and renderer, replace the model, motion and shot events. Avoid transplanting ball or domino physics to another subject. See `styles/action-short/GUIDE.md`.

- For a move from an object into its mechanism, look at `examples/freehub.js`. Start with the timeline and select only the relevant modeling or cutaway function. Coasting clicks in `audio/projects/freehub.json` use the same tooth events.
