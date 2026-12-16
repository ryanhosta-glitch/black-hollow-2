import {roomDoor,roomGrid as grid} from './interior-plan.mjs'
import {button,esc} from './ui.mjs'

const directions={w:[0,-1],arrowup:[0,-1],a:[-1,0],arrowleft:[-1,0],s:[0,1],arrowdown:[0,1],d:[1,0],arrowright:[1,0]}

export function roomView(plan,pricing,actions){
 return `<section class="room-visit" aria-label="Inside ${esc(plan.title)}"><div class="eyebrow">Christmas village · Indoors</div><h1>${esc(plan.title)}</h1>
 <div class="room-visit-grid"><div class="room-walk"><canvas tabindex="0" aria-label="Walk inside ${esc(plan.title)}. Use arrows or WASD. Press E near the counter or display."></canvas>
 <p class="room-render-status" role="status">Opening the doors…</p>
 <div class="room-arrows" aria-label="Walk indoors"><button type="button" data-room-move="w" aria-label="Walk forward">↑</button><button type="button" data-room-move="a" aria-label="Walk left">←</button><button type="button" data-room-move="s" aria-label="Walk back">↓</button><button type="button" data-room-move="d" aria-label="Walk right">→</button></div></div>
 <div class="room-guide"><p data-room-message role="status">The counter is across the room.</p><div class="actions"><button type="button" data-room-target="counter">Walk to the counter</button><button type="button" data-room-target="display">See the ${esc(plan.display.toLowerCase())}</button></div>
 <div class="room-counter" data-room-counter hidden><h2>${esc(plan.keeper)}</h2><p>${esc(plan.dialogue)}</p><div class="actions">${pricing?'<button type="button" data-room-scroll>See gift prices</button>':''}${actions}</div></div>
 <p data-room-display hidden>${esc(plan.detail)}</p>${button('go:village','Step outside')}</div></div>
 ${pricing?`<section data-room-prices tabindex="-1" hidden>${pricing}</section>`:''}</section>`
}

export function startInterior(plan,s,save,sound){
 const section=document.querySelector('.room-visit'),canvas=section.querySelector('canvas')
 const status=section.querySelector('.room-render-status'),message=section.querySelector('[data-room-message]')
 const counter=section.querySelector('[data-room-counter]'),display=section.querySelector('[data-room-display]')
 const prices=section.querySelector('[data-room-prices]')
 const key='room_'+plan.id,stored=Number(s[key])
 let here=s[key]&&grid.tiles.includes(stored)&&!plan.blocked.has(stored)?stored:roomDoor
 let path=[],purpose=null,renderer,disposed=false,frame=0,previous=0,elapsed=0,dirty=true,lastDraw=0
 const reduced=()=>document.body.classList.contains('still')
 function arrive(kind){
  if(!kind)return
  counter.hidden=kind!=='counter';display.hidden=kind!=='display'
  if(prices)prices.hidden=kind!=='counter'
  message.textContent=kind==='counter'?'You are at the counter.':'You are looking at the '+plan.display.toLowerCase()+'.'
  sound(kind==='counter'?'bell':'page')
 }
 function move(tile,kind=null){
  if(tile==null)return
  const next=grid.route(here,tile,plan.blocked)
  if(!next)return
  path=next;purpose=kind;elapsed=0;dirty=true
  if(kind==='counter'&&path.length)message.textContent='Walking to the counter…'
  if(!renderer||reduced()||!path.length){
   here=path.at(-1)??here;path=[];s[key]=String(here);save();arrive(purpose);purpose=null
  }
 }
 function interact(){
  if(grid.near(here,plan.counter))arrive('counter')
  else if(grid.near(here,plan.exhibitTile))arrive('display')
  else message.textContent='Walk up to the counter or choose Walk to the counter.'
 }
 function direction(key){
  if(path.length)return
  const [dx,dz]=directions[key],next=grid.at(grid.x(here)+dx,grid.z(here)+dz)
  if(next!==null&&!plan.blocked.has(next))move(next)
 }
 section.addEventListener('click',event=>{
  const control=event.target.closest('button')
  const target=control?.dataset.roomTarget,walk=control?.dataset.roomMove
  if(control?.hasAttribute('data-room-scroll')&&prices){prices.focus({preventScroll:true});prices.scrollIntoView({block:'start'});return}
  if(target)move(target==='counter'?plan.counter:plan.exhibitTile,target)
  if(walk)direction(walk)
 })
 canvas.addEventListener('keydown',event=>{
  const k=event.key.toLowerCase()
  if(directions[k]){event.preventDefault();direction(k)}
  else if(k==='e'||k==='enter'){event.preventDefault();interact()}
 })
 canvas.addEventListener('click',event=>{
  const tile=renderer?.pick(event)
  if(tile===plan.counter||tile===grid.at(3,2)||tile===grid.at(5,2))move(plan.counter,'counter')
  else if(tile===plan.exhibitTile)move(tile,'display')
  else if(!plan.blocked.has(tile))move(tile)
  canvas.focus({preventScroll:true})
 })
 function tick(now){
  if(disposed)return
  frame=requestAnimationFrame(tick)
  const dt=Math.min(now-previous,60);previous=now
  if(path.length){
   elapsed+=dt
   if(elapsed>=130){
    here=path.shift();elapsed=0
    if(!path.length){s[key]=String(here);save();arrive(purpose);purpose=null}
   }
   dirty=true
  }
  const animate=renderer.animated&&!reduced()
  if(dirty||animate&&now-lastDraw>=40){
   renderer.draw(here,path[0],elapsed/130,animate?now:0)
   dirty=false;lastDraw=now
  }
 }
 import('./interior-render.mjs').then(({createInterior})=>{
  if(disposed)return
  renderer=createInterior(canvas,plan,s,()=>{dirty=true})
  status.hidden=true;canvas.dataset.ready='yes';frame=requestAnimationFrame(tick)
 }).catch(()=>{
  if(disposed)return
  canvas.hidden=true;status.textContent='The counter and prices work in the text view. Choose Walk to the counter.'
 })
 return ()=>{disposed=true;cancelAnimationFrame(frame);renderer?.dispose()}
}
