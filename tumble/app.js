const $=s=>document.querySelector(s), names=['Player 1','Player 2','Player 3'], colors=[['#8370ff','#4121bd','#f0edff'],['#20cbb2','#047674','#e0faf5'],['#ff9061','#d13b45','#fff0e8']]
colors.push(['#f467ae','#982160','#ffedf6'],['#efb720','#9a6406','#fff6d9'],['#3689ff','#1842aa','#e6efff'])
let turns=[],active=0,editing=-1,estimate=0
const theme=i=>'--c:'+colors[i][0]+';--d:'+colors[i][1]+';--bg:'+colors[i][2]
function buildBoard(){
$('nav').innerHTML=names.map((n,i)=>'<button style="'+theme(i)+'"><i></i>'+'Player</button>').join('')
$('#board').innerHTML=names.map((n,i)=>'<div class="player" style="'+theme(i)+'"><i></i><div class="info"><strong></strong> <small></small><div class="track"><div></div></div></div><span class="score"></span></div>').join('')
}
buildBoard()
function render(){
 const scores=names.map((_,i)=>turns.reduce((s,t)=>s+(t.i===i?t.n:0),0))
 names.forEach((_,i)=>{
 const b=$('nav').children[i],p=$('#board').children[i],v=p.querySelector('.score')
 b.lastChild.textContent=names[i]
 p.querySelector('strong').textContent=names[i]
 b.onclick=()=>{active=i;render()};b.setAttribute('aria-pressed',active===i)
 const k=turns.filter(t=>t.i===i).length
 p.querySelector('small').textContent=k+' turn'+(k===1?'':'s')
 p.querySelector('.track div').style.width=100*scores[i]/Math.max(1,...scores)+'%'
 if(v.textContent!==String(scores[i])){v.textContent=scores[i];v.classList.remove('pop');void v.offsetWidth;v.classList.add('pop')}
 })
 const low=names.filter((_,i)=>scores[i]===Math.min(...scores))
 $('#leader').textContent=names.every((_,i)=>turns.some(t=>t.i===i))?(low.length===names.length?'All tied':low.join(' & ')+(low.length===1?' leads':' tied')):'Waiting for all players'
 $('#total').textContent=scores.reduce((a,b)=>a+b)+' dropped'
 $('#turn').textContent='Turn '+(turns.length+1)
 $('#played').textContent=turns.length+' saved'
 $('#log').innerHTML=turns.map(({i,n},j)=>'<div class="row"><span style="'+theme(i)+'"><i></i>'+'<span class="turnName"></span> · Turn '+(j+1)+'</span><strong></strong><button onclick="edit('+j+')">Edit</button></div>').reverse().join('')||'<p class="sub">Saved turns will appear here.</p>'
 document.querySelectorAll('.turnName').forEach((span,j)=>span.textContent=names[turns[turns.length-1-j].i])
}
setupPlayers(()=>names,(values,old)=>{
 turns=turns.map(t=>({...t,i:old.indexOf(t.i)})).filter(t=>t.i>=0)
 active=Math.max(0,old.indexOf(active))
 names.splice(0,names.length,...values)
 buildBoard();render()
})
function edit(j=-1,n=''){
 editing=j;$('#title').textContent=names[turns[j]?.i??active]+'’s turn'
 $('#note').textContent=j<0&&n!==''?'Estimate of '+n+' · Correct if needed.':''
 $('#amount').value=turns[j]?.n??n;$('#review').showModal();$('#amount').select()
}
$('form').onsubmit=e=>{e.preventDefault();const n=Number($('#amount').value)
 if(editing<0){turns.push({i:active,n});active=(active+1)%names.length}else turns[editing].n=n
 $('#review').close();render()}
$('#manual').onclick=()=>edit()
$('#reset').onclick=()=>{if(confirm('Clear all turns and scores?')){turns=[];active=0;render()}}
$('#sense').oninput=e=>$('#val').textContent=e.target.value+'%'
$('#wave').innerHTML='<b></b>'.repeat(45)
function wave(level=0){Array.from($('#wave').children).forEach((b,i)=>b.style.height=4+(12+level*36)*Math.abs(Math.sin(i*12.2)*Math.cos(i*.25))*Math.sin(i*Math.PI/45)+'px')}
wave();render()

const listen=$('#listen'),statusLine=$('#status')
let session=null
function lock(value){
 document.querySelectorAll('nav button,header button,#rename,#manual,#log button').forEach(b=>b.disabled=value)
}
function stop(message='● Ready to listen'){
 const old=session
 session=null
 old?.stream?.getTracks().forEach(t=>t.stop())
 old?.context?.close()
 lock(false)
 listen.textContent='🎙 Start listening'
 statusLine.textContent=message
 wave()
}
$('#review').onclose=()=>$('#count').textContent=0
$('#sense').addEventListener('input',()=>session?.node?.port.postMessage(+$('#sense').value))
window.addEventListener('pagehide',()=>stop())
listen.onclick=async()=>{
 if(session){
  const ready=session.ready
  stop()
  if(ready)edit(-1,estimate)
  return
 }
 const s=session={}
 lock(true)
 estimate=0
 $('#count').textContent=0
 listen.textContent='Cancel'
 statusLine.textContent='Waiting for microphone…'
 try{
  const ctx=s.context=new AudioContext()
  await ctx.resume()
  if(session!==s)return
  await ctx.audioWorklet.addModule('detector.js')
  if(session!==s)return
  const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})
  if(session!==s){stream.getTracks().forEach(t=>t.stop());return}
  s.stream=stream
  const fail=()=>{if(session===s)stop('Microphone interrupted · Enter manually')}
  stream.getAudioTracks()[0].onended=fail
  const node=s.node=new AudioWorkletNode(ctx,'detector')
  node.onprocessorerror=fail
  node.port.postMessage(+$('#sense').value)
  node.port.onmessage=({data})=>{
   if(session!==s)return
   estimate=data[0]
   $('#count').textContent=estimate
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)wave(Math.min(1,data[1]*8))
  }
  const filter=ctx.createBiquadFilter()
  filter.type='highpass'
  filter.frequency.value=750
  ctx.createMediaStreamSource(stream).connect(filter).connect(node).connect(ctx.destination)
  s.ready=true
  statusLine.textContent='🟢 Listening · '+names[active]
  listen.textContent='■ Stop listening'
 }catch{
  if(session===s)stop('Mic unavailable · Check permissions or enter manually')
 }
}
