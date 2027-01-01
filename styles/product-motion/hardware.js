import * as T from 'three'
import {
  material,
  group,
  mesh,
  cyl,
  box,
  oval,
  ring,
  profile,
  loft,
} from '../../components/geometry/parts.js'

// Five tapered bars also appear on the charging case. Local +Y faces the listener
// away from the silicone nozzle. All device parts inherit the root transform.
function emblem(p, mat, y, scale = 1) {
  const mark = group(p, [0, y, 0])
  mark.rotation.y = -0.18
  for (const [i, l] of [0.135, 0.275, 0.455, 0.246, 0.135].entries()) {
    const bar = box(mark, mat, [0.047, 0.014, l], [(i - 2) * 0.088, 0, 0], 0.007)
    bar.rotation.y = -0.19
  }
  mark.scale.setScalar(scale)
  return mark
}
function surfaceLabel(text, color = '#cde5ee') {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 256
  const g = canvas.getContext('2d')
  g.font = '650 180px Outfit'
  g.fillStyle = color
  g.letterSpacing = '14px'
  g.textAlign = 'center'
  g.fillText(text, 512, 195, 966)
  const map = new T.CanvasTexture(canvas)
  map.anisotropy = 8
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false })
}
function badge(p, word, w, h, at, rotation) {
  const b = mesh(p, new T.PlaneGeometry(w, h), surfaceLabel(word), at)
  b.rotation.set(...rotation)
  b.castShadow = false
  return b
}
function arc(p, mat, radius, tube, y, angle) {
  const a = mesh(p, new T.TorusGeometry(radius, tube, 10, 192, angle), mat, [0, y, 0])
  a.rotation.x = -Math.PI / 2
  return a
}
const TAU = 2 * Math.PI
export function earbud(parent, side, { shellColor = '#161923', accent = '#39faff', radius = 0.744 } = {}) {
  const body = group(parent),
    enamel = material(shellColor, 0.35, 0.38)
  const rubber = material('#20222b', 0.06, 0.58),
    bezel = material('#343b4d', 0.92, 0.23)
  const inset = material('#090d15', 0.39, 0.34),
    black = material('#03050a', 0.09, 0.54)
  const led = material(accent, 0.24, 0.24, { emissive: accent, emissiveIntensity: 1 })
  const ink = material('#afc3d6', 0.66, 0.29)
  const r = radius
  profile(body, enamel, [
    [0, -0.595],
    [0.22, -0.56],
    [0.38, -0.508],
    [0.53, -0.4],
    [r - 0.085, -0.27],
    [r - 0.018, -0.12],
    [r, -0.036],
    [r, 0.042],
    [r - 0.014, 0.15],
    [r - 0.044, 0.227],
    [r - 0.108, 0.301],
    [r - 0.165, 0.345],
    [0.48, 0.36],
    [0, 0.36],
  ])
  // Ear-side bulge, anodized waist and two recessed charging pads.
  oval(body, enamel, [0.49, 0.34, 0.475], [side * 0.135, -0.386, 0.063])
  const seam = ring(body, inset, r - 0.002, 0.012, [0, 0.02, 0])
  seam.rotation.x = Math.PI / 2
  const pin = material('#ffc06a', 0.93, 0.22)
  for (const x of [-1, 1]) {
    const socket = group(body, [x * 0.119 - side * 0.165, -0.426, -0.399])
    socket.rotation.x = 0.82
    cyl(socket, inset, 0.066, 0.04, [0, 0, 0])
    cyl(socket, pin, 0.045, 0.05, [0, -0.012, 0])
  }
  // A shallow dished touch control with an interrupted status arc.
  profile(body, bezel, [
    [0, 0.347],
    [0.547, 0.347],
    [0.559, 0.359],
    [0.552, 0.383],
    [0.532, 0.397],
    [0.499, 0.401],
    [0, 0.401],
  ])
  cyl(body, inset, 0.519, 0.029, [0, 0.402, 0])
  cyl(body, enamel, 0.45, 0.026, [0, 0.416, 0])
  const aperture = group(body, [0, 0, 0])
  aperture.rotation.y = Math.PI * 0.59
  const light = arc(aperture, led, 0.481, 0.012, 0.419, TAU * 0.88)
  arc(aperture, bezel, 0.439, 0.005, 0.43, TAU)
  const mark = emblem(body, ink, 0.435, 0.94)
  const mic = group(body, [0, 0.414, 0.478])
  for (let i = -2; i <= 2; i++) cyl(mic, black, 0.012, 0.008, [i * 0.032, 0.004, 0], 16)
  const port = group(body, [-0.617 * side, 0.193, 0.3])
  port.rotation.z = side * 1.15
  port.rotation.x = 0.55
  cyl(port, inset, 0.076, 0.021, [0, 0, 0])
  cyl(port, black, 0.05, 0.028, [0, 0, 0])
  // A flared silicone tip around a recessed, perforated outlet.
  const nozzle = group(body, [side * 0.154, -0.39, 0.065])
  nozzle.rotation.z = side * 0.79
  nozzle.rotation.x = -0.32
  cyl(nozzle, bezel, 0.23, 0.4, [0, -0.188, 0], 64, 0.25)
  profile(nozzle, rubber, [
    [0.161, -0.858],
    [0.243, -0.858],
    [0.273, -0.846],
    [0.307, -0.806],
    [0.371, -0.701],
    [0.413, -0.58],
    [0.426, -0.463],
    [0.402, -0.419],
    [0.316, -0.436],
    [0.17, -0.51],
    [0.16, -0.853],
  ])
  const lip = ring(nozzle, inset, 0.174, 0.015, [0, -0.848, 0])
  lip.rotation.x = Math.PI / 2
  cyl(nozzle, bezel, 0.168, 0.032, [0, -0.787, 0])
  const holes = new T.InstancedMesh(new T.CylinderGeometry(0.011, 0.011, 0.004, 8), black, 110)
  let i = 0
  for (let a = -5; a <= 5; a++)
    for (let b = -5; b <= 5; b++)
      if (a * a + b * b <= 27)
        holes.setMatrixAt(i++, new T.Matrix4().makeTranslation(a * 0.029, -0.805, b * 0.029))
  holes.count = i
  nozzle.add(holes)
  return {
    body,
    mark,
    nozzle,
    light,
    charge(level, sweep = 1) {
      light.geometry.setDrawRange(0, Math.floor(192 * sweep) * 60)
      led.emissiveIntensity = level * 1.86
      led.color.set(accent).multiplyScalar(0.06 + level * 0.5)
      ink.emissive.set(accent)
      ink.emissiveIntensity = level * 0.16
    },
  }
}

