import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { clamp, ramp, glide, gate, track, seed } from '../components/motion.js'
import { orbit, project } from '../components/cameras/orbit.js'
import { spring, leaf } from '../components/geometry/mechanism.js'
import { itinerary } from '../components/maps/route.js'

test('ramps and holds include exact boundaries', () => {
  assert.deepEqual([-7, 0, 0.5, 1, 9].map(clamp), [0, 0, 0.5, 1, 1])
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5, 6].map((t) => gate(t, 1, 2, 4, 5)),
    [0, 0, 1, 1, 1, 0, 0],
  )
  assert.equal(ramp(1, 1, 1), 1)
  const keys = [
    [0, -12],
    [4, 8, glide],
    [6, 10],
  ]
  assert.deepEqual(
    [8, 2, 4, 0, -1, 5].map((t) => track(t, keys)),
    [10, -2, 8, -12, -12, 9],
  )
})
test('resetting a seed recovers the same visual choices', () => {
  const sample = (n) => Array.from({ length: 64 }, seed(n))
  assert.deepEqual(sample(9), sample(9))
  assert.notDeepEqual(sample(1), sample(2))
})
test('camera points the center pixel at its target after yaw and roll', () => {
  const cam = new T.PerspectiveCamera(24, 9 / 16, 0.2, 100)
  const marker = new T.Group()
  marker.position.set(2, -1, 1)
  for (const yaw of [-80, -13, 48, 78]) {
    orbit(cam, { height: 7, pitch: 24, roll: 15, yaw, x: 2, y: -1, z: 1 })
    const [x, y] = project(cam, marker)
    assert.ok(Math.hypot(x - 540, y - 960) < 1e-5)
  }
})
test('wire retains its gauge while the coil changes pitch', () => {
  const coil = spring(new T.Group(), new T.MeshStandardMaterial(), { turns: 7, wire: 0.05 })
  for (const h of [2, 0.8, 1.3]) {
    coil.length(h)
    coil.object.geometry.computeBoundingBox()
    const { min, max } = coil.object.geometry.boundingBox
    assert.ok(Math.abs(min.y) < 1e-6 && Math.abs(max.y - h) < 1e-5)
    assert.ok(Math.abs(max.x - 0.49) < 1e-5)
  }
  assert.throws(() => coil.length(0.69), /binds/)
})
test('the flexing leaf returns to its actual rest shape', () => {
  const { deflect, joint } = leaf(new T.Group(), new T.MeshStandardMaterial(), [1, 0, -0.5])
  const pos = joint.children[0].geometry.attributes.position
  const saved = pos.array.slice()
  deflect(0.4)
  assert.notDeepEqual(saved, pos.array)
  deflect(0)
  assert.deepEqual(saved, pos.array)
})
test('a route needs one leg between each stop', () => {
  assert.throws(() => itinerary([{ at: [0, 0] }, { at: [2, 3] }], []), /one leg/)
})
