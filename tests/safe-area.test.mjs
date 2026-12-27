import {test} from 'node:test'
import assert from 'node:assert/strict'
import {captionBox,diagramBox,titleBox} from '../src/engine/safeArea.mjs'

function inside({x,y,width,height}){
  assert.ok(x>=10 && x+width<=78 && width>0)
  assert.ok(y>=15 && y+height<=65 && height>0)
}
test('title and caption lanes stay inside the social margins',()=>{
  inside(titleBox)
  for(const zone of ['upper','safe','lower','bottom',undefined,'invalid']){
    const box=captionBox(zone)
    inside(box)
    assert.ok(box.y>=titleBox.y+titleBox.height)
  }
})
test('diagram text is clamped by its full footprint, even at extreme coordinates',()=>{
  for(const x of [-100,0,35,90,Infinity,undefined]){
    for(const y of [0,30,99,NaN,undefined])inside(diagramBox(x,y))
  }
  assert.deepEqual(diagramBox(12,34),{x:12,y:34,width:34,height:10})
})
