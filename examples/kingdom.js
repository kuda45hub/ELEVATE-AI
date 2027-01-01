import { reliefFilm } from '../styles/relief-map/scene.js'
export const timeline = {
  duration: 15, events: { zoom: 1.74, reveal: 3.07, border: 5.41, summit: 8.47, fact: 10.01, return: 12.28 },
  captionMode: 'both', captionLook: {style:'map'},
  captions:[[0,'What country'],[.71,'has only'],[1.35,'one neighbor?'],[2.8,'Look here.'],
    [3.86,'This is Lesotho.'],[5.41,'South Africa'],[6.2,'wraps all the way'],[7.15,'around it.'],
    [8.32,'Now look at'],[8.94,'the height of'],[9.54,'its lowest point.'],[11.22,''],
    [11.93,'That’s over'],[12.51,'a kilometer'],[13.25,'above sea level.']]
}
// A completely different subject. This story uses regions and an inset instead of travel.
function mountains(c){
  const g=c.createLinearGradient(0,-140,0,140)
  g.addColorStop(0,'#146cb7');g.addColorStop(.67,'#f4e3cf');g.addColorStop(1,'#dad0ac')
  c.fillStyle=g;c.fillRect(-150,-150,300,300)
  for(const [d,fill] of [
    ['M-160 -5 L-85 -44 L-16 3 L54 -69 L162 -21 V160 H-160Z','#638c9a'],
    ['M-172 90 L-86 -12 L-65 -6 L-25 -81 L-10 -79 L39 1 L77 -31 L170 66 V163 H-172Z','#355964'],
    ['M-172 90 L-86 -12 L-95 7 L-57 6 L-25 -81 L-12 -79 L-46 28 L-72 45 L-60 47 L-95 91Z','#ffdd94'],
    ['M-160 70 L-53 49 L-15 71 L18 33 L118 -7 L151 -2 V152 H-160Z','#193b39'],
    ['M-125 74 L-74 54 L-8 71 L19 33 L99 9 L26 43 L43 58 L-1 75Z','#90ad68']
  ]){ c.fillStyle=fill;c.fill(new Path2D(d)) }
}
export default c=>reliefFilm(c,timeline,{
  detail:{file:'south',bounds:[8,-48,44,-12]},
  camera:[[0,22,-19,18,4],['zoom',23,-22,22,2],['reveal',27,-28.9,81,-5],
    [5.2,28.2,-29.35,211,1.5],[6.7,25.8,-29.2,67,-2],[8.35,26.1,-29,69,-3],
    [9.63,28.4,-29.36,235,3],['return',28.45,-29.5,262,5],[15,27.8,-29,85,-4]],
  layers:[
    {kind:'bubble',xy:[570,799],text:['Just one','neighbor?'],end:'zoom'},
    {kind:'arrow',from:[24,-19.3],to:[28.3,-29.5],at:['zoom',-.05],end:3.62,draw:1.07},
    {kind:'region',id:'ZAF',color:'#136ed8',at:'border',end:8.82,opacity:.71},
    {kind:'region',id:'LSO',color:'#ed353b',at:'reveal',end:8.98,opacity:.91},
    {kind:'label',geo:[28.34,-29.43],text:'Lesotho',at:3.67,end:5.87,size:59},
    {kind:'label',geo:[25.5,-26.9],text:'South Africa',at:6.05,end:8.39,size:62},
    {kind:'inset',xy:[548,959],paint:mountains,at:8.92,end:12.78,size:164},
    {kind:'ribbon',xy:[481,626],text:['1,388 m','above sea level'],at:'fact',end:12.62,size:65},
    {kind:'region',id:'LSO',color:'#ee313e',at:12.71,opacity:.78},
    {kind:'pin',geo:[28.45,-29.5],text:'Lesotho',at:13.22}
  ]
})
