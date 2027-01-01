import { captionMode } from './captions.mjs'
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { root, examples } from './server.mjs'
process.chdir(root)
const args = process.argv.slice(2)
const [cmd, name] = args
const win = process.platform === 'win32'
const local = resolve('.venv', win ? 'Scripts/python.exe' : 'bin/python')
const candidates = [process.env.GREG_PYTHON, ...(win ? ['py','python'] : ['python3','python'])].filter(Boolean)
const call = (bin, argv, stdio='inherit') => spawnSync(bin, [...(bin === 'py' ? ['-3'] : []), ...argv], {stdio})
async function main() {
  const env = {...process.env}
  if (['events','init','voice','build','verify','suggest'].includes(cmd)) {
    if (!examples().includes(name)) throw Error('Choose a film from ' + examples().join(', '))
    if(!existsSync(resolve('node_modules','three')))throw Error('Missing JavaScript packages. Run npm ci --ignore-scripts in the project folder.')
    const { timeline } = await import('../examples/' + name + '.js')
    if (!timeline) throw Error('Export const timeline = { duration, events: { reveal: 1.2 } } in examples/' + name + '.js')
    env.GREG_TIMELINE = JSON.stringify({...timeline,captionMode:captionMode(root,name,timeline)})
    if (cmd === 'events') return console.log(JSON.stringify({duration:timeline.duration,events:timeline.events}))
  }
  if (!existsSync(local) && cmd === 'setup') {
    const bin = candidates.find(b => call(b, ['-c','import sys;sys.exit(not ((3,11)<=sys.version_info[:2]<=(3,14)))'],'ignore').status===0)
    if (!bin) throw Error('Install Python 3.11–3.14, or set GREG_PYTHON to its executable.')
    if (call(bin, ['-m','venv','.venv']).status!==0) throw Error('Could not create .venv. Install Python venv support.')
  }
  const python = existsSync(local) ? local : candidates.find(b => call(b, ['--version'], 'ignore').status === 0)
  if (!python) throw Error('Python missing. Install Python 3.11–3.14 then run npm run sound -- setup.')
  const run = spawnSync(python, [...(python === 'py' ? ['-3'] : []),'-m','audio.cli',...args], {stdio:'inherit',env})
  if (run.error) throw run.error
  process.exitCode = run.status ?? 1
}
try {
  await main()
} catch(e) { console.error(e.message); process.exitCode=1 }
