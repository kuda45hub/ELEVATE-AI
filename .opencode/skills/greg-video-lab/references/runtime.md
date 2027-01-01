# Runtime essentials

A module under `examples/` exports a default function taking a canvas 2D context and returning `{duration, draw(seconds,frame){…}}`. The build function may be async. Create assets there, then draw synchronously. Work at 1080 × 1920 logical pixels, 30 fps. Draw the background every time. Scale and clear happen outside draw. Frame zero is included. The last frame is at `duration - 1/30`.

Export a named `timeline` object containing `duration` and `events` as well as the default factory. This object is read by both Node and the browser. Make materials, DOM objects and paths inside the factory. The skill uses `references/audio.md` for cues. Use `timeline.captions` for manual phrases or measure the voice first for automatic phrasing. See the caption controls in the README. Use the same time variable for the pose and the soundtrack.

From an example import helpers relative to `../components/`.

| Module | Useful calls |
| --- | --- |
| `motion.js` | `ramp(t,a,b,ease)` goes 0 to 1. `gate(t,a,b,c,d)` rises, holds and falls. `track(t,[[0,2],[3,5,glide]])` interpolates values. `seed(42)` returns a repeatable random function. Generate static variation once. |
| `lighting/studio.js` | `const s=studio(c,{exposure:.9})`. Add meshes to `s.scene`. Call `s.draw({height:9,yaw:24,pitch:15,y:0},{focus:-.5,blur:2})`. Height is the visible height in world units at target. Yaw, pitch and roll use degrees. Mesh rotations use radians. |
| `geometry/parts.js` | `group(parent,at)`, `material(color,metalness,roughness)`, `box(parent,mat,[w,h,d],[x,y,z],bevel)`, `cyl(parent,mat,r,h,at)`, `profile(parent,mat,[[radius,y],…],at)`. Y is up. |
| `typography/draw.js` | `type(c,text,x,baseline,size,{font:'DM',fill:'#fff',limit:900})`. Fonts are DM, Outfit, Mono, SerifLab. `layer(c,alpha,draw)` protects state. |
| `transitions/masks.js` | `rise(c,u,baseline,height,draw)` and `iris(c,x,y,radius,draw)` clip a callback. |
| `maps/route.js` | `itinerary(stops,legs).at(t)` gives location, leg index i, leg fraction u, progress per leg and total distance fraction. |

Never advance by a delta or read the system clock in a composition. Assign visibility and rotations on every seek. The preview clock is outside the scene. A new file appears in the preview menu after refresh.
