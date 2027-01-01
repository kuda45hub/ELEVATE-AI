// Freehub click — style 02, 3D Shorts. A coasting ratchet hub, cut open and slowed down.
import * as T from 'three'
import { studio } from '../components/lighting/studio.js'
import { box, group, material, cyl, mesh, attach } from '../components/geometry/parts.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { tag, caption } from '../components/typography/shorts.js'
import { layer, grain, type } from '../components/typography/draw.js'
import { ramp, gate, track, mix, glide, clamp, smooth, linear, out, seed } from '../components/motion.js'

const TAU = Math.PI * 2
const TEETH = 16
const PITCH = TAU / TEETH
const DEG = Math.PI / 180

// ---------- timing ----------
const F = {
  coastStart: 0.85,
  zoomStart: 7.25,
  irisInStart: 8.62,
  irisInEnd: 9.36,
  slowStart: 12.45,
  snap_1: 14.55,
  snap_2: 16.55,
  snap_3: 18.45,
  pedalAgain: 20.10,
  lock: 20.38,
  irisOutStart: 20.80,
  irisOutEnd: 21.00,
  irisBikeEnd: 21.18,
  coastAgain: 22.70,
  pedalAgain2: 23.95,
}

// ---------- bike motion: pure functions of time ----------
function omegaW(t) {
  const base = (x) => 3.5 * Math.exp(-0.012 * Math.max(0, x - 0.82))
  if (t < 20.18) return base(t)
  if (t < 22.70) return mix(base(t), 5.9, ramp(t, 20.24, 20.84, glide))
  if (t < 23.95) return mix(5.9, 5.1, ramp(t, 22.70, 23.95, linear))
  return mix(5.1, 6.3, ramp(t, 23.98, 24.50, glide))
}
function omegaC(t) {
  if (t < 0.44) return 5.6
  if (t < 0.85) return 5.6 * (1 - ramp(t, 0.44, 0.85, smooth))
  if (t < 20.20) return 0
  if (t < 22.70) return 3.2 * ramp(t, 20.22, 20.72, smooth)
  if (t < 22.96) return 3.2 * (1 - ramp(t, 22.70, 22.96, smooth))
  if (t < 24.00) return 0
  return 3.5 * ramp(t, 24.00, 24.42, smooth)
}
const SIM_DT = 1 / 500
const SIM_N = Math.ceil(25.2 / SIM_DT) + 2
const wheelTab = new Float64Array(SIM_N)
const crankTab = new Float64Array(SIM_N)
for (let i = 1; i < SIM_N; i++) {
  const t0 = (i - 1) * SIM_DT, t1 = i * SIM_DT, tm = (t0 + t1) / 2
  wheelTab[i] = wheelTab[i - 1] + omegaW(tm) * SIM_DT
  crankTab[i] = crankTab[i - 1] + omegaC(tm) * SIM_DT
}
function table(tab, t) {
  const x = Math.max(0, Math.min(tab.length - 1.001, t / SIM_DT))
  const i = Math.floor(x), f = x - i
  return tab[i] * (1 - f) + tab[i + 1] * f
}
const wheelA = (t) => table(wheelTab, t)
const crankA = (t) => table(crankTab, t)
const isCoasting = (t) => omegaC(t) < 0.02 && omegaC(t - 0.02) < 0.02

// Rapid coasting ticks: wheel teeth crossing the pawl. The same event names drive picture pulses and sound.
const rapidTicks = []
{
  let prev = Math.floor(wheelA(0.86) / PITCH)
  for (let t = 0.86; t < 23.96; t += 0.002) {
    const k = Math.floor(wheelA(t) / PITCH)
    if (k > prev && isCoasting(t) && ((t > 0.9 && t < 7.55) || (t > 22.74 && t < 23.94))) rapidTicks.push(+t.toFixed(3))
    prev = k
  }
}

// ---------- slow-motion ratchet motion ----------
const R_ROOT = 1.70, R_TIP = 1.44, VALLEY = 0.20, CLIFF = 0.90
const D_MAX = 0.225
const thetaP = Math.atan2(1.52, 0.52)
const HOLD_A = 6 * PITCH - thetaP
function slowPose(t) {
  const snaps = [F.snap_1, F.snap_2, F.snap_3]
  let n = 3, s = 0, defl = 0, age = 9, late = false
  if (t >= F.snap_3) {
    n = 6; s = 0; age = t - F.snap_3; late = true
  } else if (t >= F.snap_2) {
    n = 5; s = clamp((t - F.snap_2) / (F.snap_3 - F.snap_2)); age = t - F.snap_2
  } else if (t >= F.snap_1) {
    n = 4; s = clamp((t - F.snap_1) / (F.snap_2 - F.snap_1)); age = t - F.snap_1
  } else if (t >= F.slowStart) {
    n = 3; s = clamp((t - F.slowStart) / (F.snap_1 - F.slowStart)); age = 9
  }
  if (t >= F.slowStart) {
    const e = smooth(s)
    defl = -D_MAX * smooth(clamp((e - VALLEY) / (CLIFF - VALLEY)))
    if (age >= 0 && age < 1.2 && (t >= F.snap_1 || late)) {
      defl = 0.042 * Math.exp(-5.5 * age) * Math.sin(TAU * 4.4 * age)
    }
  }
  // during drive the pawl seats against the steep tooth face, then carrier and ring turn together
  const seat = 0.085 * out(clamp((t - F.pedalAgain) / (F.lock - F.pedalAgain)))
  const drive = 1.05 * Math.pow(clamp((t - F.lock) / 0.78), 2.1)
  const ringA = t < F.pedalAgain
    ? (t < F.slowStart ? (3 * PITCH - thetaP) - 0.98 * (1 - ramp(t, F.irisInStart, F.slowStart, smooth)) : (n + (late ? 0 : ece(s))) * PITCH - thetaP)
    : HOLD_A + drive
  return { n, s, defl, age, late, ringA, seat, drive, carrier: seat + drive, snapAge: age }
}
const ece = (s) => smooth(s)
export const timeline = {
  duration: 25,
  events: {
    coastStart: F.coastStart,
    zoomStart: F.zoomStart,
    hubReveal: F.irisInEnd,
    slowStart: F.slowStart,
    snap_1: F.snap_1,
    snap_2: F.snap_2,
    snap_3: F.snap_3,
    pedalAgain: F.pedalAgain,
    lock: F.lock,
    backToBike: F.irisOutEnd,
    coastAgain: F.coastAgain,
    pedalAgain2: F.pedalAgain2,
    ...Object.fromEntries(rapidTicks.map((t, i) => ['tick_' + String(i).padStart(3, '0'), t])),
  },
}
timeline.captionMode = 'on'
timeline.captionLook = { y: 1482, size: 73, accent: '#ffe04a' }
timeline.captions = [
  [0.15, 'Ever wondered what'], [1.18, 'actually makes'], [1.88, 'this clicking sound', true],
  [2.92, 'when you ride a bike?'], [4.06, ''],
  [5.05, 'You stop pedaling,'], [6.02, 'but the wheel'], [6.68, 'keeps spinning.', true], [7.48, ''],
  [8.0, "Let's look inside"], [8.88, 'the rear hub.'], [9.52, ''],
  [10.2, "It's a ratchet"], [10.98, 'with spring-loaded'], [11.9, 'metal teeth.', true], [12.55, ''],
  [12.9, 'A tooth pushes'], [13.7, 'the metal pawl down.', true], [14.86, ''],
  [15.2, 'It slides over,'], [16.12, 'then snaps into'], [16.95, 'the next gap.', true], [17.76, ''],
  [18.4, 'That snap'], [18.95, 'is the click.', true], [19.72, ''],
  [20.3, 'Pedal again,'], [20.92, 'and the teeth lock', true], [21.84, 'and drive the wheel.'], [22.86, ''],
  [23.05, 'Coast, it clicks.', true], [23.98, 'Pedal, it locks.', true], [24.9, ''],
]

