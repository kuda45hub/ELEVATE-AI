# 01 · Relief maps

Use `npm run lab -- new relief-map NAME`. Replace the island comparison with the subject’s own geography. For a trip see `examples/channel.js`. For a border or statistic see `examples/kingdom.js`. Keep `timeline.captionLook={style:'map'}`. Phrases should sound like a friend explaining the map.

- `camera` rows are `[seconds, longitude, latitude, pixelsPerLatitudeDegree, rollDegrees]`. Time may also be an event name or `['zoom',0.3]`. Use a 24–45 scale for context, 80–240 for a region, around 4.3 at latitude 0 for the world over a blue grid. Keep deep pushes short. The default detailed patch covers Europe. For southern Africa use `detail:{file:'south',bounds:[8,-48,44,-12]}`. World coverage is built in.
- Set `layers` back to front. Use `at` and `end` to control visibility. `geo:[lon,lat]` follows the terrain. `xy:[x,y]` stays on the screen. Region IDs come from `assets/regions.md`. Draw the outer country first, then the inner one.
- For a hook combine a two-line `ribbon` with a white hex `inset`. Supply an authorized `image:'photo.jpg'` from assets or draw with `paint(ctx,t)` inside ±142 px. Without a replacement the inset shows a train. Omit it if irrelevant. `icons` accepts plane, car, ship, bridge and train. Use only where they make sense.
- One action at a time. A dashed arrow finds the subject. A yellow `route` uses `path:[[lon,lat],…]` and `keys:[['depart',0],['arrival',1]]`. Use two pin labels at most. Don't let them cross subtitles. Check a middle frame in every camera move.
- Cross-check distances, dates and borders. Cite sources in project notes. Keep arrows and conceptual routes clearly illustrative. No channel clips, logos or pasted scripts. Visual guide in `styles/relief-map/GUIDE.md`.

- For scale distortion and a globe reveal, see `examples/greenland.js`. Use `styles/relief-map/mercator.js` for projection or `components/maps/trail.js` for a measured arc. Read the relevant functions only.
