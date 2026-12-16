import {disconnect,queueMarket,openExchange,exchangePage,watchGazette} from './exchange-panel.mjs'
import {startTown,ask,villageState} from './village.mjs'
import {bookViews,useBook} from './shop.mjs'
import {freeze} from './catalog.mjs'
import {filterCatalog} from './catalogview.mjs'
import {account,trade,finance,terms} from './bank.mjs'
import {bankPage,preview,wallet,offerBank} from './bankview.mjs'
import {fixed} from './engine.mjs'
import {prepare,receipt} from './course.mjs'
import {banner,planView,lesson,checkpoint,audit} from './classview.mjs'
import {estateHTML,startEstate} from './estate.mjs'
import {yard} from './yard.mjs'
import {commission,days,reflections} from './content.mjs'
import {art} from './art.mjs'
import {spec,sampleOffer,alternatives,quote,money,sum,read,validURL} from './engine.mjs'
import {status,check,matches} from './questions.mjs'
import {overview,fields,keyFor,encode,decode,config} from './model.mjs'
import {button as btn,field,esc,join,table,download,invoice,breakdown,review} from './ui.mjs'
const main=document.querySelector('main'),header=document.querySelector('header')
let c,s={},page='porch',n=1,stage=0,o,msg='',motion=!matchMedia('(prefers-reduced-motion: reduce)').matches,audio,timer
const go=(p,label,attrs)=>btn('go:'+p,label,attrs)
const input=(...args)=>field(s,...args)
const disabled=d=>c['off'+d.n]==='yes'
const tabs=['A–C · Brief','D · Research','E · Mathematics','F · Decision','G · Invoice','H–I · Review']
const note='Device only · Use a private agent code, not your name. Anyone with the code in this browser profile can open the work. Export before changing devices or clearing browser data.'
try{
 const r=await fetch('./classroom.json',{cache:'no-store'})
 if(!r.ok)throw Error()
 c=config(await r.json())
}catch{main.textContent='Classroom settings could not be loaded. Check classroom.json and reload.'}
function save(){
 if(!s.alias)return
 try{
 const data=encode(s),key=keyFor(s.alias)
 decode(data)
 localStorage.setItem(key,data)
 queueMarket(s,()=>overview(s,c),c)
 msg='Saved on this browser · '+new Date().toLocaleTimeString()
 }catch{msg='Not saved · export now'}
 const el=document.querySelector('#saved')
 if(el)el.textContent=msg
}
// The v1 envelope stays readable. Keep the first pre-village snapshot unchanged.
const recoveryKey=alias=>keyFor(alias)+':before-village'
function backup(alias,data){
 if(!data)return
 const k=recoveryKey(alias)
 if(!localStorage.getItem(k))localStorage.setItem(k,data)
}
function openWork(alias){
 if(!/^[-a-z0-9_]{3,32}$/i.test(alias))return notice('Enter 3–32 letters, numbers, underscores or dashes.')
 let data
 try{data=localStorage.getItem(keyFor(alias))}catch{return notice('Storage unavailable. Enable browser storage or import a file.')}
 try{s=data?decode(data):c.bookPath==='Legacy'?{alias}:{alias,edition:freeze(c)}
 if(keyFor(alias)!==keyFor(s.alias))throw Error()
 }catch{return notice('Unreadable save. Use another code or restore an exported file. The original was left untouched.')}
 if(data&&!s.villageVersion){
  try{backup(alias,data)}catch{s={};return notice('Unable to create a recovery copy. Your saved work is untouched. Free browser storage and try again.')}
 }
 s.villageVersion='1'
 if(s.edition){
  s.entered='yes'
  if(JSON.parse(s.edition).settings.bookPath!=='Full'){
   s.opt1tree||='TR01';s.opt1lumber||='CN02'
  }
 }
 save();navigate(s.entered?'house':'welcome')
}
function notice(x){
 const alert=document.querySelector('#notice')
 alert.textContent=x
 if(alert.getBoundingClientRect().top<header.offsetHeight)alert.scrollIntoView({block:'center'})
}
function navigate(p){
 page=p;render();main.focus({preventScroll:true});scrollTo(0,0)
}
function porch(){
 return `<section class="snowgate"><h1>The Twelve Days of Christmas</h1>
 ${c.closed==="yes"?"":btn("door","✦",'class="knocker" aria-label="Knock on the door to enter your code"')}
 <div class="doorcard"><b>Department of Christmas Procurement</b>
 ${c.closed==='yes'?'<p>The house is closed by your teacher.</p>':`<form id="agent"><label>Choose a private code or reuse yours<input id="code" required maxlength="32" autocomplete="off" placeholder="3–32 letters or numbers"></label><button>Enter Holly House →</button></form>
 <small>Keep your code. Your work stays in this browser.</small><details><summary>Open a saved file</summary>${importer()}</details>`}</div></section>`
}
function importer(){return '<label>Restore student JSON<input type="file" id="import" accept=".json"></label>'}
function dashboard(){
 const last=o.modules[+s.last-1],resume=last&&!last.done&&!disabled(last)?last:o.modules.find(m=>!m.done&&!disabled(m))
 const count=o.attempted.length
 const metrics=[['Complete',Math.round(o.complete/12*100)+'%'],['Correct now',o.correct+' / '+o.questions.length],['First try',count?Math.round(o.first/count*100)+'%':'—'],['Quotes · researched',o.entries+' · '+o.researched],['Approved by agent',money(sum(o.modules.filter(m=>m.done),'total'))],['Projected total',money(o.stats.total)],['Animals',o.stats.animals],['Paid hours',o.stats.hours],['Food · lb',o.stats.food],['Water · gal',o.stats.water]]
 return `${banner(o,s,wallet(o,s,c))}${estateHTML(o,c,s)}<div class="eyebrow">The purchasing desk &nbsp; / &nbsp; Agent ${esc(s.alias)}</div>
 <h1>Extended investigations</h1><p>Optional practice · These longer cases have their own progress and report. Use <b>Class mission</b> above for your class assignment.</p><div class="actions">${resume?btn('resume:'+resume.n,'Resume extended case'):''}${go('calendar','Delivery calendar')}${go('ledger','View expenses')}${go('report',o.complete===12?'Final report':'Extended report · '+o.complete+'/12',o.complete===12?'':'disabled')}${go('welcome','Read commission')}</div>
 <div class="metrics">${join(metrics,([label,v])=>'<div><b>'+v+'</b>'+label+'</div>')}</div>
 <p>Projections count valid entries, using offer A until you choose. Correct answers include retries. First try counts attempted problems only.</p>
 <div class="doors">${join(o.modules,m=>btn('day:'+m.n,`<span class="seal">${m.n}</span><strong>${m.title}</strong><small>${disabled(m)?'Closed by teacher':m.state} · ${money(m.total)}</small>`,disabled(m)?'disabled':''))}</div>
 <h2>Honours</h2>${o.badges.length?o.badges.map(b=>'✦ '+b).join(' &nbsp; '):'Finish a case to earn your first honour.'}`
}
function assumptions(){
 return `<details><summary>How this classroom model works</summary><p>Day n sends n gifts on each day from n to 12. Each gift animal gets ${c.care||7} days of supplies reserved at delivery, even after Christmas. Care means one animal-day. Daily means one shared system from first use through the last care day. Delivery means once per appearance of that verse. Once covers the entire group. Gift means per animal, object or paid engagement. Workers can return.</p>
 <p>Pool leftovers within each item only. Buy enough whole packages for cumulative demand. Shipping is charged once per line on first purchase. Apply discounts before tax, rounding each to cents, halves up. No tax on shipping. Goods ${esc(c.goods||0)}%, services including wages and transport ${esc(c.service||0)}%, other (rentals, maintenance and water) ${esc(c.other||0)}%. All amounts in US dollars.</p>
 <p>Dimensions, rates, feed, capacity and water are simplified practice assumptions, never real care or engineering instructions. The teacher reviews evidence and suitability separately from arithmetic.</p></details>`
}
function brief(m){
 return `<h2>A · The request</h2><p>Arrange ${m.n} × ${m.title} on each of ${13-m.n} delivery days. ${m.n>=8?'Hire professionals and budget all paid time.':'What else must accompany the gift?'}</p>
 <h2>B · Background</h2><p>${m.background}</p><p>${esc(c['brief'+n])}</p>
 <h2>C · Minimum order specifications</h2>${table(['Required item','Amount','Frequency'],m.items.map(i=>{const x=spec(i,c);return [x.name,x.qty+' '+x.unit,x.basis]}))}
 <p>Find a second suitable offer for ${esc(spec(m.focus,c).name)}. ${alternative(m)}</p>`
}
function alternative(m){
 return ({6:'Compare the shared shelter to 42 individual shelters in your reasoning.',8:'For B, quote a machine purchase once for all visits.',11:'For B, quote a one-time purchase of eleven instruments as one set.'})[m.n]||'Check quality, capacity and the full delivered cost.'
}
function entry(m,i,alt=false){
 const x=spec(i,c),sample=sampleOffer(m,i,c,alt),id=i.id+(alt?'B':''),r=quote(m,i,s,c,alt)
 return `<details id="${id}"><summary>${r?'✓':'○'} ${i===m.focus?(alt?'B':'A')+' · ':''}${esc(x.name)} · ${x.qty} ${x.unit} / ${alt?esc(s[id+'basis']||x.basis):x.basis}</summary>
 <p>Simulated classroom quote · ${esc(sample.price)} USD for ${esc(sample.pack)} ${x.unit} · ${esc(sample.product)}. ${btn('sample:'+id,'Use simulated quote')}</p>
 <div class="grid">${input(id+'source','Evidence type',['Research','Teacher','Simulation'])}
 ${join([['vendor','Vendor'],['product','Product name'],['price','Package price · USD'],['pack','Package size · '+x.unit],['ship','Shipping · USD (default 0)'],['discount','Discount % (default 0)'],['url','Product URL · HTTPS'],['date','Date researched'],['dimensions','Dimensions / mass'],['notes','Evidence notes']],([k,label])=>input(id+k,label,k==='notes'?'long':null,k==='date'?'type="date"':''))}
 ${alt&&alternatives(m).length>1?input(id+'basis','Cost basis · blank uses A',alternatives(m)):''}</div>
 <p id="valid${id}">${r?'Valid entry':'Complete source, vendor, product, price, size and date.'}</p></details>`
}
function research(m){
 const links=(c['links'+n]||'').split(/\s+/).filter(validURL)
 return `<h2>D · Research desk</h2>${c['evidence'+n]==='yes'?'<p><b>Document at least one real price for this case. Select Research and cite a verified listing or a printed price sheet in your notes.</b></p>':''}<p>Research only. Never contact sellers, order, or hire. Use teacher-approved listings or printed materials. Record a URL or evidence notes for researched prices. Use decimals for prices (two places maximum) and sizes (up to five). Use whole packages for countable items. Include transport, even if the quote is zero.</p>
 ${join(links,u=>`<p><a target="_blank" rel="noopener noreferrer" href="${esc(u)}">${esc(u)} ↗</a></p>`)||'<p>No online sources approved here. Ask for your classroom price sheet or use simulations.</p>'}
 <p>${alternative(m)} Use offer B only if it covers the same need. For a different frequency, quote a complete set per listed amount.</p>
 ${btn('samples','Fill untouched items with simulated quotes')}<p id="count"></p>
 ${join(m.items,i=>entry(m,i)+(i===m.focus?entry(m,i,true):''))}`
}
function math(m){
 if(!m.qs.length)return '<h2>Complete all research entries including B before solving.</h2>'+btn('step:1','Return to research')
 return `<h2>E · Mathematics · ${m.correct} / ${m.qs.length}</h2><p>Use equivalent fractions, mixed numbers like 2 1/2, or decimals. Currency symbols, commas and shown units are optional. Give percentages in points (25 for 25%). Round only where requested, halves up. Check each answer.</p>
 ${table(['Offer','Package','Demand basis','Discount','Tax','Shipping'],[m.a,m.b].map((r,j)=>[j?'B':'A',money(r.p)+' / '+r.pack+' '+r.unit,r.qty+' / '+r.basis,(r.discount||0)+'%',r.rate/100+'%',money(r.freight)]))}
 ${btn('challenge',s.challenge?'Restore classroom hints':'Challenge · hide hints')}
 ${join(m.qs,(q,j)=>{
 const k=q.id,state=status(s,q),tries=state==='Try again'?+s[k+'tries']:0
 const help=tries&&c.hints!=='no'&&c.difficulty!=='Challenge'&&!s.challenge
 return `<article id="${k}"><b>${j+1} · ${q.difficulty} · ${q.skill}</b><h3>${esc(q.prompt)}</h3>
 <div class="actions">${input(k,(q.unit||'Answer')+(q.unit==='USD'?' · nearest cent':q.options?'':q.places?' · up to '+q.places+' decimal places':' · whole number'),q.options)}${btn('check:'+k,'Check')}</div>
 <p role="status">${state} · ${esc(s[k+'attempts']||0)} attempts</p>
 ${help?'<p>'+q.hints.slice(0,tries).join(' ')+'</p>':''}
 ${help&&tries>=3||state==='Correct'?'<details><summary>Worked calculation</summary>'+esc(q.formula)+' = '+esc(q.expected)+' '+q.unit+'</details>':''}</article>`
 })}`
}
function decision(m){
 if(!m.a||!m.b)return 'Complete offers A and B first.'
 return `<h2>F · Choose a responsible plan</h2>${table(['Offer','Product','Basis','Need','Packages','Unused','Delivered'],[m.a,m.b].map((r,j)=>[j?'B':'A',r.product,r.basis,r.need,r.packages,r.unused,money(r.total)]))}
 <p>${alternative(m)} Check that both offers meet the specification. Teacher review is required for changes in capacity.</p>
 ${input('pick'+n,'Select offer',['A','B'])}${input('reason'+n,'Why is this plan suitable? Compare price and quality or welfare. Write at least 20 characters.','long')}`
}
function modulePage(m){
 if(stage===1&&s.fromLesson===String(n)){
  const back=btn('lesson:'+n,'Return to Day '+n+' →')
  return `<div class="eyebrow">Class mission · Day ${n}</div><h1>${m.title}</h1>
  ${back}<p>Open an item below to change its quote. For real prices, replace the simulated vendor, product, price and size. Record your source. A check mark means the fields are complete.</p>
  ${research(m)}${back}`
 }
 return `<div class="eyebrow">Optional extended investigation ${n} / 12 · ${m.state}</div><h1>${m.title}</h1>
 <nav>${join(tabs,(t,j)=>btn('step:'+j,t,j===stage?'aria-current="step"':''))}</nav>${assumptions()}
 ${[brief,research,math,decision,x=>'<h2>G · '+(x.correct===x.qs.length&&x.qs.length?'Invoice':'Draft invoice')+'</h2>'+invoice(x.rows),x=>`<h2>H · Reflection</h2>${input('reflect'+n,'Explain a calculation and one hidden cost. Write at least 20 characters.','long')}
 <h2>I · File the case</h2><p id="requirements"></p>${btn('complete','Complete investigation')}`][stage](m)}
 <div class="actions">${stage?btn('step:'+(stage-1),'← Back'):''}${stage<5?btn('step:'+(stage+1),'Next · '+tabs[stage+1]+' →'):go('house','House')}</div>`
}
function calendar(){
 const cell=q=>input(q.id,q.label||'')+(s.calChecked?'<span class="calfeedback">'+(matches(q,s[q.id])?' ✓':' Review')+'</span>':'')
 return `<h1>Delivery calendar</h1><p>Each morning repeats all earlier verses and adds a new group. Build triangular numbers by adding today's day number to yesterday's gift count. Add today's gifts to the running count. Count a bird and its pear tree as one traditional gift, but track the tree separately.</p>
 ${assumptions()}<div class="doors">${join(o.schedule,(r,i)=>`<article><h3>Day ${r.n} · +${money(r.cost)}</h3>
 <details><summary>Open manifest</summary>${join(days.slice(0,r.n),d=>'<p>'+d.n+' × '+d.title+'</p>')}Running cost ${money(r.total)}</details>
 ${input('calunits'+r.n,'Gift units today')}${input('calgifts'+r.n,'Cumulative units')}
 <span class="calfeedback">${s.calChecked?o.quiz.slice(i*2,i*2+2).map(q=>matches(q,s[q.id])?'✓ Correct':'Review').join(' · '):''}</span></article>`)}</div>
 <h2>Audit your current ledger</h2><p>Use the selected plans so far. Count professional gift engagements for the full song, not individual people or supervisors. Use pounds, gallons, paid hours and dollars. Infrastructure combines housing and construction. Consumables combine food, water, supplies and maintenance.</p>
 <div class="grid">${join(o.quiz.slice(24),cell)}</div>${btn('cal','Check calendar')} ${go('ledger','Inspect totals')} ${o.calendarDone?'<span class="calfeedback">Verified · 364 traditional gift units!</span>':''}`
}
function report(){
 if(o.complete!==12)return dashboard()
 return `<h1>Christmas Procurement Report</h1><p>Agent ${esc(s.alias)} · Completed ${esc(s.completed||"Date unavailable")} · ${o.correct} correct · ${o.first} on the first attempt</p>
 ${!o.calendarDone?'<p>Delivery calculations still need review.</p>'+go('calendar','Verify calendar'):''}
 ${btn('print','Print / Save PDF')}
 ${breakdown(o)}${assumptions()}<h2>Twelve-day schedule</h2>
 ${table(['Day','Gifts','Running gifts','Added cost','Cumulative'],o.schedule.map(r=>[r.n,r.units,r.gifts,money(r.cost),money(r.total)]))}
 <p>140 professional gift engagements. Repeat workers may attend several times.</p>
 <h2>Mathematical skills</h2>${table(['Skill','Correct','First try'],[...new Set(o.questions.map(q=>q.skill))].map(k=>{let qs=o.questions.filter(q=>q.skill===k);return [k,qs.length,qs.filter(q=>s[q.id+'first']==='yes').length]}))}
 ${review(o,s)}<h2>Final reflections</h2>${join(reflections,(t,i)=>input('final'+i,t,'long')+'<div class="paper"><b>'+esc(t)+'</b><p>'+esc(s['final'+i])+'</p></div>')}${btn('print','Print / Save PDF')}`
}
let leaveEstate
function playNotes(){
 if(s.soundOff==='yes'||!window.AudioContext||(!s.edition&&!timer))return
 const fx=audio||new AudioContext()
 if(!audio)setTimeout(()=>fx.close(),1800)
 for(const [i,f] of [523,659,784,659,880,784].entries()){
  const osc=fx.createOscillator(),gain=fx.createGain(),t=fx.currentTime+i*.18
  osc.frequency.value=f;osc.connect(gain).connect(fx.destination)
  gain.gain.setValueAtTime(.035,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.4)
  osc.start(t);osc.stop(t+.42)
 }
}
let stopNews
function render(){
 stopNews?.()
 leaveEstate?.();leaveEstate=null
 main.classList.toggle('living',page==='house')
 document.body.classList.toggle('still',!motion)
 header.innerHTML='<a href="../../casa_game.html">← Black Hollow</a>'+(s.alias?go('house','Christmas house')+go('course','Class mission')+go('bank','Bank')+go('yard','Front yard')+go('calendar','Calendar')+go('ledger','Ledger')+go('files','Agent · '+esc(s.alias))+btn('save','Save')+'<small id="saved" role="status">'+esc(msg)+'</small>':'')+btn('motion',motion?'Pause motion':'Enable motion')+btn('music',timer?'Mute music':'Play music')
 if(s.edition){
  const controls=[...header.children]
  header.innerHTML=go('house','Holly House')+go('town','Village')+btn('ask','Ask Mr. Ledger')+'<small id="saved" role="status">'+esc(msg)+'</small><details class="drawer"><summary>Tools</summary><nav>'+go('play','Explore in 3D')+go('trophies','Trophy room')+btn('sounds',s.soundOff==='yes'?'Enable effects':'Mute effects')+go('catalog','Price book')+go('supplies','Supply shelf')+go('reference','Care guide')+go('audit','Final bill')+controls.filter(x=>!['go:house','go:course'].includes(x.dataset.action)&&x.id!=='saved').map(x=>x.outerHTML).join('')+'</nav></details>'
 }
 main.classList.toggle('scene',page==='porch'||!!s.edition&&['house','course'].includes(page))
 if(s.alias)o=overview(s,c)
 if(s.alias)header.insertAdjacentHTML('beforeend',go('exchange','📈 Exchange'))
 const views={exchange:exchangePage,bank:()=>bankPage(o,s,c),course:()=>planView(o,s,c),lesson:()=>lesson(o.modules[n-1],s,c,o),checkpoint:()=>checkpoint(o,n)+offerBank(o,s,c),audit:()=>audit(o,s,c),yard:()=>yard(o,s),porch,house:dashboard,welcome:()=>'<div class="banner">'+art(true)+'</div><h1>A Christmas Commission</h1><div class="letter">'+esc(commission)+'</div>'+'<p><b>Your first move</b> · Enter Holly House and choose Start · Day 1. You can explore or play the bank game later.</p>'+btn('enter','Accept the commission →'),day:()=>modulePage(o.modules[n-1]),calendar,ledger:()=>'<h1>Financial ledger</h1>'+assumptions()+breakdown(o),report,
 files:()=>'<h1>Agent '+esc(s.alias)+'</h1><p>'+note+'</p>'+btn('export','Export my work')+(localStorage.getItem(recoveryKey(s.alias))?btn('recovery','Download recovery copy'):'')+importer()+btn('exit','Close agent file')+btn('delete','Delete local file')}
 if(s.edition)Object.assign(views,bookViews(o,s,c,n))
 else if(s.alias){
  header.insertAdjacentHTML('beforeend',go('town','Village')+btn('ask','Ask Mr. Ledger'))
  if(['town','trophies','festival'].includes(page)||page.startsWith('store')){
   const village=bookViews(villageState(o,s,c),s,c,n)
   views[page]=village[page]
  }
 }
 main.innerHTML='<p role="alert" id="notice"></p>'+views[page]()+((['day','calendar','lesson','audit','shop'].includes(page))?'<aside><details><summary>Scratchpad & tools</summary>'+input('scratch','Private working notes','long')+(c.calculator==='no'?'':'<div class="actions"><label>Number<input id="left"></label><label>Operation<select id="op"><option>+</option><option>−</option><option>×</option><option>÷</option></select></label><label>Number<input id="right"></label>'+btn('calc','=')+'<output id="result"></output></div>')+'</details></aside>':'')
 if(page==='festival')main.classList.add('celebrating')
 else main.classList.remove('celebrating')
 if(page==='exchange')leaveEstate=openExchange(o,s,c,save)
 if(page!=='exchange')stopNews=watchGazette(s)
 if(page==='town')leaveEstate=startTown(villageState(o,s,c),s,c,save,navigate,playNotes)
 if(page===(s.edition?'play':'house'))leaveEstate=startEstate(s,o,save,(day,step)=>{
  if(s.edition){
   if(step===1)return navigate('catalog')
   n=Math.min(day,o.complete+1);return navigate('shop')
  }
  delete s.fromLesson;n=day;stage=step;s.last=String(day);s['stage'+day]=String(step);s['visit'+day]='yes'
  save();navigate('day')
 },playNotes)
 if(page==='day'&&(stage===1||stage===5))update()
 const active=['lesson','audit','checkpoint'].includes(page)?'course':page
 header.querySelector('[data-action="go:'+active+'"]')?.setAttribute('aria-current','page')
}
function update(){
 const m=overview(s,c).modules[n-1]
 if(stage===1){
 document.querySelector('#count').textContent=m.quotes.length+' of '+(days[n-1].items.length+1)+' valid quotes'
 for(const i of [...days[n-1].items,days[n-1].focus]){
 for(const alt of i===days[n-1].focus?[true,false]:[false]){
 const id=i.id+(alt?'B':''),el=document.getElementById(id)
 const ok=quote(days[n-1],i,s,c,alt)
 el.querySelector('summary').textContent=(ok?'✓':'○')+el.querySelector('summary').textContent.slice(1)
 document.getElementById('valid'+id).textContent=ok?'Valid entry':'Check required fields, evidence, decimal prices, date, discount (0–100) and positive size. Countable packages require whole units.'
 }}
 }
 if(stage===5){
 const x=m
 document.querySelector('#requirements').textContent=x.ready?'Ready for review · check the invoice before completing.':'Still needed · '+[x.missingResearch?'one documented researched quote':'',!x.qs.length?'valid research A and B and every item':'',!x.qs.length||x.correct!==x.qs.length?'correct math':'',!s['pick'+n]?'chosen plan':'',!(s['reason'+n]?.trim().length>=20)?'decision explanation':'',!(s['reflect'+n]?.trim().length>=20)?'reflection':''].filter(Boolean).join(', ')
 document.querySelector('[data-action="complete"]').disabled=!x.ready
 }
}
main.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target.matches('.mathline input')&&main.querySelectorAll('.mathline input').length===1){
  e.preventDefault();main.querySelector('[data-action^="checkOrder:"]')?.click()
 }
})
main.onsubmit=e=>{e.preventDefault();if(e.target.id==='agent')openWork(document.querySelector('#code').value.trim())}
main.oninput=e=>{
 if(e.target.id==='catalogSearch'){filterCatalog(e.target);return}
 if(e.target.id==='amount'){
  document.querySelector('#quote').textContent=preview(e.target.value,terms(c).rate)
  return
 }
 const k=e.target.dataset.key
 if(!k)return
 s[k]=e.target.value
 if(s.edition&&e.target.closest('.mathline'))e.target.closest('.mathline').querySelector('[role=status]').textContent='Ready to check'
 if(page==='day'&&k!=='scratch'){
 delete s['done'+n];delete s.completed
 if(stage===1||stage===5)update()
 if(stage===2)e.target.closest('article').querySelector('[role=status]').textContent='Check edit'
 }
 if(['lesson','audit'].includes(page)&&e.target.closest('.answer')){
  e.target.closest('.answer').querySelector('[role=status]').textContent='Ready to check'
 }
 if(k.startsWith('cal')){
 delete s.calChecked
 document.querySelectorAll('.calfeedback').forEach(el=>el.hidden=true)
 }
 save()
}
main.onchange=async e=>{
 if(e.target.id!=='import'||!e.target.files.length)return
 try{
 const file=e.target.files[0]
 if(file.size>4000000)throw Error()
 const incoming=decode(await file.text())
 overview(incoming,c)
 if(localStorage.getItem(keyFor(incoming.alias))&&!confirm('Replace the saved file for '+incoming.alias+'?'))return
 backup(incoming.alias,localStorage.getItem(keyFor(incoming.alias)))
 if(!incoming.villageVersion){backup(incoming.alias,encode(incoming));incoming.villageVersion='1'}
 disconnect();s=incoming;save();navigate('house')
 }catch{notice('Invalid or unreadable student file. Check the version and browser storage.')}
}
function music(){
 if(timer){clearInterval(timer);timer=null;audio.close();return}
 audio=new AudioContext()
 let i=0
 timer=setInterval(()=>{
 const a=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 a.frequency.value=[392,493.88,587.33,783.99,659.25,587.33,440,493.88][i++%8]
 g.gain.setValueAtTime(.024,t);g.gain.exponentialRampToValueAtTime(.0001,t+.9)
 a.connect(g).connect(audio.destination);a.start();a.stop(t+1)
 },680)
}
document.onclick=e=>{
 const b=e.target.closest('[data-action]')
 if(!b)return
 const [action,arg]=b.dataset.action.split(':')
 const d=days[n-1]
 if(!s.edition&&['compare','spark','showGift'].includes(action)){
  return useBook(action,arg,{s,c,o:villageState(o,s,c),n,save,navigate,notice,render,playNotes})
 }
 if(s.alias&&['ask','closeHelp'].includes(action)){
  if(action==='closeHelp')return document.querySelector('#owlHelp').close()
  document.querySelector('#owlHelp')?.remove()
  main.insertAdjacentHTML('beforeend',ask(villageState(o,s,c),s,page==='shop'?o.modules[n-1]:null))
  const dialog=document.querySelector('#owlHelp')
  dialog.onclose=()=>dialog.remove()
  return dialog.showModal()
 }
 if(s.edition){
  if(action==='cart'){
   const m=o.next
   if(!m||disabled(m))return notice('This present is closed.')
   n=m.n;s.last=String(n)
   return useBook('pick',arg,{s,c,o,n,save,navigate,notice,render,playNotes})
  }
  if(action==='shop'||action==='lesson'){
   const target=o.modules[+arg-1]
   document.querySelector('#owlHelp')?.close()
   if(!target?.unlocked||disabled(target)&&!target.done)return notice('Finish the open gift first or ask your teacher.')
   n=+arg;s.last=arg;save();return navigate('shop')
  }
  if(action==='sounds'){s.soundOff=s.soundOff==='yes'?'no':'yes';save();b.textContent=s.soundOff==='yes'?'Enable effects':'Mute effects';return}
  if(useBook(action,arg,{s,c,o,n,save,navigate,notice,render,playNotes}))return
 }
 switch(action){
 case 'door':document.querySelector('#code')?.focus();return
 case 'music':music();b.textContent=timer?'Mute music':'Play music';return
 case 'motion':motion=!motion;document.body.classList.toggle('still',!motion);b.textContent=motion?'Pause motion':'Enable motion';return
 case 'enter':s.entered='yes';save();return navigate('house')
 case 'yardDay':
 case 'yardFocus':
 s[action]=arg;save();render()
 if(action==='yardFocus'){
 const detail=document.getElementById('delivery')
 detail.focus({preventScroll:true});detail.scrollIntoView({block:'start'})
 }else document.querySelector('[aria-current="date"]').focus({preventScroll:true})
 return
 case 'go':return navigate(arg)
 case 'trade':{
  const day=Number(arg.slice(0,-1))
  if(!trade(o,s,c,day,arg.slice(-1)))return notice('This event is unavailable. Check the day and your balance.')
  s.yardFocus=s.yardDay=String(day)
  save();return navigate('bank')
 }
 case 'borrow':case 'repay':case 'settle':{
  const a=account(o,s,c)
  const amount=action==='settle'?Math.min(a.debt,a.cash,100000000):fixed(document.querySelector('#amount').value)
  if(!finance(o,s,c,amount,action!=='borrow')){
   document.querySelector('#quote').textContent='Check the amount. Repayments cannot exceed your card balance or what you owe. Use positive dollars and cents.'
   return
  }
  save();navigate('bank')
  notice(action==='borrow'?'Loan received. '+preview(String(amount/100),a.rate):'Repaid '+money(amount)+'.')
  return
 }
 case 'newSeason':{
  const a=account(o,s,c)
  if(!a.finished||!confirm('Keep all bills, loans and earnings and open another season?'))return
  if((s.fairs||'').length>=31992)return notice('Festival archive full. Export your work before starting a new file.')
  s.fairs=(s.fairs||'')+s.market
  s.season=String((a.season+1)%10000000)
  delete s.market
  save();return navigate('bank')
 }
 case 'lesson':{
  n=Number(arg)
  if(disabled(days[n-1]))return
  prepare(days[n-1],s,c,fields)
  delete s.fromLesson;s.last=arg;save();return navigate('lesson')
 }
 case 'sources':
 s.fromLesson=String(n);stage=1;save();return navigate('day')
 case 'choose':
 if(s['pick'+n]!==arg){delete s['done'+n];delete s['signed'+n];delete s.completed}
 s['pick'+n]=arg;save();render();document.querySelector('[data-key="units'+n+'"]')?.focus();return
 case 'sign':{
  const m=overview(s,c).modules[n-1]
  if(!m.short.length||m.missingResearch)return
  for(const q of m.short)check(s,q)
  const wrong=m.short.find(q=>status(s,q)!=='Correct')
  if(wrong){
   save();render()
   const input=document.querySelector('[data-key="'+wrong.id+'"]')
   if(!s[wrong.id]?.trim())input.closest('.answer').querySelector('[role=status]').textContent='Enter an answer here before filing.'
   input.focus();return
  }
  s['signed'+n]='yes';s.yardFocus=s.yardDay=String(n)
  save();return navigate('checkpoint')
 }
 case 'submitCourse':{
  const course=overview(s,c).course
  if(!course.ready)return
  for(const q of course.checks)check(s,q)
  const result=overview(s,c)
  if(!result.course.passed){
   save();render()
   const wrong=course.checks.find(q=>status(s,q)!=='Correct')
   document.querySelector('[data-key="'+(wrong?.id||'takeaway')+'"]').focus()
   notice(wrong?'Check both totals.':'Please complete your explanation.')
   return
  }
  if(s.receipt&&!confirm('Replace your previous class report with this calculation?'))return
  receipt(result,s);save();return navigate('course')
 }
 case 'printClass':window.print();return
 case 'day':case 'resume':
 delete s.fromLesson;n=+arg;stage=action==='resume'?Math.max(0,tabs.findIndex((_,i)=>String(i)===s['stage'+n])):0
 s.last=arg;s['visit'+n]='yes';save();return navigate('day')
 case 'step':stage=+arg;s['stage'+n]=arg;save();return navigate('day')
 case 'save':return save()
 case 'recovery':return download('recovery.json',localStorage.getItem(recoveryKey(s.alias)))
 case 'export':return download('commission-'+s.alias+'.json',encode(s))
 case 'delete':if(!confirm('Permanently delete this agent file from this browser?'))return
 disconnect();localStorage.removeItem(recoveryKey(s.alias));localStorage.removeItem(keyFor(s.alias));s={};return navigate('porch')
 case 'exit':save();disconnect();s={};return navigate('porch')
 case 'sample':case 'samples':{
 const list=[]
 for(const i of d.items)for(const alt of i===d.focus?[false,true]:[false]){
 const id=i.id+(alt?'B':'')
 if(arg?id!==arg:fields.some(k=>s[id+k]))continue
 if(arg&&fields.some(k=>s[id+k])&&!confirm('Replace this quote with simulation data?'))return
 for(const k of fields)delete s[id+k]
 const data=sampleOffer(d,i,c,alt)
 for(const [k,v] of Object.entries(data))s[id+k]=v
 list.push(id)
 }
 if(list.length)delete s['done'+n]
 save();render()
 if(arg){document.getElementById(arg).open=true;document.getElementById(arg).querySelector('summary').focus()}
 return
 }
 case 'challenge':s.challenge=s.challenge?'':'yes';break
 case 'check':{
 const q=overview(s,c).modules[n-1].qs.find(q=>q.id===arg)
 check(s,q);save();render();document.querySelector('#'+arg+' [data-key]').focus({preventScroll:true});document.getElementById(arg).scrollIntoView({block:'center'});return
 }
 case 'complete':if(!overview(s,c).modules[n-1].ready)return
 s['done'+n]='yes';s.yardDay=s.yardFocus=String(n);if(overview(s,c).complete===12)s.completed=new Date().toLocaleDateString()
 save();navigate('yard')
 document.querySelector('.lawn [aria-pressed="true"]')?.scrollIntoView({block:'center'})
 return
 case 'cal':s.calChecked='yes';break
 case 'calc':{
 const num=id=>read(document.getElementById(id).value)
 const x=num('left'),y=num('right'),r=[x+y,x-y,x*y,x/y][document.querySelector('#op').selectedIndex]
 document.querySelector('#result').textContent=Number.isFinite(r)?Number(r.toPrecision(12)):'Check numbers';return
 }
 case 'print':window.print();return
 }
 save();render()
}
let folded=[]
window.onbeforeprint=()=>{
 if(page!=='report')return
 folded=[...document.querySelectorAll('details:not([open])')]
 folded.forEach(d=>d.open=true)
 document.querySelectorAll('.paper p').forEach((p,i)=>p.textContent=s['final'+i]||'')
}
window.onafterprint=()=>{folded.forEach(d=>d.open=false);folded=[]}
if(c){
 const alias=sessionStorage.getItem('bh-christmas:resume-winter')
 if(alias){
  sessionStorage.removeItem('bh-christmas:resume-winter')
  render()
  if(localStorage.getItem(keyFor(alias)))openWork(alias)
 }else render()
}
