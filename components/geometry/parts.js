import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export const material = (color, metalness = 0.18, roughness = 0.36, opts = {}) =>
  new T.MeshStandardMaterial({ color, metalness, roughness, ...opts })
export function attach(parent, obj, at) {
  if (at) obj.position.set(...at)
  parent.add(obj)
  return obj
}
export const group = (p, at) => attach(p, new T.Group(), at)
export function mesh(parent, geometry, mat, at) {
  const m = attach(parent, new T.Mesh(geometry, mat), at)
  m.castShadow = m.receiveShadow = true
  return m
}
export const box = (p, m, size, at, r = 0.04, segments = 3) =>
  mesh(p, r ? new RoundedBoxGeometry(...size, segments, r) : new T.BoxGeometry(...size), m, at)
export const cyl = (p, m, r, h, at, n = 64, base = r) => mesh(p, new T.CylinderGeometry(r, base, h, n), m, at)
export const ring = (p, m, r, tube, at) => mesh(p, new T.TorusGeometry(r, tube, 12, 96), m, at)
export function oval(p, m, scale, at) {
  const o = mesh(p, new T.SphereGeometry(1, 64, 40), m, at)
  o.scale.set(...scale)
  return o
}
export function profile(p, m, points, at, n = 96) {
  return mesh(
    p,
    new T.LatheGeometry(
      points.map((q) => new T.Vector2(...q)),
      n,
    ),
    m,
    at,
  )
}
// A closed stack of rounded rectangle sections, each [y,width,depth,radius].
// Equal angular sampling keeps the bevel and taper continuous through the corners.
export function loft(parent, mat, rows, at, steps = 12) {
  const v = [],
    idx = [],
    count = 4 * (steps + 1)
  for (const [y, w, d, r] of rows)
    for (let k = 0; k < 4; k++)
      for (let j = 0; j <= steps; j++) {
        const a = ((k + j / steps) * Math.PI) / 2
        v.push(
          (k === 0 || k === 3 ? 1 : -1) * (w / 2 - r) + r * Math.cos(a),
          y,
          (k < 2 ? 1 : -1) * (d / 2 - r) + r * Math.sin(a),
        )
      }
  for (let i = 0; i < rows.length - 1; i++)
    for (let j = 0; j < count; j++) {
      const a = i * count + j,
        b = i * count + ((j + 1) % count)
      idx.push(a, a + count, b, b, a + count, b + count)
    }
  const top = count * (rows.length - 1)
  for (let i = 1; i < count - 1; i++) idx.push(0, i, i + 1, top, top + i + 1, top + i)
  const geom = new T.BufferGeometry()
  geom.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  geom.setIndex(idx)
  geom.computeVertexNormals()
  return mesh(parent, geom, mat, at)
}
