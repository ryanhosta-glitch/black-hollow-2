import {arrange,clock,furniture,gate,route,routine,tiles,valid,wishes} from './life.mjs'
import {arrivals} from './yard.mjs'
import {esc,join,button} from './ui.mjs'

export function estateHTML(o,c,s){
 const open=o.modules.filter(m=>c['off'+m.n]!=='yes'&&(!s.edition||m.unlocked))
 const active=open.find(m=>String(m.n)===s.last&&!m.done)||open.find(m=>!m.done)||open[0]
 return `<section id="estate" aria-label="Interactive Christmas estate">
 <div class="statusline"><b>Holly House</b><span id="shift"></span><span id="stars"></span></div>
 <div class="playroom">
 <div class="vista">
 <canvas tabindex="0" aria-label="Estate. Click a floor tile to walk, or use arrow keys. Use the activity buttons for every object."></canvas>
 <div class="viewbar">${join([['left','Turn left'],['right','Turn right'],['out','Zoom out'],['in','Zoom in']],([id,t])=>button(id,t))}</div>
 </div>
 <div class="planner">
 <div class="eyebrow">Optional play · Agent ${esc(s.alias)}</div>
 <label>Extended practice<select id="caseNumber">${join(open,m=>`<option value="${m.n}" ${m===active?'selected':''}>${m.n} · ${m.title}</option>`)}</select></label>
 <div id="todo"></div>
 <div id="wish"></div><div id="routine"></div>
 <div id="tips" role="status">Tap the floor to walk or pick an activity. Use WASD or arrows to walk and E near an object.</div>
 <div id="tasks"></div>
 </div></div>
 <div class="life-controls">${button('pause','Pause play')}${button('fast','Speed ×1')}${button('clear','Clear queue')}${button('coat','Change coat')}${button('arrange','Move furniture')}${button('go:yard','Visit deliveries')}</div>
 <div id="moving" hidden><label>Move<select id="piece"></select></label><label>To square<select id="square">${join(tiles,i=>'<option value="'+i+'">'+String.fromCharCode(65+i%8)+(1+(i>>3))+'</option>')}</select></label>${button('place','Place here')}<small>Choose a new floor tile or a column A–H and row 1–6, counting from the back left. Keep the snowy entrance clear.</small></div>
 <details><summary>How to play · ${o.course.count}/12 cases filed</summary>
 <p>Follow three wishes to light a golden garland along the front of the house. Each activity takes half a game hour. Work, take a break, and care for Pip in any order. Earn one star per different activity each shift. After 24 activities the next shift begins. Nothing decays while away. The clock and stars never change your budget or grade.</p>
 <p>Earn a lantern after one case, a wrapping station after three and a snowman after six. Each completed case adds a miniature outside. The full orders are in Front yard. Your agent, activities and room layout save with your file. Unfinished queues stop when you leave.</p></details>
 </section>`
}

