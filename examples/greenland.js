// Greenland vs Africa. Coordinates are longitude first, time is in seconds.
import { mercator, localFrame, mercatorY } from '../styles/relief-map/mercator.js'
import { arcPath, beacon, pin, ring, stroke, trail } from '../components/maps/trail.js'
import regions from '../assets/regions.js'
import { ramp, gate, track, mix, glide, linear, out, smooth, clamp } from '../components/motion.js'
import { layer, type, dot, grain } from '../components/typography/draw.js'

export const timeline = {
  duration: 30,
  events: {
    hook: 0.15,
    claim: 3.72,
    reveal: 5.08,
    mercator: 7.12,
    route: 9.95,
    sail: 10.35,
    arrival: 12.42,
    stretch: 13.55,
    equator: 15.72,
    north: 19.0,
    compass: 22.08,
    flip: 23.84,
    globe: 25.02,
    verdict: 26.1,
    close: 29.3,
  },
  captionMode: 'on',
  captionLook: { style: 'map' },
  captions: [
    [0.15, 'On some maps,'],
    [1.06, 'Greenland looks almost'],
    [2.18, 'as big as Africa.'],
    [3.63, ''],
    [3.97, 'But Africa is really'],
    [5.12, 'about fourteen times bigger.'],
    [6.98, ''],
    [7.36, "It's called"],
    [7.97, 'the Mercator map.'],
    [8.88, ''],
    [9.2, 'It stretches the world'],
    [10.48, 'so sailors can follow'],
    [11.68, 'a straight compass line.'],
    [13.19, ''],
    [13.51, 'And the stretch grows'],
    [14.62, 'near the poles.'],
    [15.38, ''],
    [15.72, 'Africa sits near the equator,'],
    [17.34, 'so it barely grows.'],
    [18.7, ''],
    [19.06, 'Greenland sits far north,'],
    [20.24, 'so it balloons.'],
    [21.57, ''],
    [22.01, 'The map gets direction right.'],
    [23.68, ''],
    [24.0, 'But for true size,'],
    [24.98, 'look at a globe.'],
    [26.06, ''],
  ],
}

const RAD = Math.PI / 180
const TAU = Math.PI * 2
const C = {
  white: '#fffdf8',
  gold: '#ffd84a',
  ice: '#83ecff',
  red: '#ff4241',
}
const AFRICA =
  'DZA AGO BEN BWA BFA BDI CPV CMR CAF TCD COM COG COD CIV DJI EGY GNQ ERI SWZ ETH GAB GMB GHA GIN GNB KEN LSO LBR LBY MDG MWI MLI MRT MUS MAR MOZ NAM NER NGA RWA STP SEN SYC SLE SOM ZAF SDS SDN TZA TGO TUN UGA SAH ZMB ZWE'.split(
    ' ',
  )
const E = timeline.events
const island = [-42, 72]
const lisbon = [-9.14, 38.72],
  sanJuan = [-66.1, 18.47]

// Positions are staged for a 9:16 field with the caption baseline at 1382.
// Only the establishing shot exposes edges of the flat chart.
// prettier-ignore
const camera = [
  // t       lon  lat    S    cy   roll  graticule
  [0,        -22,  48,  395, 1004, -5, .09],
  [1.18,     -42,  64,  566, 1060,  3, .045],
  [1.48,     -42,  64,  579, 1060,  4, .045],
  [3.04,     -12,  34,  340,  863, -3, .11],
  [3.72,     -10,  34,  352,  870, -2, .11],
  [5.14,      14,   6,  614,  857,  3, .04],
  [6.81,      17,   4,  671,  838,  1, .03],
  [7.89,       0,   0,  146,  827, -2, .83],
  [8.99,       0,   0,  149,  824,  1, .88],
  [10.04,    -25,  34,  850,  852,  2, .23],
  [10.36,    -27,  33,  918,  853,  2, .21],
  [12.41,    -43,  26,  921,  865, -3, .21],
  [13.13,    -42,  26,  861,  860, -3, .22],
  [14,       -13,  55,  367,  776,  0, .62],
  [15.38,    -16,  56,  411,  749,  0, .58],
  [16.22,      8,   5,  556,  870, -2, .15],
  [17.98,     15,   4,  628,  838,  2, .08],
  [18.31,     15,   4,  620,  840,  2, .08],
  [19.08,    -19,  36,  359,  875, -4, .18],
  [20.31,    -40,  62,  519, 1002,  2, .08],
  [21.63,    -42,  65,  605, 1012,  4, .06],
  [22.55,    -33,  31,  512,  872, -3, .56],
  [23.48,    -32,  28,  606,  864, -1, .55],
  [24.07,    -31,  31, 1280,  913,  4, .17],
  [24.29,    -32,  33, 1265,  912,  5, .11],
  [25.12,    -32,  36,  435,  851,  5, .25],
  [26.13,    -13,  30,  470,  949,  1, .27],
  [30,        16,  19,  454,  963, -4, .15],
]

