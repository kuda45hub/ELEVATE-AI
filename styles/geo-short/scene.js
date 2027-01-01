import { earth,arc } from '../../components/maps/earth.js'
import { tag } from '../../components/typography/shorts.js'
import { type,layer,grain,line,dot,mono } from '../../components/typography/draw.js'
import { glide,ramp,track,mix,gate } from '../../components/motion.js'

export function geoShort(c,{duration,events:e},o){
  const drawEarth=earth(c),path=arc(o.from,o.to),noise=grain(c,.045)
  const yellow=o.highlight, mid=path.at(.5),span=Math.abs((o.from[2]-o.to[2]+540)%360-180)
  const scale=Math.min(1200,770/(Math.PI*Math.max(span,Math.abs(o.from[1]-o.to[1]),22)/180))
  const fit=Math.min(1230,345/Math.sin(path.theta/2))
  const flatLon=o.from[2]+((o.to[2]-o.from[2]+540)%360-180)/2
  const flatLat=Math.min(59,Math.max(-59,(o.from[1]+o.to[1])*.5))
  function point(p,r){
    dot(c,...p.slice(0,2),r+7,'#071b2b')
    dot(c,...p.slice(0,2),r+3,'white')
    dot(c,...p.slice(0,2),r,yellow)
  }
  return { duration, draw(t) {
    const flat=t<e.spin+.44
    const u=ramp(t,e.spin+.4,e.zoom,glide)
    const travel=ramp(t,e.zoom,e.arrival,glide)
    const end=ramp(t,e.arrival,duration,glide)
    const radius=flat?scale*(1+.063*Math.sin(t*.77)):track(t,[
      [e.spin,350],[e.spin+1.03,494],[e.zoom,fit],[e.arrival,fit*1.06],[duration,fit*.94]])
    const lat=flat?flatLat+3*Math.sin(t*.54):mid[0]-25*(1-u)+end*6
    const lon=flat?flatLon:mid[1]+58*(1-u)-6*end
    const project=drawEarth({lat,lon,radius,flat,y:960})
    const g=c.createLinearGradient(0,0,0,1920)
    for(const [k,col] of [[0,'#020e21cd'],[.38,'#06132700'],[.59,'#06132700'],[.91,'#020d20e5']])g.addColorStop(k,col)
    c.fillStyle=g;c.fillRect(0,0,1080,1920)
    c.lineCap='round';c.lineJoin='round'
    const heading=(text,y,size,fill)=>type(c,text,540,y,size,{font:'Outfit',align:'center',weight:850,limit:920,fill})
    layer(c,1-ramp(t,e.compare-.32,e.compare+.14),()=>{
      heading(o.title[0],311,125,'white')
      heading(o.title[1],450,147,yellow)
    })
    layer(c,gate(t,e.compare,e.compare+.38,e.spin,e.spin+.29),()=>{
      mono(c,'01   /   FLAT MAP',540,239,32,yellow,'center')
      heading(o.comparison??'The long way?',401,138,'white')
    })
    layer(c,gate(t,e.spin+.57,e.spin+1,e.arrival-.48,e.arrival),()=>{
      mono(c,'02   /   ON THE GLOBE',540,195,32,yellow,'center')
      heading(o.explanation??'The shortcut',350,111,'white')
    })
    layer(c,ramp(t,e.arrival-.19,e.arrival+.27),()=>{
      heading('≈ '+Math.round(path.km).toLocaleString('en-US')+' km',340,125,yellow)
      mono(c,o.legend??'FROM CITY TO CITY',540,400,26,'#fff','center')
    })
    const a=project(path.at(0)),b=project(path.at(1))
    const trace=flat?ramp(t,e.route,e.compare-.82,glide):travel
    layer(c,flat?1-ramp(t,e.spin,e.spin+.37):ramp(t,e.spin+.76,e.zoom-.05),()=>{
      if(flat)layer(c,ramp(t,e.compare,e.compare+.5),()=>{
        c.save();c.setLineDash([18,17]);line(c,[a,b],'#f3ffffbc',6);c.restore()
        tag(c,o.baseline??'Straight on paper',540,1174,'#f5f3e8','#0c2736',32)
      })
      const pathPts=Array.from({length:131},(_,i)=>project(path.at(i*trace/130)))
      if(trace>0){
        c.save()
        c.shadowColor='#ffce33b3';c.shadowBlur=19
        line(c,pathPts,'#112432',17);line(c,pathPts,yellow,10);c.restore()
        const [x,y]=pathPts.at(-1), prev=pathPts.at(-2)
        layer(c,gate(trace,0,.08,.95,1),()=>{
          c.translate(x,y);c.rotate(Math.atan2(y-prev[1],x-prev[0]))
          const plane=new Path2D('M39 0 Q35 -5 26 -6 L9 -7 L-8 -38 L-15 -38 L-8 -7 L-28 -5 L-36 -14 L-40 -14 L-37 0 L-40 14 L-36 14 L-28 5 L-8 7 L-15 38 L-8 38 L9 7 L26 6 Q35 5 39 0')
          c.strokeStyle='#062637';c.lineWidth=6;c.stroke(plane);c.fillStyle='#fff';c.fill(plane)
        })
      }
      for(const [i,p] of [a,b].entries()){
        if(p[2]<0)continue
        const intro=ramp(t,e.pin+i*.26,e.pin+.32+i*.26)
        const x=p[0],y=p[1]
        layer(c,intro,()=>{
          dot(c,x,y,34+6*Math.sin(t*5),'#ffdf4950');point(p,16)
          const dir=x<540?-1:1
          const tagY=y+102+(i===0 && Math.abs(a[0]-b[0])<300?82:0)
          line(c,[[x,y+23],[x,tagY-27]],'#fff',3)
          tag(c,i?o.to[0]:o.from[0],x,tagY,i?'#f7fbff':'#0071ef',i?'#102f48':'#fff')
        })
      }
    })
    // Match the change of projection behind a swift diagonal sweep.
    const mask=ramp(t,e.spin,e.spin+.88)
    if(mask>0&&mask<1){
      c.save();c.translate(mix(-1460,2540,mask),960);c.rotate(-.22)
      c.fillStyle=yellow;c.fillRect(-990,-1400,1900,2800)
      c.fillStyle='#072033';c.fillRect(-875,-1400,1880,2800)
      c.restore()
    }
    noise()
  }}
}
