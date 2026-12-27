const sky=`<svg class="bg" viewBox="0 0 600 340" preserveAspectRatio="none"><rect width="600" height="340" fill="#9ce4ff"/><circle cx="497" cy="62" r="38" fill="#ffdc55"/>
<path fill="white" d="M30 70Q30 52 55 52C64 17 110 25 113 49Q141 42 148 70ZM312 42Q312 29 328 29Q343 1 365 26Q389 22 394 42Z"/>
<path fill="#ffc478" d="M0 122L78 97L100 100L135 181L263 167L300 116L363 112L399 184L522 161L549 96L600 84V300H0"/>
<path fill="#ec945d" d="M0 156L65 132L82 192L223 218L441 179L523 200L583 116L600 112V300H0"/>
<path fill="#ffda8c" d="M0 217Q270 183 600 224V340H0"/>
<path stroke="#348b78" stroke-width="12" stroke-linecap="round" fill="none" d="M32 244V159M32 210Q12 210 12 181M32 193Q51 193 51 170M571 238V174M571 210Q552 210 552 194"/>
<path stroke="white" stroke-width="6" fill="#707894" d="M-5 262H605V350H-5Z"/><path stroke="#ffdd66" stroke-width="6" stroke-dasharray="60 30" d="M0 325H600"/></svg>`
const star='M0 -25L7 -8L26 -8L11 5L16 24L0 13L-16 24L-11 5L-26 -8L-7 -8Z'
function truck(t,id){
 const monster=t.type==='monster',trailer=t.type==='trailer',tow=t.type==='tow'
 const y=monster?-44:0,art=t.art[t.type],ink='#15213d'
 const custom=t.type==='sketch'?t.shape:null
 const parts=custom?custom.parts:{
 bed:trailer?'M38 63H300V226H38Z':tow?'M70 173H302V237H70Z':'M65 146H305V235H65Z',
 cab:'M302 95Q302 84 315 84H401Q413 84 420 96L465 160L517 171Q534 175 534 190V244H302Z',
 door:'M317 161H416V232H317Z',
 glass:'M320 102H399L430 148H320Z',
 bumper:'M509 221H552V248H509Z',
 ...(tow?{boom:'M217 173L85 75L101 55L285 173Z'}:{})
 }
 const panel={...parts}
 if(t.nose){
  const y0=custom?custom.mounts[1]:130
  panel.fairing=t.nose===2
   ?'M450 '+y0+'H561V242H525V'+(y0+20)+'H450Z'
   :'M453 '+y0+'Q553 '+(y0+25)+' 579 240H530L514 '+(y0+57)+'Z'
 }
 const base={glass:'#98ebff',bumper:'#becbe0',boom:'#ffbe26'}
 const paths=Object.entries(panel).map(([k,d])=>`<path data-part="${k}" d="${d}" fill="${art.fills[k]||base[k]||t.color}"/>`).join('')
 const wheels=trailer?[94,199,455]:[150,448]
 const sticker={star:`<path d="${star}"/>`,bolt:'<path d="M-3 -28L-24 4H-4L-14 28L25 -7H5L17 -28Z"/>',stripes:'<path d="M-32 20L-14 -20H-1L-19 20ZM-9 20L9 -20H22L4 20Z"/>',plain:''}
 return `<svg viewBox="0 0 600 340" xmlns="http://www.w3.org/2000/svg" aria-label="${t.type} truck"><ellipse cx="302" cy="304" rx="257" ry="12" fill="#12204155"/>
 <g stroke="${ink}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
 <g transform="translate(0 ${y})">
 ${custom?custom.mounts.map((a,i)=>`<path d="M${150+300*i} ${a}V253" stroke-width="21"/>`).join(''):''}
 <path fill="#384461" d="M71 218H520V262H71Z"/>
 ${tow?'<path fill="none" d="M92 72H60V125C31 148 77 160 76 132"/><path fill="#ff9228" d="M326 84V65H365V84Z"/>':''}
 <defs><clipPath id="${id}">${Object.values(panel).map(d=>'<path d="'+d+'"/>').join('')}</clipPath></defs>
 ${paths}
 <g pointer-events="none">
 <g clip-path="url(#${id})"><path d="M30 217H542V249H30Z" fill="#17244133" stroke="none"/>
 ${art.marks.map(m=>m.magic?`<g transform="translate(${m.p})">${magic[m.magic]}</g>`:m.stamp?`<path transform="translate(${m.p}) scale(.65)" d="${star}" fill="${m.c}" stroke-width="3"/>`:`<path d="M${m.p}" stroke="${m.c}" stroke-width="11" fill="none"/>`).join('')}</g>
 ${Object.values(panel).map(d=>'<path fill="none" d="'+d+'"/>').join('')}
 ${custom?'':`<path d="M338 110L364 140M355 110L381 140" stroke="#fff9" stroke-width="7"/>
 <path d="M329 173H344M491 207H533"/>
 <rect x="509" y="179" width="25" height="18" rx="5" fill="#fff49a" stroke-width="4"/>`}
 <g transform="translate(${custom?custom.sticker:trailer?'169 144) scale(2.1)':tow?'156 195) scale(.77)':'157 186) scale(1.2)'}" fill="#ffdf39" stroke-width="3">${sticker[t.decal]}</g>
 </g></g>
 ${wheels.map(x=>`<g transform="translate(${x} ${monster?232:258}) scale(${monster?1.58:1})"><circle r="47" fill="#26334c"/><circle r="44" stroke="#10192d" stroke-width="10" stroke-dasharray="9 7" fill="none"/><circle r="30" fill="#cbd9ea"/><circle r="18" fill="${t.color}"/><circle r="5" fill="white" stroke-width="2"/></g>`).join('')}
 </g></svg>`
}

const magic={
 Glasses:'<g fill="#adf6ff" stroke-width="4"><circle cx="-14" cy="4" r="12"/><circle cx="14" cy="4" r="12"/><path d="M-3 2Q0 -2 3 2M-26 0h-5M26 0h5"/><path fill="#ffce38" stroke-width="2" d="M-5 -28H8L1 -20H8L-3 -9L-1 -17H-9Z"/></g>',
 Wand:'<path stroke="#fff" stroke-width="11" d="M-22 23L10 -9"/><path stroke="#833b20" stroke-width="6" d="M-22 23L10 -9"/><path fill="#ffda32" stroke-width="3" transform="translate(14 -15) scale(.57)" d="'+star+'"/>',
 Owl:'<g stroke-width="3"><path fill="white" d="M-23 -24L-10 -18Q0 -22 10 -18L23 -24V4C23 35 -23 35 -23 4Z"/><g fill="#ffca32"><circle cx="-10" cy="-4" r="9"/><circle cx="10" cy="-4" r="9"/><path d="M-5 6H5L0 13Z"/></g><path d="M-9 -5v2M9 -5v2" stroke-width="6"/></g>',
 Hat:'<g stroke-width="3" fill="#9853ff"><path d="M-20 12L-4 -25L21 -16L6 -13L19 12Z"/><path fill="#ffce38" d="M-16 3H15L19 12H-20Z"/><ellipse cy="15" rx="30" ry="6"/></g>'
}