export function cameraAt(t) {
  let j = camera.findIndex((r) => r[0] > t)
  if (j < 0) j = camera.length - 1
  const a = camera[Math.max(0, j - 1)],
    b = camera[j]
  const u = ramp(t, a[0], b[0], smooth)
  const at = (i) => mix(a[i], b[i], u)
  const sphere = ramp(t, 24.01, 24.29)
  const pose = {
    center: [at(1), at(2)],
    S: Math.exp(mix(Math.log(a[3]), Math.log(b[3]), u)),
    cy: at(4),
    roll: at(5),
    grid: at(6),
    plate: gate(t, 7.09, 7.49, 9.33, 9.68),
    sphere,
  }
  // Carry angular velocity through the globe shot. The land and all pins
  // turn together, even during the hold on the last spoken phrase.
  if (t >= 25.12) pose.cy = 851 + 111 * ramp(t, 26, 26.92)
  if (t >= 24.29) {
    const dt = t - 24.29
    pose.center[0] = -32 + 10 * dt - 6 * Math.sin(Math.min(dt, 2.1) * 1.5)
    pose.center[1] = 33 + 4 * Math.sin(Math.min(dt, 2.1) * 1.5) - 14 * ramp(t, 25.1, 30)
  }
  return pose
}
// Compass rose. Heading is clockwise from north, in radians.
function compass(c, x, y, r, heading, { scale = 1 } = {}) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  c.shadowColor = 'rgba(1, 12, 24, 0.50)'
  c.shadowBlur = 24
  c.shadowOffsetY = 12
  const g = c.createRadialGradient(-r * 0.25, -r * 0.32, r * 0.05, 0, 0, r)
  g.addColorStop(0, 'rgba(20, 62, 86, 0.95)')
  g.addColorStop(1, 'rgba(4, 23, 40, 0.95)')
  c.fillStyle = g
  c.beginPath()
  c.arc(0, 0, r, 0, TAU)
  c.fill()
  c.shadowColor = 'transparent'
  c.strokeStyle = 'rgba(255, 255, 255, 0.78)'
  c.lineWidth = Math.max(2.4, r * 0.032)
  c.beginPath()
  c.arc(0, 0, r * 0.95, 0, TAU)
  c.stroke()
  c.strokeStyle = 'rgba(255, 255, 255, 0.14)'
  c.lineWidth = 2
  c.beginPath()
  c.arc(0, 0, r * 0.72, 0, TAU)
  c.stroke()
  // degree ticks
  for (let i = 0; i < 36; i++) {
    const a = i * 10 * RAD
    const major = i % 9 === 0
    const mid = i % 3 === 0
    const r0 = r * (major ? 0.78 : mid ? 0.85 : 0.89)
    const r1 = r * 0.94
    c.strokeStyle = major ? 'rgba(255,255,255,.96)' : 'rgba(255,255,255,' + (mid ? 0.72 : 0.42) + ')'
    c.lineWidth = major ? Math.max(3.5, r * 0.052) : Math.max(1.6, r * 0.022)
    c.beginPath()
    c.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0)
    c.lineTo(Math.sin(a) * r1, -Math.cos(a) * r1)
    c.stroke()
  }
  // bearing arc, drawn from north clockwise
  if (heading > 0.035) {
    c.strokeStyle = 'rgba(255, 216, 74, 0.78)'
    c.lineWidth = Math.max(3, r * 0.038)
    c.lineCap = 'round'
    c.beginPath()
    c.arc(0, 0, r * 0.64, -Math.PI / 2, -Math.PI / 2 + heading, false)
    c.stroke()
  }
  // cardinal letters
  const lr = r * 0.565
  const fs = r * 0.235
  for (const [letter, a] of [
    ['N', 0],
    ['E', Math.PI / 2],
    ['S', Math.PI],
    ['W', -Math.PI / 2],
  ]) {
    const north = letter === 'N'
    type(c, letter, Math.sin(a) * lr, -Math.cos(a) * lr + fs * 0.36, fs, {
      font: 'Outfit',
      weight: north ? 850 : 700,
      align: 'center',
      tracking: -0.01,
      fill: north ? C.gold : 'rgba(226, 241, 248, 0.72)',
    })
  }
  // needle
  c.save()
  c.rotate(heading)
  c.shadowColor = 'rgba(0, 10, 20, 0.55)'
  c.shadowBlur = 10
  c.shadowOffsetY = 4
  c.fillStyle = '#ff6b5d'
  c.beginPath()
  c.moveTo(0, -r * 0.57)
  c.lineTo(r * 0.115, 0)
  c.lineTo(-r * 0.115, 0)
  c.closePath()
  c.fill()
  c.fillStyle = '#f7f3e8'
  c.beginPath()
  c.moveTo(0, r * 0.48)
  c.lineTo(r * 0.115, 0)
  c.lineTo(-r * 0.115, 0)
  c.closePath()
  c.fill()
  c.shadowColor = 'transparent'
  c.fillStyle = C.gold
  c.beginPath()
  c.arc(0, 0, r * 0.079, 0, TAU)
  c.fill()
  c.strokeStyle = 'rgba(7, 28, 45, .85)'
  c.lineWidth = Math.max(2, r * 0.025)
  c.stroke()
  c.restore()
  c.restore()
}

