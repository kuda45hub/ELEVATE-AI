import { clamp, seed } from '../motion.js'

export function layer(c, alpha, draw) {
  if (alpha <= 0) return
  c.save()
  c.globalAlpha *= clamp(alpha)
  draw()
  c.restore()
}
export function type(
  c,
  text,
  x,
  y,
  size,
  {
    font = 'DM',
    weight = 600,
    fill = '#f4f8fe',
    align = 'left',
    tracking = -0.045,
    limit = Infinity,
    stroke = 0,
  } = {},
) {
  c.save()
  c.font = weight + ' ' + size + 'px ' + font
  c.letterSpacing = tracking * size + 'px'
  c.textAlign = align
  c.textBaseline = 'alphabetic'
  const w = c.measureText(text).width
  const scale = Math.min(1, limit / w)
  c.translate(x, y)
  c.scale(scale, 1)
  c.fillStyle = c.strokeStyle = fill
  if (stroke) {
    c.lineWidth = stroke
    c.strokeText(text, 0, 0)
  } else c.fillText(text, 0, 0)
  c.restore()
  return w * scale
}
export const mono = (c, s, x, y, size, color, align = 'left', tracking = 0.08) =>
  type(c, s, x, y, size, { fill: color, font: 'Mono', weight: 400, align, tracking })
export function line(c, points, color, width = 2) {
  c.beginPath()
  for (const p of points) c.lineTo(...p)
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}
export function dot(c, x, y, r, color) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
}
export function radial(c, x, y, w, h, colors) {
  c.save()
  c.translate(x, y)
  c.scale(w, h)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  c.fillStyle = g
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}
// Repeatable microtexture, generated once, never animated.
export function grain(c, strength = 0.045, n = 39) {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 320
  const g = tile.getContext('2d'),
    im = g.createImageData(320, 320),
    r = seed(n)
  for (let i = 0; i < im.data.length; i += 4) {
    const l = r() * 255
    im.data.set([l, l, l, 255], i)
  }
  g.putImageData(im, 0, 0)
  const noise = c.createPattern(tile, 'repeat')
  return () =>
    layer(c, strength, () => {
      c.globalCompositeOperation = 'overlay'
      c.fillStyle = noise
      c.fillRect(0, 0, 1080, 1920)
    })
}
