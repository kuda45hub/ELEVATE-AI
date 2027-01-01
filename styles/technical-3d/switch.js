import * as T from 'three'
import { material, mesh, group, box, cyl, loft } from '../../components/geometry/parts.js'
import { spring, leaf } from '../../components/geometry/mechanism.js'
import { smooth, clamp } from '../../components/motion.js'

export function makeSwitch(
  scene,
  { capColor = '#00bcd6', stemColor = '#27efff', legend = 'G', turns = 7 } = {},
) {
  const root = group(scene),
    base = group(root),
    lid = group(root),
    plunger = group(root),
    cap = group(root)
  const shell = material('#394659', 0.39, 0.32),
    graphite = material('#131b27', 0.38, 0.29)
  const cutShell = material('#465566', 0.34, 0.28),
    cutDark = material('#1b2532', 0.3, 0.33)
  const chrome = material('#c8d4e3', 0.94, 0.21),
    brass = material('#ffab42', 0.89, 0.245)
  const copper = material('#dc7632', 0.78, 0.245),
    gold = material('#ffb545', 0.85, 0.2)
  const teal = material(stemColor, 0.28, 0.23),
    capPaint = material(capColor, 0.13, 0.43)
  const cutaway = group(base)
  // Bottom chassis, center guide, terminal pins, latch tabs and injection ribs.
  box(base, graphite, [3.7, 0.36, 3.22], [0, -1.18, 0], 0.115)
  box(base, shell, [3.85, 0.105, 3.35], [0, -1.046, 0], 0.042)
  cyl(base, graphite, 0.46, 0.82, [0, -1.75, 0], 48, 0.4)
  cyl(base, shell, 0.405, 0.09, [0, -2.12, 0])
  cyl(base, shell, 0.28, 0.68, [0, -0.66, 0])
  cyl(base, chrome, 0.54, 0.055, [0, -0.963, 0])
  for (const side of [-1, 1]) {
    const x = side * 1.68
    box(base, shell, [0.33, 1.66, 3.05], [x, -0.17, 0], 0.075)
    box(base, graphite, [0.08, 1.1, 2.3], [x + side * 0.18, -0.24, 0], 0.03)
    for (let k = -1; k <= 1; k++)
      box(base, shell, [0.1, 0.89, 0.12], [x + side * 0.224, -0.31, k * 0.69], 0.025)
    for (const z of [-1.4, 1.4]) {
      box(base, shell, [0.4, 1.94, 0.34], [x, -0.06, z], 0.05)
      cyl(base, chrome, 0.095, 0.1, [x, 0.927, z])
    }
    box(base, graphite, [0.33, 1.25, 0.28], [x * 0.75, -0.25, -1.19], 0.034)
    box(base, copper, [0.21, 0.88, 0.145], [side * 1.1, -1.79, 0.34], 0.022)
    box(base, brass, [0.172, 0.24, 0.13], [side * 1.1, -2.29, 0.34], 0.025)
    box(base, shell, [0.43, 0.19, 0.5], [side * 1.1, -1.37, 0.34], 0.046)
    box(cutaway, cutDark, [0.65, 0.84, 0.19], [side * 1.08, -0.11, 1.64], 0.044)
    box(cutaway, cutShell, [0.5, 0.33, 0.11], [side * 1.08, -0.22, 1.76], 0.04)
    box(cutaway, cutDark, [0.26, 0.12, 0.07], [side * 1.08, -0.21, 1.82], 0.022)
  }
  box(base, graphite, [3.28, 1.65, 0.21], [0, -0.165, -1.48], 0.074)
  box(cutaway, cutShell, [3.42, 1.68, 0.2], [0, -0.18, 1.48], 0.065)
  for (let i = -2; i < 3; i++) box(cutaway, cutDark, [0.075, 0.4, 0.042], [i * 0.16, -0.32, 1.59], 0.014)
  box(cutaway, cutDark, [1.18, 0.24, 0.15], [0, 0.202, 1.55], 0.04)
  box(cutaway, teal.clone(), [0.85, 0.038, 0.038], [0, 0.2, 1.64], 0.014)
  // A split rectangular bearing plate with an actual opening.
  for (const s of [-1, 1]) {
    box(lid, cutShell, [0.89, 0.44, 3.22], [s * 1.41, 0.89, 0], 0.08)
    box(lid, cutShell, [2, 0.44, 0.714], [0, 0.89, 1.25 * s], 0.064)
    box(lid, cutDark, [3.77, 0.086, 0.16], [0, 0.682, 1.57 * s], 0.026)
    box(lid, cutDark, [0.52, 0.146, 2.42], [s * 1.37, 1.115, 0], 0.056)
    for (let j = 0; j < 5; j++) box(lid, cutShell, [0.35, 0.04, 0.09], [s * 1.37, 1.19, 0.3 * j - 0.6], 0.016)
    for (const z of [1.28, -1.28]) cyl(lid, cutDark, 0.115, 0.046, [s * 1.54, 1.117, z])
    box(lid, cutDark, [0.58, 0.86, 0.17], [1.08 * s, 0.42, 1.594], 0.04)
  }
  // Stem feet, stop collar and cross-shaped shaft.
  box(plunger, teal, [1.7, 0.43, 1.45], [0, 0.745, 0], 0.08)
  for (const s of [-1, 1]) {
    box(plunger, teal, [0.33, 0.55, 1.62], [s * 0.735, 0.715, 0], 0.045)
    box(plunger, teal, [0.12, 0.51, 1.28], [s * 0.886, 0.71, 0], 0.03)
  }
  cyl(plunger, teal, 0.625, 0.18, [0, 1, 0])
  box(plunger, teal, [0.35, 1.2, 1.15], [0, 1.62, 0], 0.039)
  box(plunger, teal, [1.15, 1.19, 0.35], [0, 1.621, 0], 0.039)
  box(plunger, teal, [0.48, 0.26, 0.39], [0.962, 0.536, 0.34], 0.048)
  const coil = spring(root, brass, { turns })
  // The contact gap, pad height and lever travel share one definition.
  const gap = 0.415,
    tip = [1.12, 0.34],
    upper = 0.22,
    lower = upper - gap - 0.21
  const arm = leaf(base, copper, [tip[0], upper, -0.96])
  box(base, copper, [0.28, 1.2, 0.095], [tip[0], -0.375, -0.96], 0.025)
  box(base, brass, [0.33, 1 + lower - 0.03, 0.22], [tip[0], (-1 + lower - 0.03) / 2, tip[1]], 0.035)
  box(base, copper, [0.35, 0.076, 0.46], [tip[0], lower, tip[1]], 0.019)
  const moving = cyl(base, gold, 0.135, 0.08, [tip[0], upper - 0.067, tip[1]])
  const fixed = cyl(base, gold, 0.135, 0.082, [tip[0], lower + 0.062, tip[1]])
  const pad = group(base, [tip[0], lower + 0.103, tip[1]])
  box(base, copper, [2.26, 0.069, 0.24], [0, -0.951, -0.96], 0.013)
  box(base, copper, [0.23, 0.07, 1.36], [-1.1, -0.954, -0.34], 0.014)
  box(base, shell, [0.2, 1.54, 0.54], [-1.48, -0.22, -0.51], 0.035)
  // Tapered injection-molded key. The top rounds over to a shallow central dish.
  loft(cap, capPaint, [
    [1.97, 4.09, 3.89, 0.315],
    [1.99, 4.19, 3.99, 0.33],
    [2.038, 4.23, 4.03, 0.336],
    [2.108, 4.22, 4.02, 0.34],
    [2.96, 3.71, 3.51, 0.35],
    [3.06, 3.62, 3.42, 0.36],
    [3.13, 3.5, 3.3, 0.36],
    [3.166, 3.35, 3.15, 0.37],
    [3.17, 3.23, 3.03, 0.38],
    [3.15, 2.94, 2.74, 0.42],
    [3.116, 2.36, 2.16, 0.57],
    [3.089, 1.72, 1.62, 0.6],
    [3.08, 1.39, 1.39, 0.61],
  ])
  const label = document.createElement('canvas')
  label.width = label.height = 512
  const g = label.getContext('2d')
  g.font = '600 428px DM'
  g.textAlign = 'center'
  g.fillStyle = '#072c40'
  g.fillText(legend, 256, 403, 465)
  const map = new T.CanvasTexture(label)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const glyph = mesh(
    cap,
    new T.PlaneGeometry(1.48, 1.48),
    new T.MeshBasicMaterial({ map, transparent: true, toneMapped: false }),
    [0, 3.093, 0],
  )
  glyph.rotation.x = -Math.PI / 2
  glyph.castShadow = false
  const glow = new T.PointLight(0xff9d26, 0, 2.15, 1.5)
  pad.add(glow)
  glow.position.z = 0.29
  const coverMats = new Map()
  for (const part of [cutaway, lid])
    part.traverse((o) => {
      if (o.material) coverMats.set(o.material, part)
    })
  return {
    root,
    base,
    cap,
    lid,
    plunger,
    coil,
    pad,
    moving,
    fixed,
    pose({ spread = 0, press = 0, cut = 0 }) {
      // One degree of freedom. Free play comes before the contact leaf flexes.
      const clear = 0.406 - (upper + 0.0275),
        stroke = (gap + clear) * clamp(press)
      const flex = clamp((stroke - clear) / gap) * gap
      const signal = smooth(clamp((flex / gap - 0.999) * 1000))
      cap.position.y = 3.59 * spread - stroke
      lid.position.y = 2.98 * spread
      plunger.position.y = 0.27 * spread - stroke
      base.position.y = -3.29 * spread
      coil.object.position.y = -0.93 - 0.83 * spread
      coil.length(1.46 + 0.18 * spread - stroke)
      arm.deflect(flex)
      moving.position.y = upper - 0.067 - flex
      glow.intensity = signal * 1.6
      gold.emissive.setHex(0xff8d03)
      gold.emissiveIntensity = signal * 2.5
      copper.emissive.setHex(0xfd6c07)
      copper.emissiveIntensity = signal * 0.58
      const fadeOf = (part) => (part === lid ? cut : Math.max(cut, smooth(clamp((spread - 0.27) / 0.56))))
      for (const part of [lid, cutaway]) {
        const cut = fadeOf(part)
        part.visible = cut < 0.999
        part.traverse((o) => {
          if (o.isMesh) o.castShadow = cut < 0.25
        })
      }
      for (const [m, part] of coverMats) {
        const cut = fadeOf(part)
        const fade = cut > 0.001
        if (m.transparent !== fade) {
          m.transparent = fade
          m.needsUpdate = true
        }
        m.opacity = 1 - cut
        m.depthWrite = !fade
      }
      return { stroke, signal }
    },
  }
}