// Display type scales independently of geography, so coast names stay readable.
function text(
  c,
  s,
  x,
  y,
  size,
  { color = C.white, align = 'center', weight = 840, max = 920, edge = 0.095, angle = 0, italic = false } = {},
) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  if (italic) c.transform(1, 0, -0.09, 1, 0, 0)
  c.textAlign = align
  c.font = weight + ' ' + size + 'px Outfit'
  c.letterSpacing = -size * 0.025 + 'px'
  c.lineJoin = 'round'
  c.shadowColor = 'rgba(0,10,23,.83)'
  c.shadowBlur = size * 0.22
  c.shadowOffsetY = size * 0.08
  if (edge) {
    c.strokeStyle = 'rgba(4,20,33,.83)'
    c.lineWidth = size * edge
    c.strokeText(s, 0, 0, max)
    c.shadowColor = 'transparent'
  }
  c.fillStyle = color
  c.fillText(s, 0, 0, max)
  c.restore()
}

function pop(c, p, age, draw, seconds = 0.33) {
  if (age <= 0) return
  const u = clamp(age / seconds)
  const sc = 1 + 2 * (u - 1) ** 3 + 1.35 * (u - 1) ** 2
  layer(c, ramp(u, 0, 0.52, out), () => {
    c.translate(p[0], p[1] + 15 * (1 - u))
    c.scale(sc, sc)
    draw()
  })
}

function ribbon(c, s, x, y, size, angle = -0.055) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.font = '900 ' + size + 'px Outfit'
  c.letterSpacing = -size * 0.022 + 'px'
  const w = c.measureText(s).width + size * 0.62
  c.shadowColor = 'rgba(23,2,5,.47)'
  c.shadowBlur = 18
  c.shadowOffsetY = 10
  c.fillStyle = '#e52e3e'
  c.beginPath()
  c.roundRect(-w / 2, -size * 0.94, w, size * 1.21, 5)
  c.fill()
  c.shadowColor = 'transparent'
  c.textAlign = 'center'
  c.fillStyle = 'white'
  c.fillText(s, 0, 0)
  c.restore()
}

const africa = AFRICA.flatMap((id) => regions[id])
const greenland = regions.GRL
const skin = {
  ice: { color: '#6eeaff', fill: 'rgba(37,196,243,.47)', line: 4.6 },
  land: { color: '#ffdb3d', fill: 'rgba(255,189,19,.44)', line: 2.65 },
}

function outline(polys, P) {
  const path = new Path2D()
  for (const poly of polys) {
    const pts = poly.map(P)
    if (pts[0].length === 3 && pts.every((p) => p[2] < 0)) continue
    for (let i = 0; i < pts.length; i++) {
      let [x, y, z] = pts[i]
      // Carry the hidden part of a silhouette along the limb.
      if (z < 0) {
        const f = 1 / Math.sqrt(Math.max(0.001, 1 - z * z))
        x = 540 + (x - 540) * f
        y = P.cy + (y - P.cy) * f
      }
      if (i === 0) path.moveTo(x, y)
      else path.lineTo(x, y)
    }
    path.closePath()
  }
  return path
}

function tint(c, polys, P, style, alpha = 1, scale = 1) {
  layer(c, alpha, () => {
    const path = outline(polys, P)
    c.lineJoin = 'round'
    c.shadowColor = style.color
    c.shadowBlur = 19 * scale
    c.fillStyle = style.fill
    c.fill(path)
    c.shadowBlur = 0
    if (style !== skin.land) {
      c.lineWidth = (style.line + 5) * scale
      c.strokeStyle = '#052b409c'
      c.stroke(path)
    }
    c.lineWidth = style.line * scale
    c.strokeStyle = style.color
    c.stroke(path)
  })
}

function leader(c, anchor, to, t, color) {
  const u = ramp(t, 0, 0.3, out)
  if (!u) return
  const end = [mix(anchor[0], to[0], u), mix(anchor[1], to[1], u)]
  stroke(c, [anchor, end], '#082335a0', 7)
  stroke(c, [anchor, end], C.white, 3.5)
  beacon(c, anchor, color, 7)
}

