import { routeScore } from '../components/cues.js'
// A different map, marker and story. Use "npm run lab -- new documentary-map my-route".
import { mapFilm } from '../styles/documentary-map/scene.js'
import { line, dot } from '../components/typography/draw.js'
import { stroke } from '../components/maps/atlas.js'
import { seed } from '../components/motion.js'

const water = '#aed1d5',
  land = '#e4dfc6',
  ink = '#263d46',
  red = '#b64032'
function coast(routes, config) {
  const islands = [
    new Path2D('M-600 -300 H605 Q672 338 385 474 Q314 491 286 571 Q87 734 -600 1290 Z'),
    new Path2D(
      'M1700 1150 C1300 1320 742 1036 600 1290 Q551 1366 591 1412 C484 1480 327 1660 112 1911 L-20 2380 H1700 Z',
    ),
  ]
  // The camera passes a context already transformed into map coordinates.
  return (c) => {
    c.fillStyle = water
    c.fillRect(-600, -500, 2400, 2800)
    for (const shape of islands) {
      for (const w of [80, 54, 28]) stroke(c, shape, w, '#c1deda77')
      c.fillStyle = land
      c.fill(shape)
      stroke(c, shape, 3, ink)
      c.save()
      c.clip(shape)
      for (let i = -1200; i <= 2100; i += 21)
        line(
          c,
          [
            [i, 0],
            [i - 850, 2070],
          ],
          '#ccc7ae',
          1.25,
        )
      c.restore()
    }
    const r = seed(625)
    for (let i = 0; i < 225; i++) {
      const x = r() * 1270 - 100,
        y = r() * 1460 + 330
      if (
        !islands.some((shape) =>
          c.isPointInPath(
            shape,
            x * c.getTransform().a + c.getTransform().e,
            y * c.getTransform().d + c.getTransform().f,
          ),
        )
      )
        line(
          c,
          [
            [x, y],
            [x + 10, y - 3],
            [x + 20, y],
          ],
          '#6d9ca5',
          1.6,
        )
    }
  }
}
function buoy(c) {
  line(
    c,
    [
      [0, -24],
      [0, -106],
    ],
    ink,
    8,
  )
  dot(c, 0, -110, 13, red)
  line(
    c,
    [
      [-25, -41],
      [25, -41],
    ],
    red,
    21,
  )
}
function boat(c, x, y, size) {
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  line(
    c,
    [
      [0, 21],
      [0, -44],
    ],
    ink,
    4,
  )
  c.fillStyle = '#fff9e8'
  c.fill(new Path2D('M4 -45 L34 8 L4 8 Z'))
  c.fillStyle = red
  c.fill(new Path2D('M-32 15 L41 15 L22 34 H-19 Z'))
  c.restore()
}
const config = {
    title: 'Across the bay',
    section: 'Coastal mail',
    duration: 12,
    zoom: 1.42,
    marker: boat,
    artwork: coast,
    red,
    stops: [
      { at: [286, 571], label: 'Pier', side: 'right', icon: 'warehouse', event: 'Depart' },
      { at: [752, 919], label: 'Buoy', side: 'left', icon: buoy, event: 'Turn' },
      { at: [591, 1412], label: 'Port', side: 'right', icon: 'hub', event: 'Arrive' },
    ],
    legs: [
      { start: 1.6, end: 5.2, d: 'M286 571 C592 580 701 677 752 919' },
      { start: 6.3, end: 9.95, d: 'M752 919 C814 1099 380 1230 591 1412' },
    ],
  }
export const timeline = routeScore(config)
export default c => mapFilm(c, config)
