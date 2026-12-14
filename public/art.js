import {balls} from './game.js'
const iconPaths={
 trophy:'M7 3h10v7a5 5 0 0 1-10 0z M7 5H3v2q0 5 5 5M17 5h4v2q0 5-5 5M12 15v5M7 21h10',
 users:'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12.5 7.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0M16 4a4 4 0 0 1 0 7.5M18 14q4 1 4 6',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 sound:'M11 4 5 9H2v6h3l6 5ZM15 8q4 4 0 8M18 5q7 7 0 14',
 mute:'M11 4 5 9H2v6h3l6 5ZM16 10l6 6M16 16l6-6',
 settings:'M9 4l1-2h4l1 2 2 1 2.5-.1 2 3.6-1.5 2V14l1.5 2-2 3.5L17 19l-2 1-1 2h-4l-1-2-2-1-2.5.5-2-3.5L4 14v-3.5l-1.5-2 2-3.6L7 5ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 log:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',
 next:'M9 5l7 7-7 7',
 close:'M6 6l12 12M18 6 6 18',
 cards:'M6 17 3 6l5-1M10 5l10-2 3 15-11 2z',
 gym:'M12 2 21 6v5q0 7-9 11-9-4-9-11V6zM12 7l4 4-4 5-4-5z',
 reset:'M4 11a8 8 0 1 1 1 6M4 4v7h6',
 copy:'M9 9h12v12H9zM5 15H3V3h12v2',
 star:'M12 1.5 15.3 8l7.1 1-5.2 5.1 1.2 7.1L12 18l-6.4 3.2 1.2-7.1L1.6 9l7.1-1Z',
 bag:'M6 8V6a6 4 0 0 1 12 0v2M4 8h16l1 12H3zM9 12h6',
 ball:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M2 12h6M16 12h6',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 3q-1 0-1 2M12 17h.01',
}
export const icon=k=>`<svg class="ico glyph-${k}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" fill="${k==='star'?'currentColor':'none'}" aria-hidden="true"><path d="${iconPaths[k]}"/></svg>`
export const colors=['#ff4343','#299aff','#424961','#ff82bd','#ffc72b','#a26cff']
const patterns=['','<path fill="#ee3839" d="M9 25Q16 8 30 6L25 22 16 34ZM91 25Q84 8 70 6L75 22 84 34Z"/>','<path fill="#ffd335" d="M18 42V14L32 6v32Zm64 0V14L68 6v32Z"/>','<path fill="white" d="M50 34Q23 17 39 13Q46 11 50 17Q57 8 64 14Q75 19 50 34"/>','<path fill="#197ccb" d="M4 24 15 12 50 39 85 12 96 24 65 50 91 75 78 86 50 60 22 86 9 75 35 50Z"/>','<path fill="#fb529e" d="M7 32Q8 15 28 9L34 34 12 40ZM93 32Q92 15 72 9L66 34 88 40Z"/><path d="M39 29V13L50 23 61 13V29" stroke="#fff" stroke-width="5" fill="none"/>']
export function symbols(){
return `<svg aria-hidden="true" style="position:absolute;width:0;height:0"><defs>
<radialGradient id="shine" cx="36%" cy="23%" r="76%"><stop stop-color="white" stop-opacity=".25"/><stop offset=".55" stop-color="white" stop-opacity="0"/><stop offset=".87" stop-color="#091330" stop-opacity=".41"/><stop offset="1" stop-color="#162045" stop-opacity=".15"/></radialGradient>
${colors.map((color,i)=>`<symbol id="orb${i}" viewBox="0 0 100 100"><g transform="rotate(-18 50 50)"><circle cx="50" cy="50" r="47" fill="${i===4?'#ffda40':i===3?'#ffe1f4':'#f7fbff'}"/>
<path d="M3 50a47 47 0 0 1 94 0Q50 68 3 50Z" fill="${color}"/>${patterns[i]}
<path d="M3 47Q50 65 97 47" stroke="#09122b" stroke-width="10" fill="none"/>
<circle cx="50" cy="56" r="17" fill="${i===3?'#685294':'#10172d'}"/><circle cx="50" cy="56" r="11" fill="#dbe5f4"/><circle cx="50" cy="55" r="7" fill="#fff" stroke="#788597" stroke-width="1"/>
<circle cx="50" cy="50" r="47" fill="url(#shine)" stroke="#0a1128" stroke-width="4"/>
<ellipse cx="34" cy="17" rx="12" ry="5" transform="rotate(-12 34 17)" fill="white" opacity=".72"/>
<path d="M8 38Q20 -4 65 11" stroke="white" stroke-width="2" opacity=".5" fill="none"/></g></symbol>`).join('')}
</defs></svg>`
}
export const orb=i=>`<svg class="orb" viewBox="0 0 100 100" aria-label="${balls[i]}"><use href="#orb${i}"/></svg>`
export const avatar=i=>`<span class="avatar" style="--x:${i%4*100/3}%;--y:${i>3?100:0}%"></span>`
export const amount=(i,n)=>`<span class="chip" title="${balls[i]} × ${n}">${orb(i)}<b>${n}</b></span>`
export const cost=a=>a.map((n,i)=>n?amount(i,n):'').join('')
export function back(t,n){
  return `<div class="stack tier${t}" title="剩余 ${n} 张"><div class="reverse"><span class="stars">${icon('star').repeat(3-t)}</span>
  <svg class="seal" viewBox="0 0 110 110" fill="none" stroke="currentColor">
  <circle cx="55" cy="55" r="46" stroke-dasharray="1 4" stroke-width="2"/><circle cx="55" cy="55" r="42"/><circle cx="55" cy="55" r="38"/>
  <path d="M55 1 59 11 55 20 51 11ZM1 55 11 59 20 55 11 51ZM55 109 51 99 55 90 59 99ZM109 55 99 51 90 55 99 59Z" fill="currentColor"/>
  <g transform="rotate(-25 55 55)" stroke-width="4"><circle cx="55" cy="55" r="27"/><path d="M28 55H45M65 55H82"/><circle cx="55" cy="55" r="10"/></g></svg>
  <strong>${n}</strong></div></div>`
}