function placeName(c, p, age, name, area, color, sz = 57, align = 'center') {
  pop(c, p, age, () => {
    text(c, name, 0, 0, sz, { align, weight: 890, italic: true })
    if (area)
      layer(c, ramp(age, 0.11, 0.34), () => {
        text(c, area, 0, sz * 0.8, Math.max(32, sz * 0.62), { align, color, weight: 760 })
      })
  })
}

// A rigid rotation of the real coastline. The island shrinks only because its
// new latitude has a smaller Mercator scale. The comparison can run either way.
const home = localFrame(island)
const localIsland = greenland.map((poly) => poly.map(home.local))
const destination = [19, 3]
export function islandCenter(u) {
  const b = mix(mercatorY(island[1]), mercatorY(destination[1]), u)
  return [mix(island[0], destination[0], u) - 22 * Math.sin(Math.PI * u), Math.atan(Math.sinh(b)) / RAD]
}

function moveIsland(c, P, u, t, alpha, reverse = false) {
  const point = islandCenter(u)
  const to = localFrame(point).world
  const route = Array.from({ length: 85 }, (_, i) => P(islandCenter(reverse ? 1 - i / 84 : i / 84)))
  const fraction = reverse ? 1 - u : u
  layer(c, alpha, () => {
    const tail = reverse ? ramp(t, 19.18, 21.4) : 0
    layer(c, reverse ? 1 : 1 - ramp(t, 4.98, 5.43), () => {
      trail(c, route, fraction, t, { width: 9, head: false, tail })
    })
    const path = outline(localIsland, (pt) => P(to(pt)))
    c.shadowBlur = 32
    c.shadowColor = 'rgba(1,16,38,.72)'
    c.shadowOffsetY = 15
    const [x, y] = P(point)
    const ice = c.createLinearGradient(x - 75, y + 100, x + 35, y - 116)
    ice.addColorStop(0, '#089fcf')
    ice.addColorStop(0.58, '#54e1fa')
    ice.addColorStop(1, '#c6f9ff')
    c.fillStyle = ice
    c.fill(path)
    c.shadowColor = 'transparent'
    c.lineJoin = 'round'
    c.lineWidth = 10
    c.strokeStyle = '#023751'
    c.stroke(path)
    c.lineWidth = 4.2
    c.strokeStyle = '#f7ffff'
    c.stroke(path)
  })
}

function burstFill(c, P, polys, style, center, progress, maxRadius) {
  if (progress <= 0) return
  c.save()
  if (progress < 1) {
    c.beginPath()
    c.arc(...center, maxRadius * progress, 0, TAU)
    c.clip()
  }
  tint(c, polys, P, style, 1)
  c.restore()
}

function comparison(c, t, P) {
  if (t > 7.14) return
  const depart = 1.53,
    touchdown = 2.76
  const g = P(island),
    origin = P([-44.7, 61.3]),
    end = P([-8.8, 22])
  const arrival = P(destination)
  const u = ramp(t, E.claim, E.reveal, glide)
  layer(c, 1 - ramp(t, 6.73, 7.14), () => {
    layer(c, 1 - 0.83 * ramp(t, 3.78, 4.2), () => {
      burstFill(c, P, greenland, skin.ice, g, ramp(t, -0.37, 0.56), 625)
      ring(c, g, t - 0.02, C.ice, 408, 0.84)
    })
    layer(c, 1 - ramp(t, 3.63, 3.94), () => {
      placeName(c, P([-42, 73.7]), t + 0.19, 'GREENLAND', null, C.ice, 69)
      layer(c, 1 - ramp(t, 1.55, 2.05), () => {
        pop(c, [540, 182], t + 0.23, () => ribbon(c, 'ALMOST AS BIG?', 0, 0, 82))
      })
    })
    burstFill(c, P, africa, skin.land, end, ramp(t, 2.62, 3.3, out), 575)
    layer(c, gate(t, 1.18, 1.42, 3.61, 3.94), () => {
      const f = ramp(t, depart, touchdown)
      trail(c, arcPath(origin, end, 0.36), f, t, { width: 12, head: f < 1 })
      pin(c, origin, t - 1.2, 1.06, -0.28)
      ring(c, end, t - touchdown, C.gold, 224, 0.67)
      pin(c, end, t - touchdown + 0.18, 1.1, -0.16)
    })
    const a = P([18, mix(5, 24, u)])
    pop(c, [a[0], a[1] + 16], t - 2.78, () => {
      text(c, 'AFRICA', 0, 0, 74, { weight: 900, italic: true })
      layer(c, ramp(t, 4.93, 5.26), () => text(c, '30.4 million km²', 0, 50, 39, { weight: 760 }))
    })
    if (t >= E.claim) {
      const alpha = ramp(t, 3.72, 3.93, out)
      moveIsland(c, P, u, t, alpha)
      ring(c, arrival, t - E.reveal, C.ice, 208, 0.68)
      const label = [arrival[0] - 159, arrival[1] + 94]
      const from = P([15, 1.7])
      leader(c, from, [label[0] + 5, label[1] - 10], t - 5.14, C.ice)
      placeName(c, label, t - 5.21, 'GREENLAND', '2.2 million km²', C.ice, 51, 'right')
      pop(c, [540, 313], t - E.reveal + 0.045, () => {
        ribbon(c, '14× BIGGER', 0, 0, 106, -0.074)
      })
    }
  })
}

