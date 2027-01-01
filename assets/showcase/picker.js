const styles=[
 ['relief-map','Relief maps','channel',18,'Terrain, borders & callouts','Start on a regional map, pull back above a blue grid and zoom into a glowing route. The second story uses the same framing for a country and its elevation.'],
 ['action-short','3D Shorts','bounce',15,'Close-ups & slow motion','Follow a surprising event, slow down at contact and replay the result. Try a physics question or an everyday object.'],
 ['technical-3d','Technical 3D','switch',14,'Cutaways & mechanisms','Separate components, identify their jobs and reveal the mechanism operating in a macro shot.'],
 ['product-motion','Product ads','pulse',15,'Studio light & bold type','Light a single detail, reveal the whole product in motion and bring the parts together for a final brand shot.'],
 ['documentary-map','Route stories','parcel',14,'Illustration & timelines','Trace a journey through a fictional paper town. Link the route and markers to an editorial timeline.'],
 ['geo-short','Globe & flights','pacific',16,'Earth, arcs & distance','Compare a flat map with a three-dimensional Earth. Track two cities and animate a great-circle route.']
]
const $=selector=>document.querySelector(selector)
const params=new URLSearchParams(location.search)
const remote=location.protocol==='http:'&&location.hostname==='127.0.0.1'&&location.hash.length>5
const form=$('#settings'),viewer=$('#viewer'),statusLine=$('#status')
let selected,preview,video=$('video')
const number=i=>String(i+1).padStart(2,'0')
function update(){
  const caption=form.elements.captions.value
  const ready=selected!=null&&!!caption
  $('#submit').disabled=!ready
  $('#submit').textContent=remote?'Use in OpenCode  →':'Copy selection  →'
  statusLine.className=''
  statusLine.textContent=selected==null?'Choose a visual style to continue.':!caption?'Choose whether to include captions.':
    styles[selected][1]+' selected. '+({off:'No subtitle text will be added.',on:'Captions will appear in the picture.',srt:'Subtitles will be in a separate file.',both:'Captions will appear on screen and in an SRT file.'})[caption]
}
function select(i){
  selected=i
  document.querySelectorAll('article').forEach((el,j)=>{
    el.classList.toggle('active',j===i)
    el.querySelector('.pick').setAttribute('aria-pressed',String(i===j))
  })
  update()
}
function stopPreview(){
  video.pause()
  video.removeAttribute('src')
  video.load()
}
// Each style can have multiple local stories. Stay in the same style as
// viewers browse them so changing examples never changes their selection.
const stories={
  'relief-map':[
    ['channel',18,'Channel Tunnel'],
    ['kingdom',15,'Lesotho','Zoom to the border, compare elevations and draw attention to one surprising number.'],
    ['greenland',30,'Greenland and Africa','Move a country across a flat map, then pull back to a globe to compare its real size with Africa.']
  ],
  'action-short':[
    ['bounce',15,'Double bounce'],
    ['freehub',25,'Bicycle clicks','Move from a coasting bike to the rear hub. Slow down the teeth and show where the click comes from.']
  ],
  'technical-3d':[
    ['switch',14,'Keyboard switch'],
    ['turbofan',35,'Inside a jet engine','Separate the parts of a turbofan, then track the air through a cutaway. Only the five components carry labels.']
  ]
}
function play(i,clip=0){
  preview=i
  const [id,title,slug,duration,,about]=styles[i]
  const choices=stories[id]??[[slug,duration,title]]
  const [key,seconds,label,details]=choices[clip]
  const next=(clip+1)%choices.length
  $('#count').textContent='Style '+number(i)+'  /  '+seconds+' sec'+(choices.length>1?'  /  '+(clip+1)+' of '+choices.length:'')
  $('#title').textContent=choices.length>1?label:title
  $('#about').textContent=details||about
  const other=$('#alternate')
  other.style.display=choices.length>1?'block':'none'
  other.hidden=choices.length===1
  other.textContent='Next · '+choices[next][2]
  other.onclick=()=>play(i,next)
  stopPreview()
  const fresh=document.createElement('video')
  fresh.playsInline=true
  fresh.controls=true
  video.replaceWith(fresh)
  video=fresh
  if(!viewer.open)viewer.showModal()
  fresh.poster='assets/showcase/'+key+'.jpg'
  // Discard queued events from an earlier clip. Do not restart a user pause.
  let touched=false
  for(const ev of ['pointerdown','keydown'])fresh.addEventListener(ev,()=>{touched=true})
  const start=()=>{
    if(!touched && viewer.open && fresh===video && fresh.paused && fresh.currentTime<.3)
      fresh.play().catch(()=>{}) // Native controls remain available on autoplay-restricted devices.
  }
  let retries=0
  fresh.addEventListener('pause',()=>{
    // Some desktop players send a late pause while switching audio sessions.
    if(!touched && fresh.currentTime<.3 && retries++<2)setTimeout(start,180)
  })
  fresh.addEventListener('canplay',()=>{start();setTimeout(start,160)},{once:true})
  fresh.src='assets/showcase/'+key+'.mp4'
  start()
}
for(const [i,[id,title,slug,duration,hint]] of styles.entries()){
  const card=document.createElement('article')
  card.innerHTML='<button class="film" aria-label="Play '+title+' reference"><img src="assets/showcase/'+slug+'.jpg" alt=""><span class="rail"><b class="play"></b><span class="duration">0:'+duration+'</span></span></button>'+
    '<button class="pick" aria-pressed="false"><span class="num">'+number(i)+'</span>'+title+'</button><p class="detail">'+hint+'</p>'
  card.querySelector('.film').onclick=()=>play(i)
  card.querySelector('.pick').onclick=()=>select(i)
  $('#grid').append(card)
  if(params.get('style')===id)select(i)
}
if(params.has('captions'))form.elements.captions.value=params.get('captions')
if(params.has('audio'))for(const key of ['voice','effects','music'])form.elements[key].checked=params.get('audio').split(',').includes(key)
if(selected!=null)select(selected)
$('#close').onclick=()=>{stopPreview();viewer.close()}
viewer.addEventListener('cancel',stopPreview)
$('#accept').onclick=()=>{select(preview);stopPreview();viewer.close();form.scrollIntoView({block:'nearest'})}
form.onchange=update
update()
form.onsubmit=async ev=>{
  ev.preventDefault()
  const audio=['voice','effects','music'].filter(key=>form.elements[key].checked)
  const choice={style:styles[selected][0],captions:form.elements.captions.value,audio}
  const copy='Use Greg Video Lab with '+choice.style+', captions '+choice.captions+', audio '+(audio.join(' + ')||'silent')+'.'
  statusLine.className='done'
  if(remote){
    try{
      const response=await fetch('/choice',{method:'POST',headers:{'Content-Type':'application/json','X-Lab':location.hash.slice(1)},body:JSON.stringify(choice)})
      if(!response.ok)throw Error()
      statusLine.textContent='Selected. Return to OpenCode. '+copy
      form.querySelectorAll('input,button').forEach(el=>el.disabled=true)
      document.querySelectorAll('article button').forEach(el=>el.disabled=true)
      return
    }catch{}
  }
  statusLine.textContent=copy+'  Select this line and paste it in OpenCode.'
  try{await navigator.clipboard.writeText(copy);statusLine.textContent='Copied. Paste this in OpenCode. '+copy}catch{}
}
