# Relief maps · Give the viewer a place to look

![Terrain and an original train inset](terrain.jpg)
![Choice of transport](badges.jpg)
![Route under the Channel](tunnel.jpg)
![A country inside another](border.jpg)
![A height shown over the terrain](elevation.jpg)

## Compose a new story

Start with a question that has a visible answer. Ask how a train gets across the sea, or what surrounds an entire country. Write the answer before plotting the camera. Pick only the layers that reveal the answer. Place points in longitude, latitude order. Use accurate place names and cite a source for the key claim. A line between cities shows the idea of a trip. Real streets and tracks require route data.

The map starts edge to edge. Turquoise water and shaded land carry detail. A small clockwise tilt, an offset white-bordered hexagon and a bold short phrase on a red strip give the viewer a subject at phone size. Let the second line sit directly on the land with a dark shadow. Keep the lower third quiet for optional voice captions. For a how-many question, a speech bubble can replace the strip.

Cut the pace by changing distance. Pull back to a framed world map over a blue perspective grid at about 4.3 pixels per latitude degree. Introduce red hexagons with white pictograms one beat apart. Use this only if the items matter. A zoom of 1–1.4 s into a continent gives the viewer time to follow. Stop long enough to recognize the geography. A pin or arrow marks the first point. A gold trail shows change. A shaded region can answer a border question without a trail.

## Build

Copy the structure in [the tunnel](../../examples/channel.js) or [the country story](../../examples/kingdom.js). Use the [small editing card](../../.opencode/skills/greg-video-lab/references/relief-map.md) for units and fields. `tilt` controls foreshortening. The scene interpolates scale logarithmically. `geo` moves with the terrain, `xy` stays fixed. Time keys use seconds, named events or a pair of event and offset. `path` progresses by vertex index. Put keys at landmarks, e.g. fraction 2/5 for the third vertex of six. Space path vertices for steady visible speed.

`region` paints simplified outer boundaries. Look up the actual IDs in [the local index](../../assets/regions.md). Tiny islands, internal holes and contested borders need checks. The map wraps longitude. Split cross-dateline polygons or lines before they span a seam. The overview is available worldwide. For a new detailed patch, use a licensed equirectangular JPEG in assets and set its bounds in west, south, east, north order. Inspect coastline alignment around the patch edge. Never use these pictures as navigation data.

A custom layer's `paint(c,{t,age,u,P,pose})` gets absolute seconds, seconds since entry, draw progress, the map projection and the camera pose. Use `P([lon,lat])` for a tether. The inset painter instead draws in its own small square. Subtitles are handled by the final pass. Silence or captions off should leave labels, arrows and key numbers intact.

## Review

- If the opening looks like a poster, start a gentle move on frame zero and replace a title with one real question.
- If the traveler slips off the path, recompute from the projected vertices each frame. Avoid animating a pin in screen space.
- If a zoom gets soft, widen the shot or add a higher detail patch. Land grain cannot restore boundary detail.
- If colors swallow a border, lower the overlay opacity and add the inner region last. Confirm shapes at wide and tight scales.
- Test at phone width. Make each caption a short slice of the line being spoken. Check the last frame with player controls in mind. Let the last spoken thought end before the cut.
