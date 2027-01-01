import { setCaptions, resolveCaptions, sidecar } from './captions.mjs'
import puppeteer from 'puppeteer-core'
import { existsSync, writeFileSync, mkdirSync, renameSync, copyFileSync, constants } from 'node:fs'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { pathToFileURL } from 'node:url'
import { listen, examples, root } from './server.mjs'

const {
  positionals: [cmd, name, arg],
  values: flags,
} = parseArgs({
  allowPositionals: true,
  options: {
    help: { type: 'boolean', short: 'h' },
    width: { type: 'string' },
    cpu: { type: 'boolean' },
    port: { type: 'string' },
    cut: { type: 'string' },
  },
})
const width = Number(flags.width || 720),
  fps = 30,
  height = (width * 16) / 9
const renders = join(root, 'renders')
mkdirSync(renders, { recursive: true })
const stem = join(renders, name + '-' + width)
const run = (bin, args) => execFileSync(bin, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
const ff = (...args) => run('ffmpeg', ['-v', 'error', '-xerror', '-y', ...args])
const probe = (file) =>
  JSON.parse(run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file]))
const exe =
  process.env.CHROME_PATH ||
  ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'].find(existsSync)

const browserPath = exe ? { executablePath: exe } : { channel: 'chrome' }

// The encoder verifies a full decode. This independent test checks that the
// browser media element also accepts and plays the delivered file in real time.
async function playback(file) {
  const meta = probe(file).streams[0]
  const browser = await puppeteer.launch({
    ...browserPath,
    pipe: true,
    headless: true,
    args: ['--mute-audio'],
  })
  try {
    const page = await browser.newPage()
    await page.goto(pathToFileURL(file).href, { waitUntil: 'domcontentloaded' })
    const stats = await page.evaluate(async (seconds) => {
      const v = document.querySelector('video')
      if (!v) throw Error('No HTML video player for this codec')
      v.muted = true
      v.currentTime = 0
      return new Promise((ok, fail) => {
        const timer = setTimeout(() => fail(Error('Playback stalled')), seconds * 1800 + 8000)
        v.onerror = () => fail(Error(v.error?.message || 'Playback failed'))
        v.onended = () => {
          clearTimeout(timer)
          const q = v.getVideoPlaybackQuality()
          ok({
            end: v.currentTime,
            width: v.videoWidth,
            height: v.videoHeight,
            frames: q.totalVideoFrames,
            dropped: q.droppedVideoFrames,
          })
        }
        v.play().catch(fail)
      })
    }, +meta.duration)
    if (
      stats.frames < 2 ||
      stats.width !== width ||
      stats.height !== height ||
      Math.abs(stats.end - meta.duration) > 0.05
    )
      throw Error('Playback did not match file metadata ' + JSON.stringify(stats))
    console.log('Played to end', file, JSON.stringify(stats))
  } finally {
    await shutDown(browser)
  }
}
async function shutDown(browser) {
  if (!browser) return
  // Only the temporary instance launched by this command is eligible.
  const child = browser.process()
  let timer
  try {
    await Promise.race([browser.close(), new Promise(resolve => {
      timer=setTimeout(() => {
        console.warn('Finishing a delayed headless browser shutdown.')
        if (child && child.exitCode===null && !child.killed) child.kill('SIGTERM')
        resolve()
      },8000)
    })])
  } finally {
    clearTimeout(timer)
  }
}
async function open() {
  const local = await listen()
  let browser
  try {
    browser = await puppeteer.launch({
      ...browserPath,
      pipe: true,
      headless: true,
      args: [
        '--mute-audio',
        '--disable-background-networking',
        ...(flags.cpu ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--enable-gpu']),
      ],
    })
    const page = await browser.newPage()
    const failures = []
    page.on('pageerror', (e) => failures.push(e.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error' && !msg.text().includes('404')) failures.push(msg.text())
    })
    await page.goto(local.url + '/?film=' + name + '&width=' + width)
    const meta = await page.evaluate(async () => {
      await window.ready
      const { duration, frames, fps } = window.lab
      return { duration, frames, fps }
    })
    if (meta.fps !== fps) throw Error('Frame rate mismatch')
    async function frame(i) {
      const b = await page.evaluate((index) => window.lab.png(index), i)
      if (failures.length) throw Error(failures.join('\n'))
      return Buffer.from(b, 'base64')
    }
    return {
      ...meta,
      frame,
      close: async () => {
        local.close()
        await shutDown(browser)
      },
    }
  } catch (e) {
    local.close()
    await shutDown(browser)
    throw e
  }
}
function verify(file, expected) {
  const meta = probe(file),
    v = meta.streams.find((s) => s.codec_type === 'video')
  if (
    !v ||
    v.codec_name !== 'h264' ||
    v.pix_fmt !== 'yuv420p' ||
    v.width !== width ||
    v.height !== height ||
    v.avg_frame_rate !== fps + '/1' ||
    !Number.isFinite(+v.duration) ||
    !(+v.nb_frames > 0) ||
    Math.abs(+v.duration * fps - Number(v.nb_frames)) > 0.01 ||
    (expected && expected !== Number(v.nb_frames)) ||
    meta.streams.length !== 1
  )
    throw Error('Unexpected media metadata for ' + file)
  ff('-i', file, '-f', 'null', '-')
  console.log(
    'Decoded',
    file,
    v.width + 'x' + v.height,
    v.nb_frames + ' frames',
    v.duration + ' s',
    v.avg_frame_rate,
    'H.264 silent',
  )
}
// PNG encoders can choose different compression for the same pixels. If the
// bytes differ, check the actual samples and retain both views on failure.
function pixels(file) {
  return execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-xerror',
      '-i',
      file,
      '-frames:v',
      '1',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      'pipe:1',
    ],
    { timeout: 30000, maxBuffer: width * height * 4 + 4096, stdio: ['ignore', 'pipe', 'inherit'] },
  )
}
function compareSeek(before, after, index) {
  if (before.equals(after)) return
  const base = stem + '-f' + index
  writeFileSync(base + '-first.png', before)
  writeFileSync(base + '-seek.png', after)
  const a = pixels(base + '-first.png'),
    b = pixels(base + '-seek.png')
  if (a.length !== width * height * 4 || b.length !== a.length) throw Error('Unexpected PNG size')
  if (a.equals(b)) return
  let changed = 0,
    largest = 0
  for (let i = 0; i < a.length; i += 4) {
    const delta = Math.max(...[0, 1, 2, 3].map((k) => Math.abs(a[i + k] - b[i + k])))
    if (delta > 0) changed++
    largest = Math.max(largest, delta)
  }
  throw Error(
    'Seek mismatch at frame ' +
      index +
      '. ' +
      changed +
      ' pixels changed, max channel difference ' +
      largest +
      '/255. Compare ' +
      base +
      '-first.png and ' +
      base +
      '-seek.png',
  )
}
async function render(lab) {
  const tmp = stem + '.partial.mp4'
  const encoder = spawn(
    'ffmpeg',
    [
      '-hide_banner',
      '-v',
      'error',
      '-xerror',
      '-y',
      '-f',
      'image2pipe',
      '-framerate',
      String(fps),
      '-vcodec',
      'png',
      '-i',
      'pipe:0',
      '-an',
      '-vf',
      'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
      '-colorspace',
      'bt709',
      '-color_trc',
      'bt709',
      '-color_primaries',
      'bt709',
      '-c:v',
      'libx264',
      '-crf',
      '15',
      '-preset',
      'fast',
      '-movflags',
      '+faststart',
      tmp,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
  const done = once(encoder, 'close')
  done.catch(() => {})
  let failed
  encoder.stdin.on('error', (e) => {
    failed = e
  })
  try {
    await once(encoder, 'spawn')
    for (let i = 0; i < lab.frames; i++) {
      const b = await lab.frame(i)
      if (failed) throw failed
      if (encoder.stdin.destroyed) throw Error('FFmpeg stopped early')
      if (!encoder.stdin.write(b)) await once(encoder.stdin, 'drain')
      if (i % 60 === 0) console.log(name, i + '/' + lab.frames)
    }
  } finally {
    encoder.stdin.end()
  }
  if ((await done)[0] !== 0) throw Error('FFmpeg encoding failed')
  verify(tmp, lab.frames)
  const subtitles=sidecar(stem,await resolveCaptions(root,name))
  if(subtitles)console.log('Subtitles',subtitles)
  renameSync(tmp, stem + '.mp4')
  console.log('Saved', stem + '.mp4')
}
async function main() {
  if (!cmd || flags.help || cmd === 'help') {
    console.log(
      [
        'Greg Video Lab    •    Local animation at 30 fps',
        'npm run lab -- doctor',
        'npm run lab -- new <technical-3d | product-motion | documentary-map | relief-map | geo-short | action-short> <new-name>',
        'npm run lab -- captions <name> off|on|srt|both',
        'npm run lab -- preview [name] [--port 4173]',
        'npm run lab -- still <name> <seconds,seconds,...> [--width 540]',
        'npm run lab -- check <name> [--width 540]',
        'npm run lab -- render <name> [--width 720] [--cpu]',
        'npm run lab -- verify | playback | sheet <name> [--width 1080]',
        'npm run lab -- playback <name> --width 1080 --cut narrated|design|scored',
        'npm run lab -- audio <name> <audio-file> [--width 1080]',
        'Supported widths  360, 540, 720 (default), 1080',
        'Available films   ' + examples().join(', '),
      ].join('\n'),
    )
    return
  }
  if (cmd === 'new') {
    const from = join(root, '.opencode', 'skills', 'greg-video-lab', 'templates', name + '.js')
    if (
      !['technical-3d', 'product-motion', 'documentary-map', 'geo-short', 'action-short', 'relief-map'].includes(name) ||
      !/^[a-z][a-z0-9-]*$/.test(arg || '')
    )
      throw Error('Use new STYLE lower-case-name')
    copyFileSync(from, join(root, 'examples', arg + '.js'), constants.COPYFILE_EXCL)
    return console.log('Created examples/' + arg + '.js')
  }
  if (cmd === 'doctor') {
    for (const b of ['ffmpeg', 'ffprobe']) console.log(run(b, ['-version']).split('\n')[0])
    if (!run('ffmpeg', ['-hide_banner', '-encoders']).includes('libx264 '))
      throw Error('FFmpeg needs libx264')
    const bin = exe || puppeteer.executablePath('chrome')
    if (!existsSync(bin)) throw Error('Missing browser. Set CHROME_PATH to the Chrome or Chromium executable')
    console.log('Chrome', bin)
    console.log('Compositions', examples().join(', '))
    return
  }
  if (cmd === 'preview') {
    if (name && !examples().includes(name)) throw Error('Unknown film ' + name)
    const host = await listen(Number(flags.port || 4173))
    console.log(host.url + '/?film=' + (name || examples()[0]) + '&width=' + width)
    return
  }
  if (!examples().includes(name) || ![360, 540, 720, 1080].includes(width))
    throw Error('Choose ' + examples().join(', ') + ' and --width 360, 540, 720 or 1080')
  if(cmd==='captions'){
    setCaptions(root,name,arg)
    return console.log(name,'captions',arg,'• Render picture again after a change.')
  }
  if (cmd === 'verify') return verify(stem + '.mp4')
  if (cmd === 'playback') {
    if (!flags.cut) return playback(stem + '.mp4')
    if(!['narrated','design','scored'].includes(flags.cut))throw Error('Use --cut narrated, design or scored')
    const tag=width===1080?name:name+'-'+width
    return playback(join(root,'renders',tag+'-'+flags.cut+'.mp4'))
  }
  if (cmd === 'sheet') {
    const source = stem + '.mp4',
      file = stem + '-sheet.jpg'
    const count = Number(probe(source).streams[0].nb_frames)
    const select = Array.from(
      { length: 12 },
      (_, i) => 'eq(n,' + Math.round(((count - 1) * i) / 11) + ')',
    ).join('+')
    ff(
      '-i',
      source,
      '-vf',
      "select='" + select + "',scale=288:512,tile=4x3:padding=3:color=0x444444",
      '-frames:v',
      '1',
      '-q:v',
      '2',
      file,
    )
    return console.log(file)
  }
  if (cmd === 'audio') {
    if (!arg || !existsSync(arg)) throw Error('Provide an authorized local audio file')
    const source = stem + '.mp4'
    const input = probe(resolve(arg))
    const audio = input.streams.find(s => s.codec_type === 'audio')
    const length = Number(audio?.duration || input.format.duration)
    if (!audio || !Number.isFinite(length) || length > Number(probe(source).streams[0].duration))
      throw Error('Need a measured audio track no longer than the picture. Extend the scene or edit the audio.')
    ff(
      '-i',
      source,
      '-i',
      resolve(arg),
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
      '-af',
      'apad',
      '-c:v',
      'copy',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-t',
      probe(source).streams[0].duration,
      '-movflags',
      '+faststart',
      stem + '-audio.mp4',
    )
    return console.log(stem + '-audio.mp4')
  }
  if (!['still', 'render', 'check'].includes(cmd))
    throw Error('Use doctor, new, preview, still, check, render, verify, playback, sheet or audio')
  const lab = await open()
  try {
    if (cmd === 'render') return await render(lab)
    if (cmd === 'check') {
      const indices = [0, 0.17, 0.43, 0.65, 0.86, 1].map((u) => Math.round(u * (lab.frames - 1)))
      const shots = []
      for (const i of indices) shots.push(await lab.frame(i))
      if (shots.every((s) => s.equals(shots[0]))) throw Error('No motion across sampled frames')
      for (const k of [2, 0, 4, 1, 5, 3]) {
        const next = await lab.frame(indices[k])
        compareSeek(shots[k], next, indices[k])
      }
      return console.log(name, 'seek check passed at frames', indices.join(', '))
    }
    for (const str of (arg || '0').split(',')) {
      const i = Math.round(Number(str) * fps)
      if (!Number.isInteger(i) || i < 0 || i >= lab.frames) throw Error('Invalid sample time ' + str)
      const file = stem + '-f' + i + '.png'
      writeFileSync(file, await lab.frame(i))
      console.log(file)
    }
  } finally {
    await lab.close()
  }
}
// All one-shot commands await the encoder, checks and browser teardown.
// A Chromium driver timer can otherwise keep a completed command alive.
function releaseCLI() {
  if (cmd !== 'preview') setTimeout(() => process.exit(process.exitCode ?? 0), 1200).unref()
}
main().catch((e) => {
  console.error(e)
  process.exitCode = 1
}).finally(releaseCLI)
