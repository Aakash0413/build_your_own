const paths={
bookmark:'M6 3h12v18l-6-4-6 4z',
out:'M6 18 18 6M6 6h12v12',
search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l6 6',
code:'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',
down:'M6 9l6 6 6-6',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
list:'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
arrow:'M4 12h16m-7-7 7 7-7 7',
cube:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10',
brain:'M12 6a3 3 0 0 0-6-1q-4 1-3 6-3 4 1 7 1 6 8 2 7 4 8-2 4-3 1-7 1-5-3-6a3 3 0 0 0-6 1v14M6 5l1 3m11-3-1 3M4 18q0-4 4-4m12 4q0-4-4-4M9 11l3-3 3 3',
scan:'M2 8V3h5m10 0h5v5M2 16v5h5m10 0h5v-5M12 6l-5 3v6l5 3 5-3V9zM7 9l5 3 5-3m-5 3v6',
network:'M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM12 8v4M5 16v-4h14v4',
blocks:'M12 2 7 5v6l5 3 5-3V5zM7 5l5 3 5-3m-5 3v6L7 17l-5-3 5-3m-5 3v5l5 3 5-3v-5l5 3 5-3-5-3m5 3v5l-5 3-5-3M7 17v5m10-5v5',
bot:'M6 7h12q2 0 2 2v9q0 2-2 2H6q-2 0-2-2V9q0-2 2-2M12 7V3H9M8 12v3m8-3v3M1 12v4m22-4v4',
terminal:'M4 5l7 7-7 7m9 0h8',
db:'M3 6a9 4 0 1 0 18 0 9 4 0 1 0-18 0v12a9 4 0 0 0 18 0V6M3 12a9 4 0 0 0 18 0',
game:'M7 6h10q4 0 5 11 0 5-6 0H8q-6 5-6 0Q3 6 7 6M6 11h4M8 9v4m7-2h.1m2-2h.1'
}
const svg=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
const icon=name=>'<i class="'+name+'">'+svg(name)+'</i>'
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=svg(i.dataset.icon))
const $=s=>document.querySelector(s), input=$('input'), select=$('select'), results=$('#results'), views=$('#views'), back=$('#back'), saved=$('#saved')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const colors=['#fff0e5 #ed641c','#f1eaff #8553df','#e3f7f3 #069681','#e6f0ff #367ae4','#fff4d6 #c78a04','#ffe9ef #dd527d']
const dots={Python:'3672a3',JavaScript:'f2d639',Java:'c2762d','C++':'ec5989',C:'666','C#':'209322',Go:'00add8',Rust:'df9678',TypeScript:'3178c6',Ruby:'a21818',Swift:'fa633a'}
const types='cube brain scan network blocks bot terminal db network cube terminal code game network blocks network brain terminal blocks grid code code search terminal code book scan cube grid db grid'.split(' ')
let data=[],category='',onlySaved=false,list=false
const bookmarks=new Set(JSON.parse(localStorage.getItem('bookmarks')||'[]'))
function parse(md){
 let group,items=[]
 for(const line of md.split(/\r?\n/)){
  if(line.startsWith('## '))group=null
  if(line.startsWith('#### '))group=line.slice(5).replace(/^Build your own /,'').replaceAll('`','').trim()
  const m=line.match(/^\s*[*-] \[\*\*(.+?)\*\*:\s*(.*?)\]\((https?:\/\/\S+)\)/)
  if(group&&m)items.push({group,langs:m[1].split(/\s*[&/]\s*/),title:m[2].trim().replace(/^_(.*?)_/,'$1'),url:m[3]})
 }
 return items
}
const languages=items=>[...new Set(items.flatMap(t=>t.langs))]
const tags=langs=>'<div class="tags">'+langs.map(l=>'<span class="tag"><u style="--dot:#'+(dots[l]||'979795')+'"></u>'+esc(l)+'</span>').join('')+'</div>'
function render(){
 const groups=[...new Set(data.map(t=>t.group))]
 const q=input.value.trim().toLowerCase()
 const filtered=data.filter(t=>(!category||category===t.group)&&(!onlySaved||bookmarks.has(t.url))&&(!select.value||t.langs.includes(select.value))&&(!q||(languagesCache.has(q)?t.langs.some(l=>l.toLowerCase()===q):[t.group,t.title,...t.langs].some(v=>v.toLowerCase().includes(q)))))
 const details=onlySaved||category
 const visible=groups.filter(g=>filtered.some(t=>t.group===g))
 $('h2').textContent=category||(onlySaved?'Saved tutorials':'Categories')
 $('#count').textContent=details?filtered.length:visible.length
 views.hidden=!!details
 back.hidden=!details
 saved.classList.toggle('active',onlySaved)
 views.children[+list].className='active'
 views.children[+!list].className=''
 results.className=details?'details':list?'list':''
 results.innerHTML=details?filtered.map(t=>`<div class="row"><a target="_blank" rel="noopener" href="${esc(t.url).replaceAll('"','&quot;')}">${esc(t.title)} ${icon('out')}</a>${tags(t.langs)}<button aria-label="Toggle bookmark" aria-pressed="${bookmarks.has(t.url)}" class="${bookmarks.has(t.url)?'marked':''}">${icon('bookmark')}</button></div>`).join(''):visible.map(g=>{
 const idx=groups.indexOf(g),[bg,ink]=colors[idx%6].split(' ')
 const items=filtered.filter(t=>t.group===g), langs=languages(items)
 return `<button class="card"><i class="tile" style="--bg:${bg};--ink:${ink}">${svg(types[idx]||'code')}</i>${icon('arrow')}<h3>${esc(g)}</h3><small>${items.length} tutorial${items.length===1?'':'s'}</small>${tags(langs.slice(0,3)).replace('</div>',(langs.length>3?'<span class="tag">+'+(langs.length-3)+'</span>':'')+'</div>')}</button>`
}).join('')
 if(!filtered.length)results.innerHTML='<div class="empty">'+(onlySaved&&!bookmarks.size?'Bookmark a tutorial to save it here.':'No matches. Try another search or language.')+'</div>'
 results.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
 if(details){
 const url=filtered[i].url
 if(bookmarks.has(url))bookmarks.delete(url);else bookmarks.add(url)
 localStorage.setItem('bookmarks',JSON.stringify([...bookmarks]))
 render()
 }else{category=visible[i];render();$('.filters').scrollIntoView()}
 })
}
input.oninput=select.onchange=render
document.onkeydown=e=>{if(e.key==='/'&&document.activeElement!==input){e.preventDefault();input.focus()}}
back.onclick=()=>{category='';onlySaved=false;render()}
saved.onclick=()=>{onlySaved=!onlySaved;category=input.value=select.value='';render()}
Array.from(views.children).forEach((btn,i)=>btn.onclick=()=>{list=!!i;render()})
let languagesCache=new Set()
async function load(url){
 const res=await fetch(url)
 if(!res.ok)throw Error(res.status)
 const items=parse(await res.text())
 if(!items.length)throw Error('No tutorials')
 data=items
 const langs=languages(data).sort()
 languagesCache=new Set(langs.map(s=>s.toLowerCase()))
 const current=select.value
 select.length=1
 langs.forEach(l=>select.add(new Option(l,l)))
 select.value=current
 $('#stats').innerHTML=[['grid',new Set(data.map(t=>t.group)).size,'categories'],['book',data.length,'tutorials'],['code',langs.length,'languages']].map(([name,n,label])=>'<span>'+icon(name)+'<strong>'+n+'</strong>'+label+'</span>').join('')
 render()
}
load('tutorials.md').catch(()=>{}).then(()=>load('https://raw.githubusercontent.com/codecrafters-io/build-your-own-x/master/README.md')).catch(()=>{if(!data.length)results.textContent='Could not load tutorials. Please reload.'})
