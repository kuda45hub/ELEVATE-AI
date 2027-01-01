// Procedural turbofan model — geometry and materials only.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { material, group } from '../../components/geometry/parts.js'
import { mix, smooth } from '../../components/motion.js'

export const TAU = Math.PI * 2
export const RAD = Math.PI / 180
export const PHI0 = 15 * RAD
export const PHI1 = 247 * RAD

const V2 = (x, y) => new T.Vector2(x, y)

function add(parent, geo, mat, opts = {}) {
  const m = new T.Mesh(geo, mat)
  m.castShadow = opts.castShadow ?? true
  m.receiveShadow = opts.receiveShadow ?? false
  parent.add(m)
  return m
}

export function latheGeo(pts, seg = 96, phi0 = 0, phi1 = TAU) {
  const g = new T.LatheGeometry(
    pts.map(([r, x]) => V2(Math.max(r, 0.0001), x)),
    seg,
    phi0,
    phi1 - phi0,
  )
  g.rotateZ(-Math.PI / 2)
  return g
}

function profile(stations) {
  const s = [...stations].sort((a, b) => a.x - b.x)
  return [
    ...s.map((v) => [v.ro, v.x]),
    ...s.slice().reverse().map((v) => [v.ri, v.x]),
    [s[0].ro, s[0].x],
  ]
}

function addCap(parent, stations, mat, phi) {
  const s = [...stations].sort((a, b) => a.x - b.x)
  const shape = new T.Shape()
  const loop = [...s.map((v) => [v.x, v.ro]), ...s.slice().reverse().map((v) => [v.x, v.ri])]
  loop.forEach(([x, r], i) => (i ? shape.lineTo(x, r) : shape.moveTo(x, r)))
  shape.closePath()
  const g = new T.ShapeGeometry(shape)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), r = p.getY(i)
    p.setXYZ(i, x, -r * Math.sin(phi), r * Math.cos(phi))
  }
  g.computeVertexNormals()
  return add(parent, g, mat, { castShadow: false })
}

/** Revolved closed-section shell. Partial sectors get machined cut faces. */
export function shell(parent, stations, mat, { phi0 = PHI0, phi1 = PHI1, seg = 112, capMat = null, shadow = true } = {}) {
  const g = latheGeo(profile(stations), seg, phi0, phi1)
  const m = add(parent, g, mat, { castShadow: shadow })
  const full = phi1 - phi0 >= TAU - 1e-4
  if (!full && capMat) {
    addCap(parent, stations, capMat, phi0)
    addCap(parent, stations, capMat, phi1)
  }
  return m
}

export function band(parent, mat, x, r0, r1, width, seg = 80, phi0 = 0, phi1 = TAU, capMat = null) {
  return shell(
    parent,
    [
      { x: x - width / 2, ro: r1, ri: r0 },
      { x: x + width / 2, ro: r1, ri: r0 },
    ],
    mat,
    { phi0, phi1, seg, capMat, shadow: false },
  )
}

export function torusX(parent, mat, R, tube, x, radial = 12, tubular = 96) {
  const g = new T.TorusGeometry(R, tube, radial, tubular)
  g.rotateY(Math.PI / 2)
  const mesh = add(parent, g, mat, { castShadow: false })
  mesh.position.x = x
  return mesh
}

export function xCylGeo(r, len, seg = 48, rFront = r) {
  const g = new T.CylinderGeometry(rFront, r, len, seg)
  g.rotateZ(-Math.PI / 2)
  return g
}

