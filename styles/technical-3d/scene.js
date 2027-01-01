import { key as k } from '../../components/cues.js'
import { studio } from '../../components/lighting/studio.js'
import { ramp, gate, track, out, glide, mix } from '../../components/motion.js'
import { layer, grain, radial, mono, type, line, dot } from '../../components/typography/draw.js'
import { leader } from '../../components/typography/annotations.js'
import { rise } from '../../components/transitions/masks.js'
import { makeSwitch } from './switch.js'

export function switchFilm(c, options = {}) {
  const {
    duration = 14,
    accent = '#66f3ff',
    warm = '#ffb34b',
    headline = ['Inside a', 'keystroke.'],
    yaw = 38,
    macro = 3.34,
    model = makeSwitch,
  } = options
  const set = studio(c, { exposure: 0.97 })
  const object = model(set.scene, options)
  const { base, cap, coil, plunger, pad, lid } = object
  const noise = grain(c, 0.048)
  function chapter(t0, a, label, title, sub, color = accent) {
    layer(c, a, () => {
      const p = ramp(t0, 0, 0.54, out)
      c.translate(0, 24 * (1 - p) - (sub ? 0 : 28))
      for (let k = 0; k < 3; k++)
        line(
          c,
          [
            [105 + k * 14, 202],
            [117 + k * 14, 174],
          ],
          color,
          7,
        )
      mono(c, label, 172, 198, 26, color, 'left', 0.115)
      rise(c, p, 320, 112, () => type(c, title, 99, 320, 104, { weight: 660, tracking: -0.06, limit: 878 }))
      if (sub)
        rise(c, ramp(t0, 0.07, 0.54, out), 435, 115, () =>
          type(c, sub, 99, 435, 128, { weight: 660, tracking: -0.065, limit: 880 }),
        )
    })
  }
  return {
    duration,
    draw(seconds) {
      const t = (seconds * 14) / duration
      const spread = gate(t, k.exploded_view, k.separated, k.reassemble, k.assembled)
      const cut = gate(t, k.cutaway, 6.48, k.returned, 12.67)
      const press = gate(t, k.press, k.switch_pressed, k.release, k.returned)
      const { signal } = object.pose({ spread, cut, press })
      const dive = gate(t, 7.03, 8.82, 9.83, 11.31)
      const pitch = track(t, [
        [0, 39],
        [1.87, 25],
        [3.69, 16],
        [5, 12],
        [6.64, 5],
        [9, 3],
        [10.65, 6],
        [11.6, 10],
        [14, 32],
      ])
      const pose = {
        yaw: track(t, [
          [0, -yaw],
          [2, -23],
          [4.95, 8],
          [6.83, 6],
          [9, -7],
          [11.17, -2],
          [14, yaw],
        ]),
        pitch,
        height: track(t, [
          [0, 12.47],
          [1.55, 12.04],
          [3.55, 17.72, glide],
          [4.93, 17.45],
          [6.77, 9.5, glide],
          [8.89, macro],
          [9.69, macro - 0.24],
          [11.52, 10.25],
          [14, 11.2],
        ]),
        y: track(t, [
          [0, 1.86],
          [1.47, 1.53],
          [3.6, 0.4],
          [5, 0.33],
          [6.68, 0.68],
          [8.77, -0.115],
          [9.84, -0.14],
          [11.46, 0.89],
          [14, 0.95],
        ]),
        x: 0.82 * dive,
        z: 0.24 * dive,
        fov: 24 + 4 * dive,
      }
      c.fillStyle = '#090d13'
      c.fillRect(0, 0, 1080, 1920)
      radial(c, 300 + (400 * t) / 14, 802, 1060, 1190, ['#374451', '#1e2630', '#0a0e14'])
      radial(c, 110, 490, 950, 1020, ['#375b703e', '#173a4d1f', '#15253000'])
      const floorY = track(t, [
        [0, 1710],
        [1.54, 1650],
        [3.6, 1590],
        [4.9, 1590],
        [6.55, 1590],
        [8.11, 2100],
        [10.65, 2110],
        [11.8, 1660],
        [14, 1640],
      ])
      radial(c, 540, floorY, 465 - spread * 117, 83, ['#04060ae1', '#05060a6c', '#06080b00'])
      set.scene.environmentRotation.y = -0.54 + t * 0.112
      set.main.position.x = -5 + 2 * Math.sin(t * 0.56)
      set.draw(pose, {
        blur: mix(2.8, 0.36, Math.max(spread, cut)) + 3.2 * dive,
        focus: mix(-0.93, -0.09, dive),
      })
      layer(c, gate(t, 6.87, 7.53, 10.66, 11.4), () => {
        const shade = c.createLinearGradient(0, 0, 0, 1920)
        for (const [u, color] of [
          [0, '#080e17fa'],
          [0.145, '#090f19dd'],
          [0.324, '#0b101900'],
          [0.656, '#0b101900'],
          [0.814, '#0b1019e9'],
          [1, '#080e17fa'],
        ])
          shade.addColorStop(u, color)
        c.fillStyle = shade
        c.fillRect(0, 0, 1080, 1920)
      })
      noise()
      chapter(t + 0.52, 1 - ramp(t, 1.5, 2.18), 'MECHANICAL SWITCH', ...headline)
      const parts = [
        [cap, [0.83, 2.65, 1.83], 955, 259, 'Keycap', 'right'],
        [lid, [-1.31, 1.07, 1.26], 104, 497, 'Housing', 'left'],
        [plunger, [0.53, 1.54, 0.18], 938, 806, 'Stem', 'right'],
        [coil.object, [-0.395, 0.81, 0.13], 102, 984, 'Spring', 'left'],
        [object.moving, [0.04, 0, 0.088], 964, 1225, 'Contacts', 'right'],
      ]
      parts.forEach(([node, pos, x, y, text, align], i) => {
        const a = gate(t, 2.51 + i * 0.167, 3.03 + i * 0.167, 4.95 + i * 0.044, 5.37 + i * 0.044)
        if (a)
          leader(c, set.project(node, pos), [x, y], text, a, i === 4 ? warm : accent, { align, size: 40 })
      })
      const force = gate(t, 6.11, 6.49, 7.45, 7.79)
      chapter(t - 6.11, force, '01   PRESS', 'Spring compresses')
      layer(c, force, () => {
        const [x, y] = set.project(plunger, [0, 0.51, 0.76])
        const b = y + 100 + 35 * press
        line(
          c,
          [
            [x - 181, b - 86],
            [x - 181, b],
          ],
          accent,
          5,
        )
        line(
          c,
          [
            [x - 201, b - 21],
            [x - 181, b],
            [x - 161, b - 21],
          ],
          accent,
          5,
        )
      })
      const contact = gate(t, 7.8, 8.25, 10.24, 10.51)
      chapter(t - 7.8, contact, '02   CONTACT', 'Contacts meet', null, warm)
      if (signal) {
        const [x, y] = set.project(pad, [0, 0, 0.14])
        const u = ramp(t, 8.55, 9.36, out)
        layer(c, 0.9, () => {
          c.globalCompositeOperation = 'screen'
          radial(c, x, y, 140, 140, ['#ffb648b2', '#eb58022f', '#ff660000'])
        })
        layer(c, 1 - u, () => {
          c.strokeStyle = warm
          c.lineWidth = 3
          c.beginPath()
          c.arc(x, y, 38 + 125 * u, 0, Math.PI * 2)
          c.stroke()
        })
      }
      layer(c, contact, () => {
        const x = 360,
          y = 1606
        line(
          c,
          [
            [x, y],
            [487, y],
          ],
          warm,
          4,
        )
        line(
          c,
          [
            [593, y],
            [1080 - x, y],
          ],
          warm,
          4,
        )
        line(
          c,
          [
            [487, y],
            [593, signal ? y : y - 68],
          ],
          warm,
          6,
        )
        for (const i of [487, 593]) {
          dot(c, i, y, 13, warm)
          dot(c, i, y, 7, '#131821')
        }
        mono(c, signal ? 'SIGNAL ON' : 'SIGNAL OFF', 540, y + 78, 30, warm, 'center')
      })
      chapter(t - 10.53, gate(t, 10.53, 10.9, 12.04, 12.34), '03   RELEASE', 'Spring lifts stem')
      chapter(t - 12.35, ramp(t, 12.35, 12.88), 'MECHANICAL SWITCH', 'Ready again.')
    },
  }
}