const messages={
 fire:'The hearth is glowing. Your agent warmed up by the fire.',
 tea:'Hot cocoa is ready. A good time to check the ledger.',
 sofa:'Story break! Pip is listening from the basket.',
 tree:'A fresh ribbon for the tree. How many gifts will arrive tomorrow?',
 piano:'Carol rehearsal complete. The winter concert is getting closer!',
 basket:'Pip has fresh water and a brushed coat. Prrr!',
 lamp:'The lantern shines across the snowy garden.',
 gift:'Another parcel wrapped for the Christmas display.',
 snowman:'The snowman has a bright new scarf.'
}
const work=['desk','books','abacus']
export function startEstate(s,o,save,visit,playNotes){
 const panel=document.querySelector('#estate')
 const get=id=>panel.querySelector('#'+id)
 const canvas=panel.querySelector('canvas')
 const say=text=>get('tips').textContent=text
 const layout=arrange(s,o.course.count)
 const items=furniture.filter(([k])=>k in layout)
 const tileName=i=>String.fromCharCode(65+i%8)+(1+(i>>3))
 const occupied=()=>new Set(Object.values(layout))
 const groups=arrivals(o.modules,12)
 let here=tiles.includes(+s.lifePos)&&!occupied().has(+s.lifePos)?+s.lifePos:gate
 let world,create,dead=false,frame,paused=false,speed=1,editing=false,queue=[],path=[],fraction=0,time=0,last=0
 let dirty=true
 const current=()=>o.modules[Number(get('caseNumber').value)-1]
 const still=()=>document.body.classList.contains('still')
 function drawUI(){
  const {t,label}=clock(s),shift=Math.floor(t/24)
  get('shift').textContent=label
  get('stars').textContent='★ '+(Number(s.stars)||0)+' stars'
  const m=current()
  const step=!m?'Cases closed':m.done?'Filed · revisit any stage':!m.qs.length?'Collect quotes · '+m.quotes.length+'/'+(m.items.length+1):m.correct<m.qs.length?'Solve maths · '+m.correct+'/'+m.qs.length:m.missingResearch?'Add researched evidence':!s['pick'+m.n]||!(s['reason'+m.n]?.trim().length>=20)?'Choose a plan':'Reflect and file'
  get('todo').textContent=s.edition?'Choose the desk for your order or the library for prices.':'Practice · '+step
  const goals=wishes(s)
  get('wish').textContent=goals.length?'Wish '+(4-goals.length)+'/3 · '+items.find(([k])=>k===goals[0])[1]:'♥ A happy shift! The garland is glowing.'
  get('routine').innerHTML=join(items,([k,name])=>button('do_'+k,(s['chore_'+k]===String(shift)?'✓ ':'')+(s.edition&&k==='books'?'Price book':name),'title="'+tileName(layout[k])+'" '+(!m&&work.includes(k)?'disabled':'')))
  get('tasks').textContent=(paused?'Paused · ':'')+'Queue · '+(queue.map(q=>q.name).join(' → ')||'free time')
  dirty=true
 }
 function load(){
  world?.dispose();world=null
  if(create)world=create(canvas,layout,s,groups,!wishes(s).length)
  dirty=true
 }
 function clear(){
  queue=[];path=[];fraction=0;world?.mark(null);drawUI()
 }
 function start(){
  if(!queue.length){world?.mark(null);return}
  const task=queue[0]
  path=route(here,task.tile,occupied())
  if(!path){clear();say('That path is blocked. Try moving a piece of furniture.');return}
  world?.mark(task.tile)
  fraction=0
 }
 function add(tile,key){
  if(queue.length>=4){say('Four activities are waiting. Finish one or clear the queue.');return}
  if(work.includes(key)&&!current()){say('Your teacher has closed the cases.');return}
  if(editing){place(tile);return}
  const name=items.find(([k])=>k===key)?.[1]||'Walk to '+tileName(tile)
  queue.push({tile,key,name})
  if(queue.length===1)start()
  say(paused?'Resume play to start.':name+'…')
  drawUI()
 }
 function finish(){
  const task=queue.shift()
  if(!task)return
  const k=task.key
  if(k){
   const first=routine(s,k)
   world?.celebrate(k,!wishes(s).length)
   if(k==='piano')playNotes()
   if(work.includes(k)){
    const m=current()
    const next=!m.qs.length?(m.quotes.length?1:0):m.correct<m.qs.length?2:m.missingResearch?1:!s['pick'+m.n]||!(s['reason'+m.n]?.trim().length>=20)?3:5
    if(m){save();visit(m.n,k==='books'?1:k==='abacus'?2:next);return}
   }
   say(messages[k]+(first?'  +1 ★':''))
  }else say('Arrived at '+tileName(here)+'.')
  save();start();drawUI()
 }
 function loop(now){
  if(dead)return
  frame=requestAnimationFrame(loop)
  if(now-last<33&&!dirty)return
  const dt=Math.min(now-last,120);last=now
  if(!paused&&!editing&&queue.length){
   fraction+=still()?1:dt*speed/(path.length?240:510)
   if(fraction>=1){
    fraction=0
    if(path.length){here=path.shift();s.lifePos=String(here)}
    else finish()
   }
   dirty=true
  }
  if(dead)return
  if(!paused&&!still())time+=dt
  if(dirty||(!paused&&!still()))world?.draw(time,here,path[0],path.length?fraction:0,clock(s).hour)
  dirty=false
 }
 function moveMode(on){
  editing=on;get('moving').hidden=!on
  panel.querySelector('[data-action="arrange"]').textContent=on?'Finish moving':'Move furniture'
  if(on){clear();say('Choose an item below, then tap an empty tile.')}
  else say('Layout saved. Tap an object to use it.')
  world?.build(on);dirty=true
 }
 function place(i){
  const k=get('piece').value
  if(i===here||i===gate||occupied().has(i)){say('Choose an empty tile away from your agent and the entrance.');return}
  if(!valid({...layout,[k]:i})){say('That move would block a path. Keep every corner and activity reachable.');return}
  layout[k]=i
  for(const [key,v] of Object.entries(layout))s['place_'+key]=String(v)
  save();load();world?.build(true);drawUI();say('Moved to '+tileName(i)+'. Choose another or finish moving.')
 }
 get('piece').innerHTML=join(items,([k,name])=>'<option value="'+k+'">'+k+' · '+name+'</option>')
 get('caseNumber').onchange=()=>{clear();s.last=get('caseNumber').value;save();drawUI()}
 canvas.onclick=e=>{
  const i=world?.pick(e,editing)
  if(i!=null)add(i,Object.keys(layout).find(k=>layout[k]===i))
 }
 canvas.onkeydown=e=>{
  if(e.key.toLowerCase()==='e'&&!queue.length&&!editing){
   const closest=items.find(([k])=>route(here,layout[k],occupied())?.length===0)
   if(closest)add(layout[closest[0]],closest[0])
   return
  }
  const delta={w:-8,s:8,a:-1,d:1,ArrowUp:-8,ArrowDown:8,ArrowLeft:-1,ArrowRight:1}[e.key]
  if(!delta||editing)return
  e.preventDefault()
  const i=here+delta
  if(!queue.length&&tiles.includes(i)&&(Math.abs(delta)===8||(i>>3)===(here>>3)))add(i,Object.keys(layout).find(k=>layout[k]===i))
 }
 panel.onclick=e=>{
  const b=e.target.closest('button'),op=b?.dataset.action
  if(!op||op.startsWith('go:'))return
  e.stopPropagation()
  if(op.startsWith('do_')){
   const key=op.slice(3)
   if(editing){get('piece').value=key;say('Selected '+key+'. Choose an empty tile.')}
   else add(layout[key],key)
  }else if(op==='pause'){paused=!paused;b.textContent=paused?'Resume play':'Pause play';drawUI()}
  else if(op==='fast'){speed=speed===1?3:1;b.textContent='Speed ×'+speed}
  else if(op==='clear'){clear();say('Queue cleared.')}
  else if(op==='coat'){s.coat=String(((Number(s.coat)||0)+1)%4);save();load();world?.build(editing)}
  else if(op==='arrange')moveMode(!editing)
  else if(op==='place')place(+get('square').value)
  else {world?.view(op==='left'?-.29:op==='right'?.29:0,op==='in'?1.15:op==='out'?1/1.15:1);dirty=true}
 }
 drawUI()
 import('./dollhouse.mjs').then(module=>{
  if(dead)return
  create=module.createWorld;load();world.build(editing);canvas.dataset.ready='yes'
 }).catch(()=>{
  if(dead)return
  create=null;canvas.parentElement.innerHTML='<p>3D unavailable here. Choose activities on the right or use the numbered cases below.</p>'
 })
 frame=requestAnimationFrame(loop)
 return ()=>{dead=true;cancelAnimationFrame(frame);world?.dispose(true)}
}