function bladeGeo(o) {
  const {
    hubR, tipR, chordRoot, chordTip, thickRoot = 0.045, thickTip = 0.028,
    twistRoot, twistTip, sweep = 0, camber = 0.035, axialSweep = 0, sweptTip = false, ns = 7, nc = 3,
  } = o
  const W = nc + 1, N = (ns + 1) * W
  const pos = new Float32Array(N * 2 * 3)
  const idx = []
  for (let side = 0; side < 2; side++) {
    const sgn = side ? -1 : 1, base = side * N
    for (let i = 0; i <= ns; i++) {
      const u = i / ns, e = smooth(u)
      const r = mix(hubR, tipR, u)
      const beta = mix(twistRoot, twistTip, e)
      const chord = mix(chordRoot, chordTip, e)
      const thick = mix(thickRoot, thickTip, u)
      const cb = Math.cos(beta), sb = Math.sin(beta)
      for (let j = 0; j <= nc; j++) {
        const v = -0.5 + j / nc
        const d = v * chord
        const cam = camber * chord * (1 - 4 * v * v)
        const tn = sgn * 0.5 * thick * (1 - 0.84 * 4 * v * v)
        const off = cam + tn
        const x = axialSweep * e + d * cb + off * sb
        const z = sweep * (sweptTip ? u*u : e) + d * sb - off * cb
        const p = (base + i * W + j) * 3
        pos[p] = x; pos[p + 1] = r; pos[p + 2] = z
      }
    }
    for (let i = 0; i < ns; i++)
      for (let j = 0; j < nc; j++) {
        const a = base + i * W + j, b = a + W, c = b + 1, d = a + 1
        if (side) idx.push(a, d, b, b, d, c)
        else idx.push(a, b, d, b, c, d)
      }
  }
  const rim = (p, q) => idx.push(p, p + N, q + N, p, q + N, q)
  for (let j = 0; j < nc; j++) { rim(j + 1, j); rim(ns * W + j, ns * W + j + 1) }
  for (let i = 0; i < ns; i++) { rim(i * W, (i + 1) * W); rim((i + 1) * W + nc, i * W + nc) }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function rowGeo(count, base, phase = 0) {
  const gs = []
  for (let k = 0; k < count; k++) {
    const g = bladeGeo(base)
    g.rotateX(phase + (k * TAU) / count)
    gs.push(g)
  }
  return mergeGeometries(gs, false)
}

function mergeRows(rows) {
  const parts = rows.map(({ count, x, ...base }) => {
    const g = rowGeo(count, base)
    g.translate(x, 0, 0)
    return g
  })
  return mergeGeometries(parts, false)
}

function spinnerTexture() {
  const cv = document.createElement('canvas')
  cv.width = 512; cv.height = 1024
  const g = cv.getContext('2d')
  const bg = g.createLinearGradient(0, 0, 512, 0)
  bg.addColorStop(0, '#0b121c'); bg.addColorStop(0.45, '#1e2c3e'); bg.addColorStop(1, '#0b121c')
  g.fillStyle = bg; g.fillRect(0, 0, 512, 1024)
  g.lineCap = 'round'
  const stripes = [
    { c: '#e5f7ff', w: 34, a: 0.96 },
    { c: '#43d7f2', w: 13, a: 0.9 },
  ]
  stripes.forEach(({ c, w, a }) => {
    g.strokeStyle = c; g.globalAlpha = a; g.lineWidth = w
    for (let k = -1; k <= 1; k++) {
      g.beginPath()
      g.moveTo(-40 + k * 512, 1090)
      g.bezierCurveTo(180 + k * 512, 850, 70 + k * 512, 520, 330 + k * 512, 180)
      g.stroke()
    }
  })
  g.globalAlpha = 1
  const tex = new T.CanvasTexture(cv)
  tex.wrapS = T.RepeatWrapping
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

export function makeEngine(assembly) {
  const mats = {}
  mats.nacFull = new T.MeshPhysicalMaterial({
    color: '#182331', metalness: 0.74, roughness: 0.27, clearcoat: 0.55, clearcoatRoughness: 0.22,
    side: T.DoubleSide,
  })
  mats.nacCut = new T.MeshPhysicalMaterial({
    color: '#1b2736', metalness: 0.72, roughness: 0.3, clearcoat: 0.4, clearcoatRoughness: 0.26,
    side: T.DoubleSide,
  })
  mats.nacTrim = material('#39d9f1', 0.45, 0.26, { emissive: '#1fcfe9', emissiveIntensity: 0.9, side: T.DoubleSide })
  mats.nacDark = material('#0f1722', 0.65, 0.32, { side: T.DoubleSide })
  mats.casing = material('#2b394b', 0.8, 0.29, { side: T.DoubleSide })
  mats.casingDark = material('#1a2534', 0.72, 0.34, { side: T.DoubleSide })
  mats.cut = new T.MeshStandardMaterial({
    color: '#8fe0f3', emissive: '#20a8c8', emissiveIntensity: 0.5, metalness: 0.5, roughness: 0.3,
    side: T.DoubleSide,
  })
  mats.blade = material('#b5c4d6', 0.89, 0.33, { side: T.DoubleSide })
  mats.bladeBright = material('#d8e2ee', 0.91, 0.30, { side: T.DoubleSide })
  mats.bladeDark = material('#627389', 0.92, 0.25, { side: T.DoubleSide })
  mats.disc = material('#3f4f63', 0.9, 0.26)
  mats.hub = material('#8293a8', 0.94, 0.21)
  mats.ti = material('#c5d2e1', 0.86, 0.31, { side: T.DoubleSide })
  mats.spinner = new T.MeshStandardMaterial({ map: spinnerTexture(), metalness: 0.58, roughness: 0.25, side: T.DoubleSide })
  mats.spinner.emissiveMap = mats.spinner.map
  mats.spinner.emissive.set('#c4f2ff')
  mats.spinner.emissiveIntensity = 0.64
  mats.liner = material('#8b6b56', 0.9, 0.3, { side: T.DoubleSide })
  mats.linerDark = material('#3c3030', 0.82, 0.34, { side: T.DoubleSide })
  mats.injector = material('#d3ddea', 0.96, 0.2)
  mats.brass = material('#e1ad5b', 0.92, 0.22)
  mats.hpt = material('#d79c61', 0.92, 0.25, { side: T.DoubleSide, emissive: '#ff5a12', emissiveIntensity: 0 })
  mats.lpt = material('#b6a18d', 0.92, 0.26, { side: T.DoubleSide, emissive: '#ff6518', emissiveIntensity: 0 })
  mats.nozzle = material('#5a6878', 0.92, 0.29, { side: T.DoubleSide })
  mats.nozzleHot = material('#916a55', 0.9, 0.3, { side: T.DoubleSide, emissive: '#ff5a18', emissiveIntensity: 0 })
  mats.shaftLP = material('#dce7f4', 0.98, 0.16)
  mats.shaftHP = material('#71849a', 0.92, 0.24)
  // ---------- outer nacelle ----------
  const nacStations = [
    { x: 6.07, ro: 2.86, ri: 2.80 }, { x: 6.035, ro: 2.928, ri: 2.732 }, { x: 5.96, ro: 2.982, ri: 2.685 },
    { x: 5.83, ro: 3.011, ri: 2.68 }, { x: 5.55, ro: 3.03, ri: 2.744 }, { x: 5.24, ro: 3.036, ri: 2.84 },
    { x: 4.86, ro: 3.03, ri: 2.88 }, { x: 4.35, ro: 3.02, ri: 2.9 }, { x: 3.5, ro: 2.96, ri: 2.85 },
    { x: 2.5, ro: 2.86, ri: 2.75 }, { x: 1.5, ro: 2.74, ri: 2.63 }, { x: 0.3, ro: 2.6, ri: 2.49 },
    { x: -1.0, ro: 2.45, ri: 2.34 }, { x: -2.2, ro: 2.32, ri: 2.21 }, { x: -3.3, ro: 2.2, ri: 2.09 },
    { x: -4.14, ro: 2.115, ri: 2.01 }, { x: -4.42, ro: 2.06, ri: 1.98 },
  ]
  const nacFull = group(assembly)
  shell(nacFull, nacStations, mats.nacFull, { phi0: 0, phi1: TAU, seg: 144 })
  const trimFront = torusX(nacFull, mats.nacTrim, 3.015, 0.028, 4.5, 10, 128)
  const trimMid = torusX(nacFull, mats.nacDark, 2.755, 0.032, 1.42, 10, 128)
  const trimRear = torusX(nacFull, mats.nacDark, 2.135, 0.032, -3.72, 10, 128)
  const lip = [[3.037,5.42],[3.04,5.56],[3.02,5.84],[2.994,5.966],[2.946,6.038],[2.892,6.07],
    [2.83,6.083],[2.773,6.07],[2.717,6.037],[2.67,5.96],[2.667,5.83],[2.702,5.62],[2.771,5.42]]
  add(nacFull, latheGeo(lip, 144), mats.ti, {castShadow:false})
  mats.nacTrimLite = material('#7edff1', 0.6, 0.25, { emissive: '#1fcfe9', emissiveIntensity: 0.45 })
  torusX(nacFull, mats.nacTrimLite, 2.139, 0.018, -3.95, 8, 128)

  // ---------- cutaway nacelle ----------
  const nacCut = group(assembly)
  mats.nacCutOwn = mats.nacCut
  mats.nacCutCap = mats.cut.clone()
  shell(nacCut, nacStations, mats.nacCutOwn, { seg: 124, capMat: mats.nacCutCap })
  add(nacCut, latheGeo(lip, 124, PHI0, PHI1), mats.ti, {castShadow:false})
  // subtle raised bands only on the kept shell
  band(nacCut, mats.casingDark, 1.42, 2.7, 2.78, 0.07, 112, PHI0, PHI1, mats.cut)
  band(nacCut, mats.casingDark, -3.12, 2.165, 2.245, 0.07, 112, PHI0, PHI1, mats.cut)
  band(nacCut, mats.nacTrimLite, 4.52, 2.995, 3.04, 0.065, 112, PHI0, PHI1, mats.cut)

  // ---------- fan module ----------
  const fanMod = group(assembly)
  const fanRotor = group(fanMod)
  const fanStages = []
  mats.fan = material('#829ab5',.82,.34,{side:T.DoubleSide})
  const fanBlades = add(fanRotor, mergeRows([{
    count: 18, x: 4.9, hubR: 0.72, tipR: 2.504, chordRoot: 0.62, chordTip: 1.23,
    thickRoot: 0.085, thickTip: 0.036, twistRoot: 0.64, twistTip: 0.965, sweep: 0.52, sweptTip: true,
    camber: 0.095, axialSweep: 0.08, ns: 21, nc: 10,
  }]), mats.fan, { castShadow: true, receiveShadow: false })
  fanStages.push(fanBlades)
  const spinnerPts = [
    [0.78, 4.93], [0.802, 5.02], [0.775, 5.16], [0.71, 5.31], [0.61, 5.45],
    [0.46, 5.57], [0.28, 5.665], [0.11, 5.715], [0.004, 5.725],
  ]
  add(fanRotor, latheGeo(spinnerPts, 88), mats.spinner, { castShadow: true })
  shell(fanRotor, [
    { x: 4.24, ro: 0.68, ri: 0.04 }, { x: 4.5, ro: 0.71, ri: 0.04 },
    { x: 4.8, ro: 0.755, ri: 0.04 }, { x: 4.98, ro: 0.8, ri: 0.04 }, { x: 5.03, ro: 0.79, ri: 0.04 },
  ], mats.disc, { phi0: 0, phi1: TAU, seg: 64 })
  torusX(fanRotor, mats.nacTrim, 0.812, 0.02, 5.045, 8, 72)
  // fan case / shroud (cut downstream modules)
  shell(fanMod, [
    { x: 4.2, ro: 2.79, ri: 2.69 }, { x: 4.62, ro: 2.84, ri: 2.7 },
    { x: 5.05, ro: 2.84, ri: 2.71 }, { x: 5.16, ro: 2.8, ri: 2.69 },
  ], mats.casing, { capMat: mats.cut, seg: 100 })

  // ---------- compressor module ----------
  const compMod = group(assembly)
  const compLP = group(compMod)   // booster, driven by LP spool
  const compHP = group(compMod)   // high-pressure compressor, HP spool
  const compStatic = group(compMod)
  const compStages = [
    { x: 3.62, hub: 0.66, tip: 1.31, n: 24, boost: true },
    { x: 3.18, hub: 0.7, tip: 1.28, n: 26, boost: true },
    { x: 2.74, hub: 0.74, tip: 1.24, n: 28, boost: true },
    { x: 2.2, hub: 0.77, tip: 1.18, n: 28 },
    { x: 1.77, hub: 0.8, tip: 1.11, n: 30 },
    { x: 1.34, hub: 0.83, tip: 1.04, n: 32 },
    { x: 0.92, hub: 0.86, tip: 0.99, n: 34 },
    { x: 0.52, hub: 0.89, tip: 0.95, n: 34 },
  ]
  const boostRows = [], hpRows = []
  for (const st of compStages) {
    const chord = mix(0.3, 0.2, clamp01((3.62 - st.x) / 3.1))
    ;(st.boost ? boostRows : hpRows).push({
      count: st.n, x: st.x, hubR: st.hub, tipR: st.tip, chordRoot: chord * 1.06, chordTip: chord * 0.95,
      thickRoot: 0.052, thickTip: 0.028, twistRoot: 0.94, twistTip: 0.4, sweep: 0.055, camber: 0.035, ns: 5, nc: 2,
    })
  }
  add(compLP, mergeRows(boostRows), mats.blade, {})
  add(compHP, mergeRows(hpRows), mats.bladeBright, {})
  for (const st of compStages) {
    const target = st.boost ? compLP : compHP
    shell(target, [
      { x: st.x - 0.075, ro: st.hub + 0.012, ri: 0.04 },
      { x: st.x + 0.075, ro: st.hub + 0.012, ri: 0.04 },
    ], mats.disc, { phi0: 0, phi1: TAU, seg: 40 })
  }
  // stationary stator rows between rotor stages
  const statorRows = []
  for (let i = 0; i < compStages.length - 1; i++) {
    const a = compStages[i], b = compStages[i + 1]
    const x = mix(a.x, b.x, 0.48)
    const hub = mix(a.hub, b.hub, 0.48), tip = mix(a.tip, b.tip, 0.48)
    statorRows.push({
      count: Math.round((a.n + b.n) / 2) + 2, x, hubR: hub + 0.025, tipR: tip + 0.025,
      chordRoot: 0.2, chordTip: 0.18, thickRoot: 0.052, thickTip: 0.034,
      twistRoot: 0.72, twistTip: 0.34, sweep: -0.045, camber: 0.03, ns: 4, nc: 2,
    })
  }
  add(compStatic, mergeRows(statorRows), mats.bladeDark, {})
  // tip shroud hoops
  const hoopXs = [3.95, ...compStages.slice(0, -1).map((a, i) => mix(a.x, compStages[i + 1].x, 0.48)), 0.24]
  hoopXs.forEach((x, i) => {
    let rad
    if (i === 0) rad = 1.34
    else if (i === hoopXs.length - 1) rad = 0.985
    else {
      const a = compStages[i - 1], b = compStages[i]
      rad = mix(a.tip, b.tip, 0.48) + 0.045
    }
    shell(compMod, [
      { x: x - 0.045, ro: rad + 0.075, ri: rad },
      { x: x + 0.045, ro: rad + 0.075, ri: rad },
    ], mats.casingDark, { phi0: 0, phi1: TAU, seg: 72 })
  })
  shell(compMod, [
    { x: 0.02, ro: 1.66, ri: 1.55 }, { x: 1.2, ro: 1.64, ri: 1.53 },
    { x: 2.6, ro: 1.6, ri: 1.49 }, { x: 3.96, ro: 1.54, ri: 1.43 },
  ], mats.casing, { capMat: mats.cut, seg: 108 })
  torusX(compMod, mats.ti, 1.555, 0.045, 3.97, 10, 96)

  // ---------- combustor module ----------
  const combMod = group(assembly)
  mats.liner.emissive.set('#ff5512')
  mats.liner.emissiveIntensity = 0
  shell(combMod, [
    { x: -2.44, ro: 1.73, ri: 1.61 }, { x: -1.22, ro: 1.75, ri: 1.63 }, { x: -0.05, ro: 1.73, ri: 1.61 },
  ], mats.casing, { capMat: mats.cut, seg: 108 })
  // flame tube: outer and inner liners, plus the front dome
  shell(combMod, [
    { x: -2.2, ro: 1.2, ri: 1.145 }, { x: -1.72, ro: 1.27, ri: 1.215 }, { x: -1.22, ro: 1.3, ri: 1.245 },
    { x: -0.72, ro: 1.26, ri: 1.205 }, { x: -0.39, ro: 1.15, ri: 1.095 },
  ], mats.liner, { capMat: mats.cut, seg: 96 })
  shell(combMod, [
    { x: -2.1, ro: 0.58, ri: 0.535 }, { x: -1.7, ro: 0.62, ri: 0.575 }, { x: -1.22, ro: 0.62, ri: 0.575 },
    { x: -0.72, ro: 0.59, ri: 0.545 }, { x: -0.41, ro: 0.55, ri: 0.505 },
  ], mats.liner, { capMat: mats.cut, seg: 96 })
  shell(combMod, [
    { x: -0.42, ro: 1.16, ri: 0.55 }, { x: -0.33, ro: 1.12, ri: 0.55 },
  ], mats.liner, { capMat: mats.cut, seg: 96 })
  shell(combMod, [
    { x: -2.32, ro: 1.45, ri: 1.38 }, { x: -2.2, ro: 1.43, ri: 1.36 },
  ], mats.linerDark, { capMat: mats.cut, seg: 96 })
  // fuel injectors — merged into two meshes
  const injBody = [], injTip = []
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU + 0.13, r = 0.86
    const y = r * Math.cos(a), z = r * Math.sin(a)
    const gb = xCylGeo(0.042, 0.5, 16), gt = xCylGeo(0.062, 0.15, 16)
    gb.translate(-0.26, y, z); gt.translate(-0.565, y, z)
    injBody.push(gb); injTip.push(gt)
  }
  add(combMod, mergeGeometries(injBody, false), mats.injector, { castShadow: false })
  add(combMod, mergeGeometries(injTip, false), mats.brass, { castShadow: false })
  // Each jet originates at one brass injector. Noise is advected aft in
  // local coordinates, independent of camera motion and preview frame rate.
  const flameJets = []
  for (let k=0; k<12; k++) {
    const a=k/12*TAU+.13
    const g=new T.PlaneGeometry(1.85, .87)
    g.setAttribute('jet',new T.Float32BufferAttribute([k,k,k,k],1))
    g.translate(-1.54, .86*Math.cos(a), .86*Math.sin(a))
    flameJets.push(g)
  }
  const gas = new T.ShaderMaterial({
    uniforms:{clock:{value:0},power:{value:0}},
    side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`
      attribute float jet;
      varying vec2 v;
      varying float id;
      void main(){
        id=jet;
        v=vec2(1.-uv.x,2.*uv.y-1.);
        vec3 origin=position-vec3(0.,v.y*.435,0.);
        vec4 p=modelViewMatrix*vec4(origin,1.);
        vec3 dir=mat3(modelViewMatrix)*vec3(1.,0.,0.);
        p.xy+=normalize(vec2(-dir.y,dir.x))*v.y*.435;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform float clock, power;
      varying vec2 v;
      varying float id;
      float hash(vec2 p){
        vec3 q=fract(vec3(p.x,p.y,p.x)*vec3(.1031,.102,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float noise(vec2 p){
        vec2 u=fract(p),i=floor(p);
        u=u*u*(3.-2.*u);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);
      }
      void main(){
        float x=v.x, y=v.y;
        vec2 p=vec2(x*6.-clock*8.,id*27.+y*3.);
        float n=noise(p)*.6+noise(p*2.2)*.27+noise(p*4.9)*.13;
        float jitter=(noise(vec2(17.*id,x*5.-clock*6.))-.5)*.41;
        float w=.15+.72*smoothstep(0.,.32,x)-.34*smoothstep(.4,1.,x);
        float f=1.-abs(y+jitter*x)/w+(n-.51)*(.75+x*.86)-.85*x*x;
        float alpha=smoothstep(-.33,.44,f)*smoothstep(0.,.05,x)*(1.-smoothstep(.73,1.,x));
        float hot=clamp(f*(.95-.26*x),0.,1.);
        vec3 col=mix(vec3(1.72,.043,.001),vec3(3.4,.57,.018),smoothstep(.0,.54,hot));
        col=mix(col,vec3(5.,2.35,.46),smoothstep(.44,1.,hot));
        gl_FragColor=vec4(col,alpha*power);
      }`,
  })
  gas.forceSinglePass=true
  const fire=add(combMod,mergeGeometries(flameJets,false),gas,{castShadow:false})
  fire.renderOrder=4
  const burnLight = new T.PointLight(0xff6b1c, 0, 7.5, 2)
  burnLight.position.set(-1.2, 0.9, 1.5)
  combMod.add(burnLight)
  const burnLight2 = new T.PointLight(0xffa23c, 0, 5.0, 2)
  burnLight2.position.set(-1.3, -0.5, -1.3)
  combMod.add(burnLight2)

  // ---------- turbine module ----------
  const turbMod = group(assembly)
  const turbHP = group(turbMod)
  const turbLP = group(turbMod)
  const turbStatic = group(turbMod)
  const turbStages = [
    { x: -2.72, hub: 0.66, tip: 1.2, n: 28, hp: true },
    { x: -3.12, hub: 0.7, tip: 1.25, n: 30, hp: true },
    { x: -3.6, hub: 0.76, tip: 1.31, n: 30 },
    { x: -4.0, hub: 0.82, tip: 1.37, n: 32 },
    { x: -4.4, hub: 0.88, tip: 1.43, n: 32 },
  ]
  const hptRows = [], lptRows = []
  for (const st of turbStages) {
    const chord = mix(0.25, 0.29, clamp01((st.x + 4.4) / 1.68))
    ;(st.hp ? hptRows : lptRows).push({
      count: st.n, x: st.x, hubR: st.hub, tipR: st.tip, chordRoot: chord * 1.05, chordTip: chord * 0.92,
      thickRoot: 0.085, thickTip: 0.04, twistRoot: 1.12, twistTip: 0.68, sweep: -0.045, camber: 0.05, ns: 6, nc: 2,
    })
  }
  add(turbHP, mergeRows(hptRows), mats.hpt, {})
  add(turbLP, mergeRows(lptRows), mats.lpt, {})
  for (const st of turbStages) {
    const target = st.hp ? turbHP : turbLP
    shell(target, [
      { x: st.x - 0.08, ro: st.hub + 0.015, ri: 0.04 },
      { x: st.x + 0.08, ro: st.hub + 0.015, ri: 0.04 },
    ], mats.disc, { phi0: 0, phi1: TAU, seg: 40 })
  }
  const turbStators = []
  for (let i = 0; i < turbStages.length - 1; i++) {
    const a = turbStages[i], b = turbStages[i + 1]
    const x = mix(a.x, b.x, 0.5), hub = mix(a.hub, b.hub, 0.5), tip = mix(a.tip, b.tip, 0.5)
    turbStators.push({
      count: 26, x, hubR: hub + 0.02, tipR: tip + 0.03, chordRoot: 0.19, chordTip: 0.18,
      thickRoot: 0.06, thickTip: 0.035, twistRoot: -0.95, twistTip: -0.52, sweep: 0.035, camber: 0.045, ns: 4, nc: 2,
    })
  }
  add(turbStatic, mergeRows(turbStators), mats.bladeDark, {})
  for (let i = 0; i < turbStages.length - 1; i++) {
    const a = turbStages[i], b = turbStages[i + 1]
    const x = mix(a.x, b.x, 0.5), r = mix(a.tip, b.tip, 0.5) + 0.045
    shell(turbMod, [
      { x: x - 0.045, ro: r + 0.075, ri: r }, { x: x + 0.045, ro: r + 0.075, ri: r },
    ], mats.casingDark, { phi0: 0, phi1: TAU, seg: 72 })
  }
  shell(turbMod, [
    { x: -4.94, ro: 1.62, ri: 1.5 }, { x: -4.0, ro: 1.7, ri: 1.58 },
    { x: -3.2, ro: 1.75, ri: 1.63 }, { x: -2.44, ro: 1.72, ri: 1.6 },
  ], mats.casing, { capMat: mats.cut, seg: 108 })
  torusX(turbMod, mats.ti, 1.625, 0.04, -4.93, 8, 96)

  // ---------- exhaust nozzle module ----------
  const nozMod = group(assembly)
  const nozStations = [
    { x: -6.62, ro: 1.1, ri: 1.04 }, { x: -6.25, ro: 1.2, ri: 1.13 }, { x: -5.8, ro: 1.36, ri: 1.28 },
    { x: -5.35, ro: 1.5, ri: 1.41 }, { x: -5.05, ro: 1.59, ri: 1.49 }, { x: -4.95, ro: 1.62, ri: 1.51 },
  ]
  shell(nozMod, nozStations, mats.nozzle, { capMat: mats.cut, seg: 108 })
  shell(nozMod, [
    { x: -5.08, ro: 1.65, ri: 1.5 }, { x: -4.94, ro: 1.64, ri: 1.5 },
  ], mats.nozzleHot, { capMat: mats.cut, seg: 108 })
  band(nozMod, mats.casingDark, -5.82, 1.32, 1.4, 0.085, 100, PHI0, PHI1, mats.cut)
  band(nozMod, mats.casingDark, -6.25, 1.15, 1.23, 0.085, 100, PHI0, PHI1, mats.cut)
  const plugPts = [
    [0.02, -6.45], [0.14, -6.2], [0.3, -5.85], [0.44, -5.45], [0.55, -5.08],
    [0.62, -4.86], [0.62, -4.76], [0.002, -4.76],
  ]
  add(nozMod, latheGeo(plugPts, 80), mats.nozzle, { castShadow: true })
  torusX(nozMod, mats.nozzleHot, 0.625, 0.035, -4.86, 8, 72)
  const struts = []
  const strutBase = new T.CylinderGeometry(0.036, 0.06, 0.98, 12)
  strutBase.translate(0, 1.0, 0)
  for (let k = 0; k < 8; k++) {
    const g = strutBase.clone(); g.rotateX((k / 8) * TAU + 0.2); g.translate(-5.08, 0, 0); struts.push(g)
  }
  add(nozMod, mergeGeometries(struts, false), mats.nozzleHot, { castShadow: false })

  // ---------- shafts (stretch between modules while exploded) ----------
  mats.shaftAccent = new T.MeshBasicMaterial({ color: '#74ebff', transparent: true, opacity: 0.9, toneMapped: false })
  const shaftLP = add(assembly, xCylGeo(0.17, 1, 32), mats.shaftLP, {})
  const shaftHP = add(assembly, xCylGeo(0.3, 1, 36), mats.shaftHP, {})
  shaftLP.frustumCulled = false; shaftHP.frustumCulled = false
  const shaftRings = [
    torusX(assembly, mats.shaftAccent, 0.19, 0.03, 0, 8, 48),
    torusX(assembly, mats.shaftAccent, 0.19, 0.03, 0, 8, 48),
    torusX(assembly, mats.shaftAccent, 0.322, 0.03, 0, 8, 48),
    torusX(assembly, mats.shaftAccent, 0.322, 0.03, 0, 8, 48),
  ]
  const pulseLP = [], pulseHP = []
  for (let k = 0; k < 4; k++) {
    const m = new T.MeshBasicMaterial({ color: '#9af4ff', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })
    pulseLP.push(torusX(assembly, m, 0.215, 0.038, 0, 8, 48))
  }
  for (let k = 0; k < 3; k++) {
    const m = new T.MeshBasicMaterial({ color: '#ffd07a', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })
    pulseHP.push(torusX(assembly, m, 0.345, 0.034, 0, 8, 48))
  }

  return {
    mats, nacFull, nacCut, fanMod, fanRotor, compMod, compLP, compHP, compStatic,
    combMod, fire, burnLight, burnLight2,
    turbMod, turbHP, turbLP, turbStatic, nozMod, shaftLP, shaftHP, shaftRings, pulseLP, pulseHP,
  }
}

function clamp01(v) { return Math.max(0, Math.min(1, v)) }
