// Reference frames come only from decoded final films. Run after rendering all
// examples at 1080. Frames are indexed from zero.
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { root } from './server.mjs'
const frames = [
  ['channel','relief-map',{ terrain: 29, badges: 131, tunnel: 370 }],
  ['kingdom','relief-map',{ border: 215, elevation: 331 }],
  ['bounce','action-short',{ drop: 60, collision: 208, replay: 391 }],
  ['pacific','geo-short',{ plane: 137, sphere: 265, distance: 430 }],
  ['switch', 'technical-3d', { stack: 120, stroke: 208, contact: 277 }],
  ['pulse', 'product-motion', { edge: 45, duo: 107, dock: 323 }],
  ['parcel', 'documentary-map', { crossing: 102, hub: 196, delivery: 419 }],
]
const encode = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args])
for (const [name, style, stills] of frames) {
  if(process.argv.length>2&&!process.argv.slice(2).includes(name)) continue
  for (const [key, frame] of Object.entries(stills)) {
    const file = join(root, 'styles', style, key + '.jpg')
    encode(
      '-i',
      join(root, 'renders', name + '-1080.mp4'),
      '-vf',
      "select='eq(n," + frame + ")',scale=720:1280:flags=lanczos",
      '-frames:v',
      '1',
      '-q:v',
      '2',
      file,
    )
    console.log(file)
  }
}
const header = ['technical-3d/stack', 'product-motion/duo', 'documentary-map/delivery']
encode(
  ...header.flatMap((s) => ['-i', join(root, 'styles', s + '.jpg')]),
  '-filter_complex',
  'hstack=inputs=3,scale=1296:768:flags=lanczos',
  '-frames:v',
  '1',
  '-q:v',
  '2',
  join(root, 'assets', 'gallery.jpg'),
)
