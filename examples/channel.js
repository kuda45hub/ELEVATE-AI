import { reliefFilm } from '../styles/relief-map/scene.js'
export const timeline={duration:18,events:{
  pullback:2.2, icons:2.81, zoom:4.92, pin:5.86, route:7.25, entrance:9.36, measure:11.42, exit:13.83, arrival:16.52
}}
const london=[-.1276,51.5072],paris=[2.3522,48.8566]
// Schematic railway through the tunnel portals. All geographic points are [lon, lat].
const rail=[london,[.16,51.48],[.33,51.43],[.55,51.33],[.88,51.15],[1.14,51.096],
  [1.31,51.04],[1.51,50.99],[1.72,50.94],[1.82,50.92],[2.2,50.76],[3.06,50.63],
  [2.84,50.08],[2.78,49.58],[2.53,49.14],paris]
timeline.captionMode='both'
timeline.captionLook={style:'map'}
timeline.captions=[[0,'How does a train'],[.86,'cross the sea?'],[2.2,''],[2.6,'No plane,'],[3.34,'no ferry,'],[4.08,'no bridge.'],
    [5.05,''],[5.56,'On the way'],[6.09,'from London'],[6.87,'to Paris,'],[7.5,'your train goes into'],[8.56,'the Channel Tunnel.'],
    [10.18,''],[10.98,'For almost'],[11.54,'38 kilometers,'],[12.65,'you’re under the sea.'],
    [14.35,''],[15.19,'When you come out,'],[16.11,'you’re in France.']]
export default c=>reliefFilm(c,timeline,{
  // Beat, longitude, latitude, pixels per latitude degree, roll in degrees.
  camera:[[0,15,42,31,4.4],[1.92,12,44,36,5.5],[2.98,55,0,4.25,1.1],[4.66,39,0,4.5,-1.2],
    [['zoom',1.12],.5,50.8,72,-4],[7.3,1.2,50.2,172,3],[9.88,1.44,51,412,-8],
    [13.54,1.54,51.02,532,-5],[15.88,1.33,50.2,192,4.8],[18,1.6,50.18,122,-3]],
  layers:[
    {kind:'ribbon',xy:[582,651],text:['Under the sea','by train?'],end:'pullback',size:68},
    {kind:'inset',xy:[474,933],at:0,end:'pullback'},
    {kind:'icons',items:['plane','ship','bridge'],at:'icons',end:['zoom',.19],delay:.61},
    {kind:'region',id:'GBR',color:'#e03841',at:'pin',end:8.24,opacity:.61},
    {kind:'region',id:'FRA',color:'#1181ea',at:6.41,end:8.24,opacity:.6},
    {kind:'arrow',from:london,to:paris,at:6.29,end:7.58},
    {kind:'route',at:'route',path:rail,keys:[['route',0],['entrance',5/15],['exit',9/15],['arrival',1]]},
    {kind:'pin',geo:london,text:'London',at:'pin',end:8.86},
    {kind:'pin',geo:paris,text:'Paris',dir:1,at:6.5,end:7.81},
    {kind:'label',xy:[523,494],text:'Channel Tunnel',at:8.44,end:10.94,size:63},
    {kind:'inset',xy:[632,677],at:8.52,end:10.92,size:114},
    {kind:'pin',geo:rail[5],text:'England',at:9.36,end:14.39},
    {kind:'pin',geo:rail[9],text:'France',dir:1,at:10.63,end:14.39},
    {kind:'route',at:11.1,end:14.14,path:[[1.22,51.066],[1.41,51.014],[1.58,50.972],[1.738,50.939]],width:9,color:'#ffdb35',draw:1.35},
    {kind:'ribbon',text:['38 km','under the sea'],xy:[534,595],at:11,end:14.17,size:81},
    {kind:'pin',geo:london,text:'London',at:15},
    {kind:'pin',geo:paris,text:'Paris',dir:-1,at:15.51}
  ],

})
