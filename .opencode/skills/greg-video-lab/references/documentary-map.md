# Documentary map

Style ID `documentary-map`. Run `npm run lab -- new documentary-map crossing` for a boat, buoy and coastline. For the town, copy `examples/parcel.js` to another slug and keep the shared `mapFilm` call.

- Use schematic world coordinates. A stop needs `at:[x,y]`, `label`, `side`, `event` and `icon` (warehouse, hub, house or a local drawing function). Make one SVG path per leg, beginning and ending at the exact adjacent stops. Use M and L for straight travel and Q or C to round turns. Times are seconds from the start of the whole film.
- Leave a visible pause by starting the next leg after the previous end. Reserve about two seconds after the last arrival. Changing duration alone does not retime the legs.
- Keep the busiest road clear of labels. Change `bridges` when moving the town crossing. In a new region use the template’s `artwork` and `marker` hooks. Use `styles/documentary-map/crossing.jpg` and `delivery.jpg` to check framing.
- The timeline shows path progress. It makes no claims about real distance or speed. For real places use verified user data and an appropriate projection, or label the map schematic. Check all stops at overview and close range.
