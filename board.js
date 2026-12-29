(()=>{
 const host=document.querySelector('#ideas'),key='fun-builds-ideas-v1'
 const stages=['New','Building','Testing','Live']
 let ideas=JSON.parse(localStorage.getItem(key)||'null')||[
  {name:'Where should we go for lunch?',note:'Suggest a spot and vote on today’s pick.',stage:0},
  {name:'Tumble Marble Counter',note:'Count marbles and keep score.',stage:3,url:'tumble/'},
  {name:'Truck Race',note:'Draw, decorate and race.',stage:3,url:'truck-race/'}
 ]
 host.innerHTML=`<div class="ib-title"><h2>Idea board</h2><button>+ Add idea</button></div>
 <p>Drag a card or use its menu to move it. Changes stay in this browser.</p>
 <div class="ib-grid"></div><small role="status"></small>
 <dialog><form><h2></h2><label>Idea<input name="idea" required maxlength="85" pattern=".*\\S.*" placeholder="Give it a name"></label>
 <label>Details<textarea name="note" maxlength="500" rows="3"></textarea></label>
 <div class="ib-title"><button type="button">Cancel</button><button>Save idea</button></div></form></dialog>`
 const grid=host.querySelector('.ib-grid'),dlg=host.querySelector('dialog'),f=dlg.querySelector('form'),status=host.querySelector('[role=status]')
 let editing
 function edit(item){
  editing=item
  f.querySelector('h2').textContent=item?'Edit idea':'New idea'
  f.elements.idea.value=item?.name||''
  f.elements.note.value=item?.note||''
  dlg.showModal();f.elements.idea.focus()
 }
 host.querySelector('button').onclick=()=>edit(null)
 f.querySelector('button').onclick=()=>dlg.close()
 f.onsubmit=e=>{
  e.preventDefault()
  const row=editing||{stage:0}
  row.name=f.elements.idea.value.trim();row.note=f.elements.note.value.trim()
  if(!editing)ideas.push(row)
  dlg.close();save('Idea saved')
 }
 function save(message){
  localStorage.setItem(key,JSON.stringify(ideas));draw();status.textContent=message
 }
 function move(row,i){row.stage=i;save(row.name+' → '+stages[i])}
 function draw(){
  grid.replaceChildren()
  stages.forEach((stage,i)=>{
   const lane=document.createElement('div'),items=ideas.filter(x=>x.stage===i)
   lane.className='ib-lane'
   lane.innerHTML='<h3>'+stage+' <span>'+items.length+'</span></h3>'
   lane.ondragover=e=>{e.preventDefault();lane.classList.add('over')}
   lane.ondragleave=()=>lane.classList.remove('over')
   lane.ondrop=e=>{
    e.preventDefault();lane.classList.remove('over')
    const idx=e.dataTransfer.getData('application/x-idea')
    if(idx!==''&&ideas[idx])move(ideas[idx],i)
   }
   if(!items.length)lane.insertAdjacentHTML('beforeend','<p>Drop an idea here</p>')
   for(const row of items){
    const card=document.createElement('article')
    card.draggable=true
    card.ondragstart=e=>e.dataTransfer.setData('application/x-idea',String(ideas.indexOf(row)))
    card.innerHTML='<b></b><p></p><select></select><div class="ib-title"><button>Edit</button></div>'
    card.querySelector('b').textContent=row.name;card.querySelector('p').textContent=row.note
    const select=card.querySelector('select')
    select.setAttribute('aria-label','Move '+row.name)
    stages.forEach((s,j)=>select.add(new Option(s,j,false,j===i)))
    select.onchange=()=>{move(row,+select.value);grid.children[row.stage].querySelectorAll('select')[[...ideas.filter(x=>x.stage===row.stage)].indexOf(row)].focus()}
    card.querySelector('button').onclick=()=>edit(row)
    const action=document.createElement(row.url?'a':'button')
    if(row.url){action.href=row.url;action.textContent='Play ↗'}
    else{action.textContent='Remove';action.onclick=()=>{if(confirm('Remove this idea?')){ideas=ideas.filter(x=>x!==row);save('Idea removed')}}}
    card.lastChild.append(action);lane.append(card)
   }
   grid.append(lane)
  })
 }
 draw()
})()
