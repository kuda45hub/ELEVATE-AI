// Full-frame relief + country overlays. All positions are [longitude,latitude].
import {reliefFilm} from '../styles/relief-map/scene.js'
export const timeline={
  duration:12, events:{zoom:1.95,reveal:3.48,pin:4.06,route:5.23,arrival:7.22,compare:9.18},
  captionLook:{style:'map'}
}
const north=[9.1,42.16],south=[9.04,40.11]
export default c=>reliefFilm(c,timeline,{
  camera:[[0,11,43,41,4],['zoom',10,42,52,5],['reveal',9.18,42,234,-5],
    ['route',9.18,41.9,267,-2],['arrival',9,40.04,218,4],['compare',9,40.87,189,3],[12,9,40.93,144,-4]],
  layers:[
    {kind:'ribbon',xy:[531,696],text:['Two islands','one country?'],end:'zoom',size:73},
    {kind:'arrow',from:[11.35,42.78],to:north,at:'zoom',draw:1.27,end:3.81},
    {kind:'region',id:'FRA',color:'#127ce6',at:'reveal',opacity:.67},
    {kind:'pin',geo:north,text:'Corsica',at:'pin',end:'compare'},
    {kind:'route',path:[north,[9.4,41.23],south],at:'route',keys:[['route',0],['arrival',1]],end:'compare'},
    {kind:'region',id:'ITA',color:'#ee313e',at:['arrival',-.42],opacity:.74},
    {kind:'pin',geo:south,text:'Sardinia',at:'arrival',end:'compare',dir:1},
    {kind:'label',geo:north,text:'France',at:'compare',size:61},
    {kind:'label',geo:south,text:'Italy',at:'compare',size:61}
  ]
})
