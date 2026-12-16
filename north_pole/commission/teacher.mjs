import {account} from './bank.mjs'
import {statement} from './bankview.mjs'
import {submitted} from './course.mjs'
import {catalogView} from './catalogview.mjs'
import {reportCard} from './classview.mjs'
import {days,reflections} from './content.mjs'
import {config,decode,overview,visitRules} from './model.mjs'
import {money} from './engine.mjs'
import {studentReview} from './student-route.mjs'
import {codePattern,shortcutKey} from './day-shortcut.mjs'
import {button,field,esc,join,table,download,breakdown,review} from './ui.mjs'
const main=document.querySelector('main')
const c=await fetch('classroom.json',{cache:'no-store'}).then(r=>r.json()).then(config).catch(()=>({}))
const f=(...args)=>field(c,...args),yn=['yes','no']
const published=Object.freeze({...c})
let roster=[]
main.innerHTML=`<h1>North Pole Teacher Office</h1>
<nav aria-label="Teacher tools"><a href="./">Open student game</a> · <a href="#student-access">Student access</a> · <a href="#day-shortcuts">Day shortcut codes</a> · <a href="#class-settings">Class settings and catalog</a> · <a href="#class-review">Review student work</a> · <a href="exchange-teacher.html">Winter Exchange desk</a></nav>
<section id="student-access"><h2>Get students into the game</h2>
<p>Share the student game link. Returning students choose <strong>Continue a saved visit</strong> and enter their existing agent code. New students choose <strong>Save my visit</strong> to create a code. For another Chromebook, students use <strong>Save progress</strong> to keep a backup in their own school Drive. Then they choose <strong>Restore a backup</strong> on the Holly House opening screen and select that file.</p>
<p>For a live class, open the <a href="exchange-teacher.html">Winter Exchange desk</a> on your school host, create or open a class, and choose <strong>Link existing agent codes</strong>. Match each code to a seat and give each student their own Class ID and seat key privately. Students open their saved visit, then use <strong>Exchange → Join your class</strong>.</p>
<p>Open the <a href="../winter/teacher.html">earlier catalog teacher office</a> to review work from the original Mr. Ledger catalog.</p></section>
<section id="day-shortcuts"><h2>Day shortcut codes</h2>
<p>Share the code for the day students should open. They choose <strong>Use a day shortcut</strong> and enter the day code and their own private agent code. Unfinished earlier days are credited at standard supplier prices with their order rewards. Students do the math and pay for the assigned gift with their Christmas Card.</p>
<p>Leave a code blank to turn off that shortcut. To change codes, download classroom.json and publish it through the existing repository workflow.</p>
<div class="grid">${join(days,d=>f(shortcutKey(d.n),'Day '+d.n+' · '+d.title,null,`maxlength="32" pattern="${codePattern}" autocomplete="off"`))}</div>
${button('settings','Download classroom.json')} <p role="status" data-settings-status></p></section>
<p>Use the settings below to prepare a classroom.json file for a repository publisher. Keep credentials in the school host's sign-in page. Review student exports in a private browser session.</p>
<details id="class-settings"><summary>Classroom settings & quotations</summary>
<div class="grid">${f('guided','Show guided directions (default yes)',yn)}${f('optionalActivities','Show optional activities (default yes)',yn)}${f('fund','Starting play dollars (25000)')}${f('interest','One-time loan interest % (5)')}${f('periods','Class periods (4)',['3','4','5'])}${f('closed','Close house (default no)',yn)}${f('care','Care days (7)')}${join(['goods','service','other'],k=>f(k,k+' tax % (0)'))}${f('calculator','Calculator (yes)',yn)}${f('hints','Hints (yes)',yn)}${f('difficulty','Difficulty',['Standard','Challenge'])}</div>
<p>For each day, verify each destination and obtain district approval before adding HTTPS links, one per line. Leave empty for printed sources and simulations. The model uses the quantities below. Preserve geometry and stated schedules when editing. Adjust background instructions to explain changes.</p>
${join(days,d=>`<details><summary>${d.n} · ${d.title}</summary>${f('off'+d.n,'Disable day',yn)}${f('evidence'+d.n,'Require one researched price (no)',yn)}${f('brief'+d.n,'Extra instructions','long')}${f('links'+d.n,'Approved URLs','long')}
${join(d.items,x=>`<fieldset><legend>${x.name} · ${x.unit} / ${x.basis}</legend><div class="grid">${f(x.id+'name','Specification')}${f(x.id+'qty','Required ('+x.qty+')')}${f(x.id+'price','Simulated USD ('+x.price+')')}${f(x.id+'pack','Size ('+x.pack+')')}${x===d.focus?f(x.id+'Bprice','Alternative USD')+f(x.id+'Bpack','Alternative size'):''}</div></fieldset>`)}</details>`)}
${button('settings','Download classroom.json')}</details>
<details><summary>Edit the purchasing catalog</summary>${catalogView(c,true)}${button('settings','Download classroom.json')}</details><p role="alert" id="issue"></p>
<h2 id="class-review">Class review</h2><p>Import student exports to see unfinished purchases, requests for help and repeated attempts as of the save. Versioned visits use their saved catalog. No files are uploaded.</p>
<label>Student files<input type="file" id="files" multiple accept=".json"></label><section id="class"></section><section id="detail"></section>`
main.oninput=e=>{const k=e.target.dataset.key;if(k)c[k]=e.target.value}
const summary=document.querySelector('#class'),detail=document.querySelector('#detail')
document.querySelector('#files').onchange=async e=>{
 roster=[];detail.innerHTML=''
 let errors=[]
 for(const file of e.target.files){
 try{
 if(file.size>4000000)throw Error()
 const s=decode(await file.text()),rules=visitRules(s,config(c)),o=overview(s,rules)
 const a=account(o,s,rules),progress=studentReview(o,s,rules)
 roster.push({s,o,progress,record:{agent:s.alias,catalog:rules.catalogVersion||'Legacy quotes',events:a.history.length,profitCents:a.profit,cashCents:a.cash,debtCents:a.debt,billsCents:a.bills,classGifts:o.course.count,teacherCreditedDays:o.modules.filter(m=>m.shortcutCredit).map(m=>m.n),submittedCents:submitted(s)?.total??null,completed:o.complete,quotes:o.entries,researched:o.researched,correct:o.correct,attempted:o.attempted.length,first:o.first,cents:o.stats.total,objective:progress.current.instruction,unfinishedGift:progress.current.day??null,askedForHelp:progress.askedForHelp,repeatedUnsuccessful:progress.repeated.map(q=>q.id)}})
 }catch{errors.push(file.name)}
 }
 const common=new Map()
 for(const {progress} of roster)for(const q of progress.missed){
  const report=common.get(q.id)||{prompt:q.prompt,count:0}
  report.count++;common.set(q.id,report)
 }
 const missed=[...common.values()].sort((a,b)=>b.count-a.count)
 summary.innerHTML=esc(errors.length?'Skipped invalid files or settings · '+errors.join(', '):'')+table(['Agent','Gifts finished','Class report','Current objective','Needs help','Repeated misses'],roster.map(({record:r})=>[r.agent,r.classGifts,r.submittedCents==null?'Pending':money(r.submittedCents),r.objective,r.askedForHelp?'Asked for help':'',r.repeatedUnsuccessful.length]))+join(roster,({s},i)=>button('review:'+i,'Review '+esc(s.alias)))+(roster.length?button('summary','Export class summary'):'')+(missed.length?'<h3>Frequently missed questions</h3>'+table(['Question','Students'],missed.map(x=>[x.prompt,x.count])):'')
}
main.onclick=e=>{
 const [kind,id]=(e.target.dataset.action||'').split(':')
 if(kind==='settings'){
 const message=e.target.closest('#day-shortcuts')?.querySelector('[data-settings-status]')||document.querySelector('#issue')
 try{
 const priceKeys=[...new Set([...Object.keys(c),...Object.keys(published)])].filter(k=>k.startsWith('product_'))
 if(priceKeys.some(k=>(c[k]||'')!==(published[k]||''))&&(!c.catalogVersion||c.catalogVersion===published.catalogVersion))
  throw Error('Give the edited prices a new catalog version before downloading.')
 download('classroom.json',JSON.stringify(config(c),null,2))
 message.textContent='Publish the downloaded file through the existing repository workflow.'
 }
 catch(err){message.textContent=err.message}
 }
 if(kind==='summary')download('class-summary.json',JSON.stringify(roster.map(x=>x.record),null,2))
 if(kind==='review'){
 const {s,o,progress}=roster[id]
 detail.innerHTML='<h1>'+esc(s.alias)+'</h1><h2>Current objective</h2><p>'+esc(progress.current.title+' · '+progress.current.instruction)+'</p>'+(progress.repeated.length?table(['Still working on','Attempts'],progress.repeated.map(q=>[q.prompt,s[q.id+'tries']])):'')+reportCard(s,false)+statement(account(o,s,visitRules(s,c)))+breakdown(o)+review(o,s,true)+table(['Reflection','Answer'],reflections.map((r,i)=>[r,s['final'+i]]))+'<details><summary>All submitted fields including incomplete work</summary>'+table(['Field','Value'],Object.entries(s).filter(([k])=>!k.endsWith('sig')))+'</details>'
 detail.scrollIntoView()
 }
}