// ---------- geometry helpers ----------
const V = (x, y, z = 0) => new T.Vector3(x, y, z)
function rod(parent, mat, a, b, r, sides = 14, r2 = r, shadow = true) {
  const A = V(...a), B = V(...b), d = B.clone().sub(A), len = d.length()
  const m = mesh(parent, new T.CylinderGeometry(r2, r, len, sides), mat)
  m.position.copy(A).addScaledVector(d, 0.5)
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize())
  m.castShadow = shadow
  return m
}
function torus(parent, mat, R, tube, at = [0, 0, 0], seg = 96, arc = TAU) {
  return mesh(parent, new T.TorusGeometry(R, tube, 12, seg, arc), mat, at)
}
function zCyl(parent, mat, r, h, at, r2 = r, seg = 56) {
  const m = cyl(parent, mat, r, h, at, seg, r2)
  m.rotation.x = Math.PI / 2
  return m
}
function gearGeometry(teeth, rOut, rRoot, depth, holeR = 0, bevel = 0.006) {
  const s = new T.Shape(), n = teeth * 4
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, r = i % 4 < 2 ? rOut : rRoot
    const x = Math.cos(a) * r, y = Math.sin(a) * r
    i ? s.lineTo(x, y) : s.moveTo(x, y)
  }
  s.closePath()
  if (holeR > 0) {
    const h = new T.Path()
    h.absarc(0, 0, holeR, 0, TAU, true)
    s.holes.push(h)
  }
  const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, steps: 1 })
  g.translate(0, 0, -depth / 2)
  return g
}
function arcGeometry(rIn, rOut, a0, a1, depth, z0, bevel = 0.015, seg = 112) {
  const s = new T.Shape()
  for (let i = 0; i <= seg; i++) {
    const a = mix(a0, a1, i / seg), x = Math.cos(a) * rOut, y = Math.sin(a) * rOut
    i ? s.lineTo(x, y) : s.moveTo(x, y)
  }
  for (let i = seg; i >= 0; i--) {
    const a = mix(a0, a1, i / seg)
    s.lineTo(Math.cos(a) * rIn, Math.sin(a) * rIn)
  }
  s.closePath()
  const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, steps: 1 })
  g.translate(0, 0, z0)
  return g
}
function ratchetGeometry() {
  const s = new T.Shape()
  s.absarc(0, 0, 2.16, 0, TAU, false)
  const h = new T.Path(), pts = []
  for (let k = 0; k < TEETH; k++) {
    const a = k * PITCH
    for (let j = 0; j < 4; j++) pts.push([a + PITCH * VALLEY * (j / 4), R_ROOT])
    for (let j = 1; j <= 8; j++) {
      const m = VALLEY + (CLIFF - VALLEY) * (j / 8)
      pts.push([a + PITCH * m, mix(R_ROOT, R_TIP, smooth((m - VALLEY) / (CLIFF - VALLEY)))])
    }
    for (let j = 1; j <= 3; j++) {
      const m = CLIFF + (1 - CLIFF) * (j / 3)
      pts.push([a + PITCH * m, mix(R_TIP, R_ROOT, j / 3)])
    }
  }
  pts.forEach(([a, r], i) => {
    const x = Math.cos(a) * r, y = Math.sin(a) * r
    i ? h.lineTo(x, y) : h.moveTo(x, y)
  })
  h.closePath()
  s.holes.push(h)
  const g = new T.ExtrudeGeometry(s, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.014, bevelSegments: 2, steps: 1 })
  g.translate(0, 0, -0.19)
  return g
}

const PALETTE = {
  frame: '#ff5a1f', frameDark: '#c9340a', tire: '#121821', gum: '#dcb079', rim: '#273244',
  steel: '#d5deea', dark: '#17202d', gold: '#e3ad45', brass: '#f2c25c', cream: '#fff1d6',
  spring: '#ffd23f', orange: '#ff6426', lime: '#b7ef36', cyan: '#2ecbe6',
}

