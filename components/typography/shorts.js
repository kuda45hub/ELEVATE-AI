import {layer, type} from './draw.js'
import {ramp, out} from '../motion.js'

// One phrase at a time. Keep clear of the player controls and the right rail.
export function caption(c,t,cues,{y=1480,accent='#ffdf49',size=72}={}){
  const i=cues.findLastIndex(([at])=>t>=at)
  if(i<0) return
  const [at,words,hot]=cues[i]
  const u=ramp(t,at,at+.11,out)
  layer(c,.8+.2*u,()=>{
    c.translate(508,y+10*(1-u))
    const scale=.967+.033*u
    c.scale(scale,scale)
    c.lineJoin='round'
    const opts={font:'Outfit',weight:830,tracking:-.019,limit:886,align:'center'}
    c.shadowColor='#00112599';c.shadowBlur=14;c.shadowOffsetY=6
    type(c,words,0,0,size,{...opts,fill:'#06111e',stroke:13})
    c.shadowColor='transparent'
    type(c,words,0,0,size,{...opts,fill:hot?accent:'#fffdf7'})
  })
}
export function tag(c,text,x,y,color='#081728',ink='#fff',size=39){
  c.save()
  c.font='750 '+size+'px Outfit'
  const w=Math.min(321,c.measureText(text).width)+38
  x=Math.max(36+w/2,Math.min(1044-w/2,x))
  c.fillStyle=color;c.shadowColor='#04142666';c.shadowBlur=13;c.shadowOffsetY=6
  c.beginPath();c.roundRect(x-w/2,y-size*.84,w,size*1.58,11);c.fill()
  c.shadowColor='transparent'
  type(c,text,x,y+size*.27,size,{font:'Outfit',weight:750,align:'center',tracking:-.02,limit:w-30,fill:ink})
  c.restore()
}
