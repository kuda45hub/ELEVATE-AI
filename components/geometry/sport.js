import * as T from 'three'
import {mesh,material,box,ring} from './parts.js'
import {seed} from '../motion.js'

// Pebbled leather and curved felt seams wrap a real sphere.
export function ball(scene,radius,hex,tennis=false){
  const random=seed(157),w=1536,h=w/2
  const bitmap=document.createElement('canvas');bitmap.width=w;bitmap.height=h
  const c=bitmap.getContext('2d'),data=c.createImageData(w,h),values=data.data
  const base=new T.Color(hex).convertLinearToSRGB().toArray().map(x=>255*x)
  for(let y=0;y<h;y++){
    const lat=(y/h-.5)*Math.PI,v=Math.sin(lat)
    for(let x=0;x<w;x++){
      const lon=2*Math.PI*x/w,b=Math.cos(lat)*Math.cos(lon),a=Math.sin(lon)*Math.cos(lat)
      const d=tennis?Math.abs(lat-.85*Math.cos(lon*2)):Math.min(Math.abs(v),Math.abs(b),Math.abs(Math.abs(b)-.68-.23*a*a+.29*v*v))
      const seam=tennis?d<.059:d<.021
      const i=(y*w+x)*4
      const pebble=Math.sin(x*1.22+Math.cos(y*.63))*Math.sin(y*1.23)
      for(let k=0;k<3;k++)values[i+k]=seam?(tennis?241:19+k*2):base[k]*(.94+(tennis?.24:.065)*(random()-.5)+pebble*.053)
      values[i+3]=255
    }
  }
  c.putImageData(data,0,0)
  const texture=new T.CanvasTexture(bitmap);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
  const mat=material('#ffffff',0,tennis?.88:.61,{map:texture,bumpMap:texture,bumpScale:tennis?.003:.014})
  return mesh(scene,new T.SphereGeometry(radius,112,80),mat)
}
export function court(s,paint){
  const {scene}=s
  const maple=material('#eca76a',.02,.49),blue=material(paint,0,.64),white=material('#fcf6d8',.01,.49)
  box(scene,maple,[58,.12,48],[0,-.084,0],0)
  box(scene,blue,[10,.04,18],[0,-.02,0],0)
  for(const x of [-4.8,4.8])box(scene,white,[.075,.02,18],[x,0,0],0)
  const circle=ring(scene,white,3.7,.048,[0,-.023,-1.9]);circle.rotation.x=Math.PI/2
  box(scene,white,[10,.025,.11],[0,0,-2],0)
  const wall=material('#0baedd',0,.76,{emissive:'#106b8e',emissiveIntensity:.63})
  box(scene,wall,[84,45,.32],[0,15,-14],0)
  for(const y of [.3,1.3,1.6])box(scene,y===1.3?white:blue,[80,.17,.19],[0,y,-13.64],0)
  for(let i=-13;i<=13;i++){
    box(scene,blue,[1.99,1,.53],[2*i,.5,-12.97],.06)
    if(i%2===0){
      box(scene,white,[.13,16,.25],[2*i,10,-13.68],0)
      const glass=material('#ace5fc',0,.31,{emissive:'#74cafe',emissiveIntensity:1.2})
      box(scene,glass,[3.6,3.4,.22],[2*i+2,9,-13.63],0)
    }
  }
  // A backboard gives a stable scale reference during the upward tracking shot.
  const red=material('#e5451f',.24,.33), dark=material('#15354a',.15,.49)
  const bx=-1.96
  box(scene,dark,[.34,8.75,.35],[bx,4.36,-9.3])
  box(scene,white,[4.72,2.83,.15],[bx,8.35,-8.4])
  for(const side of [-1,1]){
    for(const [w,h,y] of [[4.57,2.68,8.35],[1.91,1.27,7.92]]){
      box(scene,red,[w,.083,.015],[bx,y+side*h/2,-8.313],0)
      box(scene,red,[.083,h,.015],[bx+side*w/2,y,-8.313],0)
    }
  }
  const hoop=ring(scene,red,.73,.061,[bx,7.27,-7.51]);hoop.rotation.x=Math.PI/2
  for(let i=0;i<12;i++)for(const dir of [-1,1]){
    const pts=Array.from({length:9},(_,j)=>{
      const a=i*Math.PI/6+dir*j*.16
      return new T.Vector3(bx+(.72-j*.033)*Math.cos(a),7.26-j*.163,-7.51+(.72-j*.033)*Math.sin(a))
    })
    mesh(scene,new T.TubeGeometry(new T.CatmullRomCurve3(pts),16,.016,5,false),white)
  }
  const shape=document.createElement('canvas');shape.width=shape.height=256
  const g=shape.getContext('2d'),grad=g.createRadialGradient(128,128,1,128,128,126)
  grad.addColorStop(0,'#000e');grad.addColorStop(.45,'#0005');grad.addColorStop(1,'#0000')
  g.fillStyle=grad;g.fillRect(0,0,256,256)
  const soft=new T.Mesh(new T.PlaneGeometry(2.9,2.9),new T.MeshBasicMaterial({map:new T.CanvasTexture(shape),transparent:true,depthWrite:false}))
  soft.rotation.x=-Math.PI/2;soft.position.y=.011;scene.add(soft)
  return h=>{soft.material.opacity=.85/(1+2*Math.max(h-1,0));soft.scale.setScalar(.9+Math.max(0,h-1)*.53)}
}