// ---------- bike set ----------
function makeWheel(parent, { spokes = 32, treads = 50, front = false }) {
  const w = group(parent, [0, 0, 0])
  const mTire = material(PALETTE.tire, 0.02, 0.78)
  const mGum = material(PALETTE.gum, 0.05, 0.7)
  const mRim = material(PALETTE.rim, 0.84, 0.26)
  const mSteel = material(PALETTE.steel, 0.94, 0.22)
  torus(w, mTire, 0.955, 0.122, [0, 0, 0], 128)
  torus(w, mGum, 0.882, 0.04, [0, 0, 0.066], 128)
  torus(w, mGum, 0.882, 0.04, [0, 0, -0.066], 128)
  torus(w, mRim, 0.8, 0.052, [0, 0, 0], 128)
  torus(w, mSteel, 0.832, 0.022, [0, 0, 0], 128)
  const mTread = material('#1b232e', 0.02, 0.86)
  for (let i = 0; i < treads; i++) {
    const a = (i / treads) * TAU
    const b = box(w, mTread, [0.06, 0.028, 0.178], [Math.cos(a) * 1.061, Math.sin(a) * 1.061, 0], 0.008, 2)
    b.rotation.z = a + Math.PI / 2
    b.rotation.y = (i % 2 ? 1 : -1) * 0.26
    b.castShadow = false
  }
  const mHub = material('#cfd8e4', 0.9, 0.24), mFlange = material('#26344a', 0.8, 0.28)
  zCyl(w, mHub, 0.098, front ? 0.28 : 0.3, [0, 0, 0], 0.098, 36)
  zCyl(w, mFlange, 0.166, 0.032, [0, 0, 0.073], 0.166, 44)
  zCyl(w, mFlange, 0.166, 0.032, [0, 0, -0.073], 0.166, 44)
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * TAU + 0.15, side = i % 2 ? 1 : -1
    const cross = (i % 2 ? 1 : -1) * 0.19
    const from = [Math.cos(a + cross) * 0.155, Math.sin(a + cross) * 0.155, side * 0.078]
    const to = [Math.cos(a) * 0.798, Math.sin(a) * 0.798, 0]
    rod(w, mSteel, from, to, 0.0056, 6, 0.0056, false)
    rod(w, mSteel, [to[0] * 0.962, to[1] * 0.962, 0], [to[0] * 1.03, to[1] * 1.03, 0], 0.015, 8, 0.013, false)
  }
  // brake disc peeking through the spokes
  const rz = front ? -0.122 : -0.115
  torus(w, mSteel, 0.285, 0.023, [0, 0, rz], 56).castShadow = false
  zCyl(w, mSteel, 0.062, 0.022, [0, 0, rz], 0.062, 28).castShadow = false
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.2
    const sp = box(w, mSteel, [0.195, 0.022, 0.012], [Math.cos(a) * 0.17, Math.sin(a) * 0.17, rz], 0, 1)
    sp.rotation.z = a
    sp.castShadow = false
  }
  return w
}
function buildBike(s) {
  const root = group(s.scene, [0, 0, 0])
  const mFloor = material('#18a6c8', 0.08, 0.86), mPad = material('#ffe8bd', 0.05, 0.82)
  const mPadRing = material('#ff6a26', 0.15, 0.5), mPadIn = material('#2bb9d2', 0.08, 0.75)
  const floor = mesh(root, new T.PlaneGeometry(80, 80), mFloor, [0, -0.03, 0])
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  floor.castShadow = false
  const pad = cyl(root, mPad, 3.25, 0.035, [-0.02, -0.026, 0], 128)
  pad.receiveShadow = true
  pad.castShadow = false
  torus(root, mPadRing, 3.24, 0.036, [-0.02, 0.004, 0], 160).rotation.x = Math.PI / 2
  const ri = torus(root, mPadIn, 2.88, 0.022, [-0.02, 0.002, 0], 160)
  ri.rotation.x = Math.PI / 2
  ri.castShadow = false
  for (let i = 0; i < 7; i++) {
    const m = box(root, material(i % 2 ? '#ffd66b' : '#ff8a3d', 0.05, 0.7), [0.46, 0.018, 0.11], [-3.3 + i * 1.05, -0.012, 2.15], 0.03, 2)
    m.castShadow = false
  }

  // full-size hardtail geometry, ground at y = 0, wheel radius 1.08
  const RW = V(-1.68, 1.08, 0), FW = V(1.72, 1.08, 0), BB = V(-0.28, 0.94, 0)
  const ST = V(-0.69, 2.38, 0), ST2 = V(-0.665, 2.285, 0)
  const HT = V(1.026, 2.892, 0), HB = V(1.162, 2.537, 0)
  const U = V(-Math.cos(69 * DEG), Math.sin(69 * DEG), 0)
  const CROWN = V(1.201, 2.434, 0)
  const SC = HT.clone().addScaledVector(U, 0.22)
  const BAR = V(1.43, 3.173, 0)
  const seatDir = V(-Math.cos(74 * DEG), Math.sin(74 * DEG), 0)
  const CHAIN_Z = 0.33, RING_R = 0.29, COG_R = 0.2, ARM = 0.47
  const mF = material(PALETTE.frame, 0.48, 0.23), mFd = material(PALETTE.frameDark, 0.5, 0.3)
  const mDark = material(PALETTE.dark, 0.55, 0.32), mSteel = material(PALETTE.steel, 0.92, 0.22), mGold = material(PALETTE.gold, 0.9, 0.24)

  // main triangle
  rod(root, mF, BB.toArray(), ST.toArray(), 0.058, 22)
  rod(root, mF, [-0.665, 2.305, 0], [1.035, 2.835, 0], 0.05, 22)
  rod(root, mF, HB.clone().addScaledVector(U, 0.055).toArray(), BB.toArray(), 0.082, 24, 0.068)
  rod(root, mDark, HB.toArray(), HT.toArray(), 0.078, 24)
  rod(root, mGold, HT.clone().addScaledVector(U, -0.008).toArray(), HT.clone().addScaledVector(U, 0.032).toArray(), 0.086, 24).castShadow = false
  rod(root, mGold, HB.clone().addScaledVector(U, -0.032).toArray(), HB.clone().addScaledVector(U, 0.01).toArray(), 0.086, 24).castShadow = false
  // rear triangle
  for (const z of [-0.16, 0.16]) {
    rod(root, mF, [BB.x, BB.y, z * 0.72], [RW.x, RW.y, z], 0.036, 16, 0.030)
    rod(root, mF, [ST2.x, ST2.y, z * 0.46], [RW.x, RW.y, z], 0.027, 14, 0.022)
    box(root, mDark, [0.17, 0.2, 0.052], [RW.x - 0.02, RW.y - 0.01, z], 0.045, 2).castShadow = false
  }
  rod(root, mF, [-1.14, 0.975, -0.13], [-1.14, 0.975, 0.13], 0.022, 12)
  // seatpost and proper two-part saddle
  rod(root, mDark, ST.clone().addScaledVector(seatDir, -0.035).toArray(), ST.clone().addScaledVector(seatDir, 0.05).toArray(), 0.069, 20)
  const postTop = ST.clone().addScaledVector(seatDir, 0.52)
  rod(root, mSteel, ST.clone().addScaledVector(seatDir, 0.03).toArray(), postTop.toArray(), 0.04, 18)
  box(root, mDark, [0.23, 0.06, 0.25], [postTop.x, postTop.y - 0.005, 0], 0.025, 2)
  for (const z of [-0.092, 0.092]) rod(root, mSteel, [-1.1, postTop.y + 0.035, z], [-0.62, postTop.y + 0.05, z], 0.015, 10, 0.015, false)
  const sadR = box(root, mDark, [0.5, 0.095, 0.39], [-1.03, 2.975, 0], 0.046, 4)
  sadR.rotation.z = 0.02
  const sadN = box(root, mDark, [0.5, 0.072, 0.175], [-0.68, 2.955, 0], 0.034, 4)
  sadN.rotation.z = 0.035
  // seat-stay bridge
  rod(root, mF, [-1.27, 1.76, -0.11], [-1.27, 1.76, 0.11], 0.02, 12)

  // fork, headset, stem and wide riser bar
  rod(root, mDark, HB.clone().addScaledVector(U, -0.03).toArray(), SC.clone().addScaledVector(U, 0.045).toArray(), 0.052, 20)
  for (let i = 0; i < 3; i++) {
    const a = HT.clone().addScaledVector(U, 0.04 + i * 0.053)
    rod(root, mDark, a.toArray(), a.clone().addScaledVector(U, 0.04).toArray(), 0.063, 20)
  }
  const crown = box(root, mDark, [0.25, 0.16, 0.48], [CROWN.x, CROWN.y, 0], 0.05, 3)
  crown.rotation.z = Math.atan2(-U.x, U.y)
  for (const z of [-0.166, 0.166]) {
    const A0 = [CROWN.x + 0.02, CROWN.y - 0.04, z]
    const M1 = [1.44, 1.85, z * 1.02]
    const M2 = [1.59, 1.42, z * 1.04]
    rod(root, mF, A0, M1, 0.052, 18, 0.045)
    rod(root, mF, M1, M2, 0.045, 18, 0.04)
    rod(root, mF, M2, [FW.x, FW.y, z * 1.05], 0.04, 18, 0.036)
    zCyl(root, mGold, 0.052, 0.04, [FW.x, FW.y, z * 1.05 + (z > 0 ? 0.018 : -0.018)], 0.052, 24).castShadow = false
  }
  rod(root, mF, [1.286, 2.205, -0.168], [1.286, 2.205, 0.168], 0.03, 14)
  zCyl(root, mDark, 0.042, 0.44, [FW.x, FW.y, 0], 0.042, 20).castShadow = false
  // stem clamp, body and face plate
  rod(root, mDark, SC.clone().addScaledVector(U, -0.065).toArray(), SC.clone().addScaledVector(U, 0.065).toArray(), 0.084, 22)
  rod(root, mGold, SC.clone().addScaledVector(U, 0.065).toArray(), SC.clone().addScaledVector(U, 0.085).toArray(), 0.058, 20).castShadow = false
  const sv = BAR.clone().sub(SC)
  const stemAng = Math.atan2(sv.y, sv.x)
  const stemBody = box(root, mDark, [sv.length() + 0.16, 0.105, 0.14], [(SC.x + BAR.x) / 2, (SC.y + BAR.y) / 2, 0], 0.035, 3)
  stemBody.rotation.z = stemAng
  const facePlate = box(root, mF, [0.085, 0.15, 0.25], [BAR.x - 0.015, BAR.y, 0], 0.028, 2)
  facePlate.rotation.z = stemAng
  for (const dy of [-0.055, 0.055]) for (const dz of [-0.085, 0.085]) {
    zCyl(root, mSteel, 0.017, 0.012, [BAR.x - 0.066, BAR.y + dy, dz], 0.017, 14).castShadow = false
  }
  for (const sd of [-1, 1]) {
    const p0 = V(BAR.x, BAR.y, sd * 0.22)
    const p1 = V(BAR.x - 0.015, BAR.y + 0.025, sd * 0.38)
    const p2 = V(BAR.x - 0.05, BAR.y + 0.062, sd * 0.62)
    const p3 = V(BAR.x - 0.075, BAR.y + 0.062, sd * 0.86)
    const p4 = V(BAR.x - 0.09, BAR.y + 0.062, sd * 1.1)
    rod(root, mDark, BAR.toArray(), p0.toArray(), 0.032, 16)
    rod(root, mDark, p0.toArray(), p1.toArray(), 0.031, 16)
    rod(root, mDark, p1.toArray(), p2.toArray(), 0.03, 16)
    rod(root, mSteel, p2.toArray(), p3.toArray(), 0.027, 14)
    rod(root, mDark, p3.toArray(), p4.toArray(), 0.043, 18)
    rod(root, mGold, [p3.x, p3.y, p3.z - sd * 0.03], [p3.x, p3.y, p3.z + sd * 0.02], 0.048, 18).castShadow = false
    rod(root, mGold, p4.toArray(), [p4.x, p4.y, p4.z + sd * 0.035], 0.046, 16).castShadow = false
  }

  const rearWheel = makeWheel(root, { spokes: 32, treads: 50 })
  rearWheel.position.copy(RW)
  const frontWheel = makeWheel(root, { spokes: 28, treads: 46, front: true })
  frontWheel.position.copy(FW)

  // 8-speed cassette on the drive side, chain on the sixth cog
  zCyl(root, mDark, 0.043, 0.78, [RW.x, RW.y, 0.17], 0.043, 22).castShadow = false
  const cassette = group(root, RW.toArray())
  zCyl(cassette, mHubSteel, 0.102, 0.3, [0, 0, 0.285], 0.102, 40).castShadow = false
  const cogRadii = [0.35, 0.315, 0.283, 0.253, 0.225, 0.2, 0.176, 0.155]
  const cogColors = ['#aeb9c7', '#e0ac4d', '#aeb9c7', '#e0ac4d', '#aeb9c7', '#e0ac4d', '#aeb9c7', '#ff7b2d']
  cogRadii.forEach((r, i) => {
    const z = 0.175 + i * 0.031
    const gm = material(cogColors[i], 0.94, i === 7 ? 0.22 : 0.25)
    const cog = mesh(cassette, gearGeometry(26 + (7 - i) * 2, r + 0.012, r - 0.014, 0.022, 0.102, 0.004), gm, [0, 0, z])
    cog.castShadow = false
    zCyl(cassette, mDark, 0.126, 0.01, [0, 0, z + 0.016], 0.126, 28).castShadow = false
  })
  const lock = mesh(cassette, gearGeometry(16, 0.118, 0.1, 0.032, 0, 0.005), material('#f3c65e', 0.95, 0.2), [0, 0, 0.416])
  lock.castShadow = false

  // rear derailleur hanging under the cassette
  const mDer = material('#1d2836', 0.7, 0.3)
  const der = group(root, [RW.x - 0.02, 0.94, 0.36])
  const dBody = box(der, mDer, [0.22, 0.34, 0.065], [-0.02, -0.13, 0], 0.045, 2)
  dBody.rotation.z = -0.28
  const dArm = box(der, mDer, [0.065, 0.36, 0.05], [-0.11, -0.34, 0], 0.026, 2)
  dArm.rotation.z = 0.18
  const dArm2 = box(der, mDer, [0.06, 0.32, 0.05], [0.05, -0.32, 0.03], 0.026, 2)
  dArm2.rotation.z = 0.05
  const dHang = box(der, mDer, [0.08, 0.16, 0.045], [0.02, 0.09, -0.015], 0.025, 2)
  dHang.rotation.z = 0.35
  for (const [x, y, r] of [[-0.07, -0.5, 0.072], [0.015, -0.22, 0.064]]) {
    const jw = mesh(der, gearGeometry(12, r + 0.006, r - 0.012, 0.03, 0.02, 0.003), mGold, [x, y, 0.045])
    jw.castShadow = false
    zCyl(der, mDark, 0.022, 0.07, [x, y, 0.045], 0.022, 14).castShadow = false
  }

  // disc-brake calipers
  const calF = box(root, mDark, [0.17, 0.1, 0.08], [FW.x - 0.25, FW.y + 0.14, -0.15], 0.025, 2)
  calF.rotation.z = -0.55
  calF.castShadow = false
  const calR = box(root, mDark, [0.16, 0.1, 0.075], [RW.x + 0.3, RW.y + 0.12, -0.155], 0.025, 2)
  calR.rotation.z = 0.45
  calR.castShadow = false

  // single-ring crankset
  const crank = group(root, BB.toArray())
  const chainring = mesh(crank, gearGeometry(38, 0.317, 0.284, 0.03, 0.13, 0.006), mGold, [0, 0, CHAIN_Z])
  chainring.castShadow = false
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.3
    rod(crank, mFd, [Math.cos(a) * 0.055, Math.sin(a) * 0.055, CHAIN_Z + 0.012], [Math.cos(a) * 0.17, Math.sin(a) * 0.17, CHAIN_Z + 0.004], 0.028, 10, 0.022, false)
    zCyl(crank, mSteel, 0.021, 0.02, [Math.cos(a) * 0.17, Math.sin(a) * 0.17, CHAIN_Z + 0.012], 0.021, 14).castShadow = false
  }
  zCyl(crank, mDark, 0.105, 0.36, [0, 0, 0.04], 0.105, 36)
  box(crank, mDark, [0.51, 0.076, 0.052], [0.215, 0, 0.375], 0.028, 3)
  box(crank, mDark, [0.51, 0.076, 0.052], [-0.215, 0, -0.3], 0.028, 3)
  zCyl(crank, mF, 0.078, 0.075, [0, 0, 0.39], 0.078, 32).castShadow = false
  zCyl(crank, mF, 0.078, 0.075, [0, 0, -0.315], 0.078, 32).castShadow = false

  // pedals live in world-aligned groups so they stay level as the cranks turn
  const pedalR = group(root, [BB.x + ARM, BB.y, 0]), pedalL = group(root, [BB.x - ARM, BB.y, 0])
  const mGrip = material('#28323f', 0.18, 0.62), mRef = material(PALETTE.cream, 0.12, 0.45)
  for (const [g, sd] of [[pedalR, 1], [pedalL, -1]]) {
    const zIn = sd > 0 ? 0.39 : -0.33, zOut = sd > 0 ? 0.63 : -0.57, zc = (zIn + zOut) / 2
    rod(g, mSteel, [0, 0, zIn], [0, 0, zOut], 0.02, 12, 0.02, false)
    box(g, mGrip, [0.28, 0.042, 0.28], [0, 0, zc], 0.016, 3)
    box(g, mSteel, [0.2, 0.012, 0.2], [0, 0.027, zc], 0.005, 2).castShadow = false
    box(g, mRef, [0.17, 0.014, 0.1], [0, -0.026, zc], 0.004, 2).castShadow = false
    for (const dx of [-0.095, 0.095]) for (const dz of [-0.112, 0.112]) cyl(g, mGold, 0.011, 0.052, [dx, 0, zc + dz], 10).castShadow = false
  }

  // chain: individual links around the chainring and sixth cog
  const r1 = RING_R, r2 = COG_R
  const top1 = V(BB.x, BB.y + r1, CHAIN_Z), bottom1 = V(BB.x, BB.y - r1, CHAIN_Z)
  const top2 = V(RW.x, RW.y + r2, CHAIN_Z), bottom2 = V(RW.x, RW.y - r2, CHAIN_Z)
  const L1 = top2.distanceTo(top1), L2 = Math.PI * r1, L3 = bottom1.distanceTo(bottom2), L4 = Math.PI * r2
  const LTOT = L1 + L2 + L3 + L4
  function chainPoint(s) {
    s = ((s % LTOT) + LTOT) % LTOT
    if (s < L1) {
      const u = s / L1
      return { x: mix(top2.x, top1.x, u), y: mix(top2.y, top1.y, u), r: Math.atan2(top1.y - top2.y, top1.x - top2.x) }
    }
    s -= L1
    if (s < L2) {
      const a = Math.PI / 2 - (s / L2) * Math.PI
      return { x: BB.x + Math.cos(a) * r1, y: BB.y + Math.sin(a) * r1, r: a - Math.PI / 2 }
    }
    s -= L2
    if (s < L3) {
      const u = s / L3
      return { x: mix(bottom1.x, bottom2.x, u), y: mix(bottom1.y, bottom2.y, u), r: Math.atan2(bottom2.y - bottom1.y, bottom2.x - bottom1.x) }
    }
    s -= L3
    const a = -Math.PI / 2 - (s / L4) * Math.PI
    return { x: RW.x + Math.cos(a) * r2, y: RW.y + Math.sin(a) * r2, r: a + Math.PI / 2 }
  }
  const chain = group(root, [0, 0, 0]), NL = 60
  const mLinkA = material('#f0bd55', 0.9, 0.24), mLinkB = material('#d7e0ea', 0.9, 0.26)
  const links = []
  for (let i = 0; i < NL; i++) {
    const l = mesh(chain, new RoundedBoxGeometry(0.066, 0.034, 0.042, 0.011, 2), i % 2 ? mLinkA : mLinkB)
    l.castShadow = false
    links.push(l)
  }

  root.userData = { RW, FW, BB, ST, HT, HB, BAR }
  return { root, rearWheel, frontWheel, cassette, crank, pedalR, pedalL, chain, links, chainPoint, LTOT, NL, r1, r2, chainZ: CHAIN_Z, arm: ARM }
}
const mHubSteel = material('#cad4e2', 0.9, 0.25)
const BASE_TILT = Math.atan2(0.49, 1.10)
const SPRING_L0 = 0.245
const springBottom = [-0.04, 0.92, 0.475]

