function setupPlayers(read,save){
 const dialog=document.createElement('dialog')
 dialog.className='names-box'
 dialog.setAttribute('aria-labelledby','names-title')
 dialog.innerHTML='<form><h2 id="names-title">Players</h2><p>Add or remove players, or edit nicknames. Choose 2–6.</p><div class="fields"></div><button type="button" class="add">+ Add player</button><p role="status"></p><div class="row"><button type="button" class="cancel">Cancel</button><button class="gold">Save players</button></div></form>'
 document.body.append(dialog)
 const fields=dialog.querySelector('.fields'),add=dialog.querySelector('.add'),msg=dialog.querySelector('[role=status]')
 let rows
 function show(){
  fields.replaceChildren()
  rows.forEach((row,i)=>{
   const line=document.createElement('div'),input=document.createElement('input'),remove=document.createElement('button')
   line.className='row'
   input.value=row.name
   input.autocomplete='off';input.maxLength=18
   input.placeholder='Player '+(i+1)
   input.setAttribute('aria-label','Player '+(i+1))
   input.oninput=()=>row.name=input.value
   remove.type='button';remove.textContent='Remove'
   remove.setAttribute('aria-label','Remove player '+(i+1))
   remove.disabled=rows.length<=2
   remove.onclick=()=>{rows.splice(i,1);show()}
   line.append(input,remove);fields.append(line)
  })
  add.disabled=rows.length>=6
  msg.textContent=read().some((_,i)=>!rows.some(r=>r.old===i))?'Saving removes the deleted players and their scores or designs. Cancel to keep them.':''
 }
 document.querySelector('#rename').onclick=()=>{
  rows=read().map((name,old)=>({name,old}))
  show();dialog.showModal();fields.querySelector('input').select()
 }
 add.onclick=()=>{
  let n=1
  while(rows.some(r=>r.name.trim()==='Player '+n))n++
  rows.push({name:'Player '+n,old:-1});show();fields.lastChild.firstChild.select()
 }
 dialog.querySelector('.cancel').onclick=()=>dialog.close()
 dialog.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  const names=rows.map((r,i)=>r.name.trim()||'Player '+(i+1))
  if(new Set(names.map(n=>n.toLowerCase())).size!==names.length){msg.textContent='Give each player a different nickname.';return}
  save(names,rows.map(r=>r.old));dialog.close()
 }
}
