import {disconnect,queueMarket,openExchange,exchangePage,watchGazette} from '../winter/exchange-panel.mjs'
import {awardSubtotalShare,snapshot as marketSnapshot,subtotalAwarded} from '../winter/market-work.mjs'
import {ordersLedger,pendingSubtotals,updateInvoiceCalculator} from './order-receipt.mjs'
import {account,trade,finance,terms,recordCommissionPay,commissionDayPay} from './bank.mjs'
import {bankPage,preview,wallet,offerBank} from './bankview.mjs'
import {fixed} from './engine.mjs'
import {giftCount,prepare,receipt} from './course.mjs'
import {banner,planView,lesson,checkpoint,audit} from './classview.mjs'
import {estateHTML,startEstate} from './estate.mjs'
import {yard} from './yard.mjs'
import {commission,commissionDays,reflections} from './content.mjs'
import {parlorArtwork} from './illustrations.mjs'
import {audioSettings,createHollyAudio} from './audio.mjs'
import {startVillage,villageView} from './village.mjs'
import {catalogView,itemList} from './catalogview.mjs'
import {fractionTiles,workshopMath} from './missions.mjs'
import {collection,designOptions,missionWorld,progress} from './progression.mjs'
import {challengeFor,sidequests} from './sidequests.mjs'
import {firstGift,parlor} from './parlor.mjs'
import {spec,sampleOffer,alternatives,quote,money,sum,read,validURL} from './engine.mjs'
import {status,check,matches} from './questions.mjs'
import {overview,fields,keyFor,encode,decode,config,visitRules,grantShortcutCredit} from './model.mjs'
import {helpKey,learningHelp,missionState} from './student-route.mjs'
import {assignedDay,codePattern,shortcutCodes,shortcutCreditDays} from './day-shortcut.mjs'
import {interiorPlan} from './interior-plan.mjs'
import {roomView,startInterior} from './interior.mjs'
import {certificateView,creditAccount,discoverStory,gazetteView,identityView,profileView,purchaseEquipment,quartersView,recordCredits,specialties,validIdentity} from './headquarters.mjs'
import {decode as decodeWinter,keyFor as winterKeyFor} from '../winter/model.mjs'
import {button as btn,field,esc,join,table,download,invoice,breakdown,review} from './ui.mjs'
const main=document.querySelector('main'),header=document.querySelector('header')
let c,classroom,days,s={},guest=false,activeQuest='',villageFocus=0,page='porch',n=1,stage=0,o,current,room,msg='',identityDay,motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
const go=(p,label,attrs)=>btn('go:'+p,label,attrs)
const input=(...args)=>field(s,...args)
const disabled=d=>c['off'+d.n]==='yes'
const tabs=['A–C · Brief','D · Research','E · Mathematics','F · Decision','G · Invoice','H–I · Review']
const soundscape=createHollyAudio(title=>{
 const node=document.getElementById('track-title')
 if(node)node.textContent=title||'Nothing playing'
})
const draftKey='bh-christmas:visit'
const canChooseBackupFolder=typeof window.showSaveFilePicker==='function'
try{
 const r=await fetch('./classroom.json',{cache:'no-store'})
 if(!r.ok)throw Error()
 classroom=c=config(await r.json());days=commissionDays(c)
}catch{main.textContent='Classroom settings could not be loaded. Check classroom.json and reload.'}
function save(){
 if(!s.alias)return false
 const data=encode(s)
 try{
  if(guest){
   sessionStorage.setItem(draftKey,data)
   if(sessionStorage.getItem(draftKey)!==data)throw Error()
   msg='Draft kept in this tab. Save progress to keep it for later.'
  }else{
   decode(data)
   const key=keyFor(s.alias)
   localStorage.setItem(key,data)
   if(localStorage.getItem(key)!==data)throw Error()
   if(c.optionalActivities!=='no')queueMarket(s,()=>overview(s,c),c,()=>account(overview(s,c),s,c))
   msg='Saved in this browser.'
  }
 }catch{
  msg='Browser save unavailable. Download a backup before closing this tab.'
 }
 const el=document.querySelector('#saved')
 if(el)el.textContent=msg
 const warning=document.querySelector('#save-warning')
 if(warning){
  warning.hidden=!msg.startsWith('Browser save unavailable')
  warning.querySelector('span').textContent=warning.hidden?'':msg
 }
 return !msg.startsWith('Browser save unavailable')
}
async function downloadVisit(chooseFolder=false){
 const feedback=document.querySelector('#backup-status')
 if(!feedback)return
 const date=new Date().toISOString()
 const filename='BlackHollow-Christmas-'+date.slice(0,10)+'-'+date.slice(11,19).replaceAll(':','')+'.json'
 let writer
 try{
  const data=encode(s)
  decode(data)
  if(chooseFolder){
   const file=await window.showSaveFilePicker({id:'blackhollow-backup',suggestedName:filename,types:[{description:'BlackHollow backup',accept:{'application/json':['.json']}}]})
   writer=await file.createWritable()
   await writer.write(data)
   await writer.close()
   feedback.textContent='Backup file saved: '+file.name+'. On another device, open Holly House and choose Restore a backup.'
  }else{
   download(filename,data)
   feedback.textContent='Download started: '+filename+'. Look in Downloads, then move it to My Drive to use it on another Chromebook.'
  }
 }catch(error){
  if(writer)await writer.abort().catch(()=>{})
  feedback.textContent=error.name==='AbortError'?'Save canceled. You can try again.':chooseFolder?'Could not save to that folder. Try another location or choose Download backup.':'Could not download the backup. Keep this tab open and try again.'
 }
}
function openWork(alias,day){
 if(!/^[-a-z0-9_]{3,32}$/i.test(alias))return notice('Enter 3–32 letters, numbers, underscores or dashes.')
 let data,winter
 try{data=localStorage.getItem(keyFor(alias));winter=localStorage.getItem(winterKeyFor(alias))}catch{return notice('Browser storage is unavailable. Choose Restore a backup to reopen your work.')}
 if(!data&&winter&&!day)return resumeWinter(alias,winter)
 try{s=data?decode(data):{alias,catalogPolicy:JSON.stringify(classroom)}
 if(keyFor(alias)!==keyFor(s.alias))throw Error()
 }catch{return notice('Unreadable save. Use another code or restore an exported file. The original was left untouched.')}
 guest=false;s.entered='yes'
 c=visitRules(s,classroom);days=commissionDays(c)
 recordCredits(overview(s,c),s)
 save()
 if(data&&day)return openShortcut(day)
 identityDay=day
 navigate(data?'house':'identity')
}
function resumeWinter(alias,raw){
 try{
  const data=raw||localStorage.getItem(winterKeyFor(alias))
  const work=decodeWinter(data)
  if(winterKeyFor(work.alias)!==winterKeyFor(alias))throw Error()
  sessionStorage.setItem('bh-christmas:resume-winter',work.alias)
  location.assign('../winter/?resume=1')
 }catch{return notice('That earlier winter file could not be opened. Your saved work was left untouched.')}
}
function agentFiles(){
 if(guest)return `<h1>Save my visit</h1><p>Choose a private agent code. Save here for this device, or download a file to keep a copy.</p>
 ${codeForm('keep-visit','Save my visit',true)}<p id="saved" role="status">${esc(msg)}</p>${go('house','Back to Holly House')}`
 let older=null
 try{older=localStorage.getItem(winterKeyFor(s.alias))}catch{}
 return `<div class="eyebrow">Save progress</div><h1>Agent ${esc(s.alias)}</h1>
 <p id="saved" role="status">${esc(msg)}</p>
 <section class="backup-card" aria-labelledby="backup-title"><h2 id="backup-title">Take your progress to another Chromebook</h2>
 <p>A backup includes your math, receipts, estate and market wallet. Keep it in your own school Google Drive.</p>
 ${canChooseBackupFolder?'<p>Choose <strong>Save backup to a folder</strong>, then pick <strong>Google Drive → My Drive</strong> if it appears.</p>':'<p>Download the backup, then move it from Downloads to <strong>Google Drive → My Drive</strong> in the Files app.</p>'}
 <div class="actions">${canChooseBackupFolder?btn('backup-folder','Save backup to a folder','class="primary-backup"'):''}${btn('export','Download backup (.json)',canChooseBackupFolder?'':'class="primary-backup"')}</div>
 <p id="backup-status" role="status"></p></section>
 <details><summary>Restore a backup</summary>${importer()}</details>
 <div class="actions">${btn('save','Save on this device')}${go('house','Return to Holly House')}</div>
 <details><summary>Manage this visit</summary>${older?btn('resumeWinter','Open my earlier winter work'):''}${btn('exit','Close agent file')}${btn('delete','Delete local file')}</details>`
}
function approvalPanel(){
 return '<section class="approval-panel"><strong>Order approved</strong><span><b id="commission-credits">'+creditAccount(o,s).balance+'</b> Christmas Credits</span>'+btn('go:quarters','Visit my quarters')+'</section>'
}
function animateCredits(from,to){
 const counter=document.getElementById('commission-credits')
 if(!counter||from===to||document.body.classList.contains('still'))return
 const start=performance.now()
 const tick=now=>{
  if(!counter.isConnected)return
  const portion=Math.min(1,(now-start)/420)
  counter.textContent=String(Math.round(from+(to-from)*portion))
  if(portion<1)requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}
function openGift(day){
 n=Number(day)
 if(!days[n-1]||disabled(days[n-1]))return
 if(!s.firstLight&&!o.course.count){
  s.last=String(n);s.routeMode='present';save();return navigate('gift')
 }
 return openLesson(n)
}
function openLesson(day){
 const d=days[Number(day)-1]
 if(!d||disabled(d))return
 n=d.n
 if(!shortcutCreditDays(s).includes(n))prepare(d,s,c,fields)
 delete s.fromLesson;s.last=String(n);s.routeMode='class';save();navigate('lesson')
}
function openShortcut(day){
 const before=overview(s,c).course.count
 grantShortcutCredit(s,c,day)
 const updated=overview(s,c)
 recordCredits(updated,s)
 openLesson(day)
 const added=updated.course.count-before
 if(added)notice('Earlier gifts are ready. Your teacher credited '+added+' '+(added===1?'order':'orders')+' and added the matching rewards to your estate.')
}
function openExtended(day,resume=false,math=false){
 const d=days[Number(day)-1]
 if(!d||disabled(d)||c.optionalActivities==='no')return
 if(c.catalogVersion)prepare(d,s,c,fields)
 n=d.n;stage=math?2:resume?Math.max(0,tabs.findIndex((_,i)=>String(i)===s['stage'+n])):0
 if(math){
  const m=overview(s,c).modules[n-1]
  s['task'+n]=String(Math.max(0,m.qs.findIndex(q=>status(s,q)!=='Correct')))
 }
 delete s.fromLesson;s.last=String(n);s.routeMode='extended';s['visit'+n]='yes';save();navigate('day')
}
function continueMission(){
 const [action,target]=current.action.split(':')
 if(action==='gift')return openGift(target)
 if(action==='lesson')return openLesson(target)
 if(action==='resume'||action==='resume-math')return openExtended(target,true,action==='resume-math')
 return navigate(target)
}
function visitLocation(action){
 const [kind,target]=action.split(':')
 if(kind==='gift')openGift(target)
 else if(kind==='inside')openInterior(target)
 else if(kind==='go')navigate(target)
}
function openInterior(id){
 const plan=interiorPlan(id)
 if(!plan||plan.day&&disabled(days[plan.day-1])||id==='bank'&&c.optionalActivities==='no')return
 if(id==='records'&&!(s.commissionClues||'').split(',').includes('0'))return
 room=plan;s.lastRoom=id;save();return navigate('interior')
}
function interiorView(){
 if(room.id==='hall')return roomView(room,'',btn('mission','Buy The Day of Christmas')+go('profile','Agent card')+go('quarters','My quarters')+go('gazette','Department announcements')+((s.commissionClues||'').split(',').includes('0')?btn('inside:records','Unlock the records room'):'')+go('house','Visit the Christmas parlor'))
 if(room.id==='records')return roomView(room,'',go('gazette','Open the story records')+btn('inside:hall','Return to headquarters'))
 if(room.id==='quarters'){
  room.title=s.commissionName?s.commissionName+'’s quarters':'Agent Quarters'
  room.equipment=creditAccount(o,s).owned.map(item=>item.id)
  return roomView(room,'',go('quarters','Open my equipment locker')+go('profile','Agent card')+btn('inside:hall','Return to headquarters'))
 }
 if(room.id==='bank')return roomView(room,'',go('bank','Open my play-money account'))
 const m=o.modules[(room.day||current.day||Number(s.last)||1)-1]||o.modules[0]
 room.filed=Boolean(room.day&&(m.done||m.coreDone))
 if(disabled(m))return roomView(room,'',go('course','Choose an open gift'))
 const preview={...s}
 prepare(days[m.n-1],preview,c,fields)
 const order=overview(preview,c).modules[m.n-1]
 const alternatives=order.a&&order.b?[order.a,order.b,...order.rows.filter(r=>r!==order.a&&r!==order.b)]:order.rows
 const pricing=`<h2>Prices for Day ${m.n} · ${esc(m.title)}</h2><p>Look up prices for this gift at the counter. Open your gift order to work out how much to buy and pay for it.</p>${itemList(order,c,{override:alternatives,showOrder:false})}`
 return roomView(room,pricing,btn('lesson:'+m.n,'Open this gift order'))
}
const guided=()=>c.guided!=='no'&&s.guided!=='no'
function studentNavigation(){
 const explore=c.optionalActivities!=='no'
 const elapsed=Math.max(o.course.count,(s.creditAwards||'').split(',').filter(Boolean).length)
 const bank=account(o,s,c)
 return `<nav class="student-nav" aria-label="Main controls">${btn('mission','Buy The Day of Christmas')}${go('village','Map')}${go('supplies','My Supplies')}${go('help',"I'm Stuck")}${go('house','Holly House')}${go('files','Save progress','class="save-progress-link"')}
 <details class="student-more"><summary>More</summary><div class="actions">${go('profile','Agent card')}${go('course','All gifts')}${shortcutCodes(classroom).size?go('shortcut','Use a day shortcut'):''}${go('yard','Deliveries')}${btn('preferences','Play settings')}${btn('motion',(!motion||s.reduced==='yes')?'Enable motion':'Reduce motion')}${go('collection','My estate')}${explore?go('calendar','Delivery calendar'):''}</div></details></nav>
 <nav class="commission-finance-nav" aria-label="Christmas clock and money">
 <span class="christmas-clock">Market day ${Math.min(elapsed+1,12)} of 12 · ${12-o.course.count} gifts left</span>
 <span class="estate-cash-glance">Estate card ${money(bank.balance)}</span>
 ${go('bank','Bank')}${explore?go('exchange','Winter Exchange'):''}${go('gazette','Gazette News')}${go('ledger','My Spending')}</nav>`
}
const minimizedSteps=new Set()
function missionPanel(){
 const lesson=page==='lesson'
 const gift=o.modules[n-1]
 const inPlace=['lesson','gift','day','audit','interior','checkpoint','reward','house'].includes(page)
 const stage=page==='checkpoint'?'approved':page==='reward'?'counted':current.question||current.step||'overview'
 const key=[page,current.day||n,stage].join('-')
 const reward=lesson&&Boolean(s['pick'+n])&&c.optionalActivities!=='no'&&gift.short.some(q=>q.id==='bill'+n)&&gift.short.filter(q=>q.id!=='bill'+n).every(q=>status(s,q)==='Correct')
 let instruction=current.instruction
 if(page==='interior')instruction='Walk to the counter to see the prices for this gift.'
 if(page==='reward')instruction='Take your checked count to the Supply Shop.'
 if(page==='checkpoint')instruction=o.course.ready?'Add all twelve gift orders to find the final Christmas cost.':'Open the next gift when you’re ready.'
 if(page==='audit')instruction='Use the twelve checked gift orders to add up the numbers below.'
 if(lesson&&current.question==='bill'+n)instruction='Add the costs in the order below, then check your gift total.'
 if(lesson&&(gift.coreDone||gift.done))instruction=gift.shortcutCredit?'Your teacher credited this gift. Open the receipt or choose another gift.':'This gift is paid. Open the receipt or choose another gift.'
 const topic=page==='interior'?room.title:lesson?'Day '+n+' · '+gift.title:current.day?current.title:''
 const rewardText=reward?(subtotalAwarded(s,n)?'Your practice share is in the Winter Exchange portfolio.':'Optional · Check the subtotals to earn one share in the practice Winter Exchange.'):''
 return `<details class="next-step" data-next-step="${esc(key)}" ${minimizedSteps.has(key)?'':'open'}><summary>Next Step</summary>
 <div class="mission-strip" aria-label="Current objective"><div><strong>Your next step</strong>${topic?'<small>'+esc(topic)+'</small>':''}<p>${esc(instruction)}</p>
 ${rewardText?'<p class="next-reward">'+esc(rewardText)+'</p>':''}</div>
 <div class="actions">${!inPlace&&(guided()||page==='help')?btn('mission','Take Me There'):''}${btn('minimize-step','Minimize')}</div></div></details>`
}
function missionHelp(){
 return `<h1>I'm Stuck</h1><p>${esc(current.title)}</p>
 <h2>What you've done</h2><p>${current.done} of ${current.total} gifts finished.${current.complete?.length?' '+current.complete.map(esc).join(' · ')+'.':''}</p>
 <h2>What to do next</h2><p>${esc(current.instruction)}</p>
 <p>${current.day?'Go to the gift order to see the numbers and check the next step.':'Go to the class plan or your final bill.'}</p>`
}
function suppliesView(){
 const m=o.modules[(Number(s.last)||current.day||n)-1]||o.modules[0]
 return `<h1>My Supplies</h1><h2>${esc(m.title)}</h2>${m.done||m.coreDone?'<p>Your order was sent. These items are ready for your project.</p>':'<p>These are the supplies for this gift. Send the checked order to buy them.</p>'}
 ${m.rows.length?itemList(m,c,{totals:m.done||m.coreDone,showOrder:m.done||m.coreDone}):'<p>Open this gift to see what you need.</p>'}
 <details><summary>Browse the full Supply Shop</summary>${go('catalog','See all products')}</details>`
}
function notice(x){
 const alert=document.querySelector('#notice')
 alert.textContent=x
 if(alert.getBoundingClientRect().top<header.offsetHeight)alert.scrollIntoView({block:'center'})
}
function navigate(p){
 page=p;render();main.focus({preventScroll:true});scrollTo(0,0)
}
function codeForm(id,label,backup=false){
 return `<form id="${id}"><label>Private agent code<input id="code" required maxlength="32" autocomplete="off" pattern="[-a-zA-Z0-9_]{3,32}" aria-describedby="code-help"></label><button>${label}</button>${backup?'<button name="download" value="yes">Save &amp; download backup</button>':''}</form><p id="code-help">Use 3–32 letters, numbers, dashes or underscores. Keep your code private.</p>`
}
function shortcutForm(signedIn){
 const codeAttrs=`required maxlength="32" autocomplete="off" autocapitalize="none" spellcheck="false" pattern="${codePattern}"`
 return `<p>Use the day code from your teacher to open that gift. Unfinished earlier gifts will be credited, with their orders and rewards added to your estate.</p>
 <form id="day-shortcut"><label>Day shortcut code<input name="daycode" ${codeAttrs}></label>
 ${signedIn?'':`<label>Your private agent code<input name="alias" type="password" ${codeAttrs}></label><p>Use your usual agent code to keep your work, or choose a new private code for your first visit.</p>`}
 <button>Open my assigned day</button><p role="alert" id="shortcut-feedback"></p></form>`
}
function porch(){
 return `<section class="arrival"><div class="porch-art"><img src="../winter/holly.webp" width="1672" height="941" fetchpriority="high" alt="Snow-covered Holly House, with amber windows and a wreath on its red Victorian door"></div>
 <div class="arrival-copy"><div class="eyebrow">North Pole Commission</div><h1>Holly House</h1>
 <p>A golden light in the snow. Twelve gifts under the tree.</p>
 ${c.closed==='yes'?'<p>The house is closed by your teacher.</p>':`${btn('door','Step inside →','class="arrival-enter"')}
 <details><summary>Continue a saved visit</summary>${codeForm('agent','Open my visit')}</details>
 ${shortcutCodes(classroom).size?`<details><summary>Use a day shortcut</summary>${shortcutForm(false)}</details>`:''}
 <details><summary>Restore a backup</summary>${importer()}</details>`}</div></section>`
}
function beginVisit(){
 if(c.closed==='yes')return
 identityDay=undefined
 s={alias:'visitor',entered:'yes',catalogPolicy:JSON.stringify(classroom)}
 try{
  const saved=sessionStorage.getItem(draftKey)
  if(saved)s=decode(saved)
 }catch{}
 guest=true;save();navigate(s.commissionIdentity==='yes'||s.firstLight?'house':'identity')
}
function keepVisit(alias,showFiles=true){
 if(!/^[-a-z0-9_]{3,32}$/i.test(alias))return notice('Enter a valid private code.')
 try{
  if(localStorage.getItem(keyFor(alias))||localStorage.getItem(winterKeyFor(alias)))return notice('That code already has a visit. Choose a different code to keep this one.')
 }catch{}
 const work={...s,alias}
 try{decode(encode(work))}catch{return notice('This visit could not be prepared for saving. Keep this tab open.')}
 s=work;guest=false
 const stored=save()
 if(stored)try{sessionStorage.removeItem(draftKey)}catch{}
 if(showFiles)navigate('files')
 return true
}
function importer(){return `<div class="backup-drop"><p>Open <strong>Google Drive → My Drive</strong> or <strong>Downloads</strong>. Search for <strong>BlackHollow-Christmas</strong> and pick your latest backup from the list.</p>
 <label>Choose a BlackHollow backup (.json)<input type="file" id="import" accept=".json,application/json"></label><p>Or drop the file here.</p><p id="restore-status" role="status"></p></div>`}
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
 if(m.catalog)return `<h2>Holly House suppliers</h2><p>Use these package prices and quantities. The source links are optional.</p>${itemList(m,c)}`

 const links=(c['links'+n]||'').split(/\s+/).filter(validURL)
 return `<h2>D · Research desk</h2>${c['evidence'+n]==='yes'?'<p><b>Document at least one real price for this case. Select Research and cite a verified listing or a printed price sheet in your notes.</b></p>':''}<p>Research only. Never contact sellers, order, or hire. Use teacher-approved listings or printed materials. Record a URL or evidence notes for researched prices. Use decimals for prices (two places maximum) and sizes (up to five). Use whole packages for countable items. Include transport, even if the quote is zero.</p>
 ${join(links,u=>`<p><a target="_blank" rel="noopener noreferrer" href="${esc(u)}">${esc(u)} ↗</a></p>`)||'<p>No online sources approved here. Ask for your classroom price sheet or use simulations.</p>'}
 <p>${alternative(m)} Use offer B only if it covers the same need. For a different frequency, quote a complete set per listed amount.</p>
 ${btn('samples','Fill untouched items with simulated quotes')}<p id="count"></p>
 ${join(m.items,i=>entry(m,i)+(i===m.focus?entry(m,i,true):''))}`
}
function math(m){
 return workshopMath(m,s,c)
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
let leaveEstate,leaveVillage,leaveInterior
const playNotes=()=>soundscape.effect('bell')
const celebrate=(kind='complete')=>soundscape.celebrate(kind)
let stopExchange,stopNews
function render(){
 stopExchange?.();stopNews?.();stopExchange=stopNews=null
 soundscape.setWork(s)
 soundscape.enter(page==='interior'?'house':page,['lesson','audit','gift'].includes(page)||page==='day'&&stage===2)
 c=s.alias?visitRules(s,classroom):classroom
 days=commissionDays(c)
 leaveEstate?.();leaveEstate=null
 leaveVillage?.();leaveVillage=null
 leaveInterior?.();leaveInterior=null
 main.classList.toggle('living',page==='workshop'||page==='village')
 main.classList.toggle('village-page',page==='village')
 main.classList.toggle('story-main',['porch','house','gift','reward'].includes(page))
 document.body.classList.toggle('still',!motion||s.reduced==='yes')
 const onboarding=page==='identity'&&s.commissionIdentity!=='yes'
 if(s.alias){o=overview(s,c);current=missionState(o,s,c)}
 header.innerHTML='<a href="../../casa_game.html">← Black Hollow</a>'+(s.alias&&!onboarding?studentNavigation():'')
 const views={identity:()=>identityView(s,designOptions),profile:()=>profileView(o,s),quarters:()=>quartersView(o,s),certificate:()=>certificateView(o,s),gazette:()=>gazetteView(o,s,c.optionalActivities!=='no'),exchange:exchangePage,interior:interiorView,village:()=>villageView(o,s,c),help:missionHelp,supplies:suppliesView,settings:()=>'<h1>Play settings</h1>'+btn('motion',motion?'Reduce motion':'Enable motion')+audioSettings(s,soundscape.title,soundscape.available)+`<div class="actions">${input('graphics','Graphics quality',['low','medium','high'])}${c.guided==='no'?'<p>Guided directions are off for this class.</p>':btn('guidance',guided()?'Turn off guided directions':'Turn on guided directions')}</div>`+go('village','Return to the village')+go('house','Back to the parlor'),catalog:()=>catalogView(c),collection:()=>collection(o,s,false,c.optionalActivities!=='no',c),finale:()=>collection(o,s,true),sidequests:()=>sidequests(s,activeQuest),bank:()=>bankPage(o,s,c),course:()=>planView(o,s,c),lesson:()=>lesson(o.modules[n-1],s,c,o,guest),checkpoint:()=>checkpoint(o,n)+approvalPanel()+(o.modules[n-1].catalog?'<p class="commission-pay-notice">Commission pay posted · '+money(commissionDayPay)+'</p>':'')+(guest?'<p>Keep this order for next time. '+go('files','Save my visit')+'</p>':'')+missionWorld(o.modules[n-1],s)+btn('visitPlot:'+n,'Visit this project in the village')+go('collection','See my estate')+(c.optionalActivities==='no'?'':`<details><summary>Optional bank game</summary>${offerBank(o,s,c)}</details>`),audit:()=>audit(o,s,c),yard:()=>yard(o,s),porch,house:()=>parlor(o,s,c,current),workshop:dashboard,gift:()=>firstGift(s,c,o.modules[n-1],false),reward:()=>firstGift(s,c,o.modules[n-1],true),welcome:()=>'<div class="banner">'+parlorArtwork()+'</div><h1>A Christmas Commission</h1><div class="letter">'+esc(commission)+'</div>'+go('house','Back to the parlor'),day:()=>modulePage(o.modules[n-1]),calendar,ledger:()=>'<h1>My Spending</h1>'+ordersLedger(o,s)+'<details><summary>Full cost breakdown</summary>'+assumptions()+breakdown(o)+'</details>',report,
 files:agentFiles}
 views.shortcut=()=>'<h1>Use a day shortcut</h1>'+shortcutForm(true)+go('house','Back to Holly House')
 main.innerHTML='<p role="alert" id="notice"></p>'+((s.alias&&!onboarding)?'<p id="save-warning" role="status" '+(msg.startsWith('Browser save unavailable')?'':'hidden')+'><span>'+esc(msg.startsWith('Browser save unavailable')?msg:'')+'</span> '+go('files','Save progress')+'</p>':'')+(s.alias&&!onboarding?missionPanel():'')+views[page]()+((['day','calendar','lesson','audit'].includes(page))?'<aside><details><summary>Scratchpad & tools</summary>'+input('scratch','Private working notes','long')+(c.calculator==='no'?'':'<div class="actions"><label>Number<input id="left"></label><label>Operation<select id="op"><option>+</option><option>−</option><option>×</option><option>÷</option></select></label><label>Number<input id="right"></label>'+btn('calc','=')+'<output id="result"></output></div>')+'</details></aside>':'')
 const nextStep=main.querySelector('.next-step')
 nextStep?.addEventListener('toggle',()=>{
  if(!nextStep.isConnected)return
  const key=nextStep.dataset.nextStep
  if(nextStep.open)minimizedSteps.delete(key)
  else minimizedSteps.add(key)
 })
 if(page==='exchange')stopExchange=openExchange(o,s,c,save,state=>account(o,state,c),guest)
 else if(s.alias&&!guest&&c.optionalActivities!=='no')stopNews=watchGazette(s)
 if(page==='village')leaveVillage=startVillage(s,o,c,save,visitLocation,villageFocus,id=>id.startsWith('spot:')?soundscape.spot(id.slice(5)):soundscape.effect(id))
 if(page==='interior')leaveInterior=startInterior(room,s,save,id=>soundscape.effect(id))
 if(page==='workshop')leaveEstate=startEstate(s,o,save,(day,step)=>{
  delete s.fromLesson;n=day;stage=step;s.last=String(day);s.routeMode='extended';s['stage'+day]=String(step);s['visit'+day]='yes'
  save();navigate('day')
 },playNotes)
 if(page==='day'&&(stage===1||stage===5))update()
 const active=['lesson','audit','checkpoint'].includes(page)?'course':page
 header.querySelector('[data-action="go:'+active+'"]')?.setAttribute('aria-current','page')
}
function update(){
 const m=overview(s,c).modules[n-1]
 if(stage===1&&!m.catalog){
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
function confirmCardPayment(form){
 const order=overview(s,c).modules[n-1]
 if(page!=='lesson'||c.closed==='yes'||disabled(order)||order.done||order.coreDone||
    !s['pick'+n]||!order.short.length||order.missingResearch||order.short.some(q=>status(s,q)!=='Correct'))return
 const cash=account(o,s,c).cash
 if(order.catalog&&order.total>cash&&!form.querySelector('#accept-unpaid')?.checked){
  form.querySelector('#card-status').textContent='Confirm the unpaid balance, or get more play cash at the bank.'
  return
 }
 const input=form.querySelector('#card-code')
 const code=input.value.trim()
 input.value=''
 const feedback=form.querySelector('#card-status')
 if(!/^[-a-z0-9_]{3,32}$/i.test(code)){
  feedback.textContent='Enter a private agent code of 3–32 letters, numbers, dashes or underscores.'
  input.focus();return
 }
 if(guest){
  if(!keepVisit(code,false)){input.focus();return}
 }else if(keyFor(code)!==keyFor(s.alias)){
  feedback.textContent='That code doesn’t match this visit. Try the code you used to open it.'
  input.focus();return
 }
 const before=creditAccount(o,s).balance,previousRank=progress(o,s).rank
 s['signed'+n]='yes';s.yardFocus=s.yardDay=String(n)
 if(order.catalog)recordCommissionPay(s,n)
 const approved=overview(s,c)
 recordCredits(approved,s)
 save();celebrate();navigate('checkpoint')
 animateCredits(before,creditAccount(approved,s).balance)
 if(previousRank!==progress(approved,s).rank){
  document.querySelector('.approval-panel').insertAdjacentHTML('beforeend','<strong>Promotion earned</strong>'+go('certificate','View certificate'))
 }
}
main.onsubmit=e=>{
 if(e.target.id==='join')return
 e.preventDefault()
 if(e.target.matches('.invoice-calculator-form'))return updateInvoiceCalculator(e.target,'add')
 if(e.target.id==='card-payment')return confirmCardPayment(e.target)
 if(e.target.id==='day-shortcut'){
  const fields=new FormData(e.target)
  let day
  try{day=assignedDay(classroom,fields.get('daycode'))}
  catch(error){document.getElementById('shortcut-feedback').textContent=error.message;return}
  return s.alias?openShortcut(day):openWork(fields.get('alias').trim(),day)
 }
 if(e.target.id==='commission-identity'){
  const name=e.target.querySelector('[data-key=commissionName]').value.trim()
  const department=e.target.querySelector('[data-key=commissionDepartment]').value
  const attire=e.target.querySelector('[data-key=attire]').value
  if(!validIdentity(name)||!specialties.includes(department)||!designOptions.attire.includes(attire))return notice('Pick a made-up nickname of 2–24 characters, a department and a coat.')
  s.commissionName=name;s.commissionDepartment=department;s.attire=attire
  s.commissionIdentity='yes';s.coat=String(designOptions.attire.indexOf(attire))
  const day=identityDay;identityDay=undefined
  save();soundscape.effect('page');return day?openShortcut(day):navigate('house')
 }
 if(e.target.id==='gift-check'){
  if(c.closed==='yes'||disabled(days[n-1]))return
  const q=giftCount(n)
  check(s,q)
  if(status(s,q)==='Correct'){
   s.firstLight=String(n);s.last=String(n)
   save();celebrate();navigate('reward')
  }else{
   save()
   document.getElementById('gift-feedback').textContent=c.hints==='no'||c.difficulty==='Challenge'?'Check how many whole gifts go on the delivery tags.':learningHelp(q)[Number(s[q.id+'tries'])>1?1:0]
   e.target.querySelector('input').focus()
  }
  return
 }
 const alias=document.querySelector('#code').value.trim()
 if(e.target.id==='keep-visit'){
  if(keepVisit(alias)&&e.submitter?.name==='download')downloadVisit()
 }
 else if(c.closed!=='yes')openWork(alias)
}
main.oninput=e=>{
 if(e.target.id==='amount'){
  document.querySelector('#quote').textContent=preview(e.target.value,terms(c).rate)
  return
 }
 const k=e.target.dataset.key
 if(!k)return
 if(page==='settings'&&e.target.type==='range'){s[k]=e.target.value;soundscape.update();save();return}
 if(page==='collection'&&k.startsWith('plot'))s[k]=e.target.value==='Near the trees'?'1':'0'
 else s[k]=k==='estateName'?e.target.value.slice(0,36):e.target.value
 if(k==='attire'&&page==='collection'){
  const outfit=designOptions.attire.indexOf(s.attire)
  if(outfit>=0)s.coat=String(outfit)
 }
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
let restoreAttempt=0
async function restoreVisit(file){
 const attempt=++restoreAttempt
 const feedback=document.querySelector('#restore-status')
 feedback.textContent='Opening '+file.name+'…'
 try{
 if(file.size>4000000)throw Error()
 const raw=await file.text()
 if(attempt!==restoreAttempt||!feedback.isConnected)return
 const work=JSON.parse(raw).work
 if(work?.edition||work?.villageVersion){
  const archive=decodeWinter(raw)
  const key=winterKeyFor(archive.alias)
  if(localStorage.getItem(key)&&!confirm('Replace the earlier winter file for '+archive.alias+'?')){
   feedback.textContent='Restore canceled.';return
  }
  localStorage.setItem(key,raw);return resumeWinter(archive.alias,raw)
 }
 const incoming=decode(raw)
 const restored=overview(incoming,visitRules(incoming,classroom))
 let existing=null
 try{existing=localStorage.getItem(keyFor(incoming.alias))}catch{}
 if(existing&&existing!==raw&&!confirm('This backup has '+restored.course.count+' of 12 gifts ready. Replace the saved visit for '+incoming.alias+' with '+file.name+'?')){
  feedback.textContent='Restore canceled.';return
 }
 disconnect();s=incoming;guest=false
 c=visitRules(s,classroom)
 save();navigate('house')
 notice('Backup opened. '+restored.course.count+' of 12 gifts ready.')
 }catch{feedback.textContent='This file couldn’t be opened. Choose a BlackHollow backup ending in .json.'}
}
main.onchange=e=>{
 if(page==='collection'&&e.target.dataset.key?.startsWith('plot')){render();return}
 if(e.target.id!=='import'||!e.target.files.length)return
 const file=e.target.files[0]
 e.target.value=''
 return restoreVisit(file)
}
main.ondragover=e=>{
 const target=e.target.closest('.backup-drop')
 if(!target||!e.dataTransfer.types.includes('Files'))return
 e.preventDefault();e.dataTransfer.dropEffect='copy'
}
main.ondrop=e=>{
 const target=e.target.closest('.backup-drop')
 if(!target||!e.dataTransfer.types.includes('Files'))return
 e.preventDefault()
 const files=e.dataTransfer.files
 if(files.length===1)return restoreVisit(files[0])
 target.querySelector('#restore-status').textContent='Choose one backup file at a time.'
}
document.onclick=e=>{
 const b=e.target.closest('[data-action]')
 if(!b)return
 const [action,arg]=b.dataset.action.split(':')
 if(['go','lesson','mission','gift','door'].includes(action))soundscape.effect('page')
 const d=days[n-1]
 switch(action){
 case 'door':return beginVisit()
 case 'resumeWinter':return resumeWinter(s.alias)
 case 'clue':
  if(discoverStory(o,s,Number(arg))){save();celebrate();render();document.querySelector('.secret-note:last-of-type')?.scrollIntoView({block:'nearest'})}
  return
 case 'equipment':
  if(purchaseEquipment(o,s,arg)){save();soundscape.effect('coins');render()}
  return
 case 'inside':return openInterior(arg)
 case 'mission':return continueMission()
 case 'minimize-step':{
  const panel=b.closest('.next-step')
  minimizedSteps.add(panel.dataset.nextStep)
  panel.open=false;panel.querySelector('summary').focus()
  return
 }
 case 'ledger-day':{
  navigate('ledger')
  const receipt=document.getElementById('day-receipt-'+arg)
  if(receipt){receipt.open=true;receipt.querySelector('summary').focus()}
  return
 }
 case 'check-subtotals':{
  const gift=o.modules[n-1]
  const bill=gift?.short.find(q=>q.id==='bill'+n)
  if(page!=='lesson'||c.optionalActivities==='no'||c.closed==='yes'||disabled(gift)||!s['pick'+n]||!bill||
     gift.short.some(q=>q!==bill&&status(s,q)!=='Correct'))return
  const section=b.closest('.bill-groups')
  const feedback=section.querySelector('.subtotal-feedback')
  const remaining=pendingSubtotals(gift,s)
  if(remaining.length){
   feedback.textContent='Check your addition for '+remaining.map(group=>group.label).join(', ')+'.'
   const field=document.querySelector('[data-key="'+remaining[0].key+'"]')
   field.closest('details').open=true;field.focus()
   return
  }
  try{
   if(!awardSubtotalShare(s,marketSnapshot(o,s,c,account(o,s,c)),n))return
   save();celebrate('coins')
   const expanded=Boolean(section.closest('.optional-subtotals'))
   render()
   const challenge=document.querySelector('.optional-subtotals')
   if(expanded&&challenge)challenge.open=true
   document.querySelector('.subtotal-reward button')?.focus()
  }catch(error){feedback.textContent=error.message}
  return
 }
 case 'invoice-calculator':return updateInvoiceCalculator(b.closest('form'),arg)
 case 'guidance':s.guided=guided()?'no':'yes';save();return render()
 case 'gift':return openGift(arg)
 case 'visitPlot':
  villageFocus=Number(arg);return navigate('village')
 case 'music':return navigate('settings')
 case 'motion':
  motion=document.body.classList.contains('still')
  s.reduced=motion?'no':'yes'
  document.body.classList.toggle('still',!motion)
  save();b.textContent=motion?'Reduce motion':'Enable motion';return
 case 'yardDay':
 case 'yardFocus':
 s[action]=arg;save();render()
 if(action==='yardFocus'){
 const detail=document.getElementById('delivery')
 detail.focus({preventScroll:true});detail.scrollIntoView({block:'start'})
 }else document.querySelector('[aria-current="date"]').focus({preventScroll:true})
 return
 case 'go':
  if(c.optionalActivities==='no'&&['exchange','calendar','sidequests','workshop'].includes(arg))return
  if(arg==='help'){s.needsHelp=helpKey(current);save()}
  if(arg==='village')villageFocus=0
  if(arg==='finale')celebrate()
  return navigate(arg)
 case 'apply-design':save();return navigate('collection')
 case 'task':s['task'+n]=arg;save();return navigate('day')
 case 'shade':case 'quantity':{
  const [id,token]=arg.split('/')
  const q=o.modules[n-1].qs.find(item=>item.id===id)
  if(!q||page!=='day'||stage!==2)return
  const number=Number(token)
  if(action==='shade'){
   const model=fractionTiles(q)
   if(!model||!Number.isInteger(number)||number<1||number>model.size)return
   const key='tiles_'+id
   const marked=new Set((s[key]||'').split(',').map(Number).filter(Boolean))
   if(marked.has(number))marked.delete(number)
   else marked.add(number)
   s[key]=[...marked].sort((a,b)=>a-b).join(',')
   s[id]=model.mode==='numerator'?String(marked.size):marked.size+'/'+model.size
  }else{
   if(q.skill!=='packs'||![-1,1].includes(number))return
   s[id]=String(Math.max(0,Math.min(999999,(Number(s[id])||0)+number)))
  }
  if(status(s,q)!=='Correct'){delete s['done'+n];delete s.completed}
  save();render()
  document.querySelector('[data-action="'+action+':'+arg+'"]')?.focus({preventScroll:true})
  return
 }
 case 'quest':if(c.optionalActivities==='no')return;activeQuest=arg;return navigate('sidequests')
 case 'questCheck':{
  const q=challengeFor(arg)
  if(q){check(s,q);save();if(status(s,q)==='Correct')celebrate();render()}
  return
 }
 case 'preferences':return navigate('settings')
 case 'audio-enable':
  s.audioEnabled='yes';s.audioMuted='no';save()
  soundscape.enable().then(()=>{if(page==='settings')render()});return
 case 'audio-mute':
  s.audioMuted=s.audioMuted==='yes'?'no':'yes';soundscape.update();save();render();return
 case 'audio-pause':
  s.audioPaused=s.audioPaused==='yes'?'no':'yes';soundscape.update();save();render();return
 case 'audio-next':soundscape.next();return
 case 'audio-prev':soundscape.previous();return
 case 'audio-quiet':
  s.quietMath=s.quietMath==='no'?'yes':'no';soundscape.update();save();render();return
 case 'audio-evening':
  s.eveningMusic=s.eveningMusic==='yes'?'no':'yes';soundscape.evening();save();render();return
 case 'trade':{
  const day=Number(arg.slice(0,-1))
  if(!trade(o,s,c,day,arg.slice(-1)))return notice('This event is unavailable. Check the day and your balance.')
  s.yardFocus=s.yardDay=String(day)
  save();navigate('bank')
  const events=document.getElementById('business-events')
  if(events)events.open=true
  return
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
 case 'lesson':return openLesson(arg)
 case 'sources':
 s.fromLesson=String(n);stage=1;save();return navigate('day')
 case 'choose':
 if(s['pick'+n]!==arg){delete s['done'+n];delete s['signed'+n];delete s.completed}
 s['pick'+n]=arg;save();render()
 const next=o.modules[n-1].short.find(q=>status(s,q)!=='Correct')
 if(next)document.querySelector('[data-key="'+next.id+'"]')?.focus()
 return
 case 'verify-order':{
  const m=overview(s,c).modules[n-1],q=m.short.find(q=>q.id===arg)
  if(!q||m.missingResearch)return
  const correctBefore=status(s,q)==='Correct'
  check(s,q);save()
  if(!correctBefore&&status(s,q)==='Correct')celebrate(q.id.startsWith('order')?'build':q.id.startsWith('bill')?'coins':'complete')
  render()
  if(status(s,q)!=='Correct')document.querySelector('[data-key="'+q.id+'"]')?.focus()
  else document.querySelector('.class-work-order h2')?.focus({preventScroll:!q.id.startsWith('bill')})
  return
 }
 case 'verify-final':{
  const q=o.course.ready&&o.course.checks.find(item=>item.id===arg)
  if(!q)return
  check(s,q);save();render()
  document.querySelector('.answer [data-key], [data-key="takeaway"]')?.focus({preventScroll:true})
  return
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
  receipt(result,s);save();celebrate();return navigate('finale')
 }
 case 'printClass':window.print();return
 case 'day':case 'resume':return openExtended(arg,action==='resume')
 case 'step':stage=+arg;s['stage'+n]=arg;save();return navigate('day')
 case 'save':return save()
 case 'export':return downloadVisit()
 case 'backup-folder':return downloadVisit(true)
 case 'delete':if(!confirm('Permanently delete this agent file from this browser?'))return
 disconnect();localStorage.removeItem(keyFor(s.alias));s={};return navigate('porch')
 case 'exit':save();disconnect();s={};guest=false;return navigate('porch')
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
 if(!q)return
 const already=status(s,q)==='Correct'
 s['task'+n]=String(overview(s,c).modules[n-1].qs.findIndex(item=>item.id===arg))
 check(s,q);save();if(!already&&status(s,q)==='Correct')celebrate()
 render();document.querySelector('#'+arg+' [data-key]').focus({preventScroll:true});document.getElementById(arg).scrollIntoView({block:'center'});return
 }
 case 'complete':if(!overview(s,c).modules[n-1].ready)return
 s['done'+n]='yes';s.yardDay=s.yardFocus=String(n);if(overview(s,c).complete===12)s.completed=new Date().toLocaleDateString()
 if(o.modules[n-1].catalog)recordCommissionPay(s,n)
 recordCredits(overview(s,c),s)
 save();celebrate();navigate('checkpoint')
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
if(c)render()
