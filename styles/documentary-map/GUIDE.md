# Documentary maps • keep the route legible

Follow [the shot order](STORYBOARD.md). Compare [the crossing](crossing.jpg), [the hub](hub.jpg) and [the delivery](delivery.jpg) at phone size. The town, route and timings are fictional. There is no geographic or logistics dataset behind the artwork.

## Build three layers

1. The town sits on warm paper (#f6f1e3). Muted green trees, pale blocks and cream roads provide scale. Hold the river near #9abfca. The default map caches a seeded drawing on an oversize canvas. The two small boats drift along the river independently of the route.
2. The dashed road anticipates the journey. A warm red line (#cb4132) fills only the traveled portion, with a cream edge at intersections. The same SVG path supplies the point and the distance. The marker's stem ends exactly at that point. Move the illustrated parcel above it so the road remains visible.
3. The Instrument Serif headline and the lower event strip belong to the page. DM Sans location names follow map anchors without inheriting map scale. A paper-colored outline separates dark letters from streets. The masthead uses small postmark strokes and DM Mono. Keep the section name short enough to clear the strokes.

## Adapt the geography

Use `examples/parcel.js` for land journeys. The origin of an icon is its door or landing point. Draw the icon mostly above y = 0, roughly 210 units wide. A stop supplies its point, name, label side, icon and short event. Use up to three well-separated stops with the supplied timeline. For more stops, shorten event labels and widen their spacing or split the story across shots.

A leg starts with the departing point and ends at the next point. Connect long straight segments with short curves. The itinerary constructor rejects empty paths, mistimed legs and endpoints that miss their stop by more than a unit. Hold at a stop by leaving time between legs. The bottom strip uses cumulative path length and named events. Equal lengths in the drawing receive equal space, even when the pace changes.

For a different setting, start from the sailing template. Supply a function `artwork(routes,config)` returning `(c,time,duration)=>{…}` in world coordinates. Supply a new `marker(c,x,y,scale)` and drawing functions for landmarks. Default town bridges are passed separately in the parcel example. If a road moves, move its bridge too.

## Camera and quality checks

The lens samples the route at nine nearby times with symmetric weights. This softens corners while keeping every frame independently seekable. The parcel itself always uses the exact, unsmoothed path sample. Keep north fixed. Leave a brief overview at the start and roughly two seconds after the last arrival.

- If a route cuts water, add a bridge or change the path. Check distant roads as well as the main one.
- If a label collides with a building, switch its side, shorten it or reposition the stop and both connecting paths. If it disappears at an edge, there is too little room for the whole label.
- If the trail vanishes at a join, check the SVG endpoint, the dash reset and the transforms used for the marker and road.
- If the background flickers, compute it once with a fixed seed. If strokes shimmer during zoom, increase the atlas sampling scale gradually and check memory use.
- Inspect the start, the crossing, both sides of the sorting pause and the final check mark. The event indicator must stop when the parcel stops. The red trace must never run ahead of the box.
