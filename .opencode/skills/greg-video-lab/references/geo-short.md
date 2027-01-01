# 06 · Globe and flights

`npm run lab -- new geo-short NAME` starts with Cape Town to Perth. See `examples/pacific.js` for a date-line crossing. This style is for the shape of the Earth or city pairs. For colored countries and tilted terrain use relief-map.

- Use `[label, latitude, longitude]` endpoints. Keep geographic names short. Replace both endpoints and the hook, comparison, explanation, baseline, highlight and legend. Check the claim for these endpoints before writing it. A straight map segment can also be shortest on some routes.
- Keep `pin < route < compare < spin < zoom < arrival < duration`. Allow more than 1 s for the map draw before comparison, 2 s for the change of projection and 1.5 s for the answer. The mask hides the projection switch.
- `components/maps/earth.js` provides `arc(from,to).at(u)` and `.km`. Coordinates are geographic, shading is illustrative. Report rounded spherical distance, never real flight mileage or duration. Use the example’s draw loop as a starting point for a different story about the Earth.
- Keep the caption short. “That curve is the shortest way” is often enough. Verify both markers and the trace through a spin. For very near, polar, or opposite cities change the shot design. See `styles/geo-short/GUIDE.md`.
