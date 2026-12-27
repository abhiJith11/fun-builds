const assert=require('node:assert/strict')
const {parse,results,stats}=require('./engine')
assert.deepEqual(parse('a green monster truck with a star speed nine and wings'),{patch:{type:'monster',color:'#52c650',decal:'star',speed:9},unknown:['wings']})
assert.deepEqual(parse('tow truck speed 11').patch,{type:'tow'})
assert.deepEqual(parse('trailer truck speed 8').patch,{type:'trailer',speed:8})
assert.deepEqual(parse('flying dragon').patch,{})
const cars=[{type:'tow',speed:7},{type:'monster',speed:8},{type:'trailer',speed:8}]
assert.deepEqual(cars.map(t=>stats(t).pace),[98,94,92])
assert.deepEqual(results(cars).map(r=>r.winner),[true,false,false])
cars[2].speed=10
assert.ok(results(cars)[2].winner)
cars[1]={...cars[2]}
assert.deepEqual(results(cars).map(r=>r.winner),[false,true,true])
console.log('Passed keyword, pace, winner, rematch and tie tests')

const traceBody=require('./sketch')
function profile(roof){
 const rgba=new Uint8Array(300*160*4)
 for(let x=0;x<300;x++){
  for(const y of [roof(x),150])rgba[4*(y*300+x)+3]=255
 }
 return traceBody(rgba,300,160)
}
assert.equal(traceBody(new Uint8Array(40000),100,100),null)
const tall=profile(()=>10),short=profile(()=>100),sloping=profile(x=>10+Math.floor(x/3))
assert.notEqual(tall.parts.rear,sloping.parts.rear)
assert.notEqual(tall.parts.front,sloping.parts.front)
assert.ok(tall.drag>short.drag && tall.weight>short.weight)
const custom=shape=>({type:'sketch',speed:9,shape})
assert.deepEqual(results([custom(short),custom(tall),custom(sloping)]).map(r=>r.winner),[true,false,false])
console.log('Passed sketch validation, geometry and custom race tests')

const profiles=[2,0,-2].map(nose=>({type:'monster',speed:8,nose}))
assert.deepEqual(results(profiles).map(r=>r.winner),[false,false,true])
assert.ok(stats(profiles[0]).loss>stats(profiles[1]).loss)
assert.ok(stats({...profiles[0],speed:10}).loss>stats(profiles[0]).loss)
console.log('Passed drag and equal-power race checks')
