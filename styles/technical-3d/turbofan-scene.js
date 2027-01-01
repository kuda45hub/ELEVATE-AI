// How a modern turbofan works — style 03, Technical 3D.
import * as T from 'three'
import { studio } from '../../components/lighting/studio.js'
import { grain, radial } from '../../components/typography/draw.js'
import { ramp, gate, track, mix, clamp, smooth, glide } from '../../components/motion.js'
import { makeEngine, RAD } from './turbofan-model.js'
import { makeFlow } from './turbofan-flow.js'
import { drawType } from './turbofan-type.js'

// ---------- timing (locked to the measured narration) ----------
const B = {
  sepStart: 5.72, sepEnd: 7.71, labelsIn: 8.91, labelsOut: 12.0,
  reStart: 12.02, reEnd: 12.62, cutIn: 12.25, cutOn: 12.68,
  splitIn: 12.3, compStart: 16.65, compIn: 17.3,
  ignStart: 20.47, ignOn: 21.08, turbIn: 21.55,
  shaftStart: 23.92, thrustStart: 26.95, fanJet: 27.08, nozzleJet: 29.48, pushback: 31.75, end: 35,
}

export const timeline = {
  duration: 35,
  events: {
    hook: 0.23, fan_spin: 1.3, fan_peak: 2.85,
    explode_start: B.sepStart, exploded: B.sepEnd, labels_in: B.labelsIn,
    reassemble: B.reStart, cutaway: B.cutOn, air_split: 12.43,
    bypass: 13.35, core: 15.0, compressor: 16.9,
    squeeze: 17.35, ignition: 20.55, burn: 21.06,
    turbine: 21.62, turbine_accel: 22.05, shaft: 24.02,
    fan_jet: B.fanJet, nozzle_jet: B.nozzleJet, pushback: B.pushback, end: B.end,
  },
}
timeline.captionMode = 'off'

const DT = 1 / 240
function integrate(fn, duration) {
  const n = Math.ceil(duration / DT) + 2, tab = new Float32Array(n)
  for (let i = 1; i < n; i++) tab[i] = tab[i - 1] + fn((i - 0.5) * DT) * DT
  return tab
}
function lookup(tab, t) {
  const x = Math.max(0, Math.min(t / DT, tab.length - 1.001)), i = Math.floor(x), f = x - i
  return tab[i] * (1 - f) + tab[i + 1] * f
}

function lpOmega(t) {
  if (t < B.sepStart) return mix(1.5, 2.85, ramp(t, 0.25, 2.85, glide))
  if (t < B.reStart) return mix(2.85, 1.0, ramp(t, B.sepStart, B.sepStart + 0.95, glide))
  if (t < B.compStart) return mix(1.0, 2.35, ramp(t, B.reStart, B.cutOn, glide))
  if (t < B.ignStart) return mix(2.35, 2.62, ramp(t, B.compStart, B.compIn + 0.3, glide))
  if (t < B.shaftStart) return mix(2.62, 2.76, ramp(t, B.turbIn, B.turbIn + 1.0, glide))
  return mix(2.76, 2.85, ramp(t, B.shaftStart, B.thrustStart + 1.0, glide))
}
function hpOmega(t) {
  if (t < B.sepStart) return mix(1.4, 2.55, ramp(t, 0.3, 2.7, glide))
  if (t < B.reStart) return mix(2.55, 0.9, ramp(t, B.sepStart, B.sepStart + 0.95, glide))
  if (t < B.compStart) return mix(0.9, 2.1, ramp(t, B.reStart, B.cutOn, glide))
  if (t < B.ignStart) return mix(2.1, 2.36, ramp(t, B.compStart, B.compIn + 0.3, glide))
  if (t < B.shaftStart) return mix(2.36, 2.52, ramp(t, B.turbIn, B.turbIn + 1.0, glide))
  return mix(2.52, 2.6, ramp(t, B.shaftStart, B.thrustStart + 1.0, glide))
}
function flowRate(t) {
  if (t < B.compStart) return 0.86
  if (t < B.thrustStart) return mix(0.93, 1.04, ramp(t, B.compStart, B.compIn + 0.6))
  return mix(1.04, 1.25, ramp(t, B.thrustStart, B.thrustStart + 0.8)) + 0.08 * ramp(t, B.pushback, B.pushback + 0.5)
}

function setMatsOpacity(mats, op) {
  for (const m of mats) {
    const tr = op < 0.997
    if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true }
    m.opacity = op
    m.depthWrite = op > 0.72
  }
}

