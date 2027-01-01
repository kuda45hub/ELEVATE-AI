// Relief map and orthographic Earth share a texture and a camera. S is measured
// in logical px/radian (Mercator), or is the radius in logical px (sphere).
import * as T from 'three'

const RAD = Math.PI / 180
export const mercatorY = (lat) => Math.asinh(Math.tan(lat * RAD))
export const wrapLon = (lon) => lon - 360 * Math.floor((lon + 180) / 360)

// Local basis at an arbitrary point on Earth, using east-positive longitude.
// Reusing this basis also lets us carry a coastline to another latitude by
// rigid rotation on a unit sphere, preserving spherical area and distances.
export function localFrame([lon0, lat0]) {
  const ct = Math.cos(lat0 * RAD),
    st = Math.sin(lat0 * RAD)
  return {
    local([lon, lat]) {
      const dl = (lon - lon0) * RAD,
        ph = lat * RAD
      const y = Math.sin(ph),
        z = Math.cos(ph) * Math.cos(dl)
      return [Math.cos(ph) * Math.sin(dl), ct * y - st * z, st * y + ct * z]
    },
    world([x, y, z]) {
      return [
        wrapLon(lon0 + Math.atan2(x, ct * z - st * y) / RAD),
        Math.asin(Math.max(-1, Math.min(1, ct * y + st * z))) / RAD,
      ]
    },
  }
}

export function projection({ center = [0, 0], S = 240, roll = 0, cy = 960, sphere = 0, m = 1 }) {
  const [lon0, lat0] = center
  const ca = Math.cos(roll * RAD),
    sa = Math.sin(roll * RAD)
  const place = (x, y) => [540 + S * (ca * x + sa * y), cy + S * (sa * x - ca * y)]
  if (sphere === 1) {
    const frame = localFrame(center)
    const project = (ll) => {
      const [x, y, z] = frame.local(ll)
      return [...place(x, y), z]
    }
    project.cy = cy
    return project
  }
  const b0 = m * mercatorY(lat0) + (1 - m) * lat0 * RAD
  return ([lon, lat]) => {
    const la = Math.max(-89.9, Math.min(89.9, lat))
    return place(
      wrapLon(lon - lon0) * RAD * (m + (1 - m) * Math.cos(la * RAD)),
      m * mercatorY(la) + (1 - m) * la * RAD - b0,
    )
  }
}

