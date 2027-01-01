import { Vector3 } from 'three'
const rad = Math.PI / 180
// Height is world units visible at the target. Pose angles are in degrees.
export function orbit(camera, { height, yaw = 0, pitch = 0, roll = 0, x = 0, y = 0, z = 0, fov = 26 }) {
  camera.fov = fov
  const d = height / (2 * Math.tan((rad * fov) / 2)),
    a = yaw * rad,
    b = pitch * rad
  camera.position.set(
    x + d * Math.sin(a) * Math.cos(b),
    y + d * Math.sin(b),
    z + d * Math.cos(a) * Math.cos(b),
  )
  camera.lookAt(x, y, z)
  camera.rotateZ(roll * rad)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  return d
}
export function project(camera, node, local = [0, 0, 0]) {
  const p = node.localToWorld(new Vector3(...local)).project(camera)
  return [540 * (1 + p.x), 960 * (1 - p.y)]
}
