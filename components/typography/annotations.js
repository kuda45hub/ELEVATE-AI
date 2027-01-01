import { layer, line, dot, type } from './draw.js'
import { mix } from '../motion.js'
export function leader(c, anchor, [x, y], label, progress, color, { size = 37, align = 'left' } = {}) {
  layer(c, progress, () => {
    const [ax, ay] = anchor
    const s = align === 'left' ? 1 : -1
    const elbow = x + s * Math.min(115, Math.abs(ax - x) * 0.6)
    const py = y + 18
    line(
      c,
      [
        [ax, ay],
        [mix(ax, elbow, progress), mix(ay, py, progress)],
        [mix(ax, x, progress), mix(ay, py, progress)],
      ],
      color,
      2.2,
    )
    dot(c, ax, ay, 11, '#111927bd')
    dot(c, ax, ay, 5.5, color)
    c.shadowColor = '#050916'
    c.shadowBlur = 10
    type(c, label, x, y - 12 * (1 - progress), size, { align, weight: 570, tracking: -0.025 })
  })
}
