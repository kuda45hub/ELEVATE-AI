import { caption } from './shorts.js'
import { label } from '../maps/badges.js'
import { layer } from './draw.js'
import { ramp } from '../motion.js'

export function subtitles(c,t,{mode,cues,look={}}){
  if(mode!=='on'&&mode!=='both')return
  if(look.style!=='map')return caption(c,t,cues,look)
  const sub=cues.findLast(([at])=>t>=at)
  if(sub&&sub[1])layer(c,.9+.1*ramp(t,sub[0],sub[0]+.08),()=>label(c,sub[1],532,look.y??1382,look.size??49,'#fff',880))
}
