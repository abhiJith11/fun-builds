const colors={red:'#f24537',orange:'#ff8027',yellow:'#ffcd27',green:'#52c650',teal:'#19c2b1',blue:'#3488fa',purple:'#9959eb',pink:'#ff74b1',white:'#ffffff',black:'#202942'}
const types={tow:[3,4],monster:[5,5],trailer:[4,7],pickup:[2,3]}
const decals=['bolt','star','stripes','plain']
function parse(text){
 const patch={},unknown=[]
 const words=text.toLowerCase().replace(/\b(lightning bolt|lightning)\b/g,'bolt').replace(/\b(tow truck|towtruck)\b/g,'tow').replace(/\bpick up\b/g,'pickup').replace(/\b(tractor trailer|semi)\b/g,'trailer').replace(/\bstars\b/g,'star').replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten)\b/g,w=>'zero one two three four five six seven eight nine ten'.split(' ').indexOf(w)).match(/[a-z]+|[0-9]+/g)||[]
 for(let i=0;i<words.length;i++){
  const w=words[i]
  if(Object.hasOwn(colors,w))patch.color=colors[w]
  else if(Object.hasOwn(types,w))patch.type=w
  else if(decals.includes(w))patch.decal=w
  else if(w==='speed'&&/^(10|[1-9])$/.test(words[i+1]))patch.speed=+words[++i]
  else if(w==='fast'||w==='slow')patch.speed=w==='fast'?10:3
  else if(!'a an the truck make me my with and i want please it give draw at to'.split(' ').includes(w))unknown.push(w)
 }
 return {patch,unknown}
}
function stats(t){
 const [base,weight]=t.type==='sketch'?[t.shape.drag,t.shape.weight]:types[t.type]
 const power=10*t.speed
 const drag=Math.max(1,base+(t.nose??0))
 const loss=Math.round(drag*(1+t.speed**2/20))
 return {drag,weight,power,loss,pace:50+power-loss-3*weight}
}
function results(cars){
 const p=cars.map(t=>stats(t).pace)
 return p.map(v=>({time:350/v,winner:v===Math.max(...p)}))
}
if(typeof module!=='undefined')module.exports={parse,stats,results}