// Three quick crossings establish the scale of the chart before the camera
// picks up the ship. Straight segments on this plate are constant bearings.
const voyages = [
  [lisbon, sanJuan],
  [
    [-35.0, -8.04],
    [-17.44, 14.7],
  ],
  [
    [18.42, -33.92],
    [115.74, -32.05],
  ],
]
function crossings(c, t, P, start) {
  for (let i = 0; i < voyages.length; i++) {
    const age = t - start - i * 0.235
    if (age < 0) continue
    const [p, q] = voyages[i].map(P)
    const u = ramp(age, 0.08, 0.73)
    if (u > 0) trail(c, [p, q], u, age, { width: 6, head: u < 1 })
    beacon(c, p, C.red, 5)
    if (u >= 1) beacon(c, q, C.red, 5)
    ring(c, q, age - 0.73, C.white, 39, 0.42)
  }
}

function chart(c, t, P) {
  layer(c, gate(t, 7.39, 7.68, 9.04, 9.4), () => {
    pop(c, [540, 222], t - 7.46, () => {
      ribbon(c, 'MERCATOR', 0, 0, 108, -0.044)
    })
    pop(c, [540, 326], t - 7.73, () => {
      text(c, '1569', 0, 0, 58, { italic: true, weight: 790, angle: -0.044 })
    })
    crossings(c, t, P, 7.68)
  })
}

// Overhead sailing ship. The local +x axis is its bow. Each sail has a
// curved leading edge, a shaded leech and a separate shadow across the deck.
function ship(c, p, angle, t, scale, wake) {
  if (scale <= 0) return
  c.save()
  c.translate(...p)
  c.rotate(angle)
  c.scale(scale, scale)
  if (wake > 0) {
    c.save()
    const foam = c.createLinearGradient(-215, 0, -40, 0)
    foam.addColorStop(0, 'rgba(187,248,253,0)')
    foam.addColorStop(1, 'rgba(225,255,255,.71)')
    c.globalAlpha *= wake
    for (const side of [-1, 1]) {
      c.save()
      c.scale(1, side)
      for (let j = 0; j < 4; j++) {
        const s = 3 * j
        c.setLineDash([15 + j, 5 + j * 2])
        c.lineDashOffset = -(t * 106 + j * 7)
        c.beginPath()
        c.moveTo(44, 10)
        c.quadraticCurveTo(-39, 25 + s, -219, 32 + s * 5 + 5 * Math.cos(8 * t + j))
        c.lineWidth = 3.3 - j * 0.53
        c.strokeStyle = foam
        c.stroke()
      }
      c.restore()
    }
    c.restore()
  }
  c.rotate(0.033 * Math.sin(t * 9))
  c.shadowColor = 'rgba(0,7,17,.65)'
  c.shadowOffsetY = 9
  c.shadowOffsetX = -6
  c.shadowBlur = 14
  const hull = new Path2D('M-68 -17 Q0 -36 69 0 Q0 36 -68 17 Z')
  c.fillStyle = '#431d11'
  c.fill(hull)
  c.shadowColor = 'transparent'
  c.lineWidth = 3.3
  c.strokeStyle = '#f1ae55'
  c.stroke(hull)
  c.save()
  c.scale(0.9, 0.77)
  c.fillStyle = '#bd7340'
  c.fill(hull)
  c.clip(hull)
  for (let y = -18; y <= 18; y += 6)
    stroke(
      c,
      [
        [-68, y],
        [65, y],
      ],
      '#5e3923',
      1.4,
    )
  c.restore()
  stroke(
    c,
    [
      [43, 0],
      [88, 0],
    ],
    '#482713',
    5,
  )
  stroke(
    c,
    [
      [43, 0],
      [88, 0],
    ],
    '#f9db8b',
    2,
  )
  for (const [i, x] of [35, -9, -49].entries()) {
    c.save()
    c.translate(x, 0)
    const s = [0.74, 1, 0.68][i]
    c.scale(s, s)
    c.rotate(0.08 + 0.046 * Math.cos(5 * t + i * 0.36))
    stroke(
      c,
      [
        [0, -42],
        [0, 42],
      ],
      '#492c18',
      5,
    )
    stroke(
      c,
      [
        [0, -42],
        [0, 42],
      ],
      '#dbaf63',
      2.3,
    )
    for (const side of [-1, 1])
      stroke(
        c,
        [
          [-24, side * 13],
          [0, side * 39],
          [24, side * 14],
        ],
        '#f9dfa5',
        1.25,
      )
    const sail = new Path2D('M-9 -36 Q11 -40 26 -30 Q43 0 26 30 Q11 39 -9 36 Q5 0 -9 -36 Z')
    const cloth = c.createLinearGradient(-11, -18, 32, 6)
    cloth.addColorStop(0, '#afa992')
    cloth.addColorStop(0.37, '#fff6da')
    cloth.addColorStop(0.63, '#ffffff')
    cloth.addColorStop(1, '#f7e2c6')
    c.shadowColor = 'rgba(28,15,8,.56)'
    c.shadowOffsetY = 5
    c.shadowBlur = 8
    c.fillStyle = cloth
    c.fill(sail)
    c.shadowColor = 'transparent'
    c.lineWidth = 2.2
    c.strokeStyle = '#fff9e5'
    c.stroke(sail)
    c.clip(sail)
    for (const y of [-25, 25])
      stroke(
        c,
        [
          [-10, y],
          [34, y * 0.85],
        ],
        '#d84936',
        4,
      )
    c.restore()
  }
  const flag = new Path2D()
  flag.moveTo(-54, -5)
  flag.quadraticCurveTo(-69, -16, -89, -5 + 5 * Math.sin(t * 17))
  flag.lineTo(-81, 8 + 4 * Math.sin(t * 17))
  flag.lineTo(-54, 7)
  c.fillStyle = '#f13934'
  c.fill(flag)
  c.restore()
}

