import { routeScore } from '../components/cues.js'
import { mapFilm } from '../styles/documentary-map/scene.js'
const config = {
    duration: 14,
    title: 'A parcel’s journey',
    section: 'Parcel post',
    seedValue: 11,
    zoom: 1.57,
    bridges: ['M490 655 L551 766'],
    stops: [
      { at: [264, 565], label: 'Warehouse', icon: 'warehouse', side: 'right', event: 'Packed' },
      { at: [789, 995], label: 'Distribution hub', icon: 'hub', side: 'left', event: 'Sorted' },
      { at: [295, 1450], label: 'House', icon: 'house', side: 'right', event: 'Delivered' },
    ],
    legs: [
      {
        start: 1.8,
        end: 5.9,
        d: 'M264 565 L275 626 Q278 652 302 649 L437 618 Q470 612 484 644 L560 782 Q574 805 602 797 L757 755 Q789 747 818 785 L919 946 Q929 977 894 987 L789 995',
      },
      {
        start: 7.3,
        end: 11.45,
        d: 'M789 995 L658 1031 Q629 1042 615 1086 L580 1175 Q568 1206 525 1195 L193 1114 Q153 1107 149 1151 L116 1360 Q113 1396 147 1407 L295 1450',
      },
    ],
  }
export const timeline = routeScore(config)
timeline.captionMode='srt'
// Optional phrases on the existing edit. Remove this array to use newly measured dialogue.
timeline.captions=[
  [0.24,"A parcel leaves"],
  [1.346,"the warehouse."],
  [2.411,""],
  [3.46,"Its first stop is"],
  [4.791,"a distribution hub."],
  [6.281,""],
  [6.49,"Here, it's sorted"],
  [7.73,"by destination."],
  [8.998,""],
  [9.34,"Now for the last mile,"],
  [10.83,"right to your door."],
  [12.126,""]
]
export default c => mapFilm(c, config)
