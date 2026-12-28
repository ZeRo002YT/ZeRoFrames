import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync,execFileSync} from 'node:child_process'
import {mkdtempSync,writeFileSync,readFileSync,mkdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {cues} from '../tools/audio.mjs'
import ff from '@ffmpeg-installer/ffmpeg'

test('speech offsets are in 30 fps frames',()=>{
  const result=cues([{word:'map',phones:'M AE1 P',start:0,end:1}],0.5)
  assert.deepEqual(result.map(c=>c.viseme),['closed','open','closed'])
  assert.equal(result[0].start,15)
  assert.equal(result.at(-1).end,45)
})
test('asset-free checkout and shot validation',t=>{
  const cwd=mkdtempSync(join(tmpdir(),'engine smoke '))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  const run=(...args)=>spawnSync(process.execPath,[resolve('tools/engine.mjs'),...args],{cwd,encoding:'utf8'})
  assert.match(run('assets').stdout,/0 assets/)
  assert.match(run('preview','../outside').stderr,/short project name/)
  const story=JSON.parse(readFileSync('stories/bounce-test.json'))
  const check=()=>{
    writeFileSync(join(cwd,'stories/test.json'),JSON.stringify(story))
    return run('check','test')
  }
  assert.match(check().stderr,/Blender source/)
  writeFileSync(join(cwd,story.shots[0].blend),'fixture placeholder')
  execFileSync(ff.path,['-v','error','-f','lavfi','-i','sine=duration=1',story.voice],{cwd})
  const checked=check()
  assert.equal(checked.status,0,checked.stderr)
  assert.match(checked.stdout,/36 frames/)
  story.shots[0].in=0.2
  assert.match(check().stderr,/Timeline gap/)
})
test('landmark script computes distance relative to reference height',t=>{
  const cwd=mkdtempSync(join(tmpdir(),'landmarks-'))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  const files=[[0,0],[3,4]].map((point,i)=>{
    const file=join(cwd,i+'.json')
    writeFileSync(file,JSON.stringify({view:'front',height:100,points:{nose:point}}))
    return file
  })
  const output=execFileSync(process.execPath,['.agents/skills/blender-reference-match/scripts/landmarks.cjs',...files])
  assert.equal(JSON.parse(output).rows[0].percentOfReferenceHeight,5)
})