const vertex = `varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`
const fragment = `
varying vec2 st;
uniform sampler2D base;
uniform vec2 anchor;
uniform float S,cy,m,roll,time,grid,b0,sphere,plate,pixel;
const float PI=3.14159265359;
float merc(float p){return asinh(tan(p));}
float hash(vec2 p){
  vec3 k=fract(p.xyx*vec3(.1031,.1030,.0973));
  k+=dot(k,k.yzx+33.33);
  return fract((k.x+k.y)*k.z);
}

// The chart rolls away at high magnification. A pixel of the completed
// globe corresponds to a ray hitting the near half of a unit sphere.
vec2 globeUV(vec3 n) {
  float a=cos(anchor.y), b=sin(anchor.y);
  return vec2(atan(n.x,a*n.z-b*n.y),asin(clamp(a*n.y+b*n.z,-1.,1.)));
}
vec2 chartUV(vec2 q){
  float b=b0+q.y;
  if(m>=1.)return vec2(q.x,atan(sinh(b)));
  float phi=clamp(b,-1.44,1.44);
  for(int i=0;i<8;i++){
    float f=m*merc(phi)+(1.-m)*phi-b;
    phi=clamp(phi-clamp(f/(m/cos(phi)+(1.-m)),-.45,.45),-1.48353,1.48353);
  }
  return vec2(q.x/(m+(1.-m)*cos(phi)),phi);
}

vec3 relief(vec2 ll, out float ocean) {
  vec2 uv=ll/vec2(2.*PI,PI)+.5;
  vec3 raw=texture2D(base,uv).rgb;
  ocean=smoothstep(.018,.147,raw.b-raw.r);
  vec3 soil=clamp((raw-vec3(.697,.736,.565))*vec3(2.32,2.12,1.90)+vec3(.31,.35,.174),0.,1.);
  float ice=smoothstep(.796,.97,min(raw.g,raw.r));
  soil=mix(soil,vec3(.974,.98,.979),ice*smoothstep(.66,.9,raw.b));
  soil=mix(soil,vec3(1.,.872,.668),smoothstep(.83,.97,raw.r)*(1.-smoothstep(.75,.86,raw.b))*.79);
  float water=clamp((raw.g-.535)*4.65+.08,0.,1.);
  vec3 sea=mix(vec3(.001,.089,.174),vec3(.091,.401,.476),water);
  sea+=vec3(.106,.175,.134)*smoothstep(.78,1.,water);
  float arid=smoothstep(.024,.129,raw.r-raw.g)*smoothstep(.53,.86,raw.r);
  soil=mix(soil,vec3(1.,.855,.605)*(.32+.82*raw.r),arid*.83);
  soil=mix(soil,vec3(.97,.83,.62),smoothstep(.735,.90,raw.r)*(1.-smoothstep(.68,.9,raw.b))*.38);
  soil*=vec3(.99,.947,.89);
  soil=mix(soil,vec3(.97,.986,.996),ice*smoothstep(.81,.97,raw.b));
  vec3 col=mix(soil,sea,ocean);
  vec2 ticks=ll*vec2(6.,12.)/PI;
  vec2 dist=abs(fract(ticks+.5)-.5)/max(fwidth(ticks),vec2(.00001));
  float line=(1.-smoothstep(.12,1.08,min(dist.x,dist.y)))*(1.-step(.9,fwidth(ticks.x)));
  col=mix(col,vec3(.78,.957,1.),line*grid*.33);
  return col;
}

// Sparse fixed star fields at two depths. Smooth falloff avoids sparkling
// when the virtual camera drifts or a smaller preview is rendered.
float stars(vec2 p,float size) {
  vec2 id=floor(p/size);
  vec2 local=(fract(p/size)-.5)*size;
  float h=hash(id);
  vec2 d=local+size*.72*(vec2(hash(id+21.),hash(id+3.2))-.5);
  return smoothstep(.66,1.,h)*exp(-dot(d,d)/(pixel*(.8+1.95*h)));
}
vec3 sky(vec2 sc,vec2 v,float r) {
  vec2 drift=vec2(5.,-1.85)*(time-24.);
  vec3 space=mix(vec3(.006,.028,.077),vec3(.008,.162,.231),exp(-.91*dot(v-vec2(.34,-.66),v-vec2(.34,-.66))));
  float light=stars(sc+drift,51.)*.73+stars(sc+drift*.44,24.)*.22;
  space+=vec3(.80,.91,1.)*light;
  float edge=max(0.,r-1.);
  space+=vec3(.04,.32,.55)*(.47*exp(-11.*edge)+.85*exp(-63.*edge));
  return space;
}

void main(){
  vec2 sc=vec2(st.x*1080.,(1.-st.y)*1920.);
  vec2 d=sc-vec2(540.,cy);
  float ca=cos(roll),sa=sin(roll);
  vec2 q=vec2(ca*d.x+sa*d.y,sa*d.x-ca*d.y)/S;
  float r=length(d)/S;
  vec3 view=vec3(d.x/S,-d.y/S,sqrt(max(0.,1.-r*r)));
  vec3 space=vec3(0.);
  if(sphere>.0 && r>.995)space=sky(sc,d/S,r);
  vec3 col;
  if(sphere>=1. && r>1.+2.*pixel/S){
    col=space;
  } else {
    vec2 ll;
    if(sphere<=0.)ll=chartUV(q);
    else {
      ll=globeUV(vec3(q,view.z));
      if(sphere<1.)ll=mix(chartUV(q),ll,sphere);
    }
    ll.x+=anchor.x;
    float ocean;
    col=relief(ll,ocean);
    if(sphere>0.){
      // Solar illumination, soft terminator, water glint and limb scattering.
      vec3 sun=normalize(vec3(.56,.61,.87));
      float ndl=dot(view,sun);
      float light=.27+.50*smoothstep(-.24,.5,ndl)+.37*max(ndl,0.);
      vec3 day=col*light;
      float spec=max(0.,dot(view,normalize(sun+vec3(0.,0.,1.))));
      day+=ocean*vec3(.53,.69,.78)*(.42*pow(spec,32.)+.42*pow(spec,185.));
      float fres=1.-clamp(view.z,0.,1.);
      day=mix(day,vec3(.10,.42,.80),.42*pow(fres,2.55));
      day+=vec3(.29,.64,.96)*pow(fres,5.)*(.66+.56*ndl);
      col=mix(col,day,sphere);
      col=mix(col,space,smoothstep(-pixel,pixel,(r-1.)*S)*sphere);
    }
    if(plate>.0 || m<1.){
      // Deliberately frame the wide Mercator overview, never the globe.
      float extentY=m*3.13130133+(1.-m)*1.48353;
      float outside=max((abs(ll.x-anchor.x)-PI)*S,(abs(b0+q.y)-extentY)*S);
      vec2 gp=(sc+vec2(17.,6.)*time)/85.;
      vec2 g=abs(fract(gp+.5)-.5);
      vec3 paper=vec3(.056,.244,.434)+.072*(1.-st.y)+.074*(1.-smoothstep(.002,.023,min(g.x,g.y)));
      paper*=1.-.5*exp(-max(0.,outside)/17.);
      vec3 framed=mix(col,paper,smoothstep(0.,2.,outside));
      framed=mix(framed,vec3(.92,.974,1.),1.-smoothstep(1.4,3.4,abs(outside)));
      col=mix(col,framed,m<1.?1.:plate);
    }
  }
  if(sphere>.0){
    vec2 beam=d/S-vec2(.91,-.43);
    float flare=(.8+.2*cos((time-24.9)*2.))*sphere*smoothstep(23.95,24.82,time);
    float l=length(beam);
    col+=vec3(.64,.88,1.)*flare*(.40*exp(-5.*l)+.86*exp(-27.*l)+.12*exp(-abs(beam.y)*201.-abs(beam.x)*5.));
  }
  col*=1.-.35*dot(st-.5,st-.5);
  gl_FragColor=vec4(col,1.);
}`

