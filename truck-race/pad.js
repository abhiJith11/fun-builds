const pad=$('#pad'),ctx=pad.getContext('2d',{willReadFrequently:true}),editor=$('#editor')
let joining=false,erasing=false,pen=null
function draft(){
 return car().draft??={lines:[],undo:[]}
}
function segment(a,b,erase){
 ctx.globalCompositeOperation=erase?'destination-out':'source-over'
 ctx.lineWidth=erase?36:7
 ctx.lineCap='round'
 ctx.strokeStyle='#172441'
 ctx.beginPath()
 ctx.moveTo(...a)
 ctx.lineTo(b[0]+0.01,b[1])
 ctx.stroke()
}
function redraw(){
 ctx.clearRect(0,0,pad.width,pad.height)
 for(const line of draft().lines){
  line.points.forEach((p,i)=>segment(line.points[i-1]||p,p,line.erase))
 }
 $('#revert').disabled=!draft().undo.length
 $('#message').textContent=''
}
function saveDraft(){
 const d=draft()
 d.undo.push(d.lines.slice())
 if(d.undo.length>60)d.undo.shift()
 $('#revert').disabled=false
 $('#message').textContent=''
}
function mode(erase,join=false){
 joining=join
 $('#join').setAttribute('aria-pressed',join)
 erasing=erase
 $('#rub').setAttribute('aria-pressed',erase)
 $('#pencil').setAttribute('aria-pressed',!erase&&!joining)
 $('#tip').textContent=join?'Tap each corner in order. Tap your starting point to close the outline.':'Draw a big side view facing right. Trace the roof, nose and bottom. We’ll add wheels!'
 pad.style.cursor=erase?'cell':'crosshair'
}
$('#pencil').onclick=()=>mode(false)
$('#join').onclick=()=>mode(false,true)
$('#rub').onclick=()=>mode(true)
$('#revert').onclick=()=>{if(draft().undo.length){draft().lines=draft().undo.pop();redraw()}}
$('#wipe').onclick=()=>{saveDraft();draft().lines=[];redraw();mode(false)}
$('#example').onclick=()=>{
 saveDraft()
 draft().lines=[{erase:false,points:[[86,246],[90,157],[270,154],[320,65],[470,65],[542,164],[622,186],[635,248],[86,246]]}]
 redraw();mode(false)
}
function addPoint(e){
 const box=pad.getBoundingClientRect()
 const p=[(e.clientX-box.left)*pad.width/box.width,(e.clientY-box.top)*pad.height/box.height]
 segment(pen.points.at(-1)||p,p,pen.erase)
 pen.points.push(p)
}
pad.onpointerdown=e=>{
 if(pen||e.button!==0)return
 e.preventDefault();pad.setPointerCapture(e.pointerId)
 saveDraft()
 const last=draft().lines.at(-1)
 pen={id:e.pointerId,erase:erasing,join:joining,points:joining&&last?.join?[last.points.at(-1)]:[]}
 draft().lines.push(pen)
 addPoint(e)
}
pad.onpointermove=e=>{if(pen?.id===e.pointerId&&!joining)addPoint(e)}
pad.onpointerup=e=>{if(pen?.id===e.pointerId){if(!joining)addPoint(e);pen=null}}
pad.onpointercancel=pad.onlostpointercapture=e=>{if(pen?.id===e.pointerId)pen=null}
$('#draw').onclick=()=>{
 abortVoice()
 $('#artist').textContent=driver(current)+'’s sketch'
 mode(false);redraw();editor.showModal()
}
editor.onclose=()=>{pen=null}
$('#leave').onclick=()=>editor.close()
$('#make').onclick=()=>{
 const shape=traceBody(ctx.getImageData(0,0,pad.width,pad.height).data,pad.width,pad.height)
 if(!shape){$('#message').textContent='Try a bigger outline with a roof and a bottom. Or try the example!';return}
 const t=car()
 t.shape=shape
 t.type='sketch'
 t.art.sketch??={fills:{},marks:[],history:[]}
 editor.close()
 chosen=null;tool=0
 feedback('Your sketch is ready! Paint it below the picture or edit the outline again.')
 render()
 $('#scene').scrollIntoView({block:'nearest'})
}
