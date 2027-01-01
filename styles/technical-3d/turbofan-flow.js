// Animated airflow, flame embers and their deterministic path solver.
import * as T from 'three'
import { seed } from '../../components/motion.js'

const TAU = Math.PI * 2
const XMAX = 10.5, XMIN = -10.5, INV = 1023
const B_HI = 234, N_TOTAL = 360
const N_CORE = N_TOTAL - B_HI

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const mix = (a, b, u) => a + (b - a) * u
const smooth = (u) => u * u * (3 - 2 * u)

function pw(x, xs, ys) {
  if (x <= xs[0]) return ys[0]
  if (x >= xs[xs.length - 1]) return ys[ys.length - 1]
  let i = 0
  while (i < xs.length - 2 && x > xs[i + 1]) i++
  const u = (x - xs[i]) / (xs[i + 1] - xs[i])
  return mix(ys[i], ys[i + 1], u)
}

// radius envelopes [lo, hi] from intake to free jet, sorted by ascending x
const BYPASS = [
  [-10.5, 1.28, 2.55], [-9.0, 1.32, 2.32], [-7.5, 1.42, 2.12], [-6.2, 1.52, 1.99],
  [-5.2, 1.62, 1.93], [-4.3, 1.82, 1.98], [-3.2, 1.88, 2.06], [-2.0, 1.88, 2.15],
  [-0.5, 1.84, 2.38], [1.0, 1.82, 2.50], [2.5, 1.85, 2.64], [3.8, 1.88, 2.66],
  [4.8, 1.95, 2.64], [5.3, 2.08, 2.64], [5.7, 2.08, 2.40], [7.0, 2.25, 2.65],
  [9.0, 2.30, 3.0], [10.5, 2.35, 3.15],
]
const CORE = [
  [-10.5, 0.30, 1.58], [-9.5, 0.16, 1.34], [-7.5, 0.18, 1.08], [-6.4, 0.28, 1.04],
  [-5.6, 0.50, 1.28], [-4.9, 0.76, 1.46], [-4.4, 0.92, 1.39], [-3.8, 0.82, 1.30],
  [-3.2, 0.74, 1.22], [-2.72, 0.69, 1.15], [-2.2, 0.66, 1.16], [-1.2, 0.64, 1.18],
  [-0.35, 0.66, 1.16], [0.1, 0.80, 0.99], [0.45, 0.92, 0.945], [0.75, 0.90, 0.95],
  [1.2, 0.875, 0.995], [1.7, 0.84, 1.075], [2.2, 0.805, 1.145], [2.8, 0.78, 1.20],
  [3.4, 0.74, 1.24], [3.95, 0.72, 1.28], [4.3, 0.76, 1.34], [5.0, 0.78, 1.38],
  [5.6, 0.76, 1.45], [7.0, 0.80, 1.62], [9.0, 0.82, 1.80], [10.5, 0.88, 1.95],
]
const xsB = BYPASS.map((v) => v[0]), loB = BYPASS.map((v) => v[1]), hiB = BYPASS.map((v) => v[2])
const xsC = CORE.map((v) => v[0]), loC = CORE.map((v) => v[1]), hiC = CORE.map((v) => v[2])

function bypassSpeed(x) { return x > 5.2 ? 4.8 : x > -4.4 ? 5.0 : 7.4 }
function coreSpeed(x) {
  if (x > 5.0) return 4.6
  if (x > 0.5) return 4.2
  if (x > -2.2) return 3.3
  if (x > -4.9) return 5.3
  return 8.1
}

