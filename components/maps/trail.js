// Screen-space drawing, geographic control points. The endpoints are projected
// again every frame so the trail stays attached through pans, rolls and zooms.
import { layer, dot } from '../typography/draw.js'
import { clamp, mix, ramp, out } from '../motion.js'

const TAU = 2 * Math.PI
const blend = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)]
export function pathPoint(points, u) {
  const f = clamp(u) * (points.length - 1),
    i = Math.min(Math.floor(f), points.length - 2)
  return blend(points[i], points[i + 1], f - i)
}

export function arcPath(a, b, bow = 0) {
  if (!bow) return [a, b]
  return Array.from({ length: 73 }, (_, i) => {
    const u = i / 72,
      [x, y] = blend(a, b, u),
      k = 4 * u * (1 - u) * bow
    return [x - (b[1] - a[1]) * k, y + (b[0] - a[0]) * k]
  })
}

export function stroke(c, points, color, width) {
  c.beginPath()
  c.moveTo(points[0][0], points[0][1])
  for (let i = 1; i < points.length; i++) c.lineTo(points[i][0], points[i][1])
  c.lineJoin = c.lineCap = 'round'
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

export function ring(c, p, age, color = '#fff', r = 70, seconds = 0.58) {
  if (age < 0 || age >= seconds) return
  const u = age / seconds
  layer(c, 1 - u, () => {
    c.beginPath()
    c.arc(...p.slice(0, 2), mix(9, r, 1 - (1 - u) ** 2), 0, TAU)
    c.strokeStyle = color
    c.lineWidth = mix(6, 1, u)
    c.stroke()
  })
}

export function beacon(c, p, color, r = 10) {
  c.save()
  c.shadowColor = color
  c.shadowBlur = 2 * r
  dot(c, p[0], p[1], 1.62 * r, color)
  dot(c, p[0], p[1], r, 'white')
  c.restore()
}

// A bright moving core backed by a colored halo, with shorter dash lengths
// on the world shot. A receding tail can follow the head during a transfer.
export function trail(
  c,
  points,
  u,
  t,
  { color = '#ff4045', width = 10, tail = 0, head = true, dash = true, speed = 76 } = {},
) {
  const p = pathPoint(points, u)
  if (u <= tail || u <= 0) return p
  const segment = [
    pathPoint(points, tail),
    ...points.slice(1 + Math.floor(tail * (points.length - 1)), Math.ceil(u * (points.length - 1))),
    p,
  ]
  c.save()
  c.shadowColor = 'rgba(3,13,27,.82)'
  c.shadowOffsetY = 5
  c.shadowBlur = 6
  stroke(c, segment, 'rgba(53,21,29,.62)', width + 3)
  c.shadowOffsetY = 0
  c.shadowBlur = width * 1.85
  c.shadowColor = color
  stroke(c, segment, color, width)
  stroke(c, segment, color, width * 0.75)
  c.shadowBlur = 0
  if (dash) {
    c.setLineDash([width * 1.3, width * 1.8])
    c.lineDashOffset = -t * speed
    stroke(c, segment, '#fffefa', width * 0.44)
  } else {
    stroke(c, segment, 'rgba(255,255,220,.53)', width * 0.34)
  }
  c.restore()
  if (head) beacon(c, p, color, 1.15 * width)
  return p
}

// A glossy red map pin. Its metal tip sits at the projected location.
export function pin(c, p, age, s = 1, tilt = 0.22) {
  if (age <= 0) return
  const drop = ramp(age, 0, 0.23, out),
    bounce = Math.sin(ramp(age, 0.19, 0.4) * Math.PI)
  ring(c, p, age - 0.18, '#fff', 63 * s)
  layer(c, drop, () => {
    c.translate(p[0], p[1])
    c.scale(s, s)
    c.save()
    c.rotate(-0.31)
    c.scale(1, 0.32)
    const shade = c.createRadialGradient(-17, 0, 2, -17, 0, 42)
    shade.addColorStop(0, 'rgba(1,15,25,.59)')
    shade.addColorStop(1, 'rgba(1,15,25,0)')
    dot(c, -17, 0, 42, shade)
    c.restore()
    c.translate(0, -110 * (1 - drop))
    c.rotate(tilt - 0.14 * bounce)
    c.scale(1 + 0.07 * bounce, 1 - 0.08 * bounce)
    stroke(
      c,
      [
        [0, 0],
        [0, -32],
      ],
      '#162638',
      6,
    )
    stroke(
      c,
      [
        [1, -1],
        [1, -32],
      ],
      '#fff',
      3,
    )
    const lacquer = c.createLinearGradient(-27, 0, 26, 0)
    ;[
      [0, '#940e22'],
      [0.25, '#ee1323'],
      [0.42, '#ff5440'],
      [0.65, '#fd2024'],
      [1, '#a10419'],
    ].forEach(([u, col]) => lacquer.addColorStop(u, col))
    c.shadowColor = 'rgba(61,2,0,.52)'
    c.shadowBlur = 8
    c.shadowOffsetY = 4
    c.fillStyle = lacquer
    c.fill(
      new Path2D(
        'M-14 -66 L14 -66 Q13 -45 26 -39 Q32 -31 16 -26 Q0 -22 -16 -26 Q-32 -31 -26 -39 Q-13 -45 -14 -66Z',
      ),
    )
    c.shadowColor = 'transparent'
    c.scale(1, 0.66)
    const top = c.createRadialGradient(-10, -120, 2, 0, -107, 32)
    top.addColorStop(0, '#ff8670')
    top.addColorStop(0.46, '#ff3a36')
    top.addColorStop(0.88, '#ed0e20')
    top.addColorStop(1, '#af0b20')
    dot(c, 0, -107, 29, top)
    c.strokeStyle = '#ff6750'
    c.lineWidth = 2
    c.stroke()
  })
}
