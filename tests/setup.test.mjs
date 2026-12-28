import test from 'node:test'
import assert from 'node:assert/strict'
import {selectPython} from '../tools/setup.mjs'

test('setup picks a supported Windows launcher even when the default is newer',()=>{
  const selected=selectPython(args=>args[1]==='-3.11'?'3.11':'3.14','win32',false)
  assert.deepEqual(selected,['py','-3.11'])
})

test('setup recognizes versioned Unix Python and paths containing spaces',()=>{
  const check=([bin])=>bin==='python3.12'?'3.12':''
  assert.deepEqual(selectPython(check,'darwin',false),['python3.12'])
  assert.deepEqual(selectPython(()=>'3.11','linux',false,'/custom folder/python'),['/custom folder/python'])
})

test('setup preserves an incompatible environment and reports missing prerequisites',()=>{
  assert.throws(()=>selectPython(()=>'3.13','linux',true),/existing .venv/)
  assert.throws(()=>selectPython(()=>'','linux',false),/Install Python/)
})
