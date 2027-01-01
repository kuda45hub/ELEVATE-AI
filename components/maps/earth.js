import * as T from 'three'
import coast from '../../assets/land.js'
import {seed,clamp} from '../motion.js'
const rad=Math.PI/180
const wrap=a=>a-360*Math.floor((a+180)/360)
function vector(lat,lon){
  const a=lat*rad,b=lon*rad
  return new T.Vector3(Math.cos(a)*Math.sin(b), Math.sin(a), Math.cos(a)*Math.cos(b))
}
export function arc(from,to){
  const a=vector(...from.slice(1)),b=vector(...to.slice(1))
  const theta=a.angleTo(b),axis=new T.Vector3().crossVectors(a,b).normalize()
  if(theta<.001||theta>Math.PI-.001)throw Error('Choose distinct cities away from exact antipodes')
  return {
    km:6371.009*theta, theta,
    at(u){
      const v=a.clone().applyAxisAngle(axis,theta*u)
      return [Math.asin(v.y)/rad,Math.atan2(v.x,v.z)/rad]
    }
  }
}

// Rasterize public-domain land outlines once. The grain and slopes are stylized,
// never use them to infer elevations. The meridians are mathematical.
function atlas(){
  const canvas=document.createElement('canvas')
  const w=canvas.width=4096,h=canvas.height=2048,c=canvas.getContext('2d')
  c.fillStyle='#0c4567';c.fillRect(0,0,w,h)
  const land=new Path2D()
  for(const ring of coast){
    land.moveTo(ring[0]*w/36000,ring[1]*h/18000)
    for(let i=2;i<ring.length;i+=2)land.lineTo(ring[i]*w/36000,ring[i+1]*h/18000)
    land.closePath()
  }
  c.lineJoin='round'
  for(const [s,col] of [[30,'#218ca424'],[15,'#0aa5ba38'],[5,'#4ed4e979']]){
    c.lineWidth=s;c.strokeStyle=col;c.stroke(land)
  }
  const g=c.createLinearGradient(0,0,0,h)
  for (const [u,col] of [[0,'#fffaff'],[.107,'#d1d6be'],[.18,'#5b8064'],[.29,'#929858'],[.37,'#d4b070'],[.49,'#427351'],[.57,'#57844b'],[.67,'#c9a171'],[.79,'#577769'],[.89,'#c5d7ce'],[1,'#fff']])g.addColorStop(u,col)
  c.fillStyle=g;c.fill(land,'evenodd')
  c.strokeStyle='#d7e3b6aa';c.lineWidth=.76;c.stroke(land)
  const r=seed(1685)
  c.globalCompositeOperation='overlay'
  for(const n of [40,96,230,540,1260,2800]){
    const field=document.createElement('canvas')
    field.width=n;field.height=n/2
    const f=field.getContext('2d'),pixels=f.createImageData(n,n/2)
    const a=pixels.data
    for(let i=0;i<a.length;i+=4){
      a[i]=a[i+1]=a[i+2]=Math.floor(r()*255)
      a[i+3]=255
    }
    f.putImageData(pixels,0,0);c.globalAlpha=n<500?.091:.085
    c.drawImage(field,0,0,w,h)
  }
  c.globalCompositeOperation='source-over'
  c.globalAlpha=1
  c.fillStyle='#d8fcff28'
  for(let i=0;i<36;i++){
    c.fillRect(w*i/36,0,1,h)
    c.fillRect(0,w*i/36,w,i===9?2:1)
  }
  const tex=new T.CanvasTexture(canvas)
  tex.wrapS=T.RepeatWrapping;tex.anisotropy=4
  return tex
}

// Orthographic sphere rendered by ray intersection. Project labels with the
// same east, north and view vectors. In flat mode use equirectangular degrees.
export function earth(c){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false})
  renderer.setSize(c.canvas.width,c.canvas.height,false)
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
  const uniforms={}
  for(const [k,v] of Object.entries({world:atlas(),front:new T.Vector3(),east:new T.Vector3(),
    north:new T.Vector3(),radius:0,origin:new T.Vector2(),center:new T.Vector2(),planeMode:0}))uniforms[k]={value:v}
  const material=new T.ShaderMaterial({uniforms,
    vertexShader:`varying vec2 v;
      void main(){ v=uv;gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader:`varying vec2 v;
      uniform sampler2D world;
      uniform vec3 front,east,north;
      uniform vec2 origin,center;
      uniform float radius,planeMode;
      const float pi=3.141592654;
      void main(){
        vec2 d=(v*vec2(1080.,1920.)-origin)/radius;
        float r=length(d);
        float z=sqrt(max(0.,1.-dot(d,d)));
        vec3 p=normalize(east*d.x+north*d.y+front*z);
        vec2 loc=planeMode>.5?center+d:vec2(atan(p.x,p.z),asin(clamp(p.y,-1.,1.)));
        vec2 st=vec2(.5+loc.x/(2.*pi),.5+loc.y/pi);
        vec3 col=texture2D(world,st).rgb;
        float arctic=smoothstep(1.33,1.55,loc.y);
        col=mix(col,vec3(.65,.82,.91),arctic*.57);
        vec3 space=mix(vec3(.012,.032,.091),vec3(.022,.137,.246),exp(-r*r*.56));
        if(planeMode<.5){
          float lum=.69+.52*max(0.,dot(vec3(d,z),normalize(vec3(-.42,.53,.74))));
          col=col*lum+vec3(.11,.34,.54)*pow(1.-z,3.);
          space+=vec3(.12,.44,.71)*exp(-max(0.,r-1.)*24.);
          col=mix(col,space,smoothstep(.997,1.002,r));
        }else{
          col=mix(col,space,smoothstep(1.27,1.59,abs(loc.y)));
        }
        gl_FragColor=vec4(col,1.);
      }`})
  scene.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
  return ({lat,lon,radius,flat=false,y=954})=>{
    const front=vector(lat,lon),east=vector(0,lon+90),north=new T.Vector3().crossVectors(front,east)
    Object.assign(uniforms.front,{value:front})
    uniforms.east.value=east;uniforms.north.value=north
    uniforms.radius.value=radius;uniforms.planeMode.value=+flat
    uniforms.center.value.set(lon*rad,lat*rad)
    uniforms.origin.value.set(540,1920-y)
    renderer.render(scene,camera)
    c.drawImage(renderer.domElement,0,0,1080,1920)
    return ([a,b])=>{
      const p=vector(a,b)
      return flat?[540+wrap(b-lon)*rad*radius,y-(a-lat)*rad*radius,1]:
        [540+radius*p.dot(east),y-radius*p.dot(north),p.dot(front)]
    }
  }
}