function sail(c, t, P, pose) {
  layer(c, gate(t, 9.66, 9.96, 13.02, 13.44), () => {
    const a = P(lisbon),
      b = P(sanJuan)
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0])
    const bearing = (angle + Math.PI / 2 - pose.roll * RAD + TAU) % TAU
    const u = ramp(t, E.sail, E.arrival, linear)
    layer(c, ramp(t, 9.98, 10.28), () => {
      c.setLineDash([11, 15])
      c.lineDashOffset = -t * 23
      stroke(c, [a, b], '#f4f8ffab', 4)
    })
    const p = trail(c, [a, b], u, t, { color: '#ffcd21', width: 12, head: false })
    layer(c, 1 - ramp(t, 10.73, 11.46), () => {
      pin(c, a, t - 9.75, 1.03, 0.24)
      placeName(c, [a[0], a[1] - 119], t - 9.89, 'Lisbon', null, C.white, 56)
    })
    layer(c, ramp(t, 11.45, 11.84), () => {
      beacon(c, b, C.gold, 9)
      placeName(c, [Math.max(b[0], 172), b[1] + 77], t - 11.54, 'San Juan', null, C.white, 56)
    })
    const size = gate(t, 10.18, 10.54, 12.21, 12.5)
    ship(c, p, angle, t, size * (1 + 0.13 * Math.sin(Math.PI * u)), ramp(u, 0, 0.23))
    ring(c, b, t - E.arrival, C.gold, 134, 0.76)
    pin(c, b, t - E.arrival + 0.13, 1.09, -0.24)
    const appear = ramp(t, 10.57, 11.04, out)
    const heading = bearing * ramp(t, 10.64, 11.45, out)
    layer(c, appear, () => {
      compass(c, 369, 382, 125, heading, { scale: 0.52 + 0.48 * appear })
      pop(c, [537, 389], t - 11.04, () => {
        text(c, Math.round(bearing / RAD) + '°', 0, 0, 105, {
          align: 'left',
          color: C.gold,
          weight: 880,
          italic: true,
        })
        text(c, 'Constant bearing', 2, 55, 40, { align: 'left', weight: 780 })
      })
    })
  })
}