function buildPath(speedFn) {
  let t = 0, x = XMAX
  const ts = [0], xs = [x]
  while (x > XMIN + 1e-6) {
    const dx = 0.025
    t += dx / speedFn(x - dx * 0.5)
    x -= dx
    ts.push(t); xs.push(x)
  }
  const T = ts[ts.length - 1]
  const inv = new Float32Array(INV + 1)
  let j = 0
  for (let k = 0; k <= INV; k++) {
    const target = (k / INV) * T
    while (j < ts.length - 2 && ts[j + 1] < target) j++
    const f = clamp((target - ts[j]) / (ts[j + 1] - ts[j] || 1))
    inv[k] = mix(xs[j], xs[j + 1], f)
  }
  return { T, inv }
}
const PB = buildPath(bypassSpeed), PC = buildPath(coreSpeed)

const swirlB = (x) => (x >= 5.0 ? 0 : -0.3 * (1 - Math.exp((x - 5.0) / 1.4)))
const swirlC = (x) => (x >= 5.0 ? 0 : -0.62 * (1 - Math.exp((x - 5.0) / 2.0)))

function pointOf(type, x, lane, theta0) {
  let r
  if (type === 0) r = mix(pw(x, xsB, loB), pw(x, xsB, hiB), lane)
  else r = mix(pw(x, xsC, loC), pw(x, xsC, hiC), lane)
  const a = theta0 + (type === 0 ? swirlB(x) : swirlC(x))
  return [x, r * Math.cos(a), r * Math.sin(a)]
}

function setColor(arr, i, r, g, b, amp) {
  const p = i * 3
  arr[p] = r * amp; arr[p + 1] = g * amp; arr[p + 2] = b * amp
}

function coreHue(x, burn) {
  // cold and compressed air first, then combustion heats it
  const sq = smooth(clamp((4.3 - x) / 3.8))
  let r = mix(0.26, 0.72, sq), g = mix(0.82, 0.97, sq), b = 1.0
  const f = burn * clamp((-0.28 - x) / 0.35)
  if (f > 0) {
    let hg, hb
    if (x > -1.6) {
      const u = clamp((-0.35 - x) / 1.25)
      hg = mix(0.86, 0.64, u); hb = mix(0.46, 0.2, u)
    } else {
      const u = clamp((-1.6 - x) / 5.0)
      hg = mix(0.56, 0.28, u); hb = mix(0.15, 0.05, u)
    }
    r = mix(r, 1.0, f); g = mix(g, hg, f); b = mix(b, hb, f)
  }
  return [r, g, b]
}

const POINT_VERT = `attribute float size; attribute vec3 color; varying vec3 vColor; uniform float uPix;
void main(){ vColor=color; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=max(1.0,size*uPix/max(0.2,-mv.z)); gl_Position=projectionMatrix*mv; }`
const POINT_FRAG = `varying vec3 vColor; uniform float uOpacity;
void main(){ float gain=max(max(vColor.r,vColor.g),vColor.b); if(gain<.015) discard; vec2 p=gl_PointCoord*2.0-1.0; float d=length(p); if(d>1.0) discard; float g=pow(1.0-d,2.3); float core=1.-smoothstep(0.0,0.42,d); vec3 c=vColor*(0.28+0.9*g+1.0*core); gl_FragColor=vec4(c*uOpacity,(g*0.85+core*0.65)*uOpacity*min(1.,gain)); }`

function pointsMaterial() {
  return new T.ShaderMaterial({
    uniforms: { uPix: { value: 900 }, uOpacity: { value: 0 } },
    vertexShader: POINT_VERT, fragmentShader: POINT_FRAG,
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  })
}

