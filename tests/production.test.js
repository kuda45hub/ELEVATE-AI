import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync, mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {captionMode,setCaptions,modes,phrases,sidecar,srt} from '../tools/captions.mjs'
import {subtitles} from '../components/typography/subtitles.js'
import {projection} from '../components/maps/relief.js'
import {arc} from '../components/maps/earth.js'
import {collision} from '../styles/action-short/scene.js'
import {score,key,routeScore} from '../components/cues.js'
import {root} from '../tools/server.mjs'

test('timing of contacts and routes is shared with sound',()=>{
  assert.equal(score(28,key,14).events.switch_pressed,17.16)
  assert.deepEqual(routeScore({duration:6,legs:[{start:1,end:2},{start:3,end:5}]}).events,
    {origin:0,depart_1:1,stop_1:2,depart_2:3,arrival:5})
})
test('map projection keeps a pin on the camera center, including at the seam',()=>{
  const p=projection({center:[179,18],angle:.08,scale:120})
  assert.deepEqual(p([179,18]),[540,960])
  assert.ok(Math.abs(p([-179,18])[0]-540)<170)
})
test('great circle crosses the Pacific and excludes ambiguous endpoints',()=>{
  const a=['SF',37.7749,-122.4194]
  const route=arc(a,['Tokyo',35.6762,139.6503])
  assert.equal(Math.round(route.km),8275)
  assert.ok(route.at(.5)[0]>45)
  assert.throws(()=>arc(a,a))
})
test('a rebounding lower ball launches the lighter ball',()=>{
  assert.equal(collision(1).floor,1)
  assert.ok(collision(1.025).flatten<1)
  assert.ok(collision(1.175).compress<1)
  assert.ok(collision(2).top>collision(0).top)
})
test('dialogue becomes short cues and independent, reversible sidecars',()=>{
  const dir=mkdtempSync(join(tmpdir(),'greg-cue-'))
  const stem=join(dir,'scene')
  try{
    const cues=phrases([{start:.5,end:2.45,text:'A small step makes a big difference.'}])
    assert.deepEqual(phrases([{start:0,end:2,text:'One is French. The other is Italian.'}]).map(x=>x[1]),['One is French.','The other is Italian.',''])
    const plan={duration:4,cues}
    assert.deepEqual(cues.at(-1),[2.45,''])
    assert.match(srt(plan),/00:00:00,500 --> /)
    assert.match(srt(plan),/ --> 00:00:02,450/)
    for(const mode of ['both','off','srt','on']){
      sidecar(stem,{mode,...plan})
      assert.equal(existsSync(stem+'.srt'),['srt','both'].includes(mode))
      if(['off','srt'].includes(mode))subtitles(null,1,{mode,...plan})
    }
    sidecar(stem,{mode:'both',...plan})
    writeFileSync(stem+'.srt','human edit')
    sidecar(stem,{mode:'off',...plan})
    assert.equal(readFileSync(stem+'.srt','utf8'),'human edit')
    assert.throws(()=>sidecar(stem,{mode:'both',...plan}))
  }finally{rmSync(dir,{recursive:true,force:true})}
})
test('caption choice overrides the example',async()=>{
  const {mkdirSync}=await import('node:fs')
  const dir=mkdtempSync(join(tmpdir(),'greg-mode-'))
  try{
    mkdirSync(join(dir,'examples'))
    assert.equal(captionMode(dir,'new',{}),'off')
    for(const mode of modes){
      setCaptions(dir,'new',mode)
      assert.equal(captionMode(dir,'new',{captionMode:'both'}),mode)
    }
    assert.throws(()=>setCaptions(dir,'new','maybe'))
  }finally{rmSync(dir,{recursive:true,force:true})}
})
test('demo audio plans use existing events and sensible caption times',async()=>{
  for(const name of ['channel','kingdom','bounce','pacific','switch','pulse','parcel','turbofan','greenland','freehub']){
    const {timeline}=await import('../examples/'+name+'.js')
    const cfg=JSON.parse(readFileSync(join(root,'audio/projects',name+'.json')))
    for(const cue of [...cfg.narration.segments,...cfg.effects]){
      for(const k of ['event','until'])if(cue[k])assert.ok(cue[k] in timeline.events)
    }
    let prev=-1
    for(const [at] of timeline.captions??[]){
      assert.ok(at>=prev&&at<=timeline.duration)
      prev=at
    }
  }
})
