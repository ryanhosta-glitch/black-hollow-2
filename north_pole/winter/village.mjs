import {esc,button as btn,join,table} from './ui.mjs'
import {money} from './engine.mjs'
import {account} from './bank.mjs'
import {scene} from './yard.mjs'
import {answered} from './procurement.mjs'
import {choices} from './orders.mjs'
import {catalog} from './catalog.mjs'
import {submitted} from './course.mjs'
import {guide} from './guide.mjs'

export const shops=['Feather & Fur','Evergreen Nursery','North Star Hardware','Holly Hollow Feed Store','Golden Goose Jewelers','Frostwater Pond Supply','Christmas Costume Company','Jingle Bell Music','Sleigh Freight','BlackHollow Bank']
const names=['Holly House','Workshop','Supply shed','Winter pavilion',...shops,'Winter Exchange']
const icons=['🏠','🛠','📦','🎭','🐦','🌲','🪚','🌾','💍','🌊','🩰','🥁','🛷','🏦','📈']
export const symbols=['🍐','🕊','🥚','🐤','💍','🪶','🦢','🥛','🩰','👑','🎵','🥁']
const titles=['Apprentice','Junior buyer','Birdkeeper','Master merchant','Estate builder','Financial strategist','Estate manager','Chief Christmas Officer']
const plotNames=['Pear orchard','Dove aviary','Henhouse','Songbird garden','Ring display','Goose meadow','Swan pond','Dairy','Dance floor','Leaping stage','Pipers’ stand','Drum stage','Holiday pine','Lantern','Snowman','Park bench']
const badges=['Tree keeper','Dove guardian','Coop designer','Songbird specialist','Gold appraiser','Fence builder','Pond architect','Dairy manager','Stage manager','Floor planner','Concert agent','Drum major']
export const sites=[4,6,44,76,0,2,8,10,22,32,66,88,98,54,60]
export const plots=[24,26,28,30,46,48,50,52,68,70,72,74,90,92,94,96,110,112,114,116,118,120]
const departments={AN:0,HS:0,TR:1,CN:2,FD:3,BD:3,JW:4,PD:5,DY:0,TP:8,LB:6}
export const store=p=>p.dep==='PF'?(/^PF1[01234]$/.test(p.id)||['PF02','PF03'].includes(p.id)?7:6):departments[p.dep]??2
const location=m=>m?[5,4,4,4,8,7,9,12,12,12,11,11][m.n-1]:3
const go=(where,label)=>btn('go:'+where,label)
const free=s=>Math.max(0,Math.min(999999,parseInt(s.snowStars)||0))
export function rank(o,s){
 const level=o.finished?7:Math.min(6,Math.floor(o.complete/2))
 return 'Lv '+(level+1)+' · '+titles[level]+' · '+(o.complete*100+free(s)*5)+' XP'
}
// Legacy class files retain their own questions, plans, receipts and prices.
export function villageState(o,s,c){
 if(s.edition)return o
 const receipt=submitted(s)
 const modules=o.modules.map(m=>({...m,done:!!(m.done||m.coreDone),pages:[]}))
 return {modules,next:o.course.next?modules[o.course.next.n-1]:null,complete:o.course.count,
  total:receipt?.total??o.stats.total,finished:!!(receipt||s.completed),book:catalog(c)}
}
export function itinerary(o,s){
 const m=o.next
 if(!s.edition&&m)return {label:'Day '+m.n+' · '+m.title,site:location(m),action:'lesson:'+m.n}
 if(!s.edition&&!o.finished&&o.complete<12)return {label:'Check class availability',site:0,action:'go:course'}
 if(!m)return {label:o.finished?'Enjoy the festival':'Add up the twelve orders',action:o.finished?'go:festival':'go:audit',site:3}
 const p=m.pages.find(x=>x.questions.some(q=>!answered(s,q)))
 const missing=choices[m.n].find(([key,,ids])=>!ids.includes(s['opt'+m.n+key]))
 const site=!m.selected&&missing?4+store(o.book[missing[2][0]]):!p?0:p.line?4+store(p.line):p.type==='work'?1:0
 const label=!m.selected?'Choose supplies':!p?'Explain and send':p.line?'Price '+p.line.name:p.title
 return {label:'Day '+m.n+' · '+label,action:'shop:'+m.n,site}
}
export function ask(o,s,active){
 const q=itinerary(o,s),m=o.next||active||o.modules.at(-1)
 const page=m.pages.find(x=>x.questions.some(q=>!answered(s,q)))
 const line=page?.line
 return `<dialog id="owlHelp"><button data-action="closeHelp">Close ×</button>
 ${guide(m,'choose','Let’s take one step at a time.','h3')}
 <h2>${esc(q.label)}</h2>
 <p>Find the gold star at ${names[q.site]} in the village, or go straight there below.</p>
 ${!m.done&&m.selected&&page?'<p>'+esc(line?line.why+' One package or billing unit covers '+line.pack+' '+line.unit+' for '+money(line.price)+'.':page.questions[0].label)+'</p>':''}
 <p>A package is one whole bag, box or bundle. An invoice is your bill. The discount comes off before tax goes on.</p>
 ${btn(q.action,'Go to my next task')}${go('town','Village map')}</dialog>`
}
export function ornaments(o){
 return join(o.modules.filter(m=>m.done),m=>btn('go:trophies',symbols[m.n-1],`class="bauble" title="${badges[m.n-1]}" style="left:${13+(m.n%3-1)*4}%;top:${19+Math.floor((m.n-1)/3)*10}%"`))
}
export function market(o,s,i){
 const m=o.next
 const eligible=s.edition&&m&&!m.selected?choices[m.n].flatMap(([, ,ids])=>ids):[]
 const priority=p=>eligible.includes(p.id)?2:m?.first?.lines.some(r=>r.id===p.id)?1:0
 const items=Object.values(o.book).filter(p=>store(p)===i).sort((l,r)=>priority(r)-priority(l))
 const q=itinerary(o,s)
 return `<div class="eyebrow">Christmas market · Classroom prices</div><h1>${icons[i+4]} ${shops[i]}</h1>
 ${go('town','← Village')} ${btn(q.action,esc(q.label))}
 ${s.edition?'':'<p>These are practice prices. Keep using your original quotes for class.</p>'}
 <p>Tap a tag to inspect it. A star marks supplies for your present. You pay when you send the order.</p>
 <div class="shelves">${join(items,p=>`<details><summary>${priority(p)?'★':icons[i+4]} ${esc(p.name)} · ${money(p.price)}</summary>${esc(p.spec)} · ${esc(p.id)}<br>${btn('compare:'+p.id,'Compare price')} ${eligible.includes(p.id)?btn('cart:'+p.id,'Choose for Day '+m.n):priority(p)?btn(q.action,'Continue this order'):''}</details>`)}</div>
 <div id="compare" role="status"></div>`
}
export function compare(o,s,id){
 const ids=[...(s.windowShop||'').split(',').filter(x=>Object.hasOwn(o.book,x)&&x!==id),id].slice(-2)
 s.windowShop=ids.join(',')
 return table(['Item','Size','Price'],ids.map(k=>{const p=o.book[k];return [p.name,p.spec,money(p.price)]}))+(ids.length===2?'Price difference per package · '+money(Math.abs(o.book[ids[1]].price-o.book[ids[0]].price)):'Select a second tag.')
}
export function trophies(o,s){
 const wins=free(s),a=2+wins%9,b=3+wins%6
 return `<h1>Winter trophy room</h1><b>${rank(o,s)}</b>
 <p>Each delivery earns an ornament and 100 XP. Every two deliveries raise your level. Finish the report for the Chief title.</p>
 ${go('town','Place rewards outside')} ${o.finished?go('festival','Replay parade'):btn(itinerary(o,s).action,'Continue mission')}
 <div class="medals">${join(o.modules,m=>`<article>${m.done?symbols[m.n-1]+' '+badges[m.n-1]:'Day '+m.n+' · Locked'}</article>`)}</div>
 <h2>Snowflake challenge · ${wins} solved</h2><label>The festival needs ${a} rows of ${b} lights. How many lights? <input inputmode="numeric" id="spark"></label>
 ${btn('spark','Check for 5 XP')}<p>Earn a pine, lantern, snowman and bench with your first four deliveries or challenges.</p>`
}
export const sparkAnswer=s=>(2+free(s)%9)*(3+free(s)%6)
export function festival(o,s,c){
 if(!o.finished)return trophies(o,s)
 const a=account(o,s,c)
 return `<section class="festival"><div class="eyebrow">Holly House · Certificate of achievement</div>
 <h1>Chief Christmas Officer</h1><h2>${esc(s.alias)} · ${esc(s.bookDate||submitted(s)?.date||s.completed)}</h2>
 ${guide(o.modules[11],'final','You did it! You priced all 364 gifts, cared for animals and hired a whole parade. I couldn’t have done it without you!')}
 <h2>Christmas commission · ${money(o.total)}</h2>
 <p>Ticket sales ${money(a.sales)} · Upgrades ${money(a.upgrades)} · Interest ${money(a.interest)} · Net result ${money(a.profit)}</p>
 <div class="pageant" aria-hidden="true"><div>${join(o.modules,m=>scene({n:m.n,count:1}))}</div></div>
 <div class="procession">${join(o.modules,m=>`<div>${scene({n:m.n,count:m.n})}${m.n} · ${esc(m.title)}</div>`)}</div>
 ${btn('print','Print certificate')} ${go(s.edition?'audit':s.receipt?'course':'report','Financial report')} ${go('town','Free play')} ${go('bank','Host events')} ${go('trophies','More challenges')}</section>`
}
// Stable plot IDs reserve room for future deliveries without relocating older work.
export function layout(s){
 const slots=Array.from({length:16},(_,i)=>[plots[i],0])
 if(!s.villageMap)return slots
 const data=JSON.parse(s.villageMap)
 if(!Array.isArray(data)||data.length!==16)throw Error('Invalid property')
 const used=new Set()
 for(const pair of data){
  if(!Array.isArray(pair)||pair.length!==2||![...plots,-1].includes(pair[0])||![0,1,2,3].includes(pair[1])||pair[0]!==-1&&used.has(pair[0]))throw Error('Invalid plot')
  used.add(pair[0])
 }
 return data
}
export function edit(slots,i,op,tile){
 const next=slots.map(x=>x.slice())
 if(op==='rotate')next[i][1]=(next[i][1]+1)%4
 else if(op==='store')next[i][0]=-1
 else{
  const at=op==='auto'?plots.find(t=>!next.some(([p])=>p===t)):tile
  if(!plots.includes(at)||next.some(([p])=>p===at))return null
  next[i][0]=at
 }
 return next
}
const coord=t=>String.fromCharCode(65+t%11)+(1+Math.floor(t/11))
export function town(o,s,c){
 const q=itinerary(o,s),a=account(o,s,c),day=a.next||a.history.at(-1)
 return `<div class="townBar"><b>✦ ${esc(q.label)}</b><span>${day.icon} ${day.sky} · ${rank(o,s)}</span></div>
 <div class="townGrid"><div class="snowfield"><canvas id="plaza" tabindex="0" aria-label="Walk with WASD or arrows. E enters the nearby building."></canvas>
 <div id="signs"></div><div id="mapTip" role="status">Select a building or walk with WASD. Press E to enter.</div></div>
 <aside class="townPanel"><h2>★ ${names[q.site]}</h2>${btn(q.action,'Go straight to task →')} <button id="trail">Follow the path</button>
 <button id="enterSite" disabled>Walk to a door</button>
 <details><summary>Travel anywhere</summary><div id="travel"></div></details>
 <details id="builder"><summary>Build & decorate</summary><label>Move a display<select id="display"></select></label><label>Empty plot<select id="lot"></select></label>
 ${join(['Place','Rotate','Store','Auto','Undo','Redo'],op=>`<button data-edit="${op.toLowerCase()}">${op}</button>`)}
 <small>New deliveries reserve their own plots. Stored items stay in the list.</small></details>
 <details><summary>Visit my displays</summary><div id="exhibits"></div></details><div id="exhibit"></div>
 ${go('trophies','Trophies')} ${go(s.edition?'play':'house','Inside house')} ${go('bank','Card · '+money(a.cash))}
 <button id="wide" hidden>See whole village</button><button id="photo">Save village photo</button></aside></div>`
}

