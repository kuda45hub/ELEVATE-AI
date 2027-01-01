import { line, dot, radial } from '../typography/draw.js'

const ink = '#2b3c40',
  chalk = '#fff7df',
  wall = '#e7d9b8',
  blue = '#547788',
  roof = '#ce5541'
function polygon(c, p, fill, stroke = ink, w = 2.8) {
  c.beginPath()
  for (const a of p) c.lineTo(...a)
  c.closePath()
  c.fillStyle = fill
  c.fill()
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = w
    c.stroke()
  }
}
function rect(c, x, y, w, h, color, stroke = ink, l = 2) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = l
    c.strokeRect(x, y, w, h)
  }
}
function tree(c, x, y, s) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  line(
    c,
    [
      [0, 1],
      [0, -24],
    ],
    ink,
    4,
  )
  polygon(
    c,
    [
      [-16, -12],
      [-10, -25],
      [-14, -25],
      [0, -56],
      [14, -25],
      [9, -25],
      [16, -12],
    ],
    '#7e9c79',
    ink,
    2,
  )
  polygon(
    c,
    [
      [0, -12],
      [0, -50],
      [12, -26],
      [8, -26],
      [14, -13],
    ],
    '#55765f',
    null,
  )
  c.restore()
}
export function parcel(c, x = 0, y = 0, s = 1) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  c.lineJoin = 'round'
  polygon(
    c,
    [
      [-35, -12],
      [0, -31],
      [35, -12],
      [0, 7],
    ],
    '#ffd690',
    ink,
    3.5,
  )
  polygon(
    c,
    [
      [-35, -12],
      [0, 7],
      [0, 45],
      [-35, 25],
    ],
    '#eaa04d',
    ink,
    3.5,
  )
  polygon(
    c,
    [
      [35, -12],
      [0, 7],
      [0, 45],
      [35, 25],
    ],
    '#b96732',
    ink,
    3.5,
  )
  polygon(
    c,
    [
      [-21, -18],
      [-12, -23],
      [21, -5],
      [13, 0],
    ],
    '#fff1c7',
    null,
  )
  polygon(
    c,
    [
      [13, 1],
      [21, -3],
      [21, 13],
      [13, 17],
    ],
    '#f8daa2',
    null,
  )
  line(
    c,
    [
      [-27, 12],
      [-12, 21],
    ],
    ink,
    2.7,
  )
  line(
    c,
    [
      [-27, 18],
      [-17, 24],
    ],
    ink,
    2.1,
  )
  c.restore()
}
export function warehouse(c) {
  tree(c, -96, -28, 0.92)
  polygon(
    c,
    [
      [-99, -25],
      [50, -25],
      [107, -54],
      [-45, -54],
    ],
    '#aa9b77',
    null,
  )
  polygon(
    c,
    [
      [-89, -31],
      [-89, -100],
      [-23, -139],
      [43, -100],
      [43, -31],
    ],
    chalk,
  )
  polygon(
    c,
    [
      [43, -31],
      [43, -100],
      [98, -126],
      [98, -56],
    ],
    wall,
  )
  polygon(
    c,
    [
      [-24, -142],
      [32, -169],
      [107, -127],
      [44, -96],
    ],
    blue,
  )
  for (let i = 1; i < 8; i++)
    line(
      c,
      [
        [-22 + i * 8, -140 + i * 4.7],
        [32 + i * 8, -167 + i * 4.6],
      ],
      '#c2d2cb',
      1.6,
    )
  line(
    c,
    [
      [-98, -96],
      [-23, -141],
      [49, -98],
    ],
    ink,
    7,
  )
  line(
    c,
    [
      [-98, -96],
      [-23, -141],
      [49, -98],
    ],
    blue,
    3,
  )
  for (const x of [-77, -39, -1]) {
    rect(c, x, -81, 28, 49, blue)
    for (let k = 0; k < 5; k++)
      line(
        c,
        [
          [x + 2, -75 + k * 7],
          [x + 26, -75 + k * 7],
        ],
        '#a7c1be',
        1.4,
      )
    rect(c, x, -44, 28, 12, ink)
  }
  rect(c, -45, -110, 45, 15, roof)
  for (const x of [54, 69, 84]) {
    const y = -90 - (x - 54) / 2
    polygon(
      c,
      [
        [x, y],
        [x + 8, y - 4],
        [x + 8, y + 11],
        [x, y + 15],
      ],
      blue,
      ink,
      1.6,
    )
  }
  parcel(c, -80, -34, 0.46)
  parcel(c, -55, -29, 0.35)
  tree(c, 95, -28, 0.93)
}
export function hub(c) {
  polygon(
    c,
    [
      [-111, -39],
      [49, -31],
      [114, -64],
      [88, -86],
      [-98, -56],
    ],
    '#bdab88',
    null,
  )
  tree(c, 82, -51, 1.3)
  rect(c, -81, -129, 127, 96, chalk)
  polygon(
    c,
    [
      [46, -129],
      [93, -151],
      [93, -56],
      [46, -33],
    ],
    wall,
  )
  polygon(
    c,
    [
      [-81, -129],
      [-34, -151],
      [93, -151],
      [46, -129],
    ],
    '#adb8af',
  )
  rect(c, -84, -133, 133, 14, roof)
  polygon(
    c,
    [
      [49, -133],
      [96, -154],
      [96, -141],
      [49, -119],
    ],
    '#9f4234',
  )
  for (let i = 0; i < 8; i++) rect(c, -71 + i * 14.3, -109, 10, 16, blue, ink, 1.6)
  rect(c, -68, -79, 95, 45, ink)
  for (let k = 0; k < 3; k++) {
    rect(c, -64 + k * 31, -77, 24, 30, blue)
    line(
      c,
      [
        [-62 + k * 31, -70],
        [-42 + k * 31, -70],
      ],
      '#a3c0bc',
    )
  }
  for (let i = 0; i < 3; i++)
    polygon(
      c,
      [
        [55 + i * 11, -105 - i * 5],
        [62 + i * 11, -108 - i * 5],
        [62 + i * 11, -86 - i * 5],
        [55 + i * 11, -83 - i * 5],
      ],
      blue,
    )
  // Loading bay and delivery van.
  rect(c, -110, -67, 59, 32, '#fff3d6')
  polygon(
    c,
    [
      [-51, -60],
      [-33, -60],
      [-23, -48],
      [-23, -34],
      [-51, -34],
    ],
    roof,
  )
  rect(c, -46, -56, 11, 9, blue, ink, 1)
  for (const x of [-96, -44]) {
    dot(c, x, -33, 8, ink)
    dot(c, x, -33, 3, '#dfd5b9')
  }
  line(
    c,
    [
      [-98, -52],
      [-69, -52],
    ],
    roof,
    4,
  )
  line(
    c,
    [
      [-87, -59],
      [-69, -52],
      [-87, -45],
    ],
    roof,
    3,
  )
  rect(c, -36, -148, 27, 9, ink)
  rect(c, 9, -148, 24, 9, ink)
  tree(c, 78, -23, 0.75)
}
export function house(c) {
  tree(c, -80, -26, 1.52)
  tree(c, -102, -29, 0.87)
  polygon(
    c,
    [
      [-82, -26],
      [52, -26],
      [99, -48],
      [-32, -56],
    ],
    '#af9c77',
    null,
  )
  polygon(
    c,
    [
      [-66, -31],
      [-66, -102],
      [-16, -151],
      [37, -102],
      [37, -31],
    ],
    chalk,
  )
  polygon(
    c,
    [
      [37, -31],
      [37, -102],
      [86, -125],
      [86, -54],
    ],
    wall,
  )
  polygon(
    c,
    [
      [-16, -154],
      [35, -175],
      [98, -119],
      [39, -95],
    ],
    roof,
  )
  for (let i = 1; i <= 7; i++)
    line(
      c,
      [
        [-11 + 6.5 * i, -151 + 6.4 * i],
        [36 + i * 6.5, -170 + i * 6.2],
      ],
      '#eb8a69',
      1.7,
    )
  rect(c, 43, -171, 17, 35, '#9c5443')
  rect(c, 39, -175, 25, 8, roof)
  line(
    c,
    [
      [-79, -94],
      [-16, -154],
      [43, -94],
    ],
    ink,
    12,
  )
  line(
    c,
    [
      [-79, -94],
      [-16, -154],
      [43, -94],
    ],
    roof,
    7,
  )
  rect(c, -32, -83, 30, 52, blue)
  dot(c, -9, -56, 2.35, chalk)
  for (const x of [-55, 10]) {
    rect(c, x, -78, 16, 22, '#9fbfc6')
    line(
      c,
      [
        [x + 8, -78],
        [x + 8, -56],
      ],
      ink,
      1.6,
    )
    line(
      c,
      [
        [x, -68],
        [x + 16, -68],
      ],
      ink,
      1.6,
    )
  }
  rect(c, -27, -121, 19, 18, blue)
  line(
    c,
    [
      [-17.5, -119],
      [-17.5, -104],
    ],
    chalk,
    2,
  )
  for (const x of [48, 67])
    polygon(
      c,
      [
        [x, -83],
        [x + 10, -88],
        [x + 10, -66],
        [x, -61],
      ],
      blue,
    )
  tree(c, 87, -24, 1.05)
  tree(c, 66, -26, 0.69)
  rect(c, -36, -32, 39, 7, wall)
}
export const icons = { warehouse, hub, house }
export function landmark(c, draw, x, y, scale) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  radial(c, 6, -40, 149, 33, ['#36260d5c', '#47391900'])
  draw(c)
  c.restore()
}
