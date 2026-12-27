const assert=require('node:assert/strict')
let Detector
global.AudioWorkletProcessor=class{port={postMessage:()=>{}}}
global.registerProcessor=(_,c)=>Detector=c
require('./detector')
function run(events,sensitivity=50){
 const d=new Detector()
 d.port.onmessage({data:sensitivity})
 for(let i=0;i<400;i++){
  global.currentTime=i*128/48000
  d.process([[new Float32Array(128).fill(events[i]??.002)]])
 }
 return d.count
}
assert.equal(run({}),0)
assert.equal(run({30:.5,40:.4,100:.6,201:.3}),3)
assert.equal(run({30:.02}),0)
assert.equal(run({30:.02},80),1)
console.log('Synthetic detector checks passed')
