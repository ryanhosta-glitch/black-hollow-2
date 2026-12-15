import {constructionStates,progress} from './progression.mjs'
import {beside,spawnTile,villageGrid as grid,villagePlan,villageGate} from './village-map.mjs'
import {button,esc,join} from './ui.mjs'

const direction={w:[0,-1],arrowup:[0,-1],a:[-1,0],arrowleft:[-1,0],s:[0,1],arrowdown:[0,1],d:[1,0],arrowright:[1,0]}
export function villageView(o,s,c){
 const {rank,xp}=progress(o,s)
 const next=o.course.next
 const plan=villagePlan(o,s)
 return `<section class="village-shell" aria-label="Walkable Christmas village">
 <div class="village-hud"><div><h1>${esc(s.estateName?.trim()||'Holly House Village')}</h1>
 <p>${s.alias==='visitor'?'Guest':esc(s.alias)} · ${rank} · ${xp} XP</p></div>
 <p class="village-quest">${next?'Next quest: Open present '+next.n:'Your twelve gift orders are filed'}</p>
 <div class="actions">${button('go:ledger','Ledger')}${button('go:collection','Collection')}${button('go:files','Save')}${button('preferences','Settings')}</div>
 </div>
 <div class="world-viewport">
  <canvas tabindex="0" aria-label="Village. Use WASD or arrow keys to walk. Press E when a place is near. Click a path to walk there."></canvas>
  <p class="world-load" role="status">Lighting the village lanterns…</p>
  <div class="world-camera"><button type="button" data-world="out" aria-label="Zoom out">−</button><button type="button" data-world="in" aria-label="Zoom in">+</button><button type="button" data-world="overview">Overview</button></div>
  <div class="world-step">
  <button type="button" data-world="w" aria-label="Walk north">↑</button>
  <button type="button" data-world="a" aria-label="Walk west">←</button>
  <button type="button" data-world="s" aria-label="Walk south">↓</button>
  <button type="button" data-world="d" aria-label="Walk east">→</button></div>
  <div class="world-prompt"><strong id="world-site">Choose a place to explore</strong><span id="world-stage"></span>
  <button type="button" data-world="enter" disabled>Enter · E</button></div>
 </div>
 <details class="world-map"><summary>Village map & fast travel</summary><p>Choose a building to travel to its entrance. The map also works when the 3D scene is unavailable.</p>
 <div class="map-destinations">${join(plan.locations,loc=>{
  const closed=loc.id.startsWith('plot')&&c['off'+loc.id.slice(4)]==='yes'
  return `<button type="button" data-travel="${loc.id}" ${closed?'disabled':''}>${esc(loc.label)}<small>${loc.id.startsWith('plot')?constructionStates[loc.stage]:'Open'}</small></button>`
 })}</div></details>
 <p class="world-controls">Walk with WASD, arrow keys, a click on the snow, or the on-screen arrows. Choose a building to inspect it. Press E or Enter when you reach its door.</p>
 </section>`
}
export function startVillage(s,o,c,save,visit,focused,onSound){
 const shell=document.querySelector('.village-shell'),canvas=shell.querySelector('canvas')
 const load=shell.querySelector('.world-load'),heading=shell.querySelector('#world-site')
 const stage=shell.querySelector('#world-stage'),enter=shell.querySelector('[data-world=enter]')
 const plan=villagePlan(o,s),{locations,blocked}=plan
 let here=spawnTile(s.villageTile,blocked),path=[],selection=null,selectedNear=false,renderer,dead=false,frame
 let fraction=0,directionAngle=0,last=0,dirty=true,framingUntil=0,nearest=''
 const still=()=>document.body.classList.contains('still')
 const closed=loc=>loc.id.startsWith('plot')&&c['off'+loc.id.slice(4)]==='yes'
 const active=()=>selection||locations.find(loc=>beside(here,loc)&&!closed(loc))
 function prompt(){
  const loc=active(),near=loc&&beside(here,loc)
  heading.textContent=loc?.label||'Choose a place to explore'
  stage.textContent=loc?(loc.id.startsWith('plot')?constructionStates[loc.stage]:near?'You’re at the entrance.':'Walk to the entrance.'):''
  enter.disabled=!loc||!near||closed(loc)
  enter.textContent=loc?.id.startsWith('plot')?'Open present · E':'Enter · E'
  selectedNear=!!near
  renderer?.select(loc)
  const spot=near?loc.id:''
  if(spot!==nearest){nearest=spot;onSound('spot:'+spot)}
  canvas.dataset.tile=String(here)
  canvas.dataset.selection=loc?.id||''
 }
 function choose(loc,fast=false){
  selection=loc
  if(fast){
   path=[];fraction=0;here=loc.entry;s.villageTile=String(here);save();dirty=true
  }else{
   path=grid.route(here,loc.entry,blocked)||[]
   fraction=0
  }
  prompt()
 }
 function travel(tile){
  if(tile==null||blocked.has(tile))return
  selection=null
  path=grid.route(here,tile,blocked)||[];fraction=0
  prompt()
 }
 function walk(key){
  const [dx,dz]=direction[key]
  const dest=grid.at(grid.x(here)+dx,grid.z(here)+dz)
  if(path.length||dest===null||blocked.has(dest))return
  travel(dest)
 }
 function interact(){
  const loc=active()
  if(!loc||!selectedNear||closed(loc))return
  s.villageTile=String(here);save()
  onSound(loc.id==='shop'?'bell':'page')
  visit(loc.action)
 }
 const requested=locations.find(p=>p.id==='plot'+focused)
 if(requested){plan.focusId=requested.id;choose(requested,true)}
 else prompt()
 canvas.addEventListener('click',event=>{
  if(!renderer){shell.querySelector('.world-map').open=true;return}
  const hit=renderer.pick(event)
  if(hit.location)choose(hit.location)
  else travel(hit.tile)
  canvas.focus({preventScroll:true})
 })
 canvas.addEventListener('keydown',e=>{
  const key=e.key.toLowerCase()
  if(direction[key]){e.preventDefault();walk(key)}
  else if(key==='e'||key==='enter'){e.preventDefault();interact()}
  else if(key==='+'||key==='-'){e.preventDefault();renderer?.zoom(key==='+'?1:-1);dirty=true}
 })
 shell.addEventListener('click',e=>{
  const control=e.target.closest('button')
  if(!control)return
  const loc=locations.find(p=>p.id===control.dataset.travel)
  if(loc){choose(loc,true);return}
  const world=control.dataset.world
  if(world==='enter')interact()
  else if(world==='in'||world==='out'){renderer?.zoom(world==='in'?1:-1);dirty=true}
  else if(world==='overview'){control.setAttribute('aria-pressed',String(renderer?.overview()||false));dirty=true}
  else if(direction[world])walk(world)
 })
 function loop(now){
  if(dead)return
  frame=requestAnimationFrame(loop)
  const elapsed=Math.min(last?now-last:0,85)
  last=now
  if(!renderer)return
  let to=path[0]
  if(to!==undefined){
   fraction+=elapsed/(still()?75:175)
   const dx=grid.x(to)-grid.x(here),dz=grid.z(to)-grid.z(here)
   directionAngle=Math.atan2(dx,dz)
   if(fraction>=1){
    here=path.shift();fraction=0
    s.villageTile=String(here)
    if(!path.length)save()
    prompt()
    onSound('step')
    to=path[0]
   }
   dirty=true
  }
  if(now<framingUntil)dirty=true
  const x=grid.x(here)+(to===undefined?0:(grid.x(to)-grid.x(here))*fraction)
  const z=grid.z(here)+(to===undefined?0:(grid.z(to)-grid.z(here))*fraction)
  if((dirty||!still())&&renderer.frame(now,x,z,directionAngle,to!==undefined,still())&&!path.length)dirty=false
 }
 import('./village-render.mjs').then(module=>{
  if(dead)return
  renderer=module.createVillage(canvas,plan,s,()=>{
   canvas.dataset.ready='yes';load.hidden=true;prompt()
  })
  if(requested&&!still())framingUntil=performance.now()+400
  frame=requestAnimationFrame(loop)
 }).catch(()=>{
  if(dead)return
  canvas.hidden=true
  load.textContent='3D is unavailable. Use the map below to visit any open location.'
  shell.querySelector('.world-map').open=true
 })
 return ()=>{dead=true;cancelAnimationFrame(frame);renderer?.dispose()}
}
