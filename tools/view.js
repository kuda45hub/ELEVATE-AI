import { subtitles } from '../components/typography/subtitles.js'
const params = new URLSearchParams(location.search)
const el = (id) => document.getElementById(id)
const canvas = el('picture'),
  slider = el('seek'),
  play = el('play'),
  films = el('films')
const fps = 30
async function setup() {
  const names = await (await fetch('/list.json')).json()
  const name = params.get('film') || names[0]
  if (!names.includes(name)) throw Error('Unknown composition ' + name)
  for (const id of names) films.add(new Option(id, id, false, id === name))
  films.onchange = () => {
    params.set('film', films.value)
    location.search = params
  }
  await Promise.all(['DM', 'Outfit', 'Mono', 'SerifLab'].map((f) => document.fonts.load('32px ' + f)))
  await document.fonts.ready
  const width = Number(params.get('width') || 540)
  if (width < 180 || width > 2160 || width % 18) throw Error('Invalid width')
  canvas.width = width
  canvas.height = (width * 16) / 9
  const ctx = canvas.getContext('2d', { alpha: false })
  const { default: build } = await import('/examples/' + name + '.js')
  const captions=await (await fetch('/captions/'+name+'.json')).json()
  if(captions.error)throw Error(captions.error)
  const { duration, draw } = await build(ctx)
  if (!(duration > 0 && Number.isInteger(duration * fps)))
    throw Error('Duration must be a positive whole frame count at 30 fps')
  const frames = duration * fps
  slider.max = frames - 1
  let frame = 0,
    run = 0
  function seek(i) {
    frame = Math.min(frames - 1, Math.max(0, Math.round(i)))
    ctx.setTransform(width / 1080, 0, 0, width / 1080, 0, 0)
    ctx.save()
    ctx.fillStyle = 'black'
    ctx.fillRect(0, 0, 1080, 1920)
    draw(frame / fps, frame)
    subtitles(ctx,frame/fps,captions)
    ctx.restore()
    slider.value = frame
    el('time').value = (frame / fps).toFixed(2) + ' / ' + duration + ' s'
  }
  function stop() {
    cancelAnimationFrame(run)
    run = 0
    play.textContent = 'Play'
  }
  play.onclick = () => {
    if (run) return stop()
    const start = performance.now() - ((frame === frames - 1 ? 0 : frame) * 1000) / fps
    play.textContent = 'Pause'
    function tick(now) {
      const next = Math.floor(((now - start) * fps) / 1000)
      if (next !== frame) seek(next)
      if (next >= frames - 1) return stop()
      run = requestAnimationFrame(tick)
    }
    run = requestAnimationFrame(tick)
  }
  slider.oninput = () => {
    stop()
    seek(Number(slider.value))
  }
  seek(0)
  return {
    name,
    duration,
    frames,
    fps,
    seek,
    png(i) {
      seek(i)
      return canvas.toDataURL('image/png').split(',')[1]
    },
  }
}
window.ready = setup()
  .then((api) => {
    window.lab = api
    return true
  })
  .catch((e) => {
    document.body.innerText = e.stack
    console.error(e)
    throw e
  })