// Bake streamlines at equal transit-time intervals. The vertex shader widens
// them in view space so their width stays smooth on oblique and head-on shots.
function streamlines(parent, type, path, count, offset) {
  const pts = [], timing = [], axes = [], indices = []
  const segments = 196
  for (let i = 0; i < count; i++) {
    const theta = offset + TAU * i / count
    const lane = 0.11 + 0.78 * ((i * 0.618034 + 0.43) % 1)
    const curve = []
    for (let j = 0; j <= segments; j++) {
      const x = path.inv[Math.round(INV * j / segments)]
      curve.push(new T.Vector3(...pointOf(type, x, lane, theta)))
    }
    for (let j = 0; j <= segments; j++) {
      const tangent = new T.Vector3().subVectors(curve[Math.min(segments, j+1)],curve[Math.max(0,j-1)]).normalize()
      const k = pts.length/3
      for (const side of [-1,1]) {
        pts.push(...curve[j].toArray())
        timing.push(j / segments * path.T, side, (i * 0.3887) % 1)
        axes.push(...tangent.toArray())
      }
      if (j < segments) indices.push(k,k+1,k+2, k+1,k+3,k+2)
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setIndex(indices)
  geometry.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  geometry.setAttribute('timing',new T.Float32BufferAttribute(timing,3))
  geometry.setAttribute('axisDir',new T.Float32BufferAttribute(axes,3))
  const uniforms = {
    clock:{value:0}, front:{value:0}, strength:{value:0}, fire:{value:0}, intake:{value:0}, inner:{value:type},
  }
  const mat = new T.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false, side:T.DoubleSide,
    vertexShader:`
      attribute vec3 timing, axisDir;
      varying vec3 vFlow;
      varying float x;
      uniform float inner;
      void main(){
        x=position.x;
        vFlow=timing;
        vec4 p=modelViewMatrix*vec4(position,1.);
        vec3 axis=mat3(modelViewMatrix)*axisDir;
        vec2 widthDir=normalize(vec2(-axis.y,axis.x)+vec2(.00001));
        float size=mix(.105,.079,inner) * (1.+.65*smoothstep(5.5,9.,-x));
        p.xy+=widthDir*size*timing.y;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 vFlow;
      varying float x;
      uniform float clock, front, strength, fire, intake, inner;
      void main(){
        float phase=fract((clock-vFlow.x)*mix(1.32,1.6,inner) + vFlow.z);
        float trail=(1.-smoothstep(.0,.52,phase))*smoothstep(.0,.038,phase);
        float d=abs(vFlow.y);
        float spine=1.-smoothstep(.018,.255,d);
        float aura=(1.-d)*(1.-d);
        float vis=smoothstep(-10.45,-7.7,x)*(1.-smoothstep(7.65,10.48,x));
        vis*=mix(smoothstep(front-1.,front+.75,x),smoothstep(4.96,5.55,x),intake);
        float hot=fire*inner*smoothstep(.48,1.5,-x);
        vec3 cool=mix(vec3(.004,.62,1.26),vec3(.055,1.06,1.34),inner);
        vec3 col=mix(cool,vec3(1.75,.245,.013),hot);
        col+=spine*trail*mix(vec3(.3,.93,1.), vec3(1.5,.71,.06),hot);
        float a=(spine*(.19+.73*trail)+aura*(.1+.51*trail))*strength*vis;
        gl_FragColor=vec4(col, min(.95,a));
      }`,
  })
  mat.forceSinglePass=true
  const mesh = new T.Mesh(geometry,mat)
  mesh.renderOrder = 3
  parent.add(mesh)
  return (time, strength, burn, intakeOnly, split) => {
    mesh.visible = strength > .001
    uniforms.clock.value=time
    uniforms.front.value=split
    uniforms.strength.value=strength
    uniforms.fire.value=burn
    uniforms.intake.value=+intakeOnly
  }
}

