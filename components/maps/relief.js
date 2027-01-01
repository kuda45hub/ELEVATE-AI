import * as T from 'three'
import {mix,clamp} from '../motion.js'

// All coordinates here are [longitude,latitude]. A tilted plate and its
// inverse share a projective transform, so trails never slip during a zoom.
export function projection({center,angle,scale,ratio=.68,tilt=.105}){
  const ca=Math.cos(angle),sa=Math.sin(angle)
  return ([lon,lat])=>{
    const x=((lon-center[0]+540)%360-180)*scale*ratio,y=(center[1]-lat)*scale
    const w=1-y*tilt/1000
    return [540+(ca*x-sa*y)/w,960+(sa*x+ca*y)/w]
  }
}

export async function relief(c,{file='europe',bounds=[-30,0,50,80]}={}){
  if(!/^[a-zA-Z0-9_-]+$/.test(file)) throw Error('Use a local atlas base name')
  const renderer=new T.WebGLRenderer({antialias:true})
  renderer.setSize(c.canvas.width,c.canvas.height,false)
  const loader=new T.TextureLoader()
  const [base,local]=await Promise.all(['world',file].map(async id=>{
    const t=await loader.loadAsync(new URL('../../assets/'+id+'.jpg',import.meta.url).href)
    t.anisotropy=4
    t.wrapS=T.RepeatWrapping
    return t
  }))
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
  const uniforms={}
  for(const [k,v] of Object.entries({base,local,bounds:new T.Vector4(...bounds),origin:new T.Vector2(),angle:0,px:0,ratio:0,tilt:0,time:0}))uniforms[k]={value:v}
  const m=new T.ShaderMaterial({uniforms,
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 st;
    uniform sampler2D base,local;
    uniform float px,angle,ratio,tilt,time;
    uniform vec2 origin;
    uniform vec4 bounds;
    float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005838))));}
    void main(){
      vec2 screen=vec2(st.x-.5,.5-st.y)*vec2(1080.,1920.);
      float ca=cos(angle),sa=sin(angle);
      vec2 p=mat2(ca,-sa,sa,ca)*screen;
      p/=1.+p.y*tilt*.001;
      vec2 ll=origin+p/vec2(px*ratio,-px);
      vec2 a=ll/vec2(360.,180.)+.5;
      vec2 uv=(ll-bounds.xy)/(bounds.zw-bounds.xy);
      vec3 w=texture2D(base,a).rgb;
      vec3 r=texture2D(local,uv).rgb;
      float inRegion=smoothstep(0.,.045,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
      vec3 raw=mix(w,r,inRegion*smoothstep(14.,37.,px));
      float ocean=smoothstep(.018,.147,raw.b-raw.r);
      vec3 soil=clamp((raw-vec3(.697,.736,.565))*vec3(2.25,2.02,1.82)+vec3(.331,.369,.185),0.,1.);
      float ice=smoothstep(.796,.97,min(raw.g,raw.r));
      soil=mix(soil,vec3(.974,.98,.979),ice*smoothstep(.66,.9,raw.b));
      soil=mix(soil,vec3(1.,.872,.668),smoothstep(.83,.97,raw.r)*(1.-smoothstep(.75,.86,raw.b))*.79);
      float water=clamp((raw.g-.535)*5.+.14,0.,1.);
      vec3 sea=mix(vec3(.006,.14,.209),vec3(.206,.53,.56),water);
      float arid=smoothstep(.024,.129,raw.r-raw.g)*smoothstep(.53,.86,raw.r);
      soil=mix(soil,vec3(1.,.855,.605)*(.32+.82*raw.r),arid*.83);
      soil=mix(soil,vec3(.97,.83,.62),smoothstep(.735,.90,raw.r)*(1.-smoothstep(.68,.9,raw.b))*.38);
      soil*=vec3(.99,.947,.89);
      soil=mix(soil,vec3(.97,.986,.996),ice*smoothstep(.81,.97,raw.b));
      vec3 col=mix(soil,sea,ocean);
      float grain=hash(floor(ll*max(px,42.)))-.5;
      col+=grain*mix(.059,.009,ocean);
      // Outside the polar limits reveal a blue drafting grid.
      float edge=(90.-abs(ll.y))*px;
      vec2 g=p/91.+vec2(.09*time,0.);
      vec2 d=abs(fract(g+.5)-.5);
      vec3 mat=vec3(.117,.334,.548)+.044*(1.-st.y)+.06*(1.-smoothstep(.002,.021,min(d.x,d.y)));
      mat*=1.-.47*exp(-max(-edge,0.)*.05);
      col=mix(mat,col,smoothstep(-1.,1.,edge));
      col=mix(col,vec3(.97),1.-smoothstep(2.,5.,abs(edge)));
      col*=1.-.20*dot(st-.5,st-.5);
      gl_FragColor=vec4(col,1.);
    }`})
  scene.add(new T.Mesh(new T.PlaneGeometry(2,2),m))
  return (pose,t)=>{
    const {center,angle,scale,ratio=.68,tilt=.105}=pose
    uniforms.origin.value.set(...center)
    for(const [k,v] of Object.entries({angle,px:scale,ratio,tilt,time:t}))uniforms[k].value=v
    renderer.render(scene,camera)
    c.drawImage(renderer.domElement,0,0,1080,1920)
    return projection(pose)
  }
}
