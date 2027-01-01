# Globe and flights · Explain one surprising path

![Flat comparison](plane.jpg)
![Rotating Earth](sphere.jpg)
![Result](distance.jpg)

Give the audience two views of the same points. First a wide flat map and a gold trace that looks like a detour. Next a globe with both markers still visible and the same route near center. Show the measured answer only after viewers can see why the path looks different.

## Look and motion

Use deep ink at the poles of the frame, blue water, green land, icy areas, a thin cyan edge and fine meridians. Use one gold accent for the moving line, question and final distance. Keep supporting tags white and blue. Make cities legible above the right-side controls. Reducing the camera radius reveals more of the Earth. Hide the change in projection behind the widest part of the diagonal sweep. Avoid additional wipes.

## Change the route

Follow [the editing card](../../.opencode/skills/greg-video-lab/references/geo-short.md). In [the Pacific example](../../examples/pacific.js) the two city centers are inputs in latitude, longitude order. The shorter arc goes across the date line. Rendering rotates a unit vector around the plane normal. Angular distance times 6,371.009 km gives an approximate spherical distance. Aircraft follow operational paths which vary. Keep the explanation specific to a globe. Do not label this as a scheduled flight's actual length.

Use `earth(c)` and `arc(from,to)` directly for a different question. The camera takes center latitude, longitude, radius, y and a flat flag. Use its returned projection to place moving labels, and hide back-facing points. Change the overlay, vehicle, geometry and story if the subject is a ship or an orbit. A ground arc between two cities cannot describe a satellite orbit.

## Review

Check both labels before, during and after the spin. If they stack, adjust tag offsets or place them on different sides. Check the plane follows the local tangent, the line avoids the display edge and the reveal fills the mask. For closely spaced points pick a regional view. Avoid identical and exactly opposite endpoints. Report only defensible precision. The texture is a stylized land illustration with procedural shading. For real terrain choose 01.
