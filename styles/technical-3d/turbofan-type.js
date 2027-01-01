// Component callouts only. No titles, captions, gauges or explanatory text.
import { leader } from '../../components/typography/annotations.js'
import { ramp, smooth, out } from '../../components/motion.js'

const CYAN = '#6cecff'
const WARM = '#ffb44d'

const LABELS_OUT = 12.0
const LABELS_END = 12.17

// Anchors live in each module's local space so leaders track the parts.
const PARTS = [
  {
    t: 8.91, label: 'Fan', align: 'left', at: [94, 1492], size: 46, color: CYAN,
    node: 'fanMod', local: [5.02, -1.37, 1.48],
  },
  {
    t: 9.43, label: 'Compressors', align: 'left', at: [72, 1120], size: 46, color: CYAN,
    node: 'compMod', local: [2.11, -0.74, 1.01],
  },
  {
    t: 10.15, label: 'Combustor', align: 'right', at: [1002, 714], size: 46, color: WARM,
    node: 'combMod', local: [-1.3, 1.05, 1.05],
  },
  {
    t: 10.85, label: 'Turbines', align: 'right', at: [951, 545], size: 46, color: WARM,
    node: 'turbMod', local: [-3.1, 1.2, 0.9],
  },
  {
    t: 11.35, label: 'Nozzle', align: 'right', at: [821, 245], size: 46, color: WARM,
    node: 'nozMod', local: [-5.83, .49, .58],
  },
]

export function drawType(c, t, set, eng) {
  if (t < PARTS[0].t || t > LABELS_END) return
  const fade = 1 - ramp(t, LABELS_OUT, LABELS_END, smooth)
  for (const P of PARTS) {
    const alpha = ramp(t, P.t, P.t + 0.24, out) * fade
    if (alpha <= 0.004) continue
    const anchor = set.project(eng[P.node], P.local)
    leader(c, anchor, P.at, P.label, alpha, P.color, { align: P.align, size: P.size })
  }
}
