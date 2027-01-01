import { createHash } from 'node:crypto'
import { unlinkSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { existsSync,readFileSync,writeFileSync,statSync } from 'node:fs'
import { join } from 'node:path'

export const modes=['off','on','srt','both']
const readFile=(file,defaultValue)=>existsSync(file)?JSON.parse(readFileSync(file,'utf8')):defaultValue
const configPath=(root,name)=>join(root,'examples',name+'.captions.json')
export function setCaptions(root,name,mode){
  if(!modes.includes(mode))throw Error('Use captions NAME off|on|srt|both')
  writeFileSync(configPath(root,name),JSON.stringify({mode})+'\n')
}
export function captionMode(root,name,timeline){
  return readFile(configPath(root,name),{}).mode??timeline?.captionMode??'off'
}
export function phrases(lines){
  // Best effort phrase times inside measured sentences. Authors can override them.
  return lines.flatMap(({start,end,text})=>{
    // Prefer balanced phrases, breaking at punctuation over stranded articles.
    const words=text.trim().split(/\s+/)
    const costs=Array(words.length+1).fill(Infinity),next=[]
    costs[words.length]=0
    for(let i=words.length-1;i>=0;i--){
      for(let j=i+1;j<=Math.min(words.length,i+5);j++){
        const line=words.slice(i,j).join(' ')
        if(line.length>23&&j>i+1)break
        const broken=/\b(the|a|an|my|its|their|this|and|from|of|to|by|your|or|in|for|with|at|on|is)$/i.test(line)
        const score=costs[j]+24+.14*(line.length-17)**2+(j===i+1?30:0)
          +(broken&&j<words.length?48:0)-(/[,!?;.:]$/.test(line)?24:0)
        if(score<costs[i]){costs[i]=score;next[i]=j}
        if(/[.!?]$/.test(line))break
      }
    }
    const groups=[]
    for(let i=0;i<words.length;i=next[i])groups.push(words.slice(i,next[i]).join(' '))
    const total=groups.join(' ').length+1
    let offset=0
    const result=groups.map(g=>{
      const at=start+(end-start)*offset/total
      offset+=g.length+1
      return [at,g]
    })
    return [...result,[end,'']]
  })
}
export async function resolveCaptions(root,name){
  const file=join(root,'examples',name+'.js')
  const {timeline={}}=await import(pathToFileURL(file).href+'?v='+statSync(file).mtimeMs)
  const mode=captionMode(root,name,timeline)
  if(!modes.includes(mode))throw Error('Unknown caption mode '+mode)
  if(mode==='off')return {mode,cues:[]}
  const timing=readFile(join(root,'renders','audio',name,'timing.json'),{lines:[]})
  const cues=timeline.captions?.length?timeline.captions:phrases(timing.lines)
  if(!timeline.captions?.length&&timing.issues?.length)throw Error('Fix narration timing before adding captions.')
  if(!cues.some(c=>c[1]))throw Error('Captions requested. Run npm run sound -- voice '+name+' first or add timeline.captions to the composition.')
  if(cues.some(([t,txt],i)=>!Number.isFinite(t)||t<0||t>timeline.duration||typeof txt!=='string'||(i>0&&t<cues[i-1][0])))
    throw Error('Use ordered caption cues within the duration.')
  return {mode,cues,look:timeline.captionLook??{},duration:timeline.duration}
}
function stamp(t){
  const ms=Math.round(t*1000), pad=n=>String(Math.floor(n)).padStart(2,'0')
  return pad(ms/3600000)+':'+pad(ms/60000%60)+':'+pad(ms/1000%60)+','+String(ms%1000).padStart(3,'0')
}
export function srt({cues,duration}){
  let index=0
  return cues.map(([t,line],i)=>{
    const end=cues[i+1]?.[0]??duration
    return !line||end<=t?'':(++index)+'\n'+stamp(t)+' --> '+stamp(end)+'\n'+line+'\n\n'
  }).join('')
}

// Keep human-edited sidecars. Retire only a file this tool wrote unchanged.
export function sidecar(stem,settings){
  const file=stem+'.srt',record=stem+'.srt.sha256'
  const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
  const old=existsSync(file)?readFileSync(file):null
  const generated=old&&existsSync(record)&&readFileSync(record,'utf8').trim()===hash(old)
  if(!['srt','both'].includes(settings.mode)){
    if(generated){unlinkSync(file);unlinkSync(record)}
    else if(old)console.warn('Preserving existing subtitle file',file)
    return
  }
  const body=srt(settings)
  if(!body.trim())throw Error('No positive-length subtitles to write')
  if(old&&!generated&&hash(old)!==hash(body))throw Error('Move your edited SRT before exporting '+file)
  writeFileSync(file,body)
  writeFileSync(record,hash(body)+'\n')
  return file
}
