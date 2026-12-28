import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {media,projectPath} from '../tools/paths.mjs'
import {clean} from '../tools/sanitize.mjs'

test('paths reject outside files, URLs, device names and disguised media',()=>{
  for(const f of ['../clip.wav','/clip.wav','C:/clip.wav','file:clip.wav','https://example.org/clip.wav','CON.wav','-flag.wav','.git/x.wav','a/../x.wav'])
    assert.throws(()=>projectPath(f,null,true),/path/)
  assert.throws(()=>media('package.json'),/file type/)
  assert.equal(projectPath('stories/bounce-test.json',/^\.json$/),'stories/bounce-test.json')
})

test('review pages keep local artwork and strip active content',()=>{
  const safe=clean('<img src="assets/demo.gif" onerror="bad"><script>bad</script><iframe src="bad"></iframe><a href="javascript:bad">link</a>')
  assert.match(safe,/assets\/demo.gif/)
  assert.doesNotMatch(safe,/onerror|script|iframe|bad/)
})

test('monitor restricts browser access and framing',{timeout:15000},async t=>{
  const proc=spawn(process.execPath,['tools/render-monitor.cjs','serve','0'])
  t.after(()=>proc.kill())
  const [line]=await once(proc.stdout,'data')
  const base=line.toString().trim()
  assert.match(base,/^http:\/\/127\.0\.0\.1:\d+\/$/)
  const page=await fetch(base)
  assert.equal(page.status,200)
  assert.match(page.headers.get('content-security-policy'),/frame-ancestors 'none'/)
  assert.equal((await fetch(base+'api/status',{headers:{Origin:'https://example.org'}})).status,403)
  assert.equal((await fetch(base+'api/status')).status,200)
})
