import { relief } from '../../components/maps/relief.js'
import { badge, pin, label, ribbon, inset, arrow } from '../../components/maps/badges.js'
import regions from '../../assets/regions.js'
import { ramp, track, gate, mix, glide, out, clamp } from '../../components/motion.js'
import { dot, line, layer, type, grain } from '../../components/typography/draw.js'

export function pathAt(path,u){
  const f=clamp(u)*(path.length-1),i=Math.min(path.length-2,Math.floor(f))
  return path[i].map((v,j)=>mix(v,path[i+1][j],f-i))
}
function area(c,project,code,color){
  if(!regions[code])throw Error('Unknown region '+code+'. Check assets/regions.md')
  c.fillStyle=color;c.strokeStyle='#ffffffed';c.lineWidth=2.8
  for(const poly of regions[code]){
    const p=poly.map(project)
    if(p.every(([x])=>x<-15)||p.every(([x])=>x>1095)||p.every(([,y])=>y<-15)||p.every(([,y])=>y>1935))continue
    c.beginPath();c.moveTo(...p[0])
    for(let i=1;i<p.length;i++)c.lineTo(...p[i])
    c.closePath();c.fill();c.stroke()
  }
}
function trail(c,points,u,color,thickness){
  if(!u)return
  const tail=pathAt(points,u)
  const linePts=points.slice(0,Math.ceil(u*(points.length-1))).concat([tail])
  c.save()
  c.shadowColor='#201210aa';c.shadowBlur=8;c.shadowOffsetY=5
  c.lineJoin='round';c.lineCap='round'
  line(c,linePts,'#3c2e15c4',thickness+5)
  c.shadowOffsetY=0;c.shadowColor=color;c.shadowBlur=14
  line(c,linePts,color,thickness)
  dot(c,...tail,thickness*.89,'white')
  c.restore()
}
export async function reliefFilm(c,{duration,events},{camera,layers,detail,tilt=.105}){
  const map=await relief(c,detail),noise=grain(c,.031)
  function time(ref){
    if(typeof ref==='number')return ref
    const [id,off]=Array.isArray(ref)?ref:[ref,0]
    if(!(id in events))throw Error('Unknown scene event '+id)
    return events[id]+off
  }
  const rows=camera.map(([at,...values])=>[time(at),...values])
  if(rows.some((a,i)=>i && a[0]<=rows[i-1][0])) throw Error('Use increasing camera times')
  function field(t,i,isLog=false){
    const value=track(t,rows.map(row=>[row[0],isLog?Math.log(row[i]):row[i],glide]))
    return isLog?Math.exp(value):value
  }
  const photos=new Map()
  for(const {image} of layers)if(image){
    if(!/^[a-z0-9_-]+\.(png|jpg)$/i.test(image))throw Error('Use a filename inside assets/')
    const img=new Image()
    img.src=new URL('../../assets/'+image,import.meta.url).href
    await img.decode()
    photos.set(image,img)
  }
  return {duration, draw(t){
    const pose={center:[field(t,1),field(t,2)],scale:field(t,3,true),angle:field(t,4)*Math.PI/180,tilt}
    pose.ratio=mix(.55,.83,ramp(pose.scale,4.3,25))-.18*ramp(pose.scale,42,126)
    const P=map(pose,t)
    for(const l of layers){
      const start=time(l.at??0),end=time(l.end??duration+1),age=t-start
      const visible=gate(t,start-(start===0?.3:0),start+(start===0?0:.18),end-.18,end)
      if(!visible)continue
      const [x,y]=l.geo?P(l.geo):l.xy||[540,960]
      const u=ramp(age,0,l.draw??.6)
      layer(c,visible,()=>{
        if(l.kind==='region')return layer(c,l.opacity??.5,()=>area(c,P,l.id,l.color))
        if(l.kind==='route'){
          const progress=l.keys?track(t,l.keys.map(([at,value])=>[time(at),value])):u
          return trail(c,l.path.map(P),progress,l.color||'#ffe027',l.width||10)
        }
        if(l.kind==='pin')return pin(c,[x,y],l.text,l.dir)
        if(l.kind==='label')return label(c,l.text,x,y,l.size,l.color)
        if(l.kind==='arrow')return arrow(c,P(l.from),P(l.to),u)
        if(l.kind==='ribbon')return ribbon(c,x,y+18*(1-ramp(age,0,.26,out)),pose.angle,...l.text,l.size)
        if(l.kind==='icons')return l.items.forEach((k,i)=>{
          const a=ramp(age-i*(l.delay??.46),0,.24,out)
          if(a)badge(c,x+(i-(l.items.length-1)/2)*240,y+18*i-27*a,(l.size||129)*a,k,l.color)
        })
        if(l.kind==='inset'){
          const img=photos.get(l.image)
          const paint=img?(ctx)=>{
            const side=Math.min(img.width,img.height)
            ctx.drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,-142,-142,284,284)
          }:l.paint
          return inset(c,x,y,(l.size??146)*(.82+.18*ramp(age,0,.24,out)),t,paint)
        }
        if(l.kind==='bubble'){
          c.save();c.translate(x,y);c.fillStyle='white';c.shadowColor='#04111878';c.shadowBlur=18
          c.beginPath();c.roundRect(-196,-114,392,228,78);c.fill()
          c.shadowColor='transparent';c.fill(new Path2D('M-99 93 Q-96 137 -140 166 Q-54 155 -32 94 Z'))
          for(const [i,text] of l.text.entries())type(c,text,0,20+57*(i-(l.text.length-1)/2),53,{weight:900,align:'center',fill:'#15171a',limit:343})
          c.restore();return
        }
        if(l.kind==='custom')return l.paint(c,{t,age,u,P,pose})
        throw Error('Unknown map layer '+l.kind)
      })
    }
    noise()
  }}
}
