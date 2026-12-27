const $=s=>document.querySelector(s)
const newCar=(name,i)=>({
 name,type:Object.keys(types)[i%4],speed:i?8:7,color:[colors.red,colors.blue,colors.purple,colors.teal,colors.orange,colors.green][i],
 decal:decals[i%4],prompt:'',feedback:$('#feedback').textContent,paint:colors.yellow,
 art:Object.fromEntries(Object.keys(types).map(k=>[k,{fills:{},marks:[],history:[]}]))
})
const cars=Array.from({length:3},(_,i)=>newCar("Player "+(i+1),i))
let chosen=null,current=0,tool=0,stroke=null,recognition=null,frame
const car=()=>cars[current],art=()=>car().art[car().type],driver=i=>cars[i].name.trim()||'Driver '+(i+1)
function tabs(){
 $('nav').innerHTML=cars.map((t,i)=>'<button aria-pressed="'+(current===i)+'">'+truck(t,'mini'+i)+'<span></span></button>').join('')
 Array.from($('nav').children).forEach((b,i)=>{
  b.querySelector('span').textContent=driver(i)
  b.onclick=()=>{abortVoice();current=i;render()}
 })
}
function numbers(){
 const t=car(),s=stats(t)
 $('#level').textContent=t.speed+' / 10'
 $('#drag').textContent='Drag '+s.drag
 $('#pace').textContent='Race speed '+s.pace
 $('#cost').textContent='Air slows you by '+s.loss+' points.'
 Array.from($('#nose').children).forEach((b,i)=>{
  b.setAttribute('aria-pressed',(t.nose??0)===2-2*i)
  b.onclick=()=>{t.nose=2-2*i;numbers();picture()}
 })
 const front=t.nose===2?'H201V87':t.nose===-2?'Q185 52 226 87':'L200 87'
 const bend=4*s.drag
 $('#flow').style.setProperty('--wind',1.8/(1+t.speed/3)+'s')
 $('#flow').innerHTML=`<svg viewBox="0 0 300 134"><g fill="none" stroke="#187797" stroke-width="3" stroke-linecap="round" stroke-dasharray="16 5">
 ${[0,1,2].map(i=>`<path d="M300 ${36+21*i} Q242 ${36+21*i} 213 ${20+i*10} T110 ${10+i*12} Q60 ${10+i*12} 0 ${10+i*12+bend}"/>`).join('')}
 <path d="M300 115H0"/></g>
 <g stroke="#172441" stroke-width="4" stroke-linejoin="round"><path d="M62 72H119V52H158${front}V100H62Z" fill="${t.color}"/><circle cx="91" cy="101" r="13" fill="white"/><circle cx="176" cy="101" r="13" fill="white"/></g>
 <text x="242" y="16" font-size="12" font-weight="bold" fill="#172441">← AIR</text></svg>`
 $('#numbers').textContent='Power '+s.power+' · Drag '+s.drag+' · Weight '+s.weight+' · Pace '+s.pace
}
function picture(){
 $('#scene').innerHTML=sky+truck(car(),'big')
 $('#undo').disabled=!art().history.length
 tabs()
}
function render(){
 $('#go').textContent='Race all '+cars.length+' ➜'
 stroke=null
 const t=car()
 $('#type option[value=sketch]')?.remove()
 if(t.shape)$('#type').add(new Option('My sketch','sketch'))
 for(const k of ['type','speed','decal','prompt'])$('#'+k).value=t[k]

 $('#feedback').textContent=t.feedback
 numbers();picture();palette()
}
setupPlayers(()=>cars.map(t=>t.name),(values,old)=>{
 abortVoice()
 const next=values.map((name,i)=>old[i]<0?newCar(name,i):{...cars[old[i]],name})
 current=Math.max(0,old.indexOf(current))
 cars.splice(0,cars.length,...next)
 render()
})
for(const key of ['type','decal'])$('#'+key).onchange=e=>{car()[key]=e.target.value;render()}
$('#speed').oninput=e=>{car().speed=+e.target.value;numbers()}
function palette(){
 $('#magic').innerHTML=''
 for(const [name,drawing] of Object.entries(magic)){
  const btn=document.createElement('button')
  btn.innerHTML='<svg viewBox="-36 -36 72 72" stroke="#15213d" stroke-linecap="round" stroke-linejoin="round">'+drawing+'</svg>'+name
  btn.setAttribute('aria-pressed',chosen===name)
  btn.onclick=()=>{chosen=chosen===name?null:name;tool=0;palette()}
  $('#magic').append(btn)
 }
 $('#palette').innerHTML=''
 for(const [name,c] of Object.entries(colors)){
  const b=document.createElement('button')
  b.title=name;b.setAttribute('aria-label',name);b.style.background=c
  b.setAttribute('aria-pressed',car().paint===c)
  b.onclick=()=>{car().paint=c;chosen=null;if(tool===3){car().color=c;picture()}palette()}
  $('#palette').append(b)
 }
 Array.from($('#tools').children).forEach((b,i)=>{
  b.setAttribute('aria-pressed',!chosen&&tool===i)
  b.onclick=()=>{chosen=null;tool=i;palette()}
 })
 $('#hint').textContent=chosen?'Tap the truck to place your '+chosen.toLowerCase()+'. Tap again for more. Undo removes the last one.':tool===1&&car().type==='sketch'?'Pick a color and tap the front or back half of your sketch.':['Choose a color and drag on the truck. Paint stays inside the body.','Choose a color and tap the cab, door, window, bed, boom or bumper.','Choose a color and tap the body to stamp stars.','Pick a color to change the base coat. Clear art to reveal covered parts.'][tool]
}
function remember(){
 const a=art()
 a.history.push({fills:{...a.fills},marks:a.marks.slice()})
 if(a.history.length>80)a.history.shift()
}
$('#undo').onclick=()=>{if(art().history.length){Object.assign(art(),art().history.pop());picture()}}
$('#clear').onclick=()=>{remember();art().marks=[];art().fills={};picture()}
function point(e){
 const svg=$('#scene > svg:last-child')
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.querySelector('g[transform]').getScreenCTM().inverse())
 return Math.round(p.x)+' '+Math.round(p.y)
}
const scene=$('#scene')
scene.onpointerdown=e=>{
 const part=e.target.dataset.part
 if(!part||tool===3||stroke||e.button!==0)return
 e.preventDefault()
 remember()
 if(chosen){art().marks.push({magic:chosen,p:point(e)})}
 else if(tool===1)art().fills[part]=car().paint
 else{
  const p=point(e),mark={c:car().paint,stamp:tool===2,p:tool===2?p:p+'l0.1 0'}
  art().marks.push(mark)
  if(tool===0){stroke={mark,id:e.pointerId};scene.setPointerCapture(e.pointerId)}
 }
 picture()
}
scene.onpointermove=e=>{
 if(stroke?.id!==e.pointerId)return
 stroke.mark.p+='L'+point(e)
 $('#scene clipPath').closest('svg').querySelector('g[clip-path] path:last-child').setAttribute('d','M'+stroke.mark.p)
}
scene.onlostpointercapture=scene.onpointerup=scene.onpointercancel=e=>{if(stroke?.id===e.pointerId){stroke=null;picture()}}
function feedback(msg){$('#feedback').textContent=car().feedback=msg}
function apply(text){
 const t=car(),{patch,unknown}=parse(text)
 t.prompt=text
 Object.assign(t,patch)
 const list=Object.entries(patch).map(([k,v])=>k==='color'?Object.keys(colors).find(n=>colors[n]===v)+' base':k+' '+v)
 feedback((list.length?'Applied '+list.join(', ')+'.':'No matching words.')+(unknown.length?' Skipped “'+unknown.join(' ')+'”.':''))
 render()
}
$('#prompt').oninput=e=>car().prompt=e.target.value
$('#prompt').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#apply').click()}
$('#apply').onclick=()=>{abortVoice();apply($('#prompt').value)}
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
function abortVoice(){
 const r=recognition
 recognition=null
 $('#voice').textContent='🎙 Voice'
 if(r){r.abort();feedback('Voice stopped. You can type instead.')}
}
$('#voice').onclick=()=>{
 if(recognition)return abortVoice()
 if(!Speech)return feedback('Voice is unavailable in this browser. Type your idea and press Enter')
 $('#consent').showModal()
}
$('#cancel').onclick=()=>{$('#consent').close();$('#prompt').focus()}
$('#speak').onclick=()=>{
 $('#consent').close()
 try{
  const r=recognition=new Speech()
  r.lang='en-US';r.continuous=false;r.interimResults=false
  let done=false
  r.onresult=e=>{if(r===recognition){done=true;apply(e.results[0][0].transcript)}}
  r.onerror=()=>{if(r===recognition){done=true;feedback('Could not hear you or voice is blocked. Try typing your idea.')}}
  r.onend=()=>{if(r===recognition){recognition=null;$('#voice').textContent='🎙 Voice';if(!done)feedback('No words heard. Try typing.')}}
  $('#voice').textContent='Stop voice';feedback('Listening… Say your truck keywords.')
  r.start()
 }catch{recognition=null;$('#voice').textContent='🎙 Voice';feedback('Voice unavailable. Please type instead.')}
}
function race(){
 abortVoice();cancelAnimationFrame(frame)
 $('#garage').hidden=$('#go').hidden=true;$('#arena').hidden=false
 $('#lanes').innerHTML=cars.map((t,i)=>'<div class="lane"><b></b><div class="runner">'+truck(t,'race'+i)+'</div></div>').join('')
 const scores=results(cars),lanes=[...$('#lanes').children]
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const start=performance.now()
 function tick(now){
  const elapsed=reduced?100:(now-start)/1000-1.5
  let finished=true
  lanes.forEach((lane,i)=>{
   const {time,winner}=scores[i],done=elapsed>=time
   if(!done)finished=false
   lane.lastChild.style.left=(lane.clientWidth*.93-lane.lastChild.offsetWidth*.92)*Math.min(1,Math.max(0,elapsed/time))+'px'
   lane.firstChild.textContent=(winner&&done?'🏆 ':'')+driver(i)+' · Speed '+stats(cars[i]).pace+' · Drag '+stats(cars[i]).drag+(done?' · '+time.toFixed(2)+' s':'')
  })
  const winners=scores.flatMap((s,i)=>s.winner?[driver(i)]:[])
  $('#result').textContent=finished?(winners.length===1?'🏆 '+winners[0]+' wins!':'🏆 Tie! '+winners.join(' + ')):elapsed<0?Math.ceil(-elapsed*2)+'…':'Go, go, go!'
  if(!finished)frame=requestAnimationFrame(tick)
 }
 tick(start)
 window.scrollTo(0,0)
}
$('#go').onclick=$('#again').onclick=race
$('#back').onclick=()=>{cancelAnimationFrame(frame);$('#arena').hidden=true;$('#garage').hidden=$('#go').hidden=false;render()}
window.addEventListener('pagehide',abortVoice)
render()
