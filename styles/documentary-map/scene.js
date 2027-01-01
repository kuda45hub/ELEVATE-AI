import { atlas } from '../../components/maps/atlas.js'
import { icons, parcel, landmark } from '../../components/maps/landmarks.js'
import { itinerary, inkRoute } from '../../components/maps/route.js'
import { ramp, mix, gate } from '../../components/motion.js'
import { type, grain, mono, layer, line, dot, radial } from '../../components/typography/draw.js'

const ink = '#243438'
function timeline(c, stops, marks, s, color, paper, t, legs) {
  const left = 155,
    width = 770,
    y = 1665
  line(
    c,
    [
      [left, y],
      [left + width, y],
    ],
    '#bab7a3',
    4,
  )
  line(
    c,
    [
      [left, y],
      [left + width * s.distance, y],
    ],
    color,
    6,
  )
  for (let i = 0; i < marks.length; i++) {
    const x = left + marks[i] * width
    const reached = i === 0 || t >= legs[i - 1].end
    const k = i ? t - legs[i - 1].end : t
    if (k > 0 && k < 0.62) {
      const u = ramp(k, 0, 0.62)
      layer(c, 1 - u, () => {
        c.strokeStyle = color
        c.lineWidth = 3
        c.beginPath()
        c.arc(x, y, 19 + 27 * u, 0, Math.PI * 2)
        c.stroke()
      })
    }
    dot(c, x, y, 17, reached ? color : '#a6a391')
    dot(c, x, y, 12, paper)
    if (reached) dot(c, x, y, 8.5, color)
    type(c, stops[i].event, x, y + 79, 38, {
      weight: 620,
      align: 'center',
      fill: reached ? ink : '#78786d',
      tracking: -0.027,
      limit: 262,
    })
  }
  if (s.u > 0 && s.u < 1) dot(c, left + width * s.distance, y, 8, color)
}
function placeName(c, stop, x, y, size, visible) {
  const align = stop.side === 'left' ? 'right' : 'left'
  layer(c, visible, () => {
    c.font = '700 ' + size + 'px DM'
    c.letterSpacing = -0.034 * size + 'px'
    c.textAlign = align
    c.lineWidth = 13
    c.lineJoin = 'round'
    c.strokeStyle = '#f6f1e3'
    c.strokeText(stop.label, x, y)
    c.fillStyle = ink
    c.fillText(stop.label, x, y)
  })
}
function masthead(c, title, section, color, ink) {
  c.lineCap = 'round'
  for (const side of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const offset = side * 217
      c.beginPath()
      c.moveTo(540 + offset, 139 + j * 10)
      for (let i = 1; i <= 7; i++)
        c.lineTo(540 + offset + side * i * 11, 139 + j * 10 + 4 * Math.sin(i * 1.04))
      c.strokeStyle = color
      c.lineWidth = 2.4
      c.stroke()
    }
  mono(c, section.toUpperCase(), 540, 159, 29, color, 'center', 0.145)
  type(c, title, 540, 307, 140, {
    font: 'SerifLab',
    weight: 400,
    tracking: -0.025,
    align: 'center',
    fill: ink,
    limit: 920,
  })
}
export function mapFilm(c, config) {
  const {
    stops,
    legs,
    duration = 14,
    title = 'A parcel’s journey',
    section = 'Parcel post',
    paper = '#f6f1e3',
    red = '#cb4132',
    zoom = 1.57,
    marker = parcel,
    artwork = atlas,
    overview = [540, 921, 1],
  } = config
  const plan = itinerary(stops, legs)
  if (legs.at(-1).end >= duration) throw Error('Leave time for the arrival before the film ends')
  const background = artwork(plan.routes, config)
  const texture = grain(c, 0.126, 109)
  // Feather the map into a consistent sheet. Labels move with the map and
  // remain upright. The caption and timeline stay fixed to the screen.
  const border = c.createLinearGradient(0, 0, 0, 1920)
  for (const [n, alpha] of [
    [0, 1],
    [0.155, 1],
    [0.19, 0.83],
    [0.24, 0],
    [0.775, 0],
    [0.802, 0.37],
    [0.852, 1],
    [1, 1],
  ])
    border.addColorStop(
      n,
      paper +
        Math.round(255 * alpha)
          .toString(16)
          .padStart(2, '0'),
    )
  return {
    duration,
    draw(t) {
      const s = plan.at(t),
        [px, py] = s.location
      const first = legs[0].start,
        last = legs.at(-1).end
      const follow = gate(t, 0.06, first + 0.31, last + 0.33, duration - 0.36)
      const scale = mix(overview[2], zoom + 0.053 * Math.sin(t * 1.49), follow)
      // Symmetric time samples round sharp bends for the lens only.
      let sx = 0,
        sy = 0
      for (let j = -4; j <= 4; j++) {
        const weight = (5 - Math.abs(j)) / 25
        const [x, y] = plan.at(t + j * 0.096).location
        sx += x * weight
        sy += y * weight
      }
      const cx = mix(overview[0], 540 + (sx - 540) * 0.67, follow)
      const cy = mix(overview[1], sy - 45, follow)
      const project = ([x, y]) => [540 + (x - cx) * scale, 955 + (y - cy) * scale]
      const [qx, qy] = project(s.location)
      c.fillStyle = paper
      c.fillRect(0, 0, 1080, 1920)
      c.save()
      c.translate(540, 955)
      c.scale(scale, scale)
      c.translate(-cx, -cy)
      background(c, t, duration)
      inkRoute(c, plan, s, red, scale)
      c.restore()
      for (const [i, stop] of stops.entries()) {
        const [x, y] = project(stop.at)
        const z = 0.97 + 0.62 * (scale - 1)
        const reached = i === 0 || t >= legs[i - 1].end
        const distance = Math.hypot(px - stop.at[0], py - stop.at[1])
        const life = 1 + 0.055 * gate(distance, 0, 40, 65, 141)
        const sign = stop.side === 'left' ? -1 : 1
        const a = Math.min(ramp(y, 340, 555), 1 - ramp(y, 1540, 1710))
        const fn = typeof stop.icon === 'function' ? stop.icon : icons[stop.icon]
        if (!fn) throw Error('Unknown icon ' + stop.icon)
        if (y > 180 && y < 2040 && x > -280 && x < 1360) {
          radial(c, x, y - 88 * z, 168 * z, 132 * z, [paper, paper + 'bb', paper + '00'])
          landmark(c, fn, x, y, z * life)
          dot(c, x, y, 18, reached ? red : ink)
          dot(c, x, y, 12, paper)
          dot(c, x, y, 7, reached ? red : ink)
          const lx = x + sign * 130 * z,
            ly = y - 74 * z
          const size = 44 + 5 * (scale - 1)
          c.font = '700 ' + size + 'px DM'
          c.letterSpacing = -0.034 * size + 'px'
          const estimated = c.measureText(stop.label).width
          const room = sign > 0 ? 1080 - lx : lx
          const labelFade =
            ramp(room, estimated + 25, estimated + 74) *
            ramp(sign > 0 ? lx : 1080 - lx, 4, 74) *
            ramp(x, -38, 65) *
            ramp(1080 - x, -38, 65) *
            a
          placeName(c, stop, lx, ly, size, labelFade)
        }
      }
      const arrived = ramp(t, last + 0.095, last + 0.56)
      const traveling = Math.sin(Math.PI * s.u)
      const bob = 4.7 * Math.sin(s.distance * 67) * traveling
      const size = (0.82 + 0.27 * follow + 0.16 * traveling) * (1 - arrived)
      layer(c, 1 - arrived, () => {
        radial(c, qx, qy, 53, 15, ['#38241064', '#31191400'])
        dot(c, qx, qy, 18, paper)
        dot(c, qx, qy, 11, red)
        const h = 76 + 22 * traveling + bob
        line(
          c,
          [
            [qx, qy - 11],
            [qx, qy - h + 22],
          ],
          red,
          3.5,
        )
        c.save()
        c.translate(qx, qy - h)
        c.rotate(0.053 * Math.sin(s.distance * 36) * traveling)
        marker(c, 0, 0, size)
        c.restore()
      })
      if (arrived) {
        const [ax, ay] = project(stops.at(-1).at)
        dot(c, ax, ay, 37 * arrived, paper)
        dot(c, ax, ay, 31 * arrived, red)
        layer(c, arrived, () => {
          c.lineJoin = 'round'
          c.lineCap = 'round'
          line(
            c,
            [
              [ax - 14, ay - 1],
              [ax - 4, ay + 10],
              [ax + 15, ay - 11],
            ],
            paper,
            6.4,
          )
        })
      }
      c.fillStyle = border
      c.fillRect(0, 0, 1080, 1920)
      masthead(c, title, section, red, ink)
      timeline(c, stops, plan.marks, s, red, paper, t, legs)
      texture()
    },
  }
}
