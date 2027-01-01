import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cameraAt, islandCenter, timeline } from '../examples/greenland.js'
import { localFrame, projection } from '../styles/relief-map/mercator.js'
import { arcPath, pathPoint } from '../components/maps/trail.js'
import regions from '../assets/regions.js'

function close(a, b, eps = 1e-8) {
  assert.ok(Math.abs(a - b) < eps, `${a} differs from ${b}`)
}

test('the entire globe fits and stays circular as Earth turns', () => {
  let startX, endX
  for (let frame = 750; frame < timeline.duration * 30; frame++) {
    const pose = cameraAt(frame / 30)
    const P = projection(pose)
    assert.equal(pose.sphere, 1)
    assert.ok(pose.S <= 510 && pose.cy > pose.S && pose.cy + pose.S < 1920)
    const { world } = localFrame(pose.center)
    const center = P(pose.center)
    close(center[0], 540)
    close(center[1], pose.cy)
    for (let i = 0; i < 24; i++) {
      const angle = (i * Math.PI) / 12
      const [x, y, z] = P(world([Math.cos(angle), Math.sin(angle), 0]))
      close(z, 0)
      close(Math.hypot(x - 540, y - pose.cy), pose.S)
    }
    const [x, , z] = P([18, 10])
    assert.ok(z > 0 && P(islandCenter(0))[2] > 0)
    startX ??= x
    endX = x
  }
  assert.ok(startX - endX > 250)
})

test('carrying Greenland south preserves the coastline on the sphere', () => {
  const home = localFrame(islandCenter(0))
  const shore = regions.GRL[0].filter((_, i) => i % 40 === 0)
  for (const u of [0, 0.2, 0.5, 0.8, 1]) {
    const frame = localFrame(islandCenter(u))
    for (const ll of shore) {
      const original = home.local(ll)
      const moved = frame.local(frame.world(original))
      original.forEach((value, i) => close(moved[i], value))
    }
  }
  const map = projection({ center: [0, 30], S: 400, cy: 805, roll: 0 })
  const height = (u) => {
    const { world } = localFrame(islandCenter(u))
    const ys = shore.map((ll) => map(world(home.local(ll)))[1])
    return Math.max(...ys) - Math.min(...ys)
  }
  assert.ok(height(0) > 3 * height(1))
})

test('moving arc starts and ends at its pins in the rolled chart frame', () => {
  for (const t of [1.3, 2, 2.8, 3.4]) {
    const pose = cameraAt(t)
    const P = projection(pose)
    const a = P([-44.7, 61.3]),
      b = P([-8.8, 22])
    const points = arcPath(a, b, 0.36)
    const center = P(pose.center)
    close(center[0], 540)
    close(center[1], pose.cy)
    for (const k of [0, 1]) {
      close(pathPoint(points, 0)[k], a[k])
      close(pathPoint(points, 1)[k], b[k])
    }
  }
})
