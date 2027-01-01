import { seed } from '../motion.js'
import { line, dot } from '../typography/draw.js'

export function stroke(c, d, width, ink, dash = []) {
  c.setLineDash(dash)
  c.strokeStyle = ink
  c.lineWidth = width
  c.stroke(typeof d === 'string' ? new Path2D(d) : d)
  c.setLineDash([])
}
export function road(c, d, width = 15, fill = '#fff9e9') {
  stroke(c, d, width + 3, '#beb79e')
  stroke(c, d, width, fill)
}
function grove(c, r, x, y, w, h, count) {
  const trees = []
  for (let i = 0; i < count; i++) {
    const u = Math.sqrt(r()),
      a = r() * Math.PI * 2
    trees.push([x + Math.cos(a) * w * u, y + Math.sin(a) * h * u, r() * 5 + 6])
  }
  for (const [x, y, s] of trees.sort((a, b) => a[1] - b[1])) {
    c.save()
    c.translate(x, y)
    dot(c, 4, 1, s * 0.8, '#63745742')
    line(
      c,
      [
        [0, 0],
        [0, s * 0.7],
      ],
      '#706248',
      1.4,
    )
    if (r() < 0.46) {
      c.fillStyle = '#8fa58a'
      c.beginPath()
      c.moveTo(0, -1.9 * s)
      c.lineTo(-0.75 * s, 0.02 * s)
      c.lineTo(0.74 * s, 0)
      c.fill()
      c.fillStyle = '#637c68'
      c.beginPath()
      c.moveTo(0, -1.9 * s)
      c.lineTo(0.75 * s, 0)
      c.lineTo(0, 0)
      c.fill()
    } else {
      dot(c, 0, -s * 0.7, s, r() > 0.55 ? '#95a480' : '#8b9e78')
      dot(c, -s * 0.14, -s * 0.89, 0.84 * s, '#b5bf94')
      dot(c, -s * 0.38, -s * 1.19, 0.37 * s, '#d6d6a7')
    }
    c.restore()
  }
}
function townBlocks(c, r) {
  c.save()
  c.translate(535, 981)
  c.rotate(-0.258)
  const dx = 124,
    dy = 89
  for (let row = -15; row < 16; row++)
    for (let col = -10; col < 11; col++) {
      const x = col * dx,
        y = row * dy
      const park = r() < 0.13
      c.fillStyle = park ? '#d8dec0' : r() > 0.4 ? '#e9e2cf' : '#eae4d3'
      c.beginPath()
      c.roundRect(x + 5, y + 5, dx - 10, dy - 10, 8)
      c.fill()
      c.strokeStyle = '#d6cdb8'
      c.lineWidth = 1.3
      c.stroke()
      if (park) {
        for (let k = 0; k < 12; k++)
          line(
            c,
            [
              [x + 14 + k * 7, y + 22],
              [x + 29 + k * 7, y + 62],
            ],
            '#b4bf9766',
            1.7,
          )
        continue
      }
      const n = r() > 0.42 ? 3 : 2
      for (let j = 0; j < n; j++)
        for (let k = 0; k < 2; k++) {
          if (r() < 0.17) continue
          const bw = (dx - 27) / n - 7 - r() * 7,
            bh = 16 + r() * 11
          const bx = x + 15 + (j * (dx - 27)) / n,
            by = y + 14 + k * 34
          c.fillStyle = '#c7bba266'
          c.fillRect(bx + 2, by + 3, bw, bh)
          c.fillStyle = ['#d4c9b3', '#d8cebc', '#ded3bf', '#cbc3ac'][Math.floor(r() * 4)]
          c.fillRect(bx, by, bw, bh)
          c.fillStyle = '#f2e9d566'
          c.fillRect(bx, by, bw, bh * 0.44)
        }
    }
  c.restore()
}
const river = 'M-520 932 C-172 662 35 985 305 827 S599 611 776 662 S1048 955 1680 526'
function water(c, r) {
  stroke(c, river, 136, '#f3efdc')
  stroke(c, river, 122, '#7c9fa9')
  stroke(c, river, 118, '#b7d4d6')
  stroke(c, river, 107, '#92bcc9')
  stroke(c, river, 93, '#8bb4c2')
  stroke(c, river, 86, '#9abfca')
  const p = new Path2D(river)
  for (let k = 0; k < 3600; k++) {
    const x = r() * 1600 - 220,
      y = r() * 376 + 580
    c.lineWidth = 83
    if (
      c.isPointInStroke(
        p,
        x * c.getTransform().a + c.getTransform().e,
        y * c.getTransform().d + c.getTransform().f,
      )
    ) {
      line(
        c,
        [
          [x, y],
          [x + 3 + r() * 17, y - 1],
        ],
        r() > 0.4 ? '#f3f8e97f' : '#527e944d',
        1.3,
      )
    }
  }
}
function contours(c, x, y, angle) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  for (let i = 22; i > 0; i--) {
    c.beginPath()
    for (let j = 0; j <= 150; j++) {
      const a = (j * Math.PI) / 75
      const r = (10 + 10 * i) * (1 + 0.056 * Math.sin(5 * a) + 0.12 * Math.cos(3 * a + i / 24))
      c.lineTo(1.43 * r * Math.cos(a), r * Math.sin(a))
    }
    if (i === 22) {
      c.fillStyle = '#dee2c7'
      c.fill()
    }
    c.lineWidth = 1.08
    c.strokeStyle = '#c1c4a1'
    c.stroke()
  }
  c.restore()
}
function skiff(c, x, y, angle, s = 1) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(s, s)
  for (const i of [-1, 1]) {
    line(
      c,
      [
        [-14, i * 4],
        [-55, i * 13],
      ],
      '#e1f1eabb',
      2.8,
    )
    line(
      c,
      [
        [-18, i * 2],
        [-40, i * 6],
      ],
      '#e1f1eaaf',
      1.8,
    )
  }
  c.fillStyle = '#fbf4df'
  c.strokeStyle = '#38535b'
  c.lineWidth = 2
  c.beginPath()
  c.moveTo(-19, -7)
  c.lineTo(9, -7)
  c.quadraticCurveTo(24, 0, 9, 7)
  c.lineTo(-19, 7)
  c.closePath()
  c.fill()
  c.stroke()
  c.fillStyle = '#b55a47'
  c.fillRect(-13, -4, 12, 8)
  c.fillStyle = '#527984'
  c.fillRect(3, -4, 4, 8)
  c.restore()
}
function rail(c, d) {
  c.save()
  c.lineCap = 'butt'
  stroke(c, d, 16, '#fcf7e6')
  stroke(c, d, 12, '#968f7fa8')
  stroke(c, d, 8, '#faf6e5')
  stroke(c, d, 8, '#9e9a89', [10, 11])
  c.restore()
}
export function atlas(
  routes,
  { paper = '#f6f1e3', seedValue = 11, bridges = [], geography, scale = 1.65 } = {},
) {
  const map = document.createElement('canvas')
  const bounds = [-480, -420, 2040, 2760]
  map.width = bounds[2] * scale
  map.height = bounds[3] * scale
  const c = map.getContext('2d'),
    r = seed(seedValue)
  c.scale(scale, scale)
  c.translate(-bounds[0], -bounds[1])
  c.fillStyle = paper
  c.fillRect(...bounds)
  c.lineCap = c.lineJoin = 'round'
  townBlocks(c, r)
  contours(c, 967, 270, -0.52)
  contours(c, 941, 1437, -0.56)
  contours(c, -148, 1034, -0.96)
  for (const a of [
    [-0.1, 475, 110, 58, 42],
    [788, 311, 86, 110, 51],
    [684, 540, 156, 55, 60],
    [1090, 1320, 160, 107, 123],
    [855, 1496, 143, 114, 115],
    [568, 1272, 52, 39, 17],
    [485, 1518, 88, 75, 32],
    [25, 1079, 47, 84, 33],
    [437, 901, 64, 37, 25],
    [868, 1150, 109, 41, 32],
    [236, 753, 48, 37, 16],
  ])
    grove(c, r, ...a)
  rail(c, 'M-130 -20 L105 500 Q137 568 94 639 L-310 1192')
  rail(c, 'M1330 907 L783 1056 Q707 1075 696 1143 L621 1791')
  for (const d of [
    'M330 0 L375 350 Q377 395 334 407 L-215 544',
    'M-175 759 L439 618 L813 523 Q857 513 881 452 L1079 -48',
    'M69 790 L280 1007 L810 1148 L1280 994',
    'M195 1932 L357 1422 L401 1262 Q424 1192 505 1162 L1069 949',
    'M-400 1257 L493 1548 Q660 1602 891 1497 L1363 1224',
    'M-156 1707 L-6 1192 Q20 1080 164 1106 L556 1199',
    'M278 628 L146 124 L251 -207',
    'M925 967 Q946 1001 936 1043 L869 1244 Q816 1329 654 1302 L366 1232',
  ])
    road(c, d, 17)
  water(c, r)
  for (const d of ['M71 704 L207 1011', 'M954 565 L1029 1006']) {
    stroke(c, d, 28, '#797868')
    stroke(c, d, 24, '#f5f0dc')
    stroke(c, d, 2, '#a8a38f', [9, 8])
  }
  // A custom geography hook can draw its own streets on top of the town.
  if (geography) geography(c, r)
  c.lineCap = 'round'
  for (const route of routes) road(c, route.path, 30, '#fffaf0')
  c.lineCap = 'butt'
  for (const d of bridges) {
    stroke(c, d, 38, '#656658')
    stroke(c, d, 30, '#fff9e8')
  }
  return (ctx, t = 0, duration = 14) => {
    ctx.drawImage(map, ...bounds)
    const u = t / duration
    skiff(ctx, 287 + 114 * u, 832 - 66 * u, -0.53)
    skiff(ctx, 813 - 143 * u, 687 - 42 * u + 10 * u * u, 3.51 - u * 0.32, 0.83)
  }
}
