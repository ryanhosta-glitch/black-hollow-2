import {button,esc,join} from './ui.mjs'

const base=new URL('./assets/audio/christmas/',import.meta.url)
const defaults={master:45,musicVolume:58,ambientVolume:35,interfaceVolume:48}
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value))
export function audioPreferences(s){
 const settings=Object.fromEntries(Object.entries(defaults).map(([k,v])=>{
  const n=Number(s[k])
  return [k,s[k]!==undefined&&Number.isFinite(n)?clamp(n,0,100)/100:v/100]
 }))
 return {...settings,enabled:s.audioEnabled==='yes',muted:s.audioMuted==='yes',
  paused:s.audioPaused==='yes',quiet:s.quietMath!=='no',evening:s.eveningMusic==='yes'}
}
export function audioSettings(s,title='',available=false){
 const p=audioPreferences(s)
 const levels={master:'Master volume',musicVolume:'Music',ambientVolume:'Environment',interfaceVolume:'Interface'}
 return `<section class="sound-settings">
  <h2>Christmas sound</h2><p aria-live="polite">Now playing: <strong id="track-title">${esc(title||'Nothing playing')}</strong></p>
  <div class="actions">${button('audio-enable',available?'Sound is available':'Enable sound',available?'disabled':'')}
  ${button('audio-mute',p.muted?'Unmute all':'Mute all')}${button('audio-pause',p.paused?'Resume music':'Pause music')}
  ${button('audio-prev','Previous track')}${button('audio-next','Next track')}</div>
  <div class="grid">${join(Object.entries(levels),([key,label])=>`<label>${label}
   <input type="range" min="0" max="100" step="1" data-key="${key}" value="${Math.round(p[key]*100)}"></label>`)}</div>
  <div class="actions">${button('audio-quiet',p.quiet?'Quiet math: on':'Quiet math: off','aria-pressed="'+p.quiet+'"')}
  ${button('audio-evening',p.evening?'Evening playlist':'Daytime playlist','aria-pressed="'+p.evening+'"')}</div>
  </section>`
}
export function audioLocation(page){
 if(page==='village'||page==='yard'||page==='collection')return 'village'
 if(page==='catalog'||page==='bank')return 'shop'
 if(page==='house'||page==='workshop')return 'parlor'
 if(page==='finale')return 'finale'
 if(page==='checkpoint'||page==='reward')return 'celebration'
 return null
}
export function shuffleTracks(tracks,last,random=Math.random){
 const bag=[...tracks]
 for(let i=bag.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]
 }
 if(bag.length>1&&bag[0].id===last)[bag[0],bag[1]]=[bag[1],bag[0]]
 return bag
}

