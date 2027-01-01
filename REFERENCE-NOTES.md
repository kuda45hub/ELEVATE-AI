# From references to design decisions

I sampled multiple playback positions in all seven linked videos. The notes describe visible techniques and how they informed the original scenes. They are a selection of observations, with no claim of a full shot-by-shot analysis. No source video, captured still, product model, graphic, audio track or map tile from these examples is included.

## Mechanical explanation

[How a Mechanical Watch Works](https://www.youtube.com/watch?v=9_QsCLYs2mY) keeps a faint cover and surrounding gear shapes visible while the active parts retain contrast. Around 1m12s, an arrow makes the crown's direction unambiguous. In the later wheel train sequence the hierarchy changes as individual elements recede. In the switch film, the wall and top plate disappear at different times to keep the viewer oriented.

[How Does a Clicky Pen Work?](https://www.youtube.com/watch?v=Zv5Qa2kGL04) makes a spring legible in a side cutaway and later isolates the small angled surfaces that transmit motion. A small view of the tip connects the internal motion to its result. The switch instead couples a close-up of the pads to a tiny circuit diagram. The mechanical principle is consistent with [CHERRY’s overview of mechanical switches](https://www.cherry.de/en-us/company/cherry-technologies/mechanical-technology). The illustrated leaf and dimensions are original simplifications.

## Product design

[Remotto Duos](https://vimeo.com/715159350) introduces a dark curved object with edge reflections and successive material details. Lighting can reveal scale before a wide shot. PULSE starts with the silicone and bezel already in motion and gives the pair a later wide frame.

[Product promo concept](https://vimeo.com/1095596995) contrasts a close view of a glossy slot and an accent line with a much smaller complete object in a field of light. The PULSE ring supplies both a physical detail and the center of a graphic wipe.

[The Headphone Spot Ad](https://vimeo.com/984290481) uses portrait space for an isolated rotating form, color changes and a grouped product arrangement. A wider, quieter finish gives the viewer time to recognize the product. Here the two earpieces land separately and the case becomes the closing silhouette.

## Routes and scale

[One Week in the Life of the Panama Canal](https://www.youtube.com/watch?v=rE0jaXikXew) shows a fixed clock and category indicators over moving traffic, then changes to an overview with route bands. The parcel film uses one moving marker and a fixed sequence of events, without implying a real elapsed time.

[Map Animation with Remotion](https://www.youtube.com/watch?v=IRuJp3-omnM) demonstrates relief, fine boundary lines and alternate framing for vertical video. The delivery map separates world coordinates from screen-space type to preserve readability as the view changes.

[CUMI’s map illustration notes](https://cumi.co.uk/map-illustration/) emphasize orientation and scale within a documentary sequence. The parcel film opens on the destination as well as the origin, and returns to that framing at the end.

## Implementation choices

The [HyperFrames repository](https://github.com/heygen-com/hyperframes), [quickstart](https://hyperframes.heygen.com/quickstart) and [example prompts](https://github.com/heygen-com/hyperframes/blob/main/docs/prompting/examples.mdx) informed the use of explicit timing, local HTML and short reusable briefs. I also reviewed the [Remotion showcase](https://www.remotion.dev/showcase), [Three.js examples](https://threejs.org/examples/) and [GSAP](https://gsap.com/). This project uses one small canvas player with absolute-time JavaScript curves, Three.js, SVG path metrics, local Chromium and FFmpeg. There is no HyperFrames, GSAP or Remotion runtime requirement. Project discovery follows the [OpenCode skill documentation](https://opencode.ai/docs/skills/).

## Short-form styles in V2

For [GeoGlobeTales](https://www.youtube.com/@GeoGlobeTales/shorts), two supplied screenshots of [the walking story](https://www.youtube.com/shorts/mtXDt-TJht4) were the strongest evidence. One showed Europe on shaded relief, a rotated red emphasis strip, bold white type, a picture in a white hexagon and smaller captions. The other paired a framed world view on a blue perspective grid with three red travel pictograms. A limited look at a later point in the player showed an arrow and a callout. Continuous playback stalled. I also inspected cover images for [Canadian time zones](https://www.youtube.com/shorts/v2SCcxmWckI), [Australia](https://www.youtube.com/shorts/iZS0b9U9UPs) and [a border story](https://www.youtube.com/shorts/Mi543mIs5Ks). The key visual choices are a highlighted place, one unmistakable line and labels that travel with the land.

For [Zack D. Films](https://www.youtube.com/@zackdfilms/shorts), the [beetle](https://www.youtube.com/shorts/RijN_j7lrVY), [narrow car](https://www.youtube.com/shorts/WYiZAbafCcg) and [fastener](https://www.youtube.com/shorts/0Ghw5gthNbw) cover images informed close framing, clear silhouettes against bright sets and subtitles with a strong edge. I did not verify full playback or sound. The timing, camera motion, original models, short scripts and replay were developed here. The references support a visual direction. They cannot establish frame-for-frame fidelity.

## Facts and simplifications

- The tunnel route is a schematic connecting cities and the two coasts. [Getlink](https://www.getlinkgroup.com/en/our-group/eurotunnel/channel-tunnel/) gives a whole-kilometer figure of 37 km under the sea. The more precise [37.9 km figure in the route description](https://en.wikipedia.org/wiki/Channel_Tunnel) is the basis for “almost 38” in this edit. The full tunnel is longer.
- Lesotho's [national submission, page 7](https://www.gov.ls/wp-content/uploads/2019/02/Lesotho-Nationally-Determined-Contribution.pdf#page=7) reports 1,388 m as the lower end of its elevation range. The [national overview](https://ldf.gov.ls/ldf/about) describes its location within South Africa. The inset illustrates mountains generically.
- For the globe film, the geographic inputs in examples/pacific.js give approximately 8,275 km on a sphere. That number is a calculation between two city centers. It excludes airport locations, winds and air traffic routing. The bouncing balls are a slowed illustration of impulse and rebound. The materials, height and timing are illustrative.
- See [third-party notices](THIRD-PARTY-NOTICES.md) for the public-domain data and [audio notes](AUDIO-REFERENCES.md) for the limits of the listening research.