// Show local linear scale directly at the parallel it belongs to. Circle
// radii are proportional to sec(latitude).
function stretch(c, t, P, pose) {
  layer(c, gate(t, 13.35, 13.72, 15.33, 15.68), () => {
    const stops = [
      [0, 13.81, C.ice],
      [60, 14.26, C.gold],
      [80, 14.75, '#ff674c'],
    ]
    const axis = pose.center[0] - 4
    const p0 = P([axis, 0]),
      p1 = P([axis, 80])
    const sweep = ramp(t, 13.7, 14.77, linear)
    const tip = [mix(p0[0], p1[0], sweep), mix(p0[1], p1[1], sweep)]
    layer(c, 0.9, () => {
      c.setLineDash([10, 15])
      c.lineDashOffset = -t * 73
      stroke(c, [p0, tip], C.white, 3.6)
    })
    if (sweep > 0 && sweep < 1) beacon(c, tip, C.white, 7)
    for (const [lat, time, color] of stops) {
      const age = t - time
      if (age < -0.23) continue
      const pt = P([axis, lat])
      const factor = 1 / Math.cos(lat * RAD)
      const r = pose.S * 0.055 * factor
      const w = ramp(age, -0.23, 0.26, out)
      const a = P([axis - 105 * w, lat]),
        b = P([axis + 105 * w, lat])
      layer(c, 0.89, () => {
        stroke(c, [a, b], '#041c3288', 10)
        stroke(c, [a, b], color, 4.5)
      })
      pop(c, pt, age + 0.12, () => {
        c.shadowColor = color
        c.shadowBlur = 18
        dot(c, 0, 0, r, color + '72')
        c.strokeStyle = color
        c.lineWidth = 6
        c.stroke()
        beacon(c, [0, 0], color, 6)
      })
      ring(c, pt, age, color, r * 1.48, 0.63)
      pop(c, [203, pt[1] - 24], age + 0.08, () => {
        text(c, lat === 0 ? '0°' : lat + '°N', 0, 0, 59, { weight: 870, italic: true })
      })
      pop(c, [827, pt[1] - 24], age, () => {
        text(c, (lat === 80 ? factor.toFixed(1) : Math.round(factor)) + '×', 0, 0, 82, {
          color,
          weight: 900,
          italic: true,
        })
      })
    }
  })
}

function equator(c, t, P) {
  if (t < 15.48 || t > 19.54) return
  const origin = P([-60, 0]),
    end = P([80, 0])
  const u = ramp(t, 15.51, 17.47, linear)
  const bright = ramp(t, 15.68, 16.32)
  layer(c, bright * (1 - ramp(t, 18.65, 19.53)), () => {
    burstFill(c, P, africa, skin.land, P([1, 0]), ramp(t, 15.98, 16.9, out), 757)
    const a = P([18, 23.5])
    layer(c, 1 - ramp(t, 18.46, 18.85), () => {
      pop(c, a, t - 16.02, () => text(c, 'AFRICA', 0, 0, 84, { weight: 900, italic: true }))
    })
    ring(c, P([0, 0]), t - 16.14, C.gold, 104)
  })
  layer(c, 1 - ramp(t, 18.18, 18.82), () => {
    trail(c, [origin, end], u, t, { color: C.gold, width: 9, dash: false, head: true })
    const label = P([-16, 0])
    pop(c, [Math.max(175, label[0]), label[1] - 28], t - 16.03, () => {
      text(c, 'EQUATOR', 0, 0, 51, { weight: 880, italic: true })
      text(c, '0°', 0, 95, 48, { color: C.gold, weight: 840 })
    })
  })
}

function north(c, t, P) {
  if (t < 17.15 || t > 22.18) return
  const u = track(t, [
    [18.3, 1],
    [19.83, 0.37],
    [21.12, 0],
  ])
  const p = islandCenter(u)
  const [x, y] = P(p)
  const label = P([-43, 73.9])
  layer(c, 1 - ramp(t, 21.65, 22.17), () => {
    tint(c, greenland, P, skin.ice, 0.42 * ramp(t, 18.75, 19.46) + 0.58 * ramp(t, 20.94, 21.37))
    ring(c, P(destination), t - 17.35, C.ice, 180, 0.78)
    moveIsland(c, P, u, t, gate(t, 17.23, 17.61, 21.11, 21.41), true)
    ring(c, P(island), t - 21, C.ice, 446, 0.88)
    placeName(c, label, t - 19.09, 'GREENLAND', null, C.white, 67)
    const offset = mix(148, 273, 1 - u)
    const tx = x + offset
    const ty = y + 76
    layer(c, gate(t, 17.56, 17.86, 21.53, 21.81), () => {
      leader(c, [x, y], [tx - 10, ty - 16], t - 17.5, C.ice)
      text(c, Math.round(p[1]) + '°N', tx, ty, 57, { color: C.white, align: 'left', weight: 880, italic: true })
    })
  })
}

// Revisit the departure point and fan out along three straight bearings.
function direction(c, t, P, pose) {
  layer(c, gate(t, 21.89, 22.26, 23.65, 24.02), () => {
    const a = P(lisbon)
    const courses = [[-74, 40.7], sanJuan, [-35, -8.04]]
    const appear = ramp(t, 22.02, 22.51, out)
    const settle = ramp(t, 22.04, 22.66, out)
    const needle = (1 - settle) * 2.12 + 0.13 * Math.sin(21 * (t - 22.5)) * (1 - ramp(t, 22.48, 22.84))
    layer(c, appear, () => {
      c.translate(441, 378)
      c.rotate(pose.roll * RAD)
      compass(c, 0, 0, 135, needle, { scale: 0.42 + 0.58 * appear })
    })
    for (const [i, point] of courses.entries()) {
      const b = P(point)
      const depart = 22.19 + i * 0.235
      const u = ramp(t, depart, depart + 0.77)
      if (u === 0) continue
      trail(c, [a, b], u, t, { width: 9, head: u < 1 })
      if (u === 1) beacon(c, b, C.red, 9)
      ring(c, b, t - depart - 0.77, C.white, 55, 0.53)
    }
    pin(c, a, t - 22.03, 1.02, 0.25)
    placeName(c, [a[0], a[1] - 111], t - 22.18, 'Lisbon', null, C.white, 53)
  })
}