export function makeFlow(assembly, combMod) {
  const outerStream = streamlines(assembly,0,PB,19,0.16)
  const innerStream = streamlines(assembly,1,PC,10,0.26)
  const rnd = seed(417)
  const parts = []
  for (let i = 0; i < N_TOTAL; i++) {
    const type = i < B_HI ? 0 : 1
    const k = type === 0 ? i : i - B_HI
    const cnt = type === 0 ? B_HI : N_CORE
    parts.push({
      type,
      phase0: (k + 0.12 + 0.76 * rnd()) / cnt,
      lane: (k * 0.61803398875 + 0.31 * rnd()) % 1,
      theta: ((k * 0.38196601125 + rnd()) % 1) * TAU,
      size: type === 0 ? 0.095 + 0.075 * rnd() : 0.09 + 0.085 * rnd(),
      gain: 0.82 + 0.36 * rnd(),
    })
  }
  const linePos = new Float32Array(N_TOTAL * 2 * 3)
  const lineCol = new Float32Array(N_TOTAL * 2 * 3)
  const ptPos = new Float32Array(N_TOTAL * 3)
  const ptCol = new Float32Array(N_TOTAL * 3)
  const ptSize = new Float32Array(N_TOTAL)
  parts.forEach((p, i) => { ptSize[i] = p.size })

  const lineGeo = new T.BufferGeometry()
  lineGeo.setAttribute('position', new T.BufferAttribute(linePos, 3).setUsage(T.DynamicDrawUsage))
  lineGeo.setAttribute('color', new T.BufferAttribute(lineCol, 3).setUsage(T.DynamicDrawUsage))
  lineGeo.boundingSphere = new T.Sphere(new T.Vector3(), 30)
  const lineMat = new T.ShaderMaterial({
    uniforms:{strength:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`attribute vec3 color; varying vec3 rgb;
      void main(){rgb=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 rgb; uniform float strength;
      void main(){
        float a=max(rgb.r,max(rgb.g,rgb.b))*strength;
        if(a<.01) discard;
        gl_FragColor=vec4(rgb,min(1.,a));
      }`,
  })
  const lines = new T.LineSegments(lineGeo, lineMat)
  lines.frustumCulled = false; lines.renderOrder = 5
  assembly.add(lines)

  const ptGeo = new T.BufferGeometry()
  ptGeo.setAttribute('position', new T.BufferAttribute(ptPos, 3).setUsage(T.DynamicDrawUsage))
  ptGeo.setAttribute('color', new T.BufferAttribute(ptCol, 3).setUsage(T.DynamicDrawUsage))
  ptGeo.setAttribute('size', new T.BufferAttribute(ptSize, 1))
  ptGeo.boundingSphere = new T.Sphere(new T.Vector3(), 30)
  const ptMat = pointsMaterial()
  const points = new T.Points(ptGeo, ptMat)
  points.frustumCulled = false; points.renderOrder = 6
  assembly.add(points)

  // ---------- combustion embers ----------
  const NF = 55
  const frnd = seed(921)
  const flames = []
  for (let i = 0; i < NF; i++) {
    flames.push({
      phi: frnd() * TAU, r: 0.72 + 0.38 * frnd(), speed: (0.8 + 1.5 * frnd()) * (frnd() < 0.5 ? -1 : 1),
      xAmp: 0.2 + 0.32 * frnd(), xFreq: 0.6 + 0.9 * frnd(), xPh: frnd() * TAU,
      size: 0.085 + 0.16 * frnd(), hot: frnd(), flick: 3 + 5 * frnd(), fph: frnd() * TAU,
    })
  }
  const fPos = new Float32Array(NF * 3), fCol = new Float32Array(NF * 3), fSize = new Float32Array(NF)
  const fGeo = new T.BufferGeometry()
  fGeo.setAttribute('position', new T.BufferAttribute(fPos, 3).setUsage(T.DynamicDrawUsage))
  fGeo.setAttribute('color', new T.BufferAttribute(fCol, 3).setUsage(T.DynamicDrawUsage))
  fGeo.setAttribute('size', new T.BufferAttribute(fSize, 1).setUsage(T.DynamicDrawUsage))
  fGeo.boundingSphere = new T.Sphere(new T.Vector3(-1.28, 0, 0), 6)
  const fMat = pointsMaterial()
  const flamePts = new T.Points(fGeo, fMat)
  flamePts.frustumCulled = false; flamePts.renderOrder = 7
  combMod.add(flamePts)

  function update({ clock, time, opacity, bypass, core, burn, intakeOnly, uPix }) {
    const split = 8.2-(time-12.3)*8.5
    outerStream(clock, opacity * bypass, burn, intakeOnly, split)
    innerStream(clock, opacity * core, burn, intakeOnly, split)
    ptMat.uniforms.uPix.value = uPix
    ptMat.uniforms.uOpacity.value = opacity
    lineMat.uniforms.strength.value = opacity * 0.62
    points.visible = opacity > 0.002
    lines.visible = opacity > 0.002
    if (opacity > 0.002) {
      for (let i = 0; i < N_TOTAL; i++) {
        const p = parts[i], isB = p.type === 0
        const path = isB ? PB : PC
        let phase = (p.phase0 + clock / path.T) % 1
        if (phase < 0) phase += 1
        const x = path.inv[Math.floor(phase * INV)]
        const weight = isB ? bypass : core
        const vis = intakeOnly ? smooth(clamp((x - 5.0) / 0.38)) : smooth(clamp((x - split + 1) / 1.75))
        const w = weight * vis * p.gain * smooth(clamp((10.5 - Math.abs(x)) / 2.0))
        const dx = isB ? 0.25 : 0.21
        const xt = Math.max(XMIN, x + dx)
        const tailVis = intakeOnly ? smooth(clamp((xt - 5.0) / 0.38)) : 1
        const head = pointOf(p.type, x, p.lane, p.theta)
        const tail = pointOf(p.type, xt, p.lane, p.theta)
        let cr, cg, cb
        if (!isB) {
          const h0 = coreHue(x, burn)
          cr = h0[0]; cg = h0[1]; cb = h0[2]
        } else {
          const u = clamp((5.2 - x) / 14)
          cr = mix(0.22, 0.34, u); cg = mix(0.82, 0.9, u); cb = 1.0
        }
        ptPos[i * 3] = head[0]; ptPos[i * 3 + 1] = head[1]; ptPos[i * 3 + 2] = head[2]
        setColor(ptCol, i, cr, cg, cb, w)
        setColor(lineCol, i * 2, cr, cg, cb, w * 0.95)
        setColor(lineCol, i * 2 + 1, cr, cg, cb, w * tailVis * 0.13)
        linePos[i * 6] = head[0]; linePos[i * 6 + 1] = head[1]; linePos[i * 6 + 2] = head[2]
        linePos[i * 6 + 3] = tail[0]; linePos[i * 6 + 4] = tail[1]; linePos[i * 6 + 5] = tail[2]
      }
      ptGeo.attributes.position.needsUpdate = true
      ptGeo.attributes.color.needsUpdate = true
      lineGeo.attributes.position.needsUpdate = true
      lineGeo.attributes.color.needsUpdate = true
    }

    // combustion embers, only alive while burning
    fMat.uniforms.uPix.value = uPix
    fMat.uniforms.uOpacity.value = burn * 0.95
    flamePts.visible = burn > 0.004
    if (flamePts.visible) {
      const fx = -1.28
      for (let i = 0; i < NF; i++) {
        const f = flames[i]
        const a = f.phi + time * f.speed
        const r = f.r + 0.035 * Math.sin(a * 2.0 + f.xPh)
        const x = fx + f.xAmp * Math.sin(a * f.xFreq + f.xPh + time * 0.35)
        fPos[i * 3] = x; fPos[i * 3 + 1] = r * Math.cos(a); fPos[i * 3 + 2] = r * Math.sin(a)
        const fl = 0.66 + 0.34 * Math.sin(time * f.flick + f.fph)
        fSize[i] = f.size * (0.8 + 0.35 * fl)
        setColor(fCol, i, 1.0, mix(0.38, 0.82, f.hot), mix(0.06, 0.34, f.hot), fl * 0.95)
      }
      fGeo.attributes.position.needsUpdate = true
      fGeo.attributes.color.needsUpdate = true
      fGeo.attributes.size.needsUpdate = true
    }
  }

  return { points, lines, flamePts, update }
}