export function way(start,target,blocks){
 const queue=[[start]],seen=new Set([start])
 for(const path of queue){
  const tile=path.at(-1)
  const adjacent=i=>Math.abs(tile%11-i%11)+Math.abs(Math.floor(tile/11)-Math.floor(i/11))===1
  if(blocks.has(target)?adjacent(target):tile===target)return path.slice(1)
  for(const t of [tile+1,tile-1,tile+11,tile-11]){
   if(t>=0&&t<121&&adjacent(t)&&!blocks.has(t)&&!seen.has(t)){seen.add(t);queue.push([...path,t])}
  }
 }
 return null
}
export function startTown(o,s,c,save,navigate,notes){
 const get=id=>document.getElementById(id)
 const canvas=get('plaza'),tip=t=>get('mapTip').textContent=t
 const q=itinerary(o,s),a=account(o,s,c)
 const unlocked=i=>i<12?o.modules[i].done:i-12<Math.max(o.complete,free(s))
 const undo=[],redo=[]
 let slots=layout(s),blocks,world,dead=false,path=[],here=104,target=null,near=null,frame,last=0,t=0,progress=0
 const display=get('display'),lot=get('lot'),build=get('builder')
 const motion=()=>!document.body.classList.contains('still')
 const objects=()=>slots.flatMap(([tile,r],i)=>tile>=0&&unlocked(i)?[{tile,r,i}]:[])
 const displays=()=>objects().map(x=>x.tile)
 const enter=get('enterSite')
 function destination(tile){
  const i=sites.indexOf(tile)
  if(i>=0)return names[i]
  return plotNames[slots.findIndex(([p])=>p===tile)]
 }
 function proximity(){
  const adjacent=[...blocks].filter(i=>Math.abs(i%11-here%11)+Math.abs(Math.floor(i/11)-Math.floor(here/11))===1)
  near=adjacent.includes(target)?target:adjacent[0]
  enter.disabled=near==null
  enter.textContent=near==null?'Walk to a door':'[E] '+destination(near)
  if(near!=null)tip('Press E or tap the door button · '+destination(near))
  else tip('Tap a path or a building · WASD to walk')
 }
 function open(tile){
  const k=sites.indexOf(tile)
  if(k>=0){
   if(k===q.site&&k<4){
    document.querySelector('.townPanel [data-action]').click()
    return
   }
   if(k===0)return navigate(s.edition?'play':'house')
   if(k===2)return navigate(s.edition?'supplies':'ledger')
   if(k===3)return navigate(o.finished?'festival':'trophies')
   if(k===14)return navigate('exchange')
   if(k===13)return navigate('bank')
   if(k===1)return navigate(s.edition?'reference':'course')
   return navigate('store'+(k-4))
  }
  const i=slots.findIndex(([p])=>p===tile)
  if(i<0)return
  display.value=String(i)
  world?.zoom(tile)
  get('wide').hidden=false
  if(i>=12){get('exhibit').innerHTML='';build.open=true;return}
  const n=i+1
  get('exhibit').innerHTML=`<h3>${plotNames[i]}</h3>${scene({n,count:n})}<label>Name your display<input maxlength="28" data-key="displayName${i}" value="${esc(s['displayName'+i])}"></label><button id="perform">${i<7&&i!==4?'Feed & check water':i===4?'Light the display':'Start a show'}</button>${btn('showGift:'+n,'Inspect delivery')}`
  get('exhibit').scrollIntoView({block:'nearest'})
  get('perform').onclick=()=>{
   s['visitPlot'+i]=String((Number(s['visitPlot'+i])||0)+1)
   save();notes();world?.perform(i)
   tip((s['displayName'+i]||plotNames[i])+' · '+(i<7&&i!==4?'Fed and watered from your supplies!':'Show time!')+' × '+s['visitPlot'+i])
  }
 }
 function update(){
  get('exhibits').innerHTML=join(objects(),({tile,i})=>'<button data-visit="'+tile+'">'+esc(s['displayName'+i]||plotNames[i])+'</button>')||'File an order to unlock a display.'
  const prior=display.value
  display.innerHTML=join(plotNames,(name,i)=>unlocked(i)?`<option value="${i}">${name} · ${slots[i][0]<0?'Stored':coord(slots[i][0])}</option>`:'')
  if(prior&&unlocked(+prior))display.value=prior
  lot.innerHTML=join(plots.filter(p=>!slots.some(([v])=>v===p)),p=>`<option value="${p}">${coord(p)}</option>`)
  blocks=new Set([...sites,...displays()])
  if(blocks.has(here))here=104
  path=[];target=null;progress=0
  get('signs').innerHTML=join(sites,(tile,i)=>`<button data-tile="${tile}" class="${q.site===i?'starSite':''}" aria-label="Walk to ${names[i]}" title="${names[i]}">${q.site===i?'★ ':''}${icons[i]}</button>`)+join(objects(),({tile,i})=>`<button class="plotPin" data-tile="${tile}" title="${esc(s['displayName'+i]||plotNames[i])}">${symbols[i]||'✦'}</button>`)
  get('wide').hidden=true;world?.zoom(null)
  world?.build(objects());world?.mark(way(here,sites[q.site],blocks)||[])
  proximity()
 }
 function walk(tile){
  const route=way(here,tile,blocks)
  if(!route)return
  get('wide').click()
  target=tile;path=route;progress=0
  world?.mark(path)
  if(!motion()){here=path.at(-1)??here;path=[]}
  if(!path.length)proximity()
  else tip(blocks.has(tile)?'Walking to '+destination(tile):'Walking to '+coord(tile))
 }
 function change(op,tile){
  if(!display.value){tip('Finish a delivery or snowflake challenge to unlock a display.');return}
  const i=+display.value
  if(op==='undo'||op==='redo'){
   const [from,to]=op==='undo'?[undo,redo]:[redo,undo]
   if(!from.length){tip('No more changes to '+op);return}
   to.push(slots);slots=from.pop()
  }else{
   const next=edit(slots,i,op,tile)
   if(!next){tip('Choose an empty marked plot.');return}
   undo.push(slots);if(undo.length>50)undo.shift()
   redo.length=0;slots=next
  }
  get('exhibit').innerHTML='';s.villageMap=JSON.stringify(slots);save();update()
  tip('Layout updated · '+plotNames[i]+(slots[i][0]<0?' in storage':' at '+coord(slots[i][0])))
 }
 get('travel').innerHTML=join(sites,(tile,i)=>`<button data-travel="${tile}">${icons[i]} ${names[i]}</button>`)
 get('exhibits').onclick=e=>{if(e.target.dataset.visit)open(+e.target.dataset.visit)}
 get('wide').onclick=()=>{world?.zoom(null);get('wide').hidden=true}
 get('travel').onclick=e=>{if(e.target.dataset.travel)open(+e.target.dataset.travel)}
 get('signs').onclick=e=>{if(e.target.dataset.tile){walk(+e.target.dataset.tile);canvas.focus({preventScroll:true})}}
 get('trail').onclick=()=>{walk(sites[q.site]);canvas.focus({preventScroll:true})}
 enter.onclick=()=>{if(near!=null)open(near)}
 build.onclick=e=>{if(e.target.dataset.edit)change(e.target.dataset.edit,+lot.value)}
 build.ontoggle=()=>world?.highlight(build.open)
 canvas.onclick=e=>{
  const tile=world?.pick(e)
  if(tile==null)return
  if(build.open)change('place',tile)
  else walk(tile)
 }
 canvas.onkeydown=e=>{
  const key=e.key.toLowerCase()
  if(key==='e'){enter.click();return}
  const d={w:-11,s:11,a:-1,d:1,arrowup:-11,arrowdown:11,arrowright:1,arrowleft:-1}[key]
  if(!d)return
  e.preventDefault()
  if(path.length||here+d<0||here+d>120||Math.abs(d)===1&&Math.floor(here/11)!==Math.floor((here+d)/11))return
  walk(here+d)
 }
 function loop(now){
  if(dead)return
  frame=requestAnimationFrame(loop)
  if(now-last<33)return
  const dt=Math.min(now-last,100);last=now
  if(motion())t+=dt
  if(path.length&&(progress+=motion()?dt/190:1)>=1){
   here=path.shift();progress=0
   if(!path.length)proximity()
  }
  world?.draw(here,path[0],progress,t,motion())
 }
 update()
 get('photo').disabled=true
 import('./square.mjs').then(({square})=>{
  if(dead)return
  world=square(canvas,sites,q.site,a,s)
  update();world.highlight(build.open)
  get('photo').disabled=false;get('photo').onclick=()=>world.photo()
  canvas.dataset.ready='yes'
  frame=requestAnimationFrame(loop)
 }).catch(()=>{if(!dead){tip('Use Travel anywhere to visit the village without 3D.');get('travel').open=true}})
 return ()=>{dead=true;cancelAnimationFrame(frame);world?.dispose()}
}
