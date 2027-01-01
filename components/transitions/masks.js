import { clamp } from '../motion.js'
export function rise(c, progress, base, height, draw) {
  if (progress <= 0) return
  c.save()
  c.beginPath()
  c.rect(0, base - height, 1080, height * 1.23)
  c.clip()
  c.translate(0, height * 1.3 * (1 - clamp(progress)))
  draw()
  c.restore()
}
export function iris(c, x, y, radius, draw) {
  if (radius <= 0) return
  c.save()
  c.beginPath()
  c.arc(x, y, radius, 0, 2 * Math.PI)
  c.clip()
  draw()
  c.restore()
}
export function diagonal(c, p, color, slope = 300) {
  if (p <= 0 || p >= 1) return
  const y = (1920 + slope + 400) * p
  c.fillStyle = color
  c.beginPath()
  for (const point of [
    [0, y],
    [1080, y - slope],
    [1080, y - slope - 400],
    [0, y - 400],
  ])
    c.lineTo(...point)
  c.closePath()
  c.fill()
}
