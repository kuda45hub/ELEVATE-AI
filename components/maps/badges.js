import { dot, line, type } from '../typography/draw.js'
const icons={
 plane:'M-65 2 L-53 -3 L-31 -6 L-8 -54 L5 -54 L-1 -8 L36 -6 L53 -27 L61 -27 L56 0 L61 27 L53 27 L36 6 L-1 8 L5 54 L-8 54 L-31 6 L-53 3 Z',
 ship:'M-67 0 L64 0 L44 34 L-49 34 Z M-49 -6 V-22 H32 L44 -6 Z M-34 -27 V-44 H-20 V-27 Z M-13 -27 V-36 H9 V-27 Z M-41 13 H-33 V21 H-41 Z M-22 13 H-14 V21 H-22 Z M-3 13 H5 V21 H-3 Z',
 bridge:'M-66 16 H66 V25 H-66 Z M-50 34 V-42 H-40 V34 Z M40 34 V-42 H50 V34 Z M-45 -39 Q0 27 45 -39 V-30 Q0 36 -45 -30 Z M-20 -6 H-15 V16 H-20 Z M15 -6 H20 V16 H15 Z M-3 0 H3 V16 H-3 Z',
 car:'M-64 4 L-45 -2 L-19 -27 Q-12 -32 18 -28 L40 -6 L58 -2 L66 17 H-66 Z M-32 -5 L-15 -21 H-5 V-5 Z M4 -21 L15 -20 L29 -5 H4 Z',
 train:'M-39 21 V-30 Q-38 -47 0 -47 Q38 -47 39 -30 V21 Q39 33 26 33 H-26 Q-39 33 -39 21 Z M-28 -26 H28 V-2 H-28 Z M-26 9 H-13 V20 H-26 Z M13 9 H26 V20 H13 Z M-23 33 L-39 51 H-27 L-11 33 Z M23 33 L39 51 H27 L11 33 Z'
}
export function hex(c,x,y,size,angle=0){
  c.beginPath()
  for(let i=0;i<=6;i++)c.lineTo(x+size*Math.cos(angle+i*Math.PI/3),y+size*Math.sin(angle+i*Math.PI/3))
  c.closePath()
}
export function badge(c,x,y,r,kind,color='#db4043'){
  c.save();c.translate(x,y);c.scale(r/108,r/108);hex(c,0,0,108,Math.PI/2)
  c.shadowColor='#ef354ab5';c.shadowBlur=23;c.fillStyle=color;c.fill()
  c.shadowColor='#fff9';c.shadowBlur=18;c.fillStyle='#fff'
  if(kind==='plane')c.rotate(2.31)
  c.fill(new Path2D(icons[kind]),'evenodd');c.fill(new Path2D(icons[kind]),'evenodd')
  if(kind==='car'){dot(c,-33,20,13,'white');dot(c,33,20,13,'white')}
  c.restore()
}
export function label(c,s,x,y,size=49,fill='white',width=552){
  c.save();c.shadowColor='#071521f0';c.shadowBlur=6;c.shadowOffsetY=4
  type(c,s,x,y,size,{align:'center',font:'Outfit',tracking:-.019,weight:735,limit:width,fill})
  c.restore()
}
export function pin(c,[x,y],name,dir=-1){
  c.save()
  line(c,[[x,y],[x,y+dir*58]],'#ffffffef',3)
  c.shadowBlur=30;c.shadowColor='#ffb900'
  dot(c,x,y,21,'#ffbc15a0');dot(c,x,y,14,'white')
  c.restore()
  label(c,name,x,y+(dir<0?-69:105),50)
}
export function ribbon(c,x,y,angle,first,second,sz=72){
  c.save();c.translate(x,y);c.rotate(angle)
  c.font='900 '+sz+'px Outfit'
  const w=Math.min(c.measureText(first).width+44,790)
  c.shadowColor='#3f151a55';c.shadowBlur=12;c.shadowOffsetY=6
  c.fillStyle='#e33c40';c.fillRect(-w/2,-sz*.92,w,sz*1.18)
  c.shadowColor='transparent'
  type(c,first,0,0,sz,{align:'center',font:'Outfit',weight:840,tracking:-.008,limit:w-34})
  label(c,second,Math.min(w*.32,124),sz*1.15,sz,'#fff',670)
  c.restore()
}
export function arrow(c,p,q,u){
  c.save();c.translate(...p);c.rotate(Math.atan2(q[1]-p[1],q[0]-p[0]))
  const len=Math.hypot(p[0]-q[0],p[1]-q[1])*u
  if(len>60){
    c.shadowColor='#031929a6';c.shadowBlur=9;c.shadowOffsetY=8
    c.setLineDash([40,14]);line(c,[[0,0],[len-47,0]],'white',23)
    c.fillStyle='white';c.beginPath();c.moveTo(len,0);c.lineTo(len-61,39);c.lineTo(len-61,-39);c.fill()
  }
  c.restore()
}
// Illustrated cut-in. A user-supplied local photo can replace this callback.
export function express(c,t){
  const g=c.createLinearGradient(0,-150,0,120)
  g.addColorStop(0,'#5184ac');g.addColorStop(.6,'#ffddaa');g.addColorStop(.61,'#53624b');g.addColorStop(1,'#2c373d')
  c.fillStyle=g;c.fillRect(-200,-160,400,320)
  for(let i=0;i<18;i++){
    const u=((i+t*4)%18)/18
    line(c,[[154-392*u,5+163*u],[192-330*u,5+169*u]],'#908176',7)
  }
  for(const x of [-240,18])line(c,[[159,13],[x,163]],'#d5d7cb',5)
  for(const x of [-134,42,95,123]){
    line(c,[[x,-150],[x,-50]],'#606c74',4)
    line(c,[[x,-85],[x+40,-85]],'#37495b',4)
  }
  line(c,[[-200,-105],[190,-67]],'#48434c',2)
  const train=new Path2D('M-116 64 Q-109 25 -46 -44 Q-26 -69 36 -57 L186 -10 L186 17 L-62 85 Q-118 92 -116 64')
  const body=c.createLinearGradient(-85,0,80,95)
  for(const [u,col] of [[0,'#fffbef'],[.32,'#d1d7de'],[.44,'#808997'],[.47,'#252c3b'],[.55,'#354356'],[1,'#121f35']])body.addColorStop(u,col)
  c.fillStyle=body;c.shadowColor='#001528';c.shadowBlur=10;c.shadowOffsetY=14;c.fill(train);c.shadowColor='transparent'
  c.fillStyle='#122842';c.fill(new Path2D('M-76 -3 L-41 -42 Q-22 -56 14 -48 L-10 -9 Q-12 0 -76 -3 M23 -44 L163 -9 V3 L11 -22 Z'))
  c.lineCap='round';line(c,[[-100,61],[-64,64],[30,18],[174,-1]],'#f9ad21',7)
  line(c,[[-64,38],[-40,29]],'#fff',6);dot(c,-95,30,5,'#fff')
}
export function inset(c,x,y,r,t,paint=express){
  c.save();c.translate(x,y);c.scale(r/140,r/140)
  hex(c,0,0,140);c.shadowColor='#000a';c.shadowBlur=19;c.shadowOffsetY=21;c.fillStyle='#fff';c.fill()
  c.shadowColor='transparent';c.clip();paint(c,t)
  hex(c,0,0,139);c.strokeStyle='#fff';c.lineWidth=13;c.stroke();c.restore()
  c.save();c.translate(x,y+r*1.024);c.rotate(Math.PI/4);c.fillStyle='white';c.fillRect(-7,-7,14,14);c.restore()
}
