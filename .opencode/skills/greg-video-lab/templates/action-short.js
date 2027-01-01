// Make real objects, define their interaction once, then replay the same motion at speed.
import {studio} from '../components/lighting/studio.js'
import {box,group,material,cyl} from '../components/geometry/parts.js'
import {tag} from '../components/typography/shorts.js'
import {ramp,gate,track,mix,glide} from '../components/motion.js'

export const timeline={duration:12,events:{
  drop:1.2,impact:3,impact_2:4.6,impact_3:6.2,impact_4:7.8,
  replay:8.65,hit:9.1,finish:10.6
}}
const e=timeline.events
// Change build() and pose() together when replacing the subject.
function build(scene){
  box(scene,material('#2aafc1',0,.76),[60,.1,60],[0,-.05,0])
  const pip=material('#102c50')
  return Array.from({length:5},(_,i)=>{
    const pivot=group(scene,[(i-2)*.91,0,0])
    box(pivot,material(i===4?'#ff3712':'#ffbe2d',.06,.32),[.28,2.6,1.21],[-.14,1.3,0],.052)
    for(const y of [.64,1.96]){
      const spot=cyl(pivot,pip,.125,.012,[-.281,y,0])
      spot.rotation.z=Math.PI/2
    }
    return pivot
  })
}
function pose(parts,u){
  const hit=Math.asin((.91-.28)/2.6)
  // Solve backwards from the leading tile so each upper corner rests
  // on the next face. The last tile is free to fall to the ground.
  for(let i=parts.length-1;i>=0;i--){
    let a=hit*ramp(u,i,i+1,v=>v*v)
    if(i===parts.length-1)a+=(Math.PI/2-hit)*ramp(u,i+1,i+2.5)
    else if(u>=i+1){
      const next=-parts[i+1].rotation.z
      a=next+Math.asin((.91*Math.cos(next)-.28)/2.6)
    }
    parts[i].rotation.z=-a
  }
}
export default c=>{
  const s=studio(c,{key:1.9,rim:2.4,exposure:.86})
  const parts=build(s.scene)
  return {duration:timeline.duration,draw(t){
    c.fillStyle='#52cddd';c.fillRect(0,0,1080,1920)
    const replay=t>=e.replay
    const u=replay?track(t,[[e.replay,0],[e.hit,1],[e.finish,5,v=>v],[11.4,7]]):
      track(t,[[e.drop,0],[e.impact,1],[e.impact_2,2],[e.impact_3,3],[e.impact_4,4],[e.replay,5.4]])
    pose(parts,u)
    const focus=gate(t,.35,2.66,6.3,8.6)
    const x=mix(.23,(u-2.18)*.91,focus)
    const shot=replay?{height:11.6,yaw:-29,pitch:24,y:1.2,x:.92}:
      {height:mix(9,4.52,focus),x,y:1.56+.32*focus,yaw:mix(-51,-19,ramp(t,0,8,glide)),pitch:17-12*focus}
    s.draw(shot,{focus:-.37,blur:2.7})
    if(replay)tag(c,'REPLAY',540,230,'#e43929','#fff',40)
  }}
}