// Time, yaw, elevation, crop height, roll of the model, axial target, field of view.
// The view follows the *same* engine from the fan face all the way to the nozzle.
const shots = [
  [0,     80, -14, 12.75, -15,  4.95, 32],
  [2.6,   64, -20, 16.65,-32,  3.23,  29],
  [5.72,  45, -15, 20.6, -55,  1.2,  25],
  [7.82,  35, -15, 21.8, -64,  0.64, 23],
  [11.73, 17, -13, 20.8, -69,  0.63, 23],
  [12.75, 22,  -6, 19.6, -61,  0.93, 24],
  [15.02, 34, -11, 19.0, -59,  1.24, 24],
  [16.97, 22,   7,  8.6, -41,  2.51, 26],
  [19.35, 10,   8,  7.0, -32,  1.29, 27],
  [20.49,  7,  10,  6.7, -29, -1.1,  27],
  [21.67, 14,  16,  6.7, -31, -1.45, 26],
  [23.63, 23,   6,  7.7, -41, -3.57, 25],
  [24.94, 10,   4, 18.8, -65,  0.74, 24],
  [26.57, 18,  -2, 18.6, -65,  1.02, 24],
  [27.7,  44, -15, 17.9, -58,  1.6,  24],
  [28.97, 23,  -5, 19.8, -61,  0.5,  24],
  [30.37,-14,  16, 11.3, -48, -5.0,  26],
  [31.06,-21,  19, 11.8, -49, -5.4,  26],
  [32.76,-18,   6, 21.6, -63, -0.68, 24],
  [35,     5,  -5, 20.4, -65,  0.24, 24],
]
function poseAt(t) {
  const value = col => track(t, shots.map(row => [row[0],row[col]]))
  const yaw = value(1), pitch = value(2), height = value(3)
  const tr = value(4) * RAD, fx = value(5), fov = value(6)
  return { height, yaw, pitch, fov, x: fx * Math.cos(tr), y: fx * Math.sin(tr), z: 0, tilt: tr }
}

// X-ray the actual concentric shafts for the return trip to the fan. Use
// each shaft's own geometry so the ends stay registered with the rotors.
function driveHighlight(shaft, outer) {
  const mat = new T.ShaderMaterial({
    transparent:true,depthTest:false,depthWrite:false,
    uniforms:{t:{value:0}, strength:{value:0}, outer:{value:+outer}, angle:{value:0}},
    vertexShader:`
      varying vec3 vN, vP;
      void main(){
        vP=position;
        vN=normalize(normalMatrix*normal);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float t, strength, outer, angle;
      varying vec3 vN, vP;
      void main(){
        float edge=1.-abs(normalize(vN).z);
        float u=vP.x+.5;
        float turn=.5+.5*cos(5.*(atan(vP.z,vP.y)-angle));
        float pulse=fract((t*1.19-u*mix(3.,2.,outer)));
        float light=(1.-smoothstep(.01,.34,pulse))*smoothstep(.0,.06,pulse);
        float rim=smoothstep(.12,.5,edge);
        vec3 base=mix(vec3(.018,.64,1.15),vec3(1.45,.56,.03),outer);
        vec3 color=base*(.37+rim+.34*turn+light)+vec3(.6)*light*rim;
        float a=mix(.91,.09+.88*rim,outer);
        gl_FragColor=vec4(color,strength*a*smoothstep(u-.04,u+.04,t*1.45));
      }`,
  })
  const m=new T.Mesh(shaft.geometry,mat)
  m.renderOrder=outer?12:11
  shaft.add(m)
  return (t,a,angle)=>{
    m.visible=a>0.001
    mat.uniforms.t.value=t
    mat.uniforms.strength.value=a
    mat.uniforms.angle.value=angle
  }
}

