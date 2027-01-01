# Technical 3D • show the force path

Start with the [shot plan](STORYBOARD.md). Inspect [the stack](stack.jpg), [the cutaway](stroke.jpg) and [the contact](contact.jpg) separately. Run the supplied switch to make a new switch variant. Start with the shorter coil suspension template for another mechanism.

## Visual choices

Use a charcoal sweep (#090d13 to #374451) with the softest patch behind dark parts. Put one dark neutral on the housing, cyan on the actuator and brass on spring or contact surfaces. Reserve bright amber light for actual conduction. Use a limited number of small, credible tabs, chamfers, stops, seams and fasteners to suggest scale. The near and far edges of a black part both need a highlight. Increase the width of a light card before increasing exposure. Use roughness around .2 for a clean metal finish and .35–.5 for molded parts.

Use a three-quarter angle to establish volume. Drop toward level as the shell opens, then aim the camera at the two faces that meet. The visible world height here ranges from about 17.5 units in the exploded stack to 3.1 in the contact study. The height parameter moves the camera. Focal offset changes the optical effect only. Keep focus near the mating faces and lower blur when several levels must read together.

## Building another mechanism

1. Name the stationary mount, driver, follower and output. Draw the actual joint and decide which movement is constrained. Set the pivot by parenting to a group at the hinge. Put the mesh off that origin.
2. Make one scalar for the physical stroke. Use it for BOTH the driver position and the follower length or angle. Add a separate, clearly illustrative exploded offset. Return that offset to zero before demonstrating operation.
3. Animate spring pitch by calling length(h). Keep h above turns × wire diameter. In the switch, the stem takes up free play before it flexes the contact. The signal follows the remaining gap. The geometry is a simplified switch design, with no brand-specific travel or timing claims.
4. Fade only occluding shell pieces. Disable shadow casting on removed walls. Use a three-dimensional anchor on the exposed surface of each part. Project it after the camera has been updated. Separate the screen-space label positions by at least one line of type.
5. Use the same camera path in reverse only when the reversal means reset. Adjust yaw during the return to confirm volume.

## Review at phone size

- If a letter washes out, check the brightest light sweep and choose a dark legend. Change the light direction if the edge is still lost.
- If a leader seems wrong, hide the nearest wall or move the camera. An anchor can project through opaque geometry.
- If parts interpenetrate, compare section heights and inspect the two endpoints and half travel. A stationary spring has the wrong parent when its lower seat moves.
- A correct proof shows a gap, a smaller gap, contact with signal, then separation without signal. Inspect one frame before and after actuation. Check that the spring wire stays round, text clears the cap and labels never share a baseline during a transition.
