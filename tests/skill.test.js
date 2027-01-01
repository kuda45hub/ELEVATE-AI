import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { root } from '../tools/server.mjs'
const skill = join(root, '.opencode', 'skills', 'greg-video-lab')
test('project skill is discoverable by path and has an ID and description', () => {
  const s = readFileSync(join(skill, 'SKILL.md'), 'utf8')
  assert.match(s, /^---\r?\nname: greg-video-lab\r?\ndescription: .{20,1024}\r?\n/)
  assert.ok(s.length < 4500)
})
for (const style of ['technical-3d', 'product-motion', 'documentary-map', 'action-short','relief-map','geo-short']) {
  test(style + ' has local help, a prompt and a scaffold with resolvable imports', () => {
    const template = readFileSync(join(skill, 'templates', style + '.js'), 'utf8')
    assert.match(template, /export default/)
    for (const [, file] of template.matchAll(/from ['"]([^'"]+)['"]/g)) {
      assert.ok(existsSync(resolve(root, 'examples', file)), file)
    }
    for (const path of [
      'styles/' + style + '/STORYBOARD.md',
      'styles/' + style + '/GUIDE.md',
      'prompts/' + style + '.md',
      'references/' + style + '.md',
    ]) {
      assert.ok(existsSync(join(path.startsWith('references') ? skill : root, path)), path)
    }
  })
}