export function createHollyAudio(onTitle){
 let s={},manifest,request,enabled=false,zone='parlor',isMath=false,choice='',queue=[],history=[],cursor=-1
 let playing=null,pending=null,old=null,ambient=null,ambientId='',fade=0,serial=0,lastStep=0,duck=1
 const voices=new Map()
 let title=''
 const prefs=()=>audioPreferences(s)
 const ready=()=>enabled&&prefs().enabled&&!prefs().muted
 const musicVolume=track=>{
  const p=prefs()
  return p.muted?0:p.master*p.musicVolume*(track?.volume||.58)*(isMath&&p.quiet?.36:1)*duck
 }
 function volumes(){
  const p=prefs()
  if(playing)playing.el.volume=musicVolume(playing.track)*(playing.mix??1)
  if(old)old.el.volume=musicVolume(old.track)*(old.mix??1)
  if(ambient)ambient.volume=p.muted?0:p.master*p.ambientVolume*.45
 }
 function halt(song){if(song){song.el.pause();song.el.removeAttribute('src');song.el.load()}}
 function announce(track){
  title=track?.title||'';onTitle(title)
 }
 function asset(path){return new URL(path,base).href}
 function musicPool(){
  if(!manifest)return []
  const p=prefs()
  const local=manifest.tracks.filter(song=>song.locations.includes(p.evening&&zone==='village'?'evening':zone))
  return local.length?local:manifest.tracks
 }
 function nextTrack(){
  if(cursor<history.length-1)return history[++cursor]
  if(choice&&!queue.length){
   const one=manifest.tracks.find(t=>t.id===choice)
   choice=''
   if(one&&one.id!==playing?.track.id){history.push(one);cursor=history.length-1;return one}
  }
  if(!queue.length)queue=shuffleTracks(musicPool(),playing?.track.id)
  let next=queue.shift()
  if(next?.id===playing?.track.id&&queue.length)next=queue.shift()
  if(next){history.push(next);cursor=history.length-1}
  return next
 }
 async function play(track){
  if(!track||!ready()||prefs().paused)return
  if(playing?.track.id===track.id&&!playing.el.ended){playing.el.play().catch(()=>{});return}
  const id=++serial
  pending=track
  const el=new Audio(asset(track.audio))
  el.preload='auto';el.volume=0
  el.onended=()=>{if(playing?.el===el)play(nextTrack())}
  el.ontimeupdate=()=>{
   if(playing?.el===el&&!fade&&!pending&&Number.isFinite(el.duration)&&el.duration-el.currentTime<3.2&&el.currentTime>5)play(nextTrack())
  }
  try{await el.play()}catch{if(id===serial)pending=null;halt({el});return}
  if(id!==serial){halt({el});return}
  pending=null
  if(!ready()||prefs().paused){halt({el});return}
  cancelAnimationFrame(fade);fade=0;halt(old)
  old=playing;playing={el,track,mix:0}
  announce(track)
  const start=performance.now()
  const animate=t=>{
   if(id!==serial)return
   const f=clamp((t-start)/2900,0,1)
   playing.mix=Math.sin(f*Math.PI/2)
   if(old)old.mix=Math.cos(f*Math.PI/2)
   volumes()
   if(f<1)fade=requestAnimationFrame(animate)
   else{fade=0;halt(old);old=null}
  }
  fade=requestAnimationFrame(animate)
 }
 function bed(id){
  if(id===ambientId&&ambient&&!ambient.paused)return
  halt(ambient?{el:ambient}:null);ambient=null;ambientId=id
  if(!ready()||!manifest||!id)return
  const file=manifest.sounds.find(x=>x.id===id)
  if(!file)return
  ambient=new Audio(asset(file.file));ambient.loop=true
  volumes();ambient.play().catch(()=>{})
 }
 function sync(){
  volumes()
  if(!ready()){
   playing?.el.pause();old?.el.pause();ambient?.pause()
   for(const el of voices.values())el.pause()
   return
  }
  if(prefs().paused){playing?.el.pause();old?.el.pause()}
  else if(playing)playing.el.play().catch(()=>{})
  else if(manifest&&!pending)play(nextTrack())
  bed(zone==='parlor'?'hearth':zone==='village'?'wind':'')
 }
 function effect(id){
  if(!ready()||!manifest)return
  const file=manifest.sounds.find(x=>x.id===id)
  if(!file)return
  if(id==='step'){
   if(performance.now()-lastStep<160)return
   lastStep=performance.now()
  }
  const el=voices.get(id)||new Audio(asset(file.file))
  voices.set(id,el)
  el.currentTime=0
  const p=prefs()
  el.volume=p.master*(id==='step'||['bird','hen','goose'].includes(id)?p.ambientVolume:p.interfaceVolume)*.45
  el.play().catch(()=>{})
 }
 return {
  get available(){return enabled},
  get title(){return title},
  setWork(work){
   if(s!==work){
    serial++;cancelAnimationFrame(fade);fade=0;halt(playing);halt(old);halt(ambient?{el:ambient}:null)
    pending=playing=old=ambient=null;ambientId='';history=[];cursor=-1;queue=[];choice='';announce(null);voices.clear()
   }
   s=work;sync()
  },
  async enable(){
   enabled=true
   if(!request)request=fetch(asset('manifest.json')).then(r=>{if(!r.ok)throw Error();return r.json()})
   try{manifest=await request;sync()}catch{request=null;enabled=false}
  },
  update:sync,
  enter(page,math=false){
   isMath=math
   const next=audioLocation(page)
   if(next&&next!==zone){
    zone=next;queue=[];history=history.slice(0,cursor+1)
    if(zone==='finale')choice='wish'
    if(zone==='celebration')choice='march'
    if(ready()&&!prefs().paused&&manifest)play(nextTrack())
   }
   sync()
  },
  next(){
   if(!ready()||!manifest)return
   play(nextTrack())
  },
  previous(){
   if(!ready()||!manifest||cursor<1)return
   play(history[--cursor])
  },
  evening(){
   queue=[];history=history.slice(0,cursor+1)
   if(ready()&&manifest)play(nextTrack())
  },
  spot(id){
   if(zone!=='village')return
   bed(id==='plot7'?'water':'wind')
   if(id==='plot6')effect('goose')
   else if(id==='plot3')effect('hen')
   else if(id==='plot1'||id==='plot2')effect('bird')
  },
  effect,
  celebrate(kind='complete'){
   effect(kind)
   if(!playing||!ready())return
   duck=.62;volumes()
   window.setTimeout(()=>{duck=1;volumes()},1150)
  }
 }
}