export function turbofanFilm(c) {
  const set = studio(c, { exposure: 1.02, key: 3.0, rim: 3.4, fill: 0.6, tint: 0x89e6ff })
  set.scene.environmentIntensity = 0.67
  Object.assign(set.main.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 0.2, far: 40 })
  set.main.shadow.camera.updateProjectionMatrix()
  set.main.shadow.mapSize.set(2048, 2048)

  const assembly = new T.Group()
  set.scene.add(assembly)
  const eng = makeEngine(assembly)
  const flow = makeFlow(assembly, eng.combMod)
  const {
    mats, nacFull, nacCut, fanMod, fanRotor, compMod, compLP, compHP,
    combMod, turbMod, turbHP, turbLP, nozMod, shaftLP, shaftHP, shaftRings, pulseLP, pulseHP,
  } = eng
  const lpXray = driveHighlight(shaftLP,false), hpXray = driveHighlight(shaftHP,true)
  mats.shaftLP.emissive.set('#2fd8ff'); mats.shaftHP.emissive.set('#ffb553')
  const coolLight = new T.PointLight(0x49d8ff, 0, 11, 2)
  coolLight.position.set(5.0, 0.4, 2.4)
  assembly.add(coolLight)

  // Give the two nacelles independent material copies so they can cross-fade.
  const fullMats = new Set(), cutMats = new Set()
  nacFull.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); fullMats.add(o.material) } })
  nacCut.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); cutMats.add(o.material) } })

  const tabLP = integrate(lpOmega, 35), tabHP = integrate(hpOmega, 35), tabFlow = integrate(flowRate, 36)
  const noise = grain(c, 0.05)

  return {
    duration: 35,
    draw(seconds) {
      const t = Math.max(0, Math.min(34.999, seconds))
      const pose = poseAt(t)
      assembly.rotation.z = pose.tilt

      // --- exploded stack and shell states ---
      const explode = ramp(t, B.sepStart, B.sepEnd, glide) * (1 - ramp(t, B.reStart, B.reEnd, glide))
      const offFan = explode * 1.45, offComp = explode * 0.65, offComb = explode * -0.05
      const offTurb = explode * -0.8, offNoz = explode * -2.04
      fanMod.position.x = offFan; compMod.position.x = offComp; combMod.position.x = offComb
      turbMod.position.x = offTurb; nozMod.position.x = offNoz
      const fullOp = 1 - ramp(t, B.sepStart + 0.05, B.sepEnd - 0.1, smooth)
      nacFull.visible = fullOp > 0.004
      setMatsOpacity(fullMats, fullOp)
      const cutOp = ramp(t, B.cutIn, B.cutOn, smooth)
      nacCut.visible = cutOp > 0.004
      setMatsOpacity(cutMats, cutOp)

      // --- spool rotation ---
      const lpA = 0.73 * lookup(tabLP, t), hpA = lookup(tabHP, t)
      fanRotor.rotation.x = lpA
      compLP.rotation.x = lpA * 1.0 + 0.2
      compHP.rotation.x = hpA + 0.7
      turbLP.rotation.x = lpA + 0.35
      turbHP.rotation.x = hpA + 0.1

      // --- shafts and energy pulses ---
      const lpL = -4.52 + offTurb, lpR = 4.98 + offFan
      const hpL = -3.16 + offTurb, hpR = 2.38 + offComp
      shaftLP.position.x = (lpL + lpR) / 2; shaftLP.scale.x = lpR - lpL
      shaftHP.position.x = (hpL + hpR) / 2; shaftHP.scale.x = hpR - hpL
      shaftRings[0].position.x = lpL + 0.06; shaftRings[1].position.x = lpR - 0.06
      shaftRings[2].position.x = hpL + 0.08; shaftRings[3].position.x = hpR - 0.08
      const shaftGlow = gate(t, B.shaftStart - 0.08, B.shaftStart + 0.73, B.thrustStart - 0.25, B.thrustStart + 0.27)
      lpXray(t-B.shaftStart,shaftGlow,lpA)
      hpXray(t-B.shaftStart,shaftGlow,hpA)
      mats.shaftLP.emissiveIntensity = 0.34 * shaftGlow
      mats.shaftHP.emissiveIntensity = 0.3 * shaftGlow
      mats.shaftAccent.opacity = 0.25 + 0.75 * shaftGlow
      pulseLP.forEach((m, k) => {
        const f = (t * 0.72 + k / pulseLP.length) % 1
        m.position.x = mix(lpL + 0.15, lpR - 0.15, f)
        m.material.opacity = shaftGlow * Math.pow(Math.sin(Math.PI * f), 0.8) * 0.95
        m.visible = m.material.opacity > 0.01
      })
      pulseHP.forEach((m, k) => {
        const f = (t * 0.95 + k / pulseHP.length) % 1
        m.position.x = mix(hpL + 0.15, hpR - 0.15, f)
        m.material.opacity = shaftGlow * Math.pow(Math.sin(Math.PI * f), 0.8) * 0.95
        m.visible = m.material.opacity > 0.01
      })

      // --- combustion ---
      const burn = ramp(t, B.ignStart, B.ignOn, smooth)
      const flick = 1 + 0.055 * Math.sin(t * 17.3) + 0.035 * Math.sin(t * 29.1 + 1.2)
      mats.liner.emissiveIntensity = burn * 0.22
      mats.nozzleHot.emissiveIntensity = burn * 0.3
      mats.hpt.emissiveIntensity = burn * (0.42 + 0.14 * Math.sin(t * 9))
      mats.lpt.emissiveIntensity = burn * 0.19
      eng.fire.visible = burn > 0.001
      eng.fire.material.uniforms.clock.value = t
      eng.fire.material.uniforms.power.value = burn*(1-.83*shaftGlow)
      eng.burnLight.intensity = burn * 21 * flick
      eng.burnLight2.intensity = burn * 11 * flick
      // --- flow ---
      const heroFlow = gate(t, 0.58, 1.8, 4.7, 5.76)
      const flowIn = t < B.cutIn ? 0 : ramp(t, 12.27, 12.86, smooth)
      const intakeOnly = t < 6.0
      const bypassW = track(t, [[0, 1], [16.65, 1], [17.3, 0.28], [23.85, 0.28], [24.35, 0.42], [26.9, 0.42], [27.6, 1.45], [29.4, 1.45], [29.95, 1.25], [31.85, 1.55], [35, 1.55]])
      const coreW = track(t, [[0, 1], [16.65, 1], [17.3, 1.35], [23.85, 1.35], [24.35, 0.75], [26.9, 0.75], [27.6, 1.15], [29.4, 1.2], [29.95, 1.65], [31.85, 1.5], [35, 1.5]])
      const flowScale = track(t, [[0, 0.85], [16.65, 1], [23.85, 1], [24.35, 0.62], [26.6, 0.62], [27.5, 0.96], [29.4, 0.96], [29.9, 1.08], [31.85, 1.0], [35, 1.0]])
      const flowOpacity = Math.max(heroFlow * 0.77, flowIn * flowScale) * (1-.69*shaftGlow)
      const fB = heroFlow > 0 && flowIn < 0.001 ? 1 : bypassW * (1-.67*gate(t,29.08,29.81,31.08,31.91))
      const fC = heroFlow > 0 && flowIn < 0.001 ? 1 : coreW * (1-.79*gate(t,12.8,13.52,14.9,15.95))
      const uPix = c.canvas.height / (2 * Math.tan(pose.fov * RAD * 0.5))
      flow.update({
        clock: lookup(tabFlow, t), time: t, opacity: flowOpacity, bypass: fB, core: fC,
        burn, intakeOnly: intakeOnly && flowOpacity > 0, uPix,
      })
      coolLight.intensity = flowOpacity * 12 * (1 - 0.35 * clamp((t - 12) / 2))

      // --- scene lighting & 3D pass ---
      set.scene.environmentRotation.y = 0.25 + t * 0.105
      set.main.position.x = -5 + 2.0 * Math.sin(t * 0.42)
      set.main.position.y = 8 + 0.6 * Math.sin(t * 0.31)
      const depthBlur = track(t, [[0, 0.62], [5.5, 0.42], [9.8, 0.48], [12.2, 0.48], [17.3, 0.42], [23.8, 0.42], [27.9, 0.5], [35, 0.52]])

      // Keep transparent streaks sharp at the far depth of the alpha pass.
      const blur = mix(depthBlur,0.027,Math.max(heroFlow,flowIn))
      set.renderer.toneMappingExposure = 1.0 - .46 * shaftGlow
      // background
      c.fillStyle = '#080c12'
      c.fillRect(0, 0, 1080, 1920)
      radial(c, 310 + t * 10, 820, 1080, 1240, ['#374655', '#1d2731', '#090d13'])
      radial(c, 160, 430, 900, 1000, ['#2c5f7744', '#14384b22', '#12232f00'])
      const floorGlow = 1690 + 45 * Math.sin(t * 0.25)
      radial(c, 540, floorGlow, 430, 96, ['#03060ad8', '#05080c66', '#070a0f00'])

      set.draw(pose, { blur, focus: -0.72 })

      if(burn > 0) {
        const [x,y] = set.project(combMod,[-1.24,.15,.67])
        const radius = 5300/pose.height
        c.save()
        c.globalCompositeOperation='screen'
        c.globalAlpha=burn*flick*(1-.9*shaftGlow)
        radial(c,x,y,radius,radius,['#ff7c222d','#ff54100e','#fe490400'])
        c.restore()
      }
      noise()
      drawType(c, t, set, eng)
    },
  }
}
