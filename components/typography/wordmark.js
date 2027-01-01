import { ramp, out } from '../motion.js'
import { type } from './draw.js'
// Fit the whole word first. Per-letter masks lift off one shared baseline.
export function wordmark(
  c,
  text,
  y,
  width,
  t,
  { size = 310, weight = 800, fill = 'white', tracking = -0.004, spacing = 0.043 } = {},
) {
  c.save()
  c.font = weight + ' ' + size + 'px Outfit'
  const widths = [...text].map((ch) => c.measureText(ch).width)
  const w = widths.reduce((a, b) => a + b, 0) + tracking * size * (widths.length - 1)
  c.translate(540 - width / 2, y)
  c.scale(width / w, 1)
  c.beginPath()
  c.rect(-50, -size, w + 100, size * 1.15)
  c.clip()
  for (const [i, ch] of [...text].entries()) {
    const p = ramp(t, i * spacing, i * spacing + 0.59, out)
    type(c, ch, 0, (1 - p) * size * 1.06, size, { font: 'Outfit', weight, fill, tracking: 0 })
    c.translate(widths[i] + tracking * size, 0)
  }
  c.restore()
}
