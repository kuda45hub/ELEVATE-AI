import { studio } from '../../components/lighting/studio.js'
import { ball,court } from '../../components/geometry/sport.js'
import { tag } from '../../components/typography/shorts.js'
import { layer,grain } from '../../components/typography/draw.js'
import { clamp,gate,ramp,mix,track } from '../../components/motion.js'

// Vertical restitution model, velocities in units of incoming drop speed.
// The slow shot expands contact time. Replay reuses the same poses.
export function collision(u,{height=3.2,heavy=.62,light=.057,floorRestitution=.78,ballRestitution=.75}={}){
  const e=floorRestitution,impulse=(1+ballRestitution)*(1+e)/(1/heavy+1/light)
  const upper=-1+impulse/light,lower=e-impulse/heavy
  const fall=clamp(u)**2
  const spring=Math.sin(Math.PI*clamp((u-1)/.05))
  const rise=clamp((u-1.05)/.1)
  const crush=Math.sin(Math.PI*clamp((u-1.15)/.045))
  const t=Math.max(0,u-1.195)
  const y=1+height*(1-fall)-.105*spring+.135*rise
  const launch=(v)=>height*(2*v*t-t*t)
  return {
    floor:y+Math.max(-.135,launch(lower)),
    top:2.415+height*(1-fall)+.24*(1-clamp((u-1)/.15))-.072*crush+launch(upper),
    flatten:1-.105*spring,compress:1-.256*crush
  }
}
function vector(c,x,y,up,color){
  c.save();c.translate(x,y);if(up)c.rotate(Math.PI)
  c.shadowColor='#00163466';c.shadowBlur=14;c.shadowOffsetY=7
  const a=new Path2D('M-17 -81 H17 V10 H49 L0 83 L-49 10 H-17 Z')
  c.fillStyle=color;c.lineWidth=6;c.strokeStyle='white';c.stroke(a);c.fill(a);c.restore()
}
export function actionShort(c,{duration,events:e},o){
  const s=studio(c,{key:2.08,rim:2.42,fill:.78,tint:0xcfe9ff,exposure:1.12})
  const actors=o.cast?.(s)??{big:ball(s.scene,1,o.big),small:ball(s.scene,.28,o.small,true),shadow:court(s,o.floor)}
  const noise=grain(c,.033)
  s.main.position.set(-4.3,7.8,4)
  return {duration,draw(t){
    const replay=t>=e.replay
    const u=replay?track(t,[[e.replay,0],[e.bounce,1,v=>v],[e.bounce+.072,1.15,v=>v],[e.bounce+.106,1.195,v=>v],[duration,3.05,v=>v]]):
      track(t,[[e.drop,0],[e.impact,1,v=>v],[e.impact+.62,1.05],[e.transfer,1.15,v=>v],[e.launch,1.195],[e.replay,2.075,v=>v]])
    const body=(o.pose||collision)(u,o.physics)
    const {big,small,shadow}=actors
    big.position.y=body.floor;small.position.y=body.top
    big.scale.set(1/Math.sqrt(body.flatten),body.flatten,1/Math.sqrt(body.flatten))
    small.scale.set(1/Math.sqrt(body.compress),body.compress,1/Math.sqrt(body.compress))
    big.rotation.set(-.22,.95+u*.32,-.27+.067*u)
    small.rotation.set(.22+u*.53,1.44+u*.85,.47-u*.45)
    shadow(body.floor)
    const focus=gate(t,5.06,6.26,8.36,9.71)
    let shot={
      height:track(t,[[0,5.12],[1.88,4.41],[4.29,5.16],[5.08,5.02],[6.46,2.04],[8.4,1.82],[9.43,4.78],[11.64,4.25]]),
      y:mix((body.top+body.floor)*.5-.285,body.top-.193,Math.max(focus,ramp(t,8.41,9.19))),
      yaw:track(t,[[0,-14],[4.68,12],[7.9,-9],[11.63,13]]),
      pitch:track(t,[[0,7],[4.62,9],[6.12,-2],[9.1,5],[11.64,-9]]),fov:32
    }
    if (replay){
      const follow=ramp(t,e.bounce+.09,e.bounce+.61)
      shot={height:mix(8.92,8.1,follow),y:mix(3.45,body.top-.65,follow),yaw:7-(t-e.replay)*4,pitch:7-15*follow}
    }
    s.draw(o.camera?.(t,shot,body)??shot,{blur:2.1,focus:-.23})
    layer(c,gate(t,5.23,5.59,7.82,8.07),()=>vector(c,222,1112-36*Math.sin(t*6),true,'#ff5420'))
    layer(c,gate(t,6.43,6.77,7.82,8.07),()=>vector(c,858,671+35*Math.sin(t*6),false,'#bfda18'))
    layer(c,gate(t,e.replay,e.replay+.13,e.bounce+.12,e.bounce+.39),()=>tag(c,'REPLAY',540,255,'#ed392b','#fff',42))
    noise()
  }}
}