// ---------- cutaway ratchet set ----------
function buildMacro(s) {
  const root = group(s.scene, [0, 0, 0])
  const mRing = material('#7890ad', 0.52, 0.34)
  const mRingHi = material('#f0bd55', 0.9, 0.22)
  const mShell = material('#ff752b', 0.28, 0.36)
  const mCut = material('#ffd977', 0.3, 0.38)
  const mBody = material('#1e618c', 0.56, 0.33)
  const mBodyHi = material('#3397c4', 0.52, 0.34)
  const mSteel = material('#e8eef6', 0.94, 0.18)
  const mDark = material('#121c29', 0.6, 0.34)
  const mGold = material(PALETTE.gold, 0.94, 0.22)
  const mSpring = material(PALETTE.spring, 0.68, 0.24, { emissive: new T.Color('#4a2f00'), emissiveIntensity: 0.28 })

  // the toothed ratchet ring turns with the wheel hub
  const ringG = group(root, [0, 0, 0.045])
  const ring = mesh(ringG, ratchetGeometry(), mRing, [0, 0, 0])
  ring.castShadow = false
  const lipA = torus(ringG, mRingHi, 2.075, 0.022, [0, 0, 0.222], 140)
  lipA.castShadow = false
  const lipB = torus(ringG, mRingHi, 2.135, 0.018, [0, 0, -0.145], 140)
  lipB.castShadow = false
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.2
    const mark = zCyl(ringG, mDark, 0.07, 0.028, [Math.cos(a) * 1.91, Math.sin(a) * 1.91, 0.226], 0.07, 24)
    mark.castShadow = false
  }

  // sectioned hub shell: the upper-left quadrant is cut away
  const shell = group(root, [0, 0, 0])
  const a0 = 198 * DEG, a1 = 408 * DEG
  const shellMesh = mesh(shell, arcGeometry(2.22, 2.68, a0, a1, 0.52, -0.12, 0.02, 128), mShell)
  shellMesh.castShadow = false
  for (const a of [198, 48]) {
    const cut = box(shell, mCut, [0.47, 0.11, 0.58], [Math.cos(a * DEG) * 2.45, Math.sin(a * DEG) * 2.45, 0.165], 0.034, 3)
    cut.rotation.z = a * DEG
    cut.castShadow = false
  }
  for (const deg of [222, 252, 282, 312, 342, 12, 40]) {
    const a = deg * DEG
    const bolt = zCyl(shell, mGold, 0.066, 0.035, [Math.cos(a) * 2.46, Math.sin(a) * 2.46, 0.421], 0.066, 28)
    const slot = box(shell, mDark, [0.085, 0.018, 0.018], [Math.cos(a) * 2.46, Math.sin(a) * 2.46, 0.442], 0.008, 2)
    slot.rotation.z = a + 0.5
    bolt.castShadow = false; slot.castShadow = false
  }

  // freehub body, pawl and spring sit on the carrier; it stays still while coasting
  const carrier = group(root, [0, 0, 0])
  zCyl(carrier, mBody, 0.96, 0.5, [0, 0, 0.17], 0.96, 72)
  zCyl(carrier, mBodyHi, 0.78, 0.035, [0, 0, 0.425], 0.78, 72).castShadow = false
  torus(carrier, mGold, 0.84, 0.028, [0, 0, 0.44], 100).castShadow = false
  torus(carrier, material('#39c8e2', 0.7, 0.26), 0.61, 0.032, [0, 0, 0.447], 100).castShadow = false
  zCyl(carrier, mSteel, 0.31, 0.72, [0, 0, 0.39], 0.31, 56)
  zCyl(carrier, mGold, 0.205, 0.78, [0, 0, 0.42], 0.205, 56)
  zCyl(carrier, mDark, 0.105, 0.82, [0, 0, 0.44], 0.105, 40).castShadow = false
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU
    zCyl(carrier, mDark, 0.062, 0.03, [Math.cos(a) * 0.47, Math.sin(a) * 0.47, 0.45], 0.062, 24).castShadow = false
  }
  const mount = box(carrier, mBody, [0.9, 0.42, 0.34], [-0.37, 0.80, 0.30], 0.09, 4)
  mount.rotation.z = 0.72
  mount.castShadow = false
  const mountHi = box(carrier, mGold, [0.58, 0.07, 0.06], [-0.31, 0.86, 0.475], 0.025, 2)
  mountHi.rotation.z = 0.72
  mountHi.castShadow = false
  zCyl(carrier, mGold, 0.082, 0.58, [-0.58, 1.03, 0.31], 0.082, 36).castShadow = false
  zCyl(carrier, mDark, 0.042, 0.62, [-0.58, 1.03, 0.315], 0.042, 28).castShadow = false

  const pawl = group(carrier, [-0.58, 1.03, 0.44])
  const lever = box(pawl, mSteel, [1.14, 0.22, 0.20], [0.58, 0, 0], 0.075, 4)
  lever.castShadow = false
  const nose = zCyl(pawl, mSteel, 0.118, 0.21, [1.115, 0.012, 0], 0.118, 44)
  nose.castShadow = false
  const rib = box(pawl, material('#bcc8d8', 0.92, 0.24), [0.5, 0.052, 0.13], [0.56, 0.125, -0.005], 0.024, 2)
  rib.castShadow = false
  zCyl(pawl, mDark, 0.052, 0.225, [0, 0, 0.01], 0.052, 30).castShadow = false
  const seat = box(pawl, mGold, [0.17, 0.058, 0.27], [0.54, -0.132, 0.015], 0.02, 2)
  seat.castShadow = false
  const springCap = box(carrier, mGold, [0.21, 0.045, 0.25], [-0.04, 0.905, 0.475], 0.018, 2)
  springCap.castShadow = false

  // real helical coil spring, built along +Y with unit length and scaled each frame
  const sp = []
  for (let i = 0; i <= 190; i++) {
    const y = i / 190, a = y * 5.5 * TAU
    sp.push(V(Math.cos(a) * 0.068, y, Math.sin(a) * 0.068))
  }
  const spring = mesh(carrier, new T.TubeGeometry(new T.CatmullRomCurve3(sp), 200, 0.023, 8, false), mSpring, springBottom)
  spring.castShadow = false
  spring.scale.y = SPRING_L0

  // a small anchor pin to keep the spring base visually attached
  zCyl(carrier, mGold, 0.034, 0.07, [springBottom[0], springBottom[1] - 0.025, 0.49], 0.034, 20).castShadow = false

  return { root, ringG, ring, shell, carrier, pawl, spring, lever, nose, mount }
}

