// Standalone chooser. Only local gallery assets are served. No dependencies.
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { parseArgs } from 'node:util'

const styles=['relief-map','action-short','technical-3d','product-motion','documentary-map','geo-short']
const captions=['off','on','srt','both']
const layers=['voice','effects','music']
const audioOK=a=>Array.isArray(a)&&a.length<=3&&a.every(x=>layers.includes(x))&&a.length===new Set(a).size
const {values}=parseArgs({options:{
  'no-open':{type:'boolean'},style:{type:'string'},captions:{type:'string'},audio:{type:'string'}
}})
const token=randomUUID(),params=new URLSearchParams()
if(styles.includes(values.style))params.set('style',values.style)
if(captions.includes(values.captions))params.set('captions',values.captions)
if(values.audio==='silent')params.set('audio','')
else if(values.audio&&audioOK(values.audio.split(',')))params.set('audio',values.audio)
let origin,finished=false
const server=createServer(async(req,res)=>{
  const refuse=()=>{res.writeHead(400);res.end()}
  if('http://'+req.headers.host!==origin)return refuse()
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'")
  res.setHeader('Referrer-Policy','no-referrer')
  const path=req.url.split('?')[0]
  if(req.method==='POST'&&path==='/choice'&&req.headers['x-lab']===token&&req.headers.origin===origin){
    try{
      let data=''
      for await(const block of req){
        data+=block
        if(data.length>400)return refuse()
      }
      const {style,captions:mode,audio}=JSON.parse(data)
      if(finished||!styles.includes(style)||!captions.includes(mode)||!audioOK(audio))return refuse()
      finished=true
      res.end('OK')
      console.log(JSON.stringify({style,captions:mode,audio}))
      clearTimeout(expire)
      server.close()
      setTimeout(()=>server.closeAllConnections(),500).unref()
    }catch{return refuse()}
    return
  }
  if(req.method!=='GET'||!(path==='/'||/^\/assets\/showcase\/(picker\.js|[a-z]+\.(mp4|jpg))$/.test(path)))return refuse()
  try{
    const file=path==='/'?'STYLES.html':path.slice(1)
    const bytes=readFileSync(new URL('../'+file,import.meta.url))
    res.setHeader('Content-Type',({html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',jpg:'image/jpeg',mp4:'video/mp4'})[file.split('.').at(-1)])
    const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
    res.setHeader('Accept-Ranges','bytes')
    if(range){
      const start=Number(range[1]),end=Math.min(bytes.length-1,Number(range[2]||bytes.length-1))
      if(start>end){res.writeHead(416);res.end();return}
      res.writeHead(206,{'Content-Range':'bytes '+start+'-'+end+'/'+bytes.length,'Content-Length':end-start+1})
      res.end(bytes.subarray(start,end+1))
    }else res.end(bytes)
  }catch{return refuse()}
})
const expire=setTimeout(()=>{
  console.error('No selection received. Open STYLES.html and ask in chat. No defaults have been accepted.')
  server.closeAllConnections()
  server.close()
  process.exitCode=2
},240000)
server.listen(0,'127.0.0.1',()=>{
  origin='http://127.0.0.1:'+server.address().port
  const url=origin+'/?'+params+'#'+token
  console.error('Open the style gallery at '+url)
  if(!values['no-open']){
    const [cmd,...args]=process.platform==='darwin'?['open',url]:
      process.platform==='win32'?['rundll32','url.dll,FileProtocolHandler',url]:['xdg-open',url]
    const child=spawn(cmd,args,{stdio:'ignore',detached:true})
    child.on('error',()=>console.error('Open the local URL above.'))
    child.unref()
  }
})
