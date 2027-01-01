import { pulseFilm } from '../styles/product-motion/scene.js'
import { score, buds } from '../components/cues.js'
export const timeline = score(15, buds, 15)
timeline.captionMode='srt'
// Optional phrases on the existing edit. Remove this array to use newly measured dialogue.
timeline.captions=[
  [5.52,"Lose the wires."],
  [6.567,""],
  [12.96,"Pulse. ARC 01."],
  [14.777,""]
]
export default (ctx) =>
  pulseFilm(ctx, {
    duration: timeline.duration,
    brand: 'PULSE',
    model: 'ARC 01',
    shellColor: '#161923',
    blue: '#004cff',
    accent: '#36f9ff',
  })