// ---------- 2D overlays ----------
const INK = '#061421'
const bounded = (x, a, b) => Math.max(a, Math.min(b, x))
function panel(c, text, x, y, { bg = INK, fg = '#fff', size = 34, padX = 22, h = 62, dotColor = null, pop = 1, alpha = 1, limit = 920, border = null } = {}) {
  if (alpha <= 0.001) return
  c.save()
  c.globalAlpha *= clamp(alpha)
  c.font = `800 ${size}px Outfit`
  c.letterSpacing = `${-0.02 * size}px`
  const tw = c.measureText(text).width
  const dotD = dotColor ? size * 0.62 : 0, gap = dotColor ? size * 0.34 : 0
  const w = Math.min(limit, tw + dotD + gap + padX * 2)
  const cx = Math.max(36 + w / 2, Math.min(1044 - w / 2, x))
  c.translate(cx, y)
  c.scale(pop, pop)
  c.shadowColor = '#00142666'; c.shadowBlur = 16; c.shadowOffsetY = 8
  c.fillStyle = bg
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h * 0.34); c.fill()
  c.shadowColor = 'transparent'
  if (border) { c.strokeStyle = border; c.lineWidth = 4; c.stroke() }
  let tx = -tw / 2
  if (dotColor) {
    const r = size * 0.19
    c.fillStyle = dotColor
    c.beginPath(); c.arc(-w / 2 + padX + r, 0, r, 0, TAU); c.fill()
    tx = -w / 2 + padX + dotD + gap
  }
  c.fillStyle = fg
  c.textAlign = 'left'; c.textBaseline = 'middle'
  c.fillText(text, tx, size * 0.03, w - padX * 2)
  c.restore()
}
function drawArcArrow(c, cx, cy, r, a0, a1, color, { width = 16, head = 54, alpha = 1 } = {}) {
  if (alpha <= 0.001) return
  c.save()
  c.globalAlpha *= clamp(alpha)
  c.lineCap = 'round'; c.lineJoin = 'round'
  const P = (a, rr = r) => [cx + rr * Math.cos(a), cy - rr * Math.sin(a)]
  c.shadowColor = '#00142666'; c.shadowBlur = 16; c.shadowOffsetY = 8
  c.beginPath()
  for (let i = 0; i <= 44; i++) { const p = P(mix(a0, a1, i / 44)); i ? c.lineTo(...p) : c.moveTo(...p) }
  c.strokeStyle = '#ffffff'; c.lineWidth = width + 15; c.stroke()
  c.strokeStyle = color; c.lineWidth = width; c.stroke()
  c.shadowColor = 'transparent'
  const ang = Math.atan2(Math.cos(a1), Math.sin(a1))
  const [tx, ty] = P(a1)
  c.translate(tx, ty); c.rotate(ang)
  c.beginPath(); c.moveTo(head * 0.72, 0); c.lineTo(-head * 0.36, -head * 0.55); c.lineTo(-head * 0.18, 0); c.lineTo(-head * 0.36, head * 0.55); c.closePath()
  c.lineJoin = 'round'; c.strokeStyle = '#ffffff'; c.lineWidth = 14; c.stroke()
  c.fillStyle = color; c.fill()
  c.restore()
}
function drawPushArrow(c, x, y, alpha, color, dir = 1, scale = 1) {
  if (alpha <= 0.001) return
  c.save()
  c.globalAlpha *= clamp(alpha)
  c.translate(x, y); c.scale(scale, scale * dir)
  c.shadowColor = '#00142666'; c.shadowBlur = 14; c.shadowOffsetY = 7
  const p = new Path2D('M-16 -122 H16 V-48 H48 L0 8 L-48 -48 H-16 Z')
  c.lineJoin = 'round'; c.strokeStyle = '#ffffff'; c.lineWidth = 14; c.stroke(p)
  c.shadowColor = 'transparent'
  c.fillStyle = color; c.fill(p)
  c.restore()
}
function ringLine(c, x, y, r, width, color, alpha = 1) {
  if (alpha <= 0.001) return
  c.save(); c.globalAlpha *= clamp(alpha)
  c.strokeStyle = color; c.lineWidth = width
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.restore()
}
function backdrop(c, mode, t) {
  const g = c.createLinearGradient(0, 0, 0, 1920)
  if (mode === 'macro') {
    g.addColorStop(0, '#6fe6f5'); g.addColorStop(0.48, '#27c2df'); g.addColorStop(1, '#0b90ba')
  } else {
    g.addColorStop(0, '#66ddf1'); g.addColorStop(0.5, '#2cc4df'); g.addColorStop(1, '#0b90ba')
  }
  c.fillStyle = g; c.fillRect(0, 0, 1080, 1920)
  if (mode === 'macro') {
    const cx = 540, cy = 930
    const rays = c.createRadialGradient(cx, cy, 160, cx, cy, 1250)
    rays.addColorStop(0, '#e8feffcc'); rays.addColorStop(0.35, '#9bf1fb66'); rays.addColorStop(0.72, '#39cbe433'); rays.addColorStop(1, '#0c8fb900')
    c.fillStyle = rays; c.fillRect(0, 0, 1080, 1920)
    // soft radial sunburst behind the cutaway
    c.save(); c.translate(cx, cy); c.rotate(t * 0.025)
    for (let i = 0; i < 18; i += 2) {
      const a = (i / 18) * TAU
      c.fillStyle = 'rgba(255,255,255,.075)'
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1600, a, a + TAU / 18); c.closePath(); c.fill()
    }
    c.restore()
    ringLine(c, cx, cy, 640, 18, '#ffffff', 0.13)
    ringLine(c, cx, cy, 700, 6, '#ffffff', 0.12)
    ringLine(c, cx, cy, 760, 2, '#ffffff', 0.14)
  } else {
    const sx = 816, sy = 308
    const sun = c.createRadialGradient(sx, sy, 20, sx, sy, 380)
    sun.addColorStop(0, '#fff9d9f2'); sun.addColorStop(0.38, '#ffe47a99'); sun.addColorStop(1, '#ffe47a00')
    c.fillStyle = sun; c.fillRect(0, 0, 1080, 900)
    c.save(); c.strokeStyle = '#ffffff'; c.globalAlpha = 0.16; c.lineWidth = 12
    for (const r of [210, 286, 364]) { c.beginPath(); c.arc(sx, sy, r, 0, TAU); c.stroke() }
    c.restore()
    // soft floating bokeh / air bubbles
    const rnd = seed(41)
    for (let i = 0; i < 16; i++) {
      const x = rnd() * 1080, y = 60 + rnd() * 760, r = 10 + rnd() * 36
      c.fillStyle = `rgba(255,255,255,${0.035 + rnd() * 0.07})`
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill()
    }
    // warm diagonal ribbon high in the sky
    c.save(); c.globalAlpha = 0.12; c.fillStyle = '#fff6cf'
    c.beginPath(); c.moveTo(-80, 0); c.lineTo(250, 0); c.lineTo(-80, 430); c.closePath(); c.fill()
    c.restore()
  }
}
function drawLeader(c, pts, alpha = 1) {
  if (alpha <= 0.001) return
  c.save(); c.globalAlpha *= clamp(alpha); c.lineCap = 'round'; c.lineJoin = 'round'
  c.shadowColor = '#00142666'; c.shadowBlur = 10; c.shadowOffsetY = 5
  c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])))
  c.strokeStyle = '#ffffff'; c.lineWidth = 15; c.stroke()
  c.shadowColor = 'transparent'; c.strokeStyle = INK; c.lineWidth = 6; c.stroke()
  const [ex, ey] = pts.at(-1)
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex, ey, 18, 0, TAU); c.fill()
  c.fillStyle = '#ff6426'; c.beginPath(); c.arc(ex, ey, 10, 0, TAU); c.fill()
  c.restore()
}
function bikeShot(t) {
  if (t >= 20.7) {
    return {
      height: track(t, [[20.7, 7.6], [22.58, 7.68], [23.05, 7.78], [25, 7.75]]),
      x: track(t, [[20.7, -0.26], [22.58, -0.25], [23.05, -0.24], [25, -0.24]]),
      y: track(t, [[20.7, 0.83], [22.58, 0.86], [23.05, 0.91], [25, 0.9]]),
      z: 0.06,
      yaw: track(t, [[20.7, -46], [22.58, -45], [25, -44]]),
      pitch: track(t, [[20.7, 9.5], [22.6, 10], [25, 10]]),
    }
  }
  if (t < 4.55) {
    // establishing 3/4 view: the whole bike, pushing in slightly
    return {
      height: track(t, [[0, 7.62], [3.2, 7.68], [4.55, 7.8]]),
      x: track(t, [[0, -0.26], [3.2, -0.25], [4.55, -0.24]]),
      y: track(t, [[0, 0.8], [3.2, 0.805], [4.55, 0.82]]),
      z: 0.06,
      yaw: track(t, [[0, -47], [2.2, -45.5], [4.55, -44]]),
      pitch: track(t, [[0, 9.5], [3.2, 10], [4.55, 10.5]]),
    }
  }
  if (t < 5.2) {
    // whip down to the stopped cranks and rear wheel
    const u = ramp(t, 4.55, 5.2, glide)
    const A = { height: 7.8, x: -0.24, y: 0.82, z: 0.06, yaw: -44, pitch: 10.5 }
    const B = { height: 5.62, x: -1.2, y: 0.52, z: 0.06, yaw: -25, pitch: 10.5 }
    return { height: mix(A.height, B.height, u), x: mix(A.x, B.x, u), y: mix(A.y, B.y, u), z: 0.06, yaw: mix(A.yaw, B.yaw, u), pitch: mix(A.pitch, B.pitch, u) }
  }
  if (t < 6.35) {
    return {
      height: track(t, [[5.2, 5.62], [6.35, 5.5]]),
      x: track(t, [[5.2, -1.2], [6.35, -1.27]]),
      y: track(t, [[5.2, 0.52], [6.35, 0.55]]),
      z: 0.06,
      yaw: track(t, [[5.2, -25], [6.35, -27]]),
      pitch: track(t, [[5.2, 10.5], [6.35, 10.8]]),
    }
  }
  // glide from the drivetrain close-up into the rear hub
  const u = ramp(t, 6.35, 8.74, glide)
  const A = { height: 5.5, x: -1.27, y: 0.55, z: 0.06, yaw: -27, pitch: 10.8 }
  const B = { height: 1.12, x: -1.68, y: 1.08, z: 0.3, yaw: -48, pitch: 14 }
  return { height: mix(A.height, B.height, u), x: mix(A.x, B.x, u), y: mix(A.y, B.y, u), z: mix(A.z, B.z, u), yaw: mix(A.yaw, B.yaw, u), pitch: mix(A.pitch, B.pitch, u) }
}
function macroShot(t) {
  const h = track(t, [[F.irisInStart, 8.7], [12.2, 8.55], [13.05, 7.18], [19.9, 7.05], [21.0, 7.0]])
  let punch = 0
  for (const T of [F.snap_1, F.snap_2, F.snap_3, F.lock]) {
    const a = t - T
    if (a >= 0 && a < 0.7) punch += (T === F.lock ? 0.07 : 0.15) * Math.exp(-10 * a) * Math.cos(17 * a)
  }
  return {
    height: h - punch,
    x: track(t, [[F.irisInStart, 0], [12.2, 0], [13.05, 0.30], [19.9, 0.30], [21.0, 0.2]]),
    y: track(t, [[F.irisInStart, 0.16], [12.2, 0.16], [13.05, 0.92], [19.9, 0.92], [21.0, 0.55]]),
    z: 0,
    yaw: 0,
    pitch: 0,
  }
}