export async function mercator(c) {
  const renderer = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true })
  renderer.setSize(c.canvas.width, c.canvas.height, false)
  const base = await new T.TextureLoader().loadAsync(new URL('../../assets/world.jpg', import.meta.url).href)
  base.wrapS = T.RepeatWrapping
  base.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const uniforms = {}
  for (const [key, value] of Object.entries({
    base,
    anchor: new T.Vector2(),
    pixel: 1080 / c.canvas.width,
    S: 240,
    cy: 960,
    m: 1,
    roll: 0,
    time: 0,
    grid: 0,
    b0: 0,
    plate: 0,
    sphere: 0,
  }))
    uniforms[key] = { value }
  const material = new T.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment })
  scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), material))
  return (pose, t) => {
    const { center = [0, 0], S = 240, m = 1, roll = 0, cy = 960, grid = 0.3, plate = 0, sphere = 0 } = pose
    uniforms.anchor.value.set(center[0] * RAD, center[1] * RAD)
    const b0 = m * mercatorY(center[1]) + (1 - m) * center[1] * RAD
    for (const [key, value] of Object.entries({
      S,
      m,
      cy,
      b0,
      roll: roll * RAD,
      time: t,
      grid,
      plate,
      sphere,
    })) {
      uniforms[key].value = value
    }
    renderer.render(scene, camera)
    c.drawImage(renderer.domElement, 0, 0, 1080, 1920)
    return projection(pose)
  }
}
