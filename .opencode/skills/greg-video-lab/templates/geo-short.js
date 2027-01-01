// A spherical comparison. Here endpoints use [label, latitude, longitude].
import {geoShort} from '../styles/geo-short/scene.js'
export const timeline={duration:15,captionLook:{y:1530,accent:'#fbdf43'},
  events:{pin:.2,route:.7,compare:3.36,spin:5.96,zoom:8.55,arrival:12.16}}
export default c=>geoShort(c,timeline,{
  from:['Cape Town',-33.925,18.424],to:['Perth',-31.95,115.86],
  title:['Why head','south?'],comparison:'The longer way?',baseline:'Straight on paper',
  explanation:'The shortcut',highlight:'#fbdf43',legend:'CAPE TOWN TO PERTH'
})