// Fourteen successive copies. The swatches use the same coastline
// as the equatorial overlay, seen head-on without Mercator distortion.
function sizeRow(c, t, stamp) {
  if (t < 26.54) return
  for (let i = 0; i < 14; i++) {
    const age = t - 26.54 - i * 0.142
    pop(
      c,
      [540 + 63 * (i - 6.5), 1570],
      age,
      () => {
        const flash = 1 - ramp(age, 0.18, 0.68)
        c.shadowColor = '#18dbff'
        c.shadowBlur = 15 * flash
        c.fillStyle =
          'rgb(' +
          Math.round(139 + 116 * flash) +
          ',' +
          Math.round(222 + 33 * flash) +
          ',' +
          Math.round(239 + 16 * flash) +
          ')'
        c.fill(stamp)
        c.strokeStyle = '#bdfaff'
        c.lineWidth = 1.55
        c.stroke(stamp)
      },
      0.31,
    )
  }
}

function captionShade(c, t) {
  const fade = gate(t, 7.05, 7.31, 7.76, 8.05) + gate(t, 8.94, 9.17, 9.52, 9.89)
  layer(c, fade, () => {
    const under = c.createLinearGradient(0, 1220, 0, 1500)
    under.addColorStop(0, '#03152500')
    under.addColorStop(0.54, '#03152588')
    under.addColorStop(1, '#03152500')
    c.fillStyle = under
    c.fillRect(0, 1220, 1080, 280)
  })
}

// This arc follows a raised curve in world coordinates. Project the entire
// trajectory at the current rotation, including the elevation of its head.
function globeArc(P, cy) {
  return Array.from({ length: 101 }, (_, i) => {
    const u = i / 100,
      loft = Math.sin(Math.PI * u)
    const p = P([mix(-44.7, -7, u) - 18 * loft, mix(61.3, 22, u)])
    return [540 + (p[0] - 540) * (1 + 0.17 * loft), cy + (p[1] - cy) * (1 + 0.17 * loft)]
  })
}

function globe(c, t, P, pose) {
  if (t < 24.77) return
  const g = P(island),
    a = P([18, 10])
  const route = globeArc(P, pose.cy)
  const depart = 25.13,
    land = E.verdict
  const u = ramp(t, depart, land)
  tint(c, greenland, P, skin.ice, ramp(t, 24.82, 25.1), 0.7)
  tint(c, africa, P, skin.land, ramp(t, 25.95, 26.33), 0.84)
  layer(c, gate(t, 24.91, 25.1, 28.78, 29.54), () => {
    trail(c, route, u, t, { width: 9, head: u < 1 })
    pin(c, route[0], t - 24.85, 0.81, -0.31)
    ring(c, route.at(-1), t - land, C.gold, 138)
    pin(c, route.at(-1), t - land + 0.17, 0.86, -0.3)
  })
  const tx = g[0] + 84,
    ty = g[1] - 91
  leader(c, g, [tx - 4, ty + 6], t - 25.07, C.ice)
  placeName(c, [tx, ty], t - 25.18, 'GREENLAND', '2.2 million km²', C.ice, 52, 'left')
  placeName(c, [a[0], a[1] + 10], t - 26.16, 'AFRICA', '30.4 million km²', C.white, 63)
  pop(c, [502, 306], t - E.verdict + 0.04, () => {
    c.rotate(-0.05)
    text(c, 'AFRICA IS', 32, -129, 63, { weight: 820, italic: true })
    text(c, '14×', -85, 0, 151, { weight: 900, color: C.gold, align: 'right', italic: true })
    text(c, 'BIGGER', -51, 0, 119, { weight: 900, align: 'left', italic: true })
  })
}

export default async function build(c) {
  const stage = await mercator(c)
  const noise = grain(c, 0.024)
  const stamp = outline(localIsland, ([x, y]) => [x * 217, -y * 217])
  return {
    duration: timeline.duration,
    draw(t) {
      const pose = cameraAt(t)
      const P = stage(pose, t)
      comparison(c, t, P)
      chart(c, t, P)
      sail(c, t, P, pose)
      stretch(c, t, P, pose)
      equator(c, t, P)
      north(c, t, P)
      direction(c, t, P, pose)
      globe(c, t, P, pose)
      sizeRow(c, t, stamp)
      captionShade(c, t)
      noise()
    },
  }
}