// An oval tray with two real, continuously shaded depressions. Build from
// parallel rows compressed around the rounded ends to avoid hard joins.
function wells(parent, mat, { depth = 0.995 } = {}) {
  const n = 180,
    m = 110,
    geo = new T.PlaneGeometry(1, 1, n, m)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) * 2,
      v = -pos.getY(i) * 2
    const z = 1.255 * v,
      x = u * (1.04 + 1.055 * Math.sqrt(1 - Math.pow(Math.abs(v), 3)))
    const d = Math.hypot((Math.abs(x) - 1.018) / 0.88, z / 0.965)
    const sag = d >= 1 ? 0 : Math.pow(1 - d ** 4, 2)
    pos.setXYZ(i, x, -0.015 - sag * depth, z)
  }
  geo.computeVertexNormals()
  return mesh(parent, geo, mat, [0, 0, 0])
}
export function chargingCase(parent, { shellColor = '#161923', accent = '#39faff', brand = 'PULSE' } = {}) {
  const body = group(parent),
    paint = material(shellColor, 0.36, 0.39),
    inside = material('#171b24', 0.22, 0.46)
  const trim = material('#3e4558', 0.86, 0.28),
    slot = material('#040710', 0.19, 0.58)
  const lit = material(accent, 0.25, 0.29, { emissive: accent })
  // Loft the outside and return around the rim. Remove the top cap for the tray.
  function tub(p, rows, mat) {
    const shell = loft(p, mat, rows, [0, 0, 0], 24)
    const g = shell.geometry,
      idx = g.index.array,
      count = 4 * 25
    const sideCount = (rows.length - 1) * count * 6
    const keep = Array.from(idx.slice(0, sideCount))
    for (let i = sideCount; i < idx.length; i += 6) keep.push(...idx.slice(i, i + 3))
    g.setIndex(keep)
    g.computeVertexNormals()
    return shell
  }
  tub(
    body,
    [
      [-1.205, 2.46, 1.17, 0.56],
      [-1.196, 2.94, 1.56, 0.74],
      [-1.156, 3.35, 1.92, 0.905],
      [-1.07, 3.69, 2.2, 0.99],
      [-0.927, 3.99, 2.42, 1.055],
      [-0.74, 4.23, 2.57, 1.12],
      [-0.52, 4.36, 2.68, 1.16],
      [-0.27, 4.402, 2.71, 1.175],
      [-0.078, 4.405, 2.71, 1.18],
      [-0.028, 4.393, 2.694, 1.17],
      [-0.003, 4.35, 2.669, 1.15],
      [0, 4.16, 2.44, 1.06],
      [-0.12, 3.86, 2.12, 0.95],
    ],
    paint,
  )
  wells(body, inside)
  const lid = group(body, [0, 0.02, -1.265]),
    top = group(lid, [0, 0.014, 1.265])
  top.rotation.x = Math.PI
  tub(
    top,
    [
      [-0.86, 2.02, 1.07, 0.5],
      [-0.847, 2.93, 1.72, 0.8],
      [-0.797, 3.48, 2.058, 0.97],
      [-0.716, 3.844, 2.312, 1.039],
      [-0.59, 4.15, 2.54, 1.12],
      [-0.411, 4.343, 2.667, 1.17],
      [-0.206, 4.395, 2.709, 1.18],
      [-0.071, 4.401, 2.71, 1.18],
      [-0.032, 4.39, 2.7, 1.17],
      [-0.009, 4.34, 2.67, 1.16],
      [0, 4.13, 2.43, 1.04],
      [-0.1, 3.82, 2.19, 0.91],
    ],
    paint,
  )
  wells(top, inside.clone(), { depth: 0.52 })
  emblem(top, trim, -0.867, 1.55)
  const hinge = cyl(body, trim, 0.111, 2.05, [0, 0, -1.249])
  hinge.rotation.z = Math.PI / 2
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) cyl(body, trim, 0.051, 0.012, [x * 1.622, 0.004, 0.67 * z])
  }
  badge(body, brand, 1.19, 0.31, [0, -0.35, 1.362], [0.073, 0, 0])
  const socket = box(body, slot, [0.36, 0.078, 0.062], [0, -0.666, 1.302], 0.036)
  socket.rotation.x = 0.31
  const light = box(body, lit, [0.26, 0.024, 0.027], [0, -0.662, 1.333], 0.012)
  return {
    body,
    lid,
    light,
    pose(open, charge) {
      lid.rotation.x = -open * Math.PI * 0.579
      lit.emissiveIntensity = charge * 2.6
      lit.color.set(accent).multiplyScalar(charge)
    },
  }
}
