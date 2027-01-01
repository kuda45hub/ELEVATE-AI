# Technical 3D

Style ID `technical-3d`. Example command `npm run lab -- new technical-3d valve`. The generated file contains a complete telescoping strut. Keep the studio and replace the two parts and their motion together.

- Sketch the fixed body, moving driver, follower and exact contact position. Use one travel variable and a separate temporary spread. Seat the parts before showing cause and effect.
- Put the hinge at the group origin. Cut away only foreground panels. Call `s.draw(pose)` before `s.project(part,[x,y,z])`. Leader anchors should be visible on the near face. Keep the action in focus.
- For a keyboard variant start with a copy of `examples/switch.js`. Change the cap color, legend, number of turns, headline and camera yaw there. Adjust part shape in `styles/technical-3d/switch.js` or shot beats in `styles/technical-3d/scene.js`. For a new design use a local copy or your own factory.
- Verify fit at rest, half and full travel. Look at `styles/technical-3d/stack.jpg` for label spacing or `contact.jpg` in that folder for the close-up. More in that style’s `GUIDE.md`.

- For a rotating assembly, study `examples/turbofan.js` and just the relevant `styles/technical-3d/turbofan-*.js` file. The four files split the geometry, motion, callouts and airflow. `audio/projects/turbofan.json` links each effect to a beat and keeps the narrator clear. Copy any file you change for a new topic.