export default (c) => {
  const s = studio(c, { key: 2.08, rim: 2.42, fill: 0.78, tint: 0xcfe9ff, exposure: 1.1 })
  const bike = buildBike(s), macro = buildMacro(s)
  s.main.position.set(-4.3, 7.8, 4)
  const noise = grain(c, 0.024)
  const rnd = seed(77)
  const streaks = Array.from({ length: 24 }, () => ({ a: rnd() * TAU, off: rnd(), len: 0.3 + rnd() * 0.5, w: 5 + rnd() * 7, col: rnd() > 0.42 ? '#ffffff' : '#ffd166' }))
  const snaps = [F.snap_1, F.snap_2, F.snap_3]
  const clipCircle = (cx, cy, r, fn) => {
    c.save(); c.beginPath(); c.arc(cx, cy, Math.max(0, r), 0, TAU); c.clip(); fn(); c.restore()
  }

  function poseBikeAt(t) {
    const A = wheelA(t), C = crankA(t)
    bike.rearWheel.rotation.z = -A
    bike.frontWheel.rotation.z = -A
    bike.cassette.rotation.z = -(bike.r1 / bike.r2) * C
    bike.crank.rotation.z = -C
    const cr = Math.cos(-C), sr = Math.sin(-C), { BB } = bike.root.userData
    bike.pedalR.position.set(BB.x + bike.arm * cr, BB.y + bike.arm * sr, 0)
    bike.pedalL.position.set(BB.x - bike.arm * cr, BB.y - bike.arm * sr, 0)
    for (let i = 0; i < bike.NL; i++) {
      const p = bike.chainPoint((i / bike.NL) * bike.LTOT + C * bike.r1)
      const l = bike.links[i]; l.position.set(p.x, p.y, bike.chainZ); l.rotation.z = p.r
    }
  }

  function drawBike(t) {
    macro.root.visible = false; bike.root.visible = true
    poseBikeAt(t)
    const shot = bikeShot(t)
    s.draw(shot, { focus: -0.05, blur: shot.height < 2.4 ? 1.0 : 1.5 })
    const { RW } = bike.root.userData
    const ctr = s.project(bike.rearWheel, [0, 0, 0])
    const rimR = s.project(bike.root, [RW.x + 1.08, RW.y, 0])
    const R = Math.hypot(rimR[0] - ctr[0], rimR[1] - ctr[1])
    const hub = s.project(bike.rearWheel, [0, 0, 0.27])
    const crankPx = s.project(bike.crank, [0, 0, 0.2])
    const k = bounded(R / 330, 0.62, 1.5)

    // click ripples at the cassette, one per wheel tooth passing the pawl
    let last = -1
    for (const tt of rapidTicks) { if (tt <= t) last = tt; else break }
    if (last >= 0) {
      const age = t - last
      if (age < 0.105) {
        const u = age / 0.105
        ringLine(c, hub[0], hub[1], (26 + u * 92) * k, 10 * k, '#ffffff', (1 - u) ** 1.5)
        const u2 = clamp((u - 0.16) / 0.84)
        ringLine(c, hub[0], hub[1], (22 + u2 * 68) * k, 8 * k, '#ffb23d', (1 - u2) ** 1.7)
      }
    }

    // curved rotation arrows
    const arrows = [
      [gate(t, 0.55, 1.25, 4.45, 4.95), '#ff5a1f'],
      [gate(t, 5.55, 6.05, 7.1, 7.45), '#ff5a1f'],
      [gate(t, 22.66, 22.86, 23.88, 24.02), '#ff5a1f'],
      [gate(t, 20.95, 21.2, 22.52, 22.7), '#b7ef36'],
      [gate(t, 23.9, 24.1, 25.5, 25.6), '#b7ef36'],
    ]
    for (const [a, col] of arrows) drawArcArrow(c, ctr[0], ctr[1], R * 0.76, 158 * DEG, 104 * DEG, col, { width: bounded(R * 0.048, 12, 21), head: bounded(R * 0.17, 42, 70), alpha: a * 0.97 })

    // stop callouts on the pedals
    const stopA = gate(t, 0.72, 0.86, 1.62, 1.9)
    if (stopA > 0) {
      const pop = 1 + 0.12 * Math.exp(-10 * Math.max(0, t - 0.8))
      panel(c, 'PEDALS STOP', bounded(crankPx[0] + 250, 170, 900), bounded(crankPx[1] - 195, 260, 1220), { bg: '#ef3a2e', fg: '#fff', size: 36, h: 66, padX: 26, dotColor: '#ffffff', alpha: stopA, pop })
    }
    const stopB = gate(t, 5.05, 5.2, 6.25, 6.5)
    if (stopB > 0) {
      panel(c, 'PEDALS STOPPED', bounded(crankPx[0] + 250, 180, 880), bounded(crankPx[1] - 190, 260, 1180), { bg: '#ef3a2e', fg: '#fff', size: 31, h: 58, padX: 22, dotColor: '#ffffff', alpha: stopB, pop: 1 + 0.08 * Math.exp(-10 * Math.max(0, t - 5.12)) })
    }

    // top status pills and the final two-line recap
    const popPill = (t0) => 1 + 0.1 * Math.exp(-11 * Math.max(0, t - t0)) * Math.cos(14 * Math.max(0, t - t0))
    panel(c, 'PEDAL = LOCK', 540, 242, { bg: '#b7ef36', fg: INK, size: 41, h: 74, padX: 32, dotColor: INK, alpha: gate(t, 21.0, 21.15, 22.45, 22.65), pop: popPill(21.04) })
    panel(c, 'COAST = CLICK', 540, 242, { bg: '#ff5a1f', fg: '#fff', size: 41, h: 74, padX: 32, dotColor: '#ffffff', alpha: gate(t, 22.8, 22.95, 25.5, 25.6), pop: popPill(22.86) })
    panel(c, 'PEDAL = LOCK', 540, 328, { bg: '#b7ef36', fg: INK, size: 41, h: 74, padX: 32, dotColor: INK, alpha: gate(t, 24.02, 24.16, 25.5, 25.6), pop: popPill(24.06) })

    // zoom into the hub: radial speed streaks and a title
    const zA = gate(t, 7.3, 7.7, 8.62, 8.95)
    if (zA > 0) {
      const u = clamp((t - 7.25) / (F.irisInStart - 7.25))
      c.save(); c.lineCap = 'round'
      for (const L of streaks) {
        const r0 = 150 + u * 540 + L.off * 240, r1 = r0 + 70 + L.len * 430
        c.globalAlpha = zA * (0.28 + 0.42 * L.off)
        c.strokeStyle = L.col; c.lineWidth = L.w
        c.beginPath(); c.moveTo(hub[0] + Math.cos(L.a) * r0, hub[1] + Math.sin(L.a) * r0); c.lineTo(hub[0] + Math.cos(L.a) * r1, hub[1] + Math.sin(L.a) * r1); c.stroke()
      }
      c.restore()
    }
    panel(c, 'INSIDE THE HUB', 540, 236, { bg: '#ff5a1f', fg: '#fff', size: 43, h: 78, padX: 34, dotColor: '#ffffff', alpha: gate(t, 7.76, 7.96, 8.95, 9.15), pop: popPill(7.82) })
  }

  function drawMacro(t) {
    bike.root.visible = false; macro.root.visible = true
    const st = slowPose(t)
    macro.ringG.rotation.z = -st.ringA
    macro.carrier.rotation.z = -st.carrier
    const ang = BASE_TILT + st.defl
    macro.pawl.rotation.z = ang
    macro.spring.scale.y = bounded(SPRING_L0 - 0.56 * (Math.sin(BASE_TILT) - Math.sin(ang)), 0.07, 0.37)
    const shot = macroShot(t)
    s.draw(shot, { focus: -0.02, blur: 1.3 })
    const px = 1920 / shot.height
    const tip = s.project(macro.nose, [0, 0, 0.12])
    const mid = s.project(macro.pawl, [0.74, -0.04, 0.12])
    const ringC = s.project(macro.ringG, [0, 0, 0])

    // heading at the reveal
    panel(c, 'INSIDE THE REAR HUB', 540, 176, { bg: INK, fg: '#fff', size: 35, h: 64, padX: 26, dotColor: '#ff6426', alpha: gate(t, 9.32, 9.5, 10.08, 10.34), pop: 1 + 0.1 * Math.exp(-9 * Math.max(0, t - 9.38)) })

    // labels on the cutaway
    const labA = gate(t, 10.14, 10.4, 12.24, 12.54)
    if (labA > 0) {
      const target1 = s.project(macro.root, [Math.cos(122 * DEG) * 1.82, Math.sin(122 * DEG) * 1.82, 0.2])
      drawLeader(c, [[252, 333], [282, 520], target1], labA)
      drawLeader(c, [[742, 333], [660, 500], mid], labA)
      const pop = 1 + 0.08 * Math.exp(-9 * Math.max(0, t - 10.2)) * Math.cos(14 * Math.max(0, t - 10.2))
      panel(c, 'RATCHET RING', 252, 298, { bg: INK, fg: '#fff', size: 32, h: 62, padX: 20, dotColor: '#e6b450', alpha: labA, pop })
      panel(c, 'SPRING-LOADED PAWL', 742, 298, { bg: INK, fg: '#fff', size: 32, h: 62, padX: 20, dotColor: '#ffd23f', alpha: labA, pop })
    }

    // curved arrow: ring turns clockwise while coasting, then everything drives when pedalling
    const coastM = gate(t, 9.62, 10.05, 19.9, 20.08)
    const driveM = gate(t, 20.08, 20.26, 20.9, 20.98)
    if (coastM > 0) drawArcArrow(c, ringC[0], ringC[1], 1.98 * px, 140 * DEG, 98 * DEG, '#ff5a1f', { width: bounded(px * 0.07, 14, 21), head: 62, alpha: coastM * (t < 12.4 ? 0.82 : 1) })
    if (driveM > 0) drawArcArrow(c, ringC[0], ringC[1], 1.98 * px, 140 * DEG, 98 * DEG, '#b7ef36', { width: bounded(px * 0.07, 14, 21), head: 62, alpha: driveM })

    // tooth pushes the pawl: animated down arrow while the ramp passes underneath
    if (t >= F.slowStart && t < F.snap_3) {
      const push = clamp((st.s - 0.24) / 0.12) * (1 - clamp((st.s - 0.86) / 0.06))
      drawPushArrow(c, mid[0], mid[1] - 34, push, '#ff5a1f', 1, bounded(px / 270, 0.86, 1.1))
    }

    // the snap: expanding shockwaves, rays and a bold CLICK badge
    snaps.forEach((T, i) => {
      const age = t - T
      if (age < 0) return
      const life = i === 2 ? 1.25 : 0.86
      if (age < life) {
        const u = clamp(age / 0.82), fade = Math.max(0, 1 - u)
        ringLine(c, tip[0], tip[1], 44 + u * 310, 16 * (1 - u * 0.55), '#ffffff', fade ** 1.5)
        ringLine(c, tip[0], tip[1], 26 + u * 205, 10 * (1 - u * 0.5), '#ffb23d', fade ** 1.8)
        c.save(); c.globalAlpha = fade ** 1.4; c.lineCap = 'round'; c.strokeStyle = '#ffffff'; c.lineWidth = 11
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * TAU + 0.34, r0 = 76 + u * 170, r1 = r0 + 48 + u * 72
          c.beginPath(); c.moveTo(tip[0] + Math.cos(a) * r0, tip[1] + Math.sin(a) * r0); c.lineTo(tip[0] + Math.cos(a) * r1, tip[1] + Math.sin(a) * r1); c.stroke()
        }
        c.restore()
      }
      const badgeLife = i === 2 ? 1.4 : 0.82
      if (age < badgeLife) {
        const alpha = i === 2 ? 1 - ramp(t, T + 1.12, T + 1.38) : 1 - ramp(t, T + 0.6, T + 0.82)
        const pop = 1 + 0.36 * Math.exp(-11 * age) * Math.cos(17 * age)
        panel(c, 'CLICK!', tip[0] + 190, tip[1] - 154, { bg: '#ff5a1f', fg: '#fff', size: 50, h: 86, padX: 30, alpha, pop, border: '#ffffff' })
      }
    })

    // start pedalling: pawl seats against the tooth face and locks
    if (t >= F.lock && t < 20.9) {
      const age = t - F.lock, u = clamp(age / 0.5)
      ringLine(c, tip[0], tip[1], 48 + u * 190, 14, '#b7ef36', (1 - u) ** 1.2)
      panel(c, 'LOCKED!', tip[0] + 182, tip[1] - 146, { bg: '#b7ef36', fg: INK, size: 46, h: 82, padX: 28, alpha: 1 - ramp(t, 20.72, 20.86), pop: 1 + 0.3 * Math.exp(-12 * age) * Math.cos(18 * age) })
    }
  }

  return {
    duration: timeline.duration,
    draw(t) {
      if (t < F.irisInStart) {
        backdrop(c, 'bike', t); drawBike(t)
      } else if (t < F.irisInEnd) {
        backdrop(c, 'bike', t); drawBike(t)
        const r = 1230 * ramp(t, F.irisInStart, F.irisInEnd, glide)
        clipCircle(540, 960, r, () => { backdrop(c, 'macro', t); drawMacro(t) })
        ringLine(c, 540, 960, r + 8, 28, '#ffffff', 0.94)
        ringLine(c, 540, 960, r + 32, 10, '#ffe04a', 0.86)
      } else if (t < F.irisOutStart) {
        backdrop(c, 'macro', t); drawMacro(t)
      } else if (t < F.irisOutEnd) {
        backdrop(c, 'bike', t); drawBike(t)
        const r = 1230 * (1 - ramp(t, F.irisOutStart, F.irisOutEnd, glide))
        if (r > 1) {
          clipCircle(540, 960, r, () => { backdrop(c, 'macro', t); drawMacro(t) })
          ringLine(c, 540, 960, r + 8, 28, '#ffffff', 0.94)
          ringLine(c, 540, 960, r + 32, 10, '#ffe04a', 0.86)
        }
      } else {
        backdrop(c, 'bike', t); drawBike(t)
      }
      noise()
    },
  }
}
