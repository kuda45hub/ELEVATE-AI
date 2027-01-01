import { buds as k } from '../../components/cues.js'
import { studio } from '../../components/lighting/studio.js'
import { group } from '../../components/geometry/parts.js'
import { ramp, glide, track, mix, gate, out } from '../../components/motion.js'
import { layer, type, mono, radial, grain } from '../../components/typography/draw.js'
import { wordmark } from '../../components/typography/wordmark.js'
import { iris, rise } from '../../components/transitions/masks.js'
import { earbud, chargingCase } from './hardware.js'

function field(c, t, options) {
  const { blue, night, accent } = options
  c.fillStyle = night
  c.fillRect(0, 0, 1080, 1920)
  radial(c, 620 + 290 * Math.sin(t * 0.7), 1000 + 280 * Math.cos(t * 0.62), 1300, 1450, [
    blue,
    '#09278e',
    night,
  ])
  radial(c, 950 - 500 * Math.sin(t * 0.49), 1180 - 200 * Math.sin(t), 960, 990, [
    '#199cff99',
    '#1360ff48',
    '#2069ff00',
  ])
  const a = gate(t, 4.94, 5.36, 8.77, 10.34)
  layer(c, a, () => {
    c.translate(540, 938 + 80 * Math.sin(t))
    c.rotate(-0.32 + (t - 5) * 0.24)
    c.scale(1, 0.66 + 0.24 * Math.sin(t))
    for (let i = 0; i < 15; i++) {
      const u = ((i + (t - 4.9) * 2.8) % 15) / 15
      c.beginPath()
      c.arc(0, 0, 140 + u * 1640, 0, 2 * Math.PI)
      c.globalAlpha = a * Math.sin(Math.PI * u) ** 2 * 0.46
      c.strokeStyle = accent
      c.lineWidth = 2 + (1 - u) * 9
      c.stroke()
    }
  })
}
function glow(c, set, object, at, w, a, accent) {
  const [x, y] = set.project(object, at)
  layer(c, a, () => {
    c.globalCompositeOperation = 'screen'
    radial(c, x, y, w, w * 0.7, [accent, accent + '36', accent + '00'])
  })
}
export function pulseFilm(c, config = {}) {
  const o = {
    duration: 15,
    brand: 'PULSE',
    model: 'ARC 01',
    accent: '#36f9ff',
    blue: '#004cff',
    night: '#02092b',
    ...config,
  }
  const set = studio(c, { tint: 0x5fbfff, exposure: 0.84, key: 1.94, rim: 4.65, fill: 0.36 })
  const rig = group(set.scene),
    buds = [earbud(rig, -1, o), earbud(rig, 1, o)],
    holder = chargingCase(rig, o)
  const noise = grain(c, 0.06)
  const { brand, accent } = o
  return {
    duration: o.duration,
    draw(seconds) {
      const t = (seconds * 15) / o.duration
      const tr = (rows) => track(t, rows)
      const sweep = ramp(t, k.light, 1.77, glide)
      const close = ramp(t, k.close, k.lid_shut, glide)
      const charged = ramp(t, k.charge, 11.17)
      const dock = ramp(t, 7.68, 10.19, glide)
      const second = t >= k.orbit
      field(c, t, o)
      layer(c, 1 - ramp(t, 0.01, 2.82), () => {
        c.fillStyle = '#02051bb8'
        c.fillRect(0, 0, 1080, 1920)
      })
      const intro = gate(t, 2.42, 2.72, 4.61, 4.98)
      layer(c, intro, () => {
        wordmark(c, brand, 456, 916, t - 2.36, { size: 347 })
        mono(c, 'T R U E   W I R E L E S S', 540, 1630, 29, accent, 'center', 0.035)
      })
      const floor = gate(t, 8.38, 9.3, 15.4, 16)
      layer(c, floor, () => {
        radial(
          c,
          540,
          tr([
            [7.95, 2010],
            [9.62, 1500],
            [11.63, 1490],
            [12.85, 1505],
            [15, 1490],
          ]),
          508,
          89,
          ['#010421ee', '#03052f99', '#04093300'],
        )
      })
      const pitch = tr([
        [0, 12],
        [2, 0],
        [4.96, 4],
        [k.orbit, 1],
        [7.72, 8],
        [9.72, 36],
        [11.56, 27],
        [13.79, 17],
        [15, 18],
      ])
      const pose = {
        pitch,
        height: !second
          ? tr([
              [0, 2.42],
              [1.79, 2.75],
              [3.26, 7.15, glide],
              [4.96, 6.95],
            ])
          : tr([
              [5, 6.98],
              [7.42, 7.24],
              [9.24, 11.74, glide],
              [11.27, 9.9],
              [12.91, 10.45],
              [15, 9.76],
            ]),
        x: second
          ? 0
          : tr([
              [0, -0.38],
              [1.6, 0.23],
              [3.49, 0],
            ]),
        y: !second
          ? tr([
              [0, 0.06],
              [1.66, 0.1],
              [3.22, 0.29],
              [5, 0.16],
            ])
          : tr([
              [5, 0.02],
              [7.6, 0.02],
              [9.52, 0.31],
              [11.46, 0.31],
              [13.04, 0.6],
              [15, 0.52],
            ]),
        yaw: !second
          ? tr([
              [0, -17],
              [2.3, 11],
              [5, -12],
            ])
          : tr([
              [5, 8],
              [7.76, -9],
              [9.54, -21],
              [11.74, 14],
              [13.17, 25],
              [15, 12],
            ]),
        roll: !second
          ? tr([
              [0, 19],
              [2.54, -12],
              [4.95, 5],
            ])
          : tr([
              [5, -13],
              [7.65, 7],
              [10, 0],
              [12, 4],
              [13.82, -5],
              [15, -3],
            ]),
        fov: 30,
      }
      const caseY = tr([
        [k.case_rise, -6.7],
        [9.43, -1.2, glide],
        [11.38, -0.47],
        [12.9, -0.38],
        [15, -0.24],
      ])
      holder.body.visible = t >= k.case_rise
      holder.body.position.y = caseY
      holder.pose(1 - close, charged)
      const reveal = ramp(t, k.reveal, 3.32, glide)
      buds.forEach((bud, i) => {
        const s = i === 0 ? -1 : 1,
          b = bud.body
        const land = ramp(t, 8.67 + i * 0.32, i ? k.right_snap : k.left_snap, glide)
        b.visible = (i === 0 || t > k.reveal) && close < 0.995
        // Freeze the final transform in the local space of each well.
        if (!second) {
          if (!i) {
            b.position.set(-0.614 * reveal, 0.61 * reveal, 0.21 * reveal)
            b.rotation.set(
              tr([
                [0, 0.11],
                [1.88, 1.12],
                [3.49, 1.51],
                [5, 1.2],
              ]),
              tr([
                [0, -0.54],
                [2.26, 0.48],
                [4.97, -0.08],
              ]),
              -0.79 + 0.72 * reveal,
              'YXZ',
            )
          } else {
            b.position.set(3.3 - 2.83 * reveal, -2.16 + 1.185 * reveal, -0.66 + 0.59 * reveal)
            b.rotation.set(-0.63 - 0.28 * reveal, -2.55 + 0.88 * (t - 2), 0.75, 'YXZ')
          }
        } else {
          const u = t - 5
          const x = s * (0.57 + 0.07 * Math.sin(u * 1.4))
          const y = -s * (0.802 + 0.12 * Math.cos(u * 1.29)) + 0.51 * dock
          b.position.set(mix(x, 1.018 * s, dock), mix(y, caseY + 0.012, land), mix(0.2 * s, 0, dock))
          const spin = ramp(t, 5, 8.75)
          const align = ramp(t, 7.41 + i * 0.16, 9.67 + i * 0.28, glide)
          b.rotation.set(
            (i ? 1.82 - 0.54 * spin : 1.14 + 0.65 * spin) * (1 - align),
            (i ? -0.33 + 1.13 * spin : 0.78 - 1.57 * spin) * (1 - align),
            (i ? -0.55 + 0.95 * spin : 0.66 - 1.18 * spin) * (1 - align),
            'YXZ',
          )
        }
        bud.charge((1 - charged * 0.87) * sweep, sweep)
      })
      set.main.intensity = tr([
        [0, 0.21],
        [1.62, 2.09],
        [4, 1.92],
        [6.8, 2.45],
        [11, 2.15],
        [12.27, 1.75],
        [14, 2.21],
      ])
      set.main.position.x = -5 + 2.8 * Math.sin(t * 1.8)
      set.scene.environmentIntensity = tr([
        [0, 0.16],
        [1.6, 0.69],
        [4.88, 0.57],
        [6, 0.76],
        [11, 0.64],
        [12.5, 0.39],
        [14, 0.68],
      ])
      set.scene.environmentRotation.y = -0.82 + t * 0.53 + 0.38 * Math.sin(t * 1.8)
      set.draw(pose, {
        blur: tr([
          [0, 10],
          [2.4, 4],
          [4, 2.5],
          [8, 2.4],
          [10.5, 1.3],
          [15, 1.84],
        ]),
        focus: mix(-0.42, -0.96, dock),
      })
      for (const bud of buds) {
        if (!bud.body.visible) continue
        const lit = gate(t, 0.48, 1.5, 2.45, 3)
        if (lit) glow(c, set, bud.body, [0.24, 0.42, -0.4], 180, lit * 0.19, accent)
      }
      if (charged) glow(c, set, holder.light, [0, 0, 0], 106, 0.45 * charged, accent)
      // Cover the cut with a growing disc originating on the illuminated face.
      if (t > k.wipe && t < 5.43) {
        const [x, y] = second ? [321, 691] : set.project(buds[0].mark)
        const u = ramp(t, k.wipe, 5.024, (v) => v * v)
        const v = ramp(t, 5.024, 5.43, out)
        const r = 2020 * u
        // A wave front overtakes the lens. Cut inside it, then reveal through
        // its center. The entire screen is covered only at the edit.
        c.save()
        if (second) {
          c.beginPath()
          c.rect(0, 0, 1080, 1920)
          c.moveTo(x + 1730 * v, y)
          c.arc(x, y, 1730 * v, 0, Math.PI * 2, true)
          c.clip('evenodd')
        }
        for (const [scale, color] of [
          [1, accent],
          [0.95, '#006bff'],
          [0.86, '#062aa8'],
          [0.78, '#081859'],
        ]) {
          iris(c, x, y, r * scale, () => {
            c.fillStyle = color
            c.fillRect(0, 0, 1080, 1920)
          })
        }
        c.restore()
      }
      layer(c, gate(t, 5.24, 5.77, 7.56, 8.1), () => {
        rise(c, ramp(t, 5.24, 5.9, out), 391, 175, () =>
          type(c, 'Lose the', 92, 391, 157, { font: 'Outfit', weight: 670, limit: 908, tracking: -0.044 }),
        )
        rise(c, ramp(t, 5.52, 6.14, out), 1601, 199, () =>
          type(c, 'wires.', 983, 1601, 193, {
            font: 'Outfit',
            weight: 720,
            tracking: -0.053,
            fill: accent,
            align: 'right',
          }),
        )
      })
      layer(c, ramp(t, 12.39, 12.96), () => {
        wordmark(c, brand, 512, 898, t - 12.45, { size: 330, weight: 810 })
        mono(c, o.model + '   /   TRUE WIRELESS EARBUDS', 540, 618, 28, accent, 'center')
      })
      noise()
    },
  }
}
