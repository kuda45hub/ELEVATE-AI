import { geoShort } from '../styles/geo-short/scene.js'
export const timeline = {
  duration: 16,
  events: {pin: 0.19, route: 0.77, compare: 3.47, spin: 6.52, zoom: 9.36, arrival: 12.65}
}
timeline.captionMode='both'
timeline.captionLook={y:1540,accent:'#ffda47'}
timeline.captions=[
    [0,'Why does this plane'], [1,'fly so far north?',true], [2.65,''],
    [3.02,'On a flat map,'], [3.95,'that looks like'], [4.66,'the long way.'], [5.85,''],
    [6.67,'Now look at the globe.'], [8.4,''],
    [8.93,'That curve is'], [9.71,'the shortest way',true], [10.55,'between these cities.'], [12.25,''],
    [12.83,'Going straight'], [13.54,'on the map'], [14.05,'takes longer.',true]
  ]
export default c => geoShort(c, timeline, {
  from: ['San Francisco', 37.7749, -122.4194],
  to: ['Tokyo', 35.6762, 139.6503],
  title: ['Why fly', 'north?'], comparison:'The long way?', explanation:'The shortcut',
  legend:'SAN FRANCISCO TO TOKYO',
  highlight: '#ffda47',

})
