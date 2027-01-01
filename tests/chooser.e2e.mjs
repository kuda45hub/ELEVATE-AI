// Optional real Chrome test. Never opens the user's browser profile.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import puppeteer from 'puppeteer-core'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const child=spawn(process.execPath,['tools/choose.mjs','--no-open'])
let browser
try{
  const done=once(child,'exit')
  const url=(await once(child.stderr,'data'))[0].toString().trim().split(' ').at(-1)
  let result=''
  child.stdout.on('data',d=>result+=d)
  browser=await puppeteer.launch({pipe:true,headless:true,args:['--mute-audio'],
    ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})})
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.setViewport({width:1420,height:890})
  await page.goto(url)
  assert.equal(await page.$$eval('article img',imgs=>imgs.filter(i=>i.naturalHeight>0).length),6)
  if(process.env.LAB_SHOT)await page.screenshot({path:process.env.LAB_SHOT+'.jpg',quality:87})
  async function checkVideo(){
    await page.waitForFunction(()=>document.querySelector('video').currentTime>.12,{timeout:6000}).catch(async e=>{
      console.error(await page.$eval('video',v=>[v.currentSrc,v.paused,v.readyState,v.error?.message,v.closest('dialog').open]),errors)
      throw e
    })
    const [path,duration,width]=await page.$eval('video',v=>[v.src.split('/').pop(),v.duration,v.videoWidth])
    assert.equal(width,360)
    assert.ok(duration>=14)
    console.log(path,duration,'s playing')
  }
  const films=await page.$$('.film')
  const expected=[['channel','kingdom','greenland'],['bounce','freehub'],['switch','turbofan'],['pulse'],['parcel'],['pacific']]
  for(const [i,el] of films.entries()){
    await el.click()
    for(const [j,slug] of expected[i].entries()){
      if(j)await page.click('#alternate')
      await checkVideo()
      assert.equal(await page.$eval('video',v=>v.src.split('/').pop()),slug+'.mp4')
    }
    await page.click('#close')
  }
  await page.click('.pick')
  assert.equal(await page.$eval('#submit',b=>b.disabled),true)
  await page.click('input[value="off"] + span')
  await page.click('input[name="voice"] + span')
  await page.click('#submit')
  await page.waitForFunction(()=>document.querySelector('#status').innerText.includes('Return to OpenCode'))
  assert.equal((await done)[0],0)
  assert.deepEqual(JSON.parse(result),{style:'relief-map',captions:'off',audio:['effects','music']})
  await page.setViewport({width:390,height:844,isMobile:true})
  await page.goto(pathToFileURL(resolve('STYLES.html')).href)
  assert.equal(await page.$eval('body',el=>el.scrollWidth<=innerWidth),true)
  await page.click('.film')
  await checkVideo()
  if(process.env.LAB_SHOT)await page.screenshot({path:process.env.LAB_SHOT+'-mobile.jpg',quality:87})
  await page.click('#accept')
  await page.click('input[value="both"] + span')
  await page.click('#submit')
  await page.waitForFunction(()=>document.querySelector('#status').innerText.includes('captions both'))
  assert.deepEqual(errors,[])
  console.log('Chooser handoff and file mode passed.')
}finally{
  if(child.exitCode===null)child.kill()
  await browser?.close()
}
