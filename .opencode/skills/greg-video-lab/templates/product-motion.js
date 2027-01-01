// A fresh, working product. Run "npm run lab -- new product-motion my-speaker".
import { studio } from '../components/lighting/studio.js'
import { group, material, cyl, box, ring } from '../components/geometry/parts.js'
import { ramp, track, glide, gate } from '../components/motion.js'
import { grain, radial, layer, mono } from '../components/typography/draw.js'
import { wordmark } from '../components/typography/wordmark.js'

const spec = {
  duration: 10,
  brand: 'HALO',
  line: 'POCKET SPEAKER',
  accent: '#ffa742',
  back: '#6523d2',
  ribs: 60,
}
import { score } from '../components/cues.js'
const beats = { light: 0.1, reveal: 0.14, brand: 0.49 }
export const timeline = score(spec.duration, beats)
export default function build(c) {
  const s = studio(c, { tint: 0xffa955 }),
    product = group(s.scene),
    noise = grain(c)
  const metal = material('#212333', 0.57, 0.32),
    mat = material('#0a0c18', 0.06, 0.51)
  const lamp = material(spec.accent, 0.4, 0.22, { emissive: spec.accent })
  cyl(product, mat, 1.29, 2.69, [0, 0, 0])
  for (let i = 0; i < spec.ribs; i++) {
    const a = (2 * Math.PI * i) / spec.ribs
    const rib = box(product, metal, [0.067, 2.42, 0.115], [1.288 * Math.sin(a), 0, 1.288 * Math.cos(a)], 0.03)
    rib.rotation.y = a
  }
  for (const side of [-1, 1]) {
    cyl(product, metal, 1.345, 0.18, [0, side * 1.3, 0])
    const rim = ring(product, metal, 1.25, 0.096, [0, side * 1.379, 0])
    rim.rotation.x = Math.PI / 2
  }
  cyl(product, mat, 1.17, 0.079, [0, 1.38, 0])
  const halo = ring(product, lamp, 0.92, 0.028, [0, 1.434, 0])
  halo.rotation.x = Math.PI / 2
  return {
    duration: spec.duration,
    draw(sec) {
      const t = sec / spec.duration,
        u = ramp(t, beats.reveal, 0.59, glide)
      c.fillStyle = '#12082b'
      c.fillRect(0, 0, 1080, 1920)
      radial(c, 440 + 270 * u, 910, 1180, 1310, [spec.back, '#110624'])
      product.rotation.z = track(t, [
        [0, -0.42],
        [0.6, 0.37],
        [1, 0.03],
      ])
      lamp.emissiveIntensity = gate(t, beats.light, 0.2, 0.85, 0.99) * 2
      s.scene.environmentRotation.y = t * 3
      s.draw(
        { height: 3 + 5.4 * u, y: 1.37 - 0.73 * u, pitch: 69 - 48 * u, yaw: 120 * t },
        { focus: -0.61, blur: 2 },
      )
      layer(c, ramp(t, beats.brand, 0.62), () => {
        wordmark(c, spec.brand, 480, 890, (t - 0.45) * spec.duration)
        mono(c, spec.line, 540, 1630, 36, spec.accent, 'center')
      })
      noise()
    },
  }
}
