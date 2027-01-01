import { clamp, ramp, mix } from '../motion.js'

// Path2D paints the exact same path measured by the browser's SVG engine.
// No coordinates in this module are geographic.
export function pathMetric(d) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  svg.setAttribute('d', d)
  const length = svg.getTotalLength(),
    path = new Path2D(d)
  if (!(length > 0)) throw Error('Route must have positive length')
  return {
    length,
    path,
    d,
    point(u) {
      const { x, y } = svg.getPointAtLength(clamp(u) * length)
      return [x, y]
    },
  }
}
export function itinerary(stops, legs) {
  if (stops.length < 2 || legs.length !== stops.length - 1)
    throw Error('Need one leg between each pair of stops')
  const routes = legs.map(({ d, start, end }, i) => {
    const r = pathMetric(d)
    if (!(end > start && start >= (i ? legs[i - 1].end : 0))) throw Error('Check timing of leg ' + (i + 1))
    for (const k of [0, 1]) {
      const [x, y] = r.point(k),
        [tx, ty] = stops[i + k].at
      if (Math.hypot(x - tx, y - ty) > 1) throw Error('Leg ' + (i + 1) + ' misses stop ' + (i + k + 1))
    }
    return { ...r, start, end }
  })
  const total = routes.reduce((sum, r) => sum + r.length, 0)
  const marks = [0]
  for (const r of routes) marks.push(marks.at(-1) + r.length / total)
  return {
    routes,
    marks,
    at(t) {
      const progress = routes.map(({ start, end }) => ramp(t, start, end))
      const index = routes.findIndex((r) => t < r.end)
      const i = index < 0 ? routes.length - 1 : index
      const u = progress[i],
        location = routes[i].point(u)
      return { progress, location, i, u, distance: mix(marks[i], marks[i + 1], u) }
    },
  }
}
export function inkRoute(c, plan, state, red, zoom) {
  c.save()
  c.lineJoin = c.lineCap = 'round'
  for (const [i, { length, path }] of plan.routes.entries()) {
    c.strokeStyle = '#a35f50aa'
    c.lineWidth = 4 / zoom
    c.setLineDash([3 / zoom, 15 / zoom])
    c.stroke(path)
    const d = length * state.progress[i]
    if (d <= 0) continue
    c.setLineDash(d === length ? [] : [d, length + 12])
    c.strokeStyle = '#fff6e5'
    c.lineWidth = 17 / zoom
    c.stroke(path)
    c.strokeStyle = red
    c.lineWidth = 10 / zoom
    c.stroke(path)
  }
  c.restore()
}
