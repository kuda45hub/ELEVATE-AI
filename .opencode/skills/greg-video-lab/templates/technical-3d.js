// Copy with "npm run lab -- new technical-3d my-film". Replace the two
// subassemblies and the pose function together for a different machine.
import { studio } from '../components/lighting/studio.js'
import { group, material, cyl, ring } from '../components/geometry/parts.js'
import { spring } from '../components/geometry/mechanism.js'
import { gate, track } from '../components/motion.js'
import { type, radial } from '../components/typography/draw.js'
import { leader } from '../components/typography/annotations.js'

const spec = { duration: 12, turns: 9, color: '#ef942e', stroke: 1.05, yaw: 29, title: 'Coil suspension' }
import { score } from '../components/cues.js'
const beats = { exploded_view: 0.04, reassemble: 0.44, press: 0.62, release: 0.79 }
export const timeline = score(spec.duration, beats)
export default function build(c) {
  const s = studio(c),
    fixed = group(s.scene),
    slider = group(s.scene)
  const steel = material('#bacbd8', 0.91, 0.22),
    alloy = material('#2d4258', 0.66, 0.29)
  const paint = material(spec.color, 0.48, 0.24)
  cyl(fixed, alloy, 0.49, 2.43, [0, -1.45, 0])
  cyl(fixed, steel, 0.57, 0.15, [0, -0.31, 0])
  cyl(fixed, alloy, 0.94, 0.19, [0, -1.5, 0])
  cyl(slider, steel, 0.273, 3.12, [0, 0.34, 0])
  cyl(slider, alloy, 0.94, 0.2, [0, 1.8, 0])
  for (const [part, y] of [
    [slider, 2.43],
    [fixed, -3.1],
  ]) {
    ring(part, alloy, 0.445, 0.17, [0, y, 0])
    ring(part, steel, 0.308, 0.062, [0, y, 0.036])
  }
  const springSeat = -1.405
  const coil = spring(s.scene, paint, {
    at: [0, springSeat, 0],
    radius: 0.77,
    wire: 0.092,
    turns: spec.turns,
  })
  return {
    duration: spec.duration,
    draw(seconds) {
      const t = seconds / spec.duration,
        spread = gate(t, beats.exploded_view, 0.26, beats.reassemble, 0.6)
      const travel = spec.stroke * gate(t, beats.press, 0.75, beats.release, 0.94)
      slider.position.y = 2.05 * spread - travel
      fixed.position.y = -1.5 * spread
      coil.length(1.7 - travel - springSeat)
      c.fillStyle = '#090d12'
      c.fillRect(0, 0, 1080, 1920)
      radial(c, 480, 850, 820, 1150, ['#37404b', '#090d12'])
      s.scene.environmentRotation.y = t * 1.7
      s.draw({
        height: 10.8 + 4.9 * spread,
        y: 0.45,
        yaw: track(t, [
          [0, -spec.yaw],
          [0.56, spec.yaw],
          [1, -6],
        ]),
        pitch: 11,
      })
      type(c, spec.title, 90, 236, 88, { limit: 900 })
      const a = gate(t, 0.2, 0.26, 0.43, 0.5)
      leader(c, s.project(slider, [0, 0.12, 0.25]), [940, 580], 'Rod', a, spec.color, { align: 'right' })
      leader(c, s.project(coil.object, [-0.72, 1.4, 0.24]), [98, 1050], 'Coil', a, spec.color)
      leader(c, s.project(fixed, [0.46, -1.7, 0.05]), [950, 1420], 'Body', a, spec.color, { align: 'right' })
    },
  }
}
