import * as T from 'three'
import { mesh, box, group } from './parts.js'

// Re-pitch the helix without scaling the wire gauge. Closed end turns land on
// the seats. Update an existing buffer so that scrubbing allocates no meshes.
export function spring(parent, mat, { radius = 0.44, wire = 0.048, turns = 7, at = [0, 0, 0] } = {}) {
  const n = turns * 56,
    steps = 12,
    coords = new Float32Array((n + 1) * steps * 3)
  const index = [],
    geo = new T.BufferGeometry()
  for (let i = 0; i < n; i++)
    for (let j = 0; j < steps; j++) {
      const a = i * steps + j,
        b = i * steps + ((j + 1) % steps)
      index.push(a, b, a + steps, b, b + steps, a + steps)
    }
  geo.setIndex(index)
  const pos = new T.BufferAttribute(coords, 3)
  geo.setAttribute('position', pos)
  const object = mesh(parent, geo, mat, at)
  object.frustumCulled = false
  function length(h) {
    if (h < turns * 2 * wire) throw Error('Coil binds at this stroke')
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        a = u * turns * 2 * Math.PI,
        ca = Math.cos(a),
        sa = Math.sin(a)
      for (let j = 0; j < steps; j++) {
        const b = (j * 2 * Math.PI) / steps,
          r = radius + wire * Math.cos(b)
        pos.setXYZ(i * steps + j, r * ca, wire + u * (h - 2 * wire) + wire * Math.sin(b), r * sa)
      }
    }
    pos.needsUpdate = true
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
  }
  return { object, length }
}

// A leaf clamped at the back and deflected at the tip along -Y.
export function leaf(parent, mat, at, { width = 0.28, depth = 1.3, thickness = 0.055 } = {}) {
  const joint = group(parent, at)
  const strip = box(joint, mat, [width, thickness, depth], [0, 0, depth / 2], thickness * 0.3, 5)
  const pos = strip.geometry.attributes.position,
    rest = pos.clone()
  function deflect(travel) {
    for (let i = 0; i < pos.count; i++) {
      const u = 0.5 + rest.getZ(i) / depth
      pos.setY(i, rest.getY(i) - travel * u * u * (3 - 2 * u))
    }
    pos.needsUpdate = true
    strip.geometry.computeVertexNormals()
    strip.geometry.computeBoundingSphere()
  }
  return { joint, deflect }
}
