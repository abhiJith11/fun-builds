(() => {
  const root = new URL('.', document.currentScript.src)
  const page = document.body.dataset.page
  const pages = [['home','All builds',''],['tumble','Tumble','tumble/'],['truck','Truck Race','truck-race/']]
  const bar = document.createElement('div')
  bar.className = 'fb-bar'
  bar.setAttribute('role','navigation')
  bar.setAttribute('aria-label','Fun Builds')
  bar.innerHTML = `<div class="fb-inner">
    <a class="fb-brand" href="${root}"><img width="46" height="46" alt="" src="${root}brand.svg">Fun Builds<span>.</span></a>
    <div class="fb-links">${pages.map(([id,title,path]) =>
      `<a href="${root}${path}" ${id===page?'aria-current="page"':''}>${title}</a>`).join('')}
    </div></div>`
  document.body.prepend(bar)

  // Game sessions live only in the current document.
  const notice = document.createElement('dialog')
  notice.className = 'fb-notice'
  notice.setAttribute('aria-labelledby','fb-title')
  notice.innerHTML = `<h2 id="fb-title">Keep this game?</h2>
    <p>Leaving this page resets your ${page==='truck'?'truck designs':'scores'}. Open a new tab to keep this game here.</p>
    <a target="_blank" rel="noopener">Open in new tab ↗</a>
    <button type="button">Leave game</button><button type="button">Stay here</button>`
  document.body.append(notice)
  const link = notice.querySelector('a')
  link.onclick = () => notice.close()
  notice.querySelector('button').onclick = () => {notice.close();location.assign(link.href)}
  notice.lastElementChild.onclick = () => notice.close()
  let changed = false
  document.addEventListener('input',()=>{changed=true})
  document.addEventListener('pointerdown',e=>{
    if(e.target.closest('#scene, #pad')) changed=true
  })
  document.addEventListener('click',e=>{
    if(e.target.closest('#nose,#apply,#draw,#voice,#make,#palette,#clear,#listen,form')) changed=true
  },true)
  bar.onclick = e => {
    const a=e.target.closest('a')
    if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
    if(a.matches('[aria-current]')||(page==='home'&&a.matches('.fb-brand'))){
      e.preventDefault()
      window.scrollTo(0,0)
    }else if(page!=='home'&&changed){
      e.preventDefault()
      link.href=a.href
      notice.showModal()
    }
  }
})()
