import { switchFilm } from '../styles/technical-3d/scene.js'
import { score, key } from '../components/cues.js'
export const timeline = score(14, key, 14)
timeline.captionMode='srt'
// Optional phrases on the existing edit. Remove this array to use newly measured dialogue.
timeline.captions=[
  [0.18,"What's inside a key?"],
  [1.397,""],
  [2.22,"Beneath the cap,"],
  [3.10,"a spring supports"],
  [4.02,"the stem."],
  [4.584,""],
  [5.86,"Press down,"],
  [6.551,"and the spring compresses."],
  [7.958,""],
  [8.65,"Two contacts"],
  [9.38,"close the circuit."],
  [10.402,""],
  [10.89,"Let go,"],
  [11.38,"and the spring"],
  [12.106,"lifts the stem."],
  [12.952,""]
]
export default (ctx) =>
  switchFilm(ctx, {
    duration: timeline.duration,
    legend: 'G',
    turns: 7,
    capColor: '#00bcd6',
    stemColor: '#27efff',
    yaw: 38,
    headline: ['Inside a', 'keystroke.'],
  })
