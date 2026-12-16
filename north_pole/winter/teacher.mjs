import {teacherCatalog,filterCatalog,verification} from './catalogview.mjs'
import {bookReview} from './shop.mjs'
import {catalog} from './catalog.mjs'
import {specifications,choices} from './orders.mjs'
import {account} from './bank.mjs'
import {statement} from './bankview.mjs'
import {submitted} from './course.mjs'
import {reportCard} from './classview.mjs'
import {days,reflections} from './content.mjs'
import {config,decode,overview} from './model.mjs'
import {money} from './engine.mjs'
import {button,field,esc,join,table,download,breakdown,review} from './ui.mjs'
const main=document.querySelector('main')
const c=await fetch('classroom.json',{cache:'no-store'}).then(r=>r.json()).then(config).catch(()=>({}))
const f=(...args)=>field(c,...args),yn=['yes','no']
const teacherBook=catalog(c)
const requirements=days.map(d=>{
 const list=specifications(d.n,{},c,teacherBook)
 for(const [key,,ids] of choices[d.n])for(const id of ids){
  for(const p of specifications(d.n,{['opt'+d.n+key]:id},c,teacherBook))if(!list.some(r=>r.id===p.id))list.push(p)
 }
 return list
})
let roster=[]
main.innerHTML=`<h1>Teacher office</h1><p><a href="exchange-teacher.html">Winter Exchange · Bonuses, events and Top Three</a></p><a href="./">Christmas house</a>
<p>Local authoring tool, accessible to anyone. Only a publisher can change the deployed classroom.json. Leave controls blank for defaults. Do not enter secrets. Review files only in a private browser session. Close the tab when done.</p>
${teacherCatalog(c,requirements)}
<details><summary>Classroom settings & legacy quotations</summary>
<div class="grid">${f('fund','Starting play dollars (25000)')}${f('interest','One-time loan interest % (5)')}${f('periods','Class periods (4)',['3','4','5'])}${f('closed','Close house (default no)',yn)}${f('care','Care days (7)')}${join(['goods','service','other'],k=>f(k,k+' tax % (0)'))}${f('calculator','Calculator (yes)',yn)}${f('hints','Hints (yes)',yn)}${f('difficulty','Difficulty',['Standard','Challenge'])}</div>
<p>For each day, verify each destination and obtain district approval before adding HTTPS links, one per line. Leave empty for printed sources and simulations. The model uses the quantities below. Preserve geometry and stated schedules when editing. Adjust background instructions to explain changes.</p>
${join(days,d=>`<details><summary>${d.n} · ${d.title}</summary>${f('off'+d.n,'Disable day',yn)}${f('evidence'+d.n,'Require one researched price (no)',yn)}${f('brief'+d.n,'Extra instructions','long')}${f('links'+d.n,'Approved URLs','long')}
${join(d.items,x=>`<fieldset><legend>${x.name} · ${x.unit} / ${x.basis}</legend><div class="grid">${f(x.id+'name','Specification')}${f(x.id+'qty','Required ('+x.qty+')')}${f(x.id+'price','Simulated USD ('+x.price+')')}${f(x.id+'pack','Size ('+x.pack+')')}${x===d.focus?f(x.id+'Bprice','Alternative USD')+f(x.id+'Bpack','Alternative size'):''}</div></fieldset>`)}</details>`)}
</details>${button('settings','Download classroom.json')}<p role="alert" id="issue"></p>
<h2>Class review</h2><p>Import one or more student exports. Results use the current classroom assumptions. Research credibility and written reasoning need human review. No files are uploaded.</p>
<label>Student files<input type="file" id="files" multiple accept=".json"></label><section id="class"></section><section id="detail"></section>`
main.oninput=e=>{
 if(e.target.id==='catalogSearch')return filterCatalog(e.target)
 const k=e.target.dataset.key
 if(k){c[k]=e.target.value
  if(k.startsWith('book')&&k!=='bookApproved'){
   c.bookApproved='';main.querySelector('[data-key="bookApproved"]').value=''
  }
 }
}
const summary=document.querySelector('#class'),detail=document.querySelector('#detail')
document.querySelector('#files').onchange=async e=>{
 roster=[];detail.innerHTML=''
 let errors=[]
 for(const file of e.target.files){
 try{
 if(file.size>4000000)throw Error()
 const s=decode(await file.text()),o=overview(s,config(c))
 const a=account(o,s,c)
 roster.push({s,o,record:{agent:s.alias,events:a.history.length,profitCents:a.profit,cashCents:a.cash,debtCents:a.debt,billsCents:a.bills,classGifts:o.course.count,edition:o.version||'legacy',submittedCents:o.finished?o.total:submitted(s)?.total??null,completed:o.complete,quotes:s.edition?o.entries.length:o.entries,researched:o.researched||0,correct:o.correct,attempted:o.attempted?.length??Object.keys(s).filter(k=>k.endsWith("Tries")).length,first:o.first,cents:o.stats.total}})
 }catch{errors.push(file.name)}
 }
 summary.innerHTML=esc(errors.length?'Skipped invalid files or settings · '+errors.join(', '):'')+table(['Agent','Class gifts','Class report','Extended cases','Quotes','Researched','Correct','Attempted','First correct','Budget'],roster.map(({record:r})=>[r.agent,r.classGifts,r.submittedCents==null?"Pending":money(r.submittedCents),r.completed,r.quotes,r.researched,r.correct,r.attempted,r.first,money(r.cents)]))+join(roster,({s},i)=>button('review:'+i,'Review '+esc(s.alias)))+(roster.length?button('summary','Export class summary'):'')
}
main.onclick=e=>{
 const [kind,id]=(e.target.dataset.action||'').split(':')
 if(kind==="print")window.print()
 if(kind==='verify'){
  try{document.querySelector('#verification').innerHTML=verification(c)}
  catch(err){document.querySelector('#verification').textContent=err.message}
 }
 if(kind==='settings'){
 if(c.bookApproved!=='yes'){document.querySelector('#issue').textContent='Review and approve the 2026 classroom edition before downloading.';return}
 try{download('classroom.json',JSON.stringify(config(c),null,2));document.querySelector('#issue').textContent='Publish the downloaded file through the existing repository workflow.'}
 catch(err){document.querySelector('#issue').textContent=err.message}
 }
 if(kind==='summary')download('class-summary.json',JSON.stringify(roster.map(x=>x.record),null,2))
 if(kind==='review'){
 const {s,o}=roster[id]
 if(s.edition){detail.innerHTML='<h1>'+esc(s.alias)+'</h1>'+bookReview(o,s);detail.scrollIntoView();return}
 detail.innerHTML='<h1>'+esc(s.alias)+'</h1>'+reportCard(s,false)+statement(account(o,s,c))+breakdown(o)+review(o,s,true)+table(['Reflection','Answer'],reflections.map((r,i)=>[r,s['final'+i]]))+'<details><summary>All submitted fields including incomplete work</summary>'+table(['Field','Value'],Object.entries(s).filter(([k])=>!k.endsWith('sig')))+'</details>'
 detail.scrollIntoView()
 }
}
