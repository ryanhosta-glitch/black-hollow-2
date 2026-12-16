import {itinerary,market,town,compare,ornaments,trophies,festival,sparkAnswer,shops,store,symbols} from './village.mjs'
import {guide} from './guide.mjs'
import {esc,join,field,button as btn,table} from './ui.mjs'
import {money,roundDiv,fixed,sum} from './engine.mjs'
import {directory,source} from './catalogview.mjs'
import {choices,buckets} from './orders.mjs'
import {notes} from './workshop.mjs'
import {answered,attempt} from './procurement.mjs'
import {calculate} from './arithmetic.mjs'
import {estateHTML} from './estate.mjs'
import {yard} from './yard.mjs'

const go=(where,name)=>btn('go:'+where,name)
const start=m=>btn('shop:'+m.n,(m.done?'View':'Open')+' Day '+m.n+' · '+m.title+' →')
const menu=()=>`<div class="actions">${go('house','12 presents')}${go('catalog','Price book')}${go('supplies','Supply shelf')}${go('ledger','My invoices')}${go('calendar','Delivery calendar')}${go('reference','Care & construction')}</div>`
const count=m=>m.qs.length
const code=m=>m.base+'Page'
const completed=(p,s)=>p.questions.every(q=>answered(s,q))
const clues=['A rustle of feathers','Soft cooing','Breakfast eggs','A tiny chorus','Something shiny','A loud honk','A splash','A cold milk jug','Silk slippers','A springy stage','A windy tune','A thunderous beat']
function home(o,s,c){
 const m=o.next,first=m?.n===1&&!m.correct
 const spots=[['go:calendar','Clock · Count deliveries',46,14],['go:play','Fireplace · Explore in 3D',43,69],['go:catalog','Books · Find prices',93,15],['go:ledger','Ledger · Check bills',69,67],['go:yard','Window · Visit yard',27,25],['bell','Ring the bell',20,67],['bird','Meet the partridge',91,51]]
 return `<section class="study" aria-label="Mr. Ledger’s Christmas study">
 ${s.pear?'<span class="ornament" title="Golden pear earned">🍐</span>':''}
 ${ornaments(o)}<div class="speech"><strong>Mr. Ledger · Head Owl</strong>
 <p>${first?'Hoot! That partridge stole my flowerpot. The pear tree arrives in ten minutes! Help me get the soil.':m?o.complete+' of 12 orders sent. '+esc(itinerary(o,s).label)+'.':'All twelve orders are in. What did Christmas cost?'}</p>
 ${m?c['off'+m.n]==='yes'?'Ask your teacher to open this present.':btn('shop:'+m.n,(m.correct?'Continue':'Open')+' present '+m.n+' →'):o.finished?go('festival','Join the parade →')+go('audit','My report'):go('audit','Add it up →')}</div>
 ${join(spots,([action,title,x,y])=>btn(action,'✦',`class="glint" title="${title}" aria-label="${title}" style="left:${x}%;top:${y}%;--y:${y}"`))}
 <div class="boxes">${join(o.modules,x=>btn(x.unlocked?'shop:'+x.n:'clue:'+x.n,'<span>'+(x.done?'✓':x.n)+'</span>',`class="parcelBox ${x===m?'lit':''}" aria-label="Present ${x.n} · ${x.done?'delivered':x.unlocked?'open':'listen for a clue'}"`))}</div></section>`
}
function choose(m,o,s){
 return `${m.n===7?'<p>The pond measures 30 × 20 ft. Add a 3 ft side and 2 ft overlap at both ends of each measurement. Pick one sheet that fits.</p>':''}
 ${join(choices[m.n],([key,label,ids])=>`<h3>${label}</h3><div class="grid">${join(ids,id=>{
 const p=o.book[id]
 return `<div class="shopTag"><small>${shops[store(p)]}</small>${btn('pick:'+id,`<b>${id} · ${esc(p.name)}</b><br>${esc(p.spec)} · ${money(p.price)}`,'aria-pressed="'+(s['opt'+m.n+key]===id)+'"')}${source(p,false,o.c.bookLinks==='yes')}</div>`
 })}</div>`)}
 ${m.selected?btn('begin','Start my shopping list →'):'<p>Choose one option from each group.</p>'}`
}
function inputs(qs,s,c){
 return join(qs,q=>{
 const ok=answered(s,q),tries=+s[q.id+'Tries']||0
 const same=s[q.id+'Mark']===q.sig
 const help=same&&!ok&&tries&&c.hints!=='no'&&c.difficulty!=='Challenge'
 const unit=q.unit==='USD'?'dollars':q.unit
 return `<div class="mathline">${field(s,q.id,q.label+(unit?' · '+unit:''),null,'placeholder="Your answer"')}
 <div role="status">${ok?'✓ Correct':tries?same?'Try again':'Check this again. Your order changed.':''}</div>
 ${help?`<details><summary>Get a hint</summary><p>${q.unit==='packs'?'You can buy only whole packs. Check how much fits in one.':q.unit==='USD'?'Use dollars and cents. Round only the final cost.':'Find the quantities in the directions. Check your units.'}</p>
 ${tries>=2?'<p>'+esc(q.formula)+'</p>':''}
 ${tries>=3?'<details><summary>Show worked answer</summary>'+esc(q.formula)+' = '+(q.unit==='USD'?money(Math.round(q.answer*100)):esc(q.answer))+'</details>':''}</details>`:''}</div>`
 })
}
function invoiceTable(inv,totals=true){
 return table(['Item','Need','In stock','Buy','Price','Full cost','Discount'],inv.lines.map(r=>[r.id+' · '+r.name,format(r.need)+' '+r.unit,r.start,format(r.packs),money(r.price),money(r.full),totals?money(r.discount):r.tier?money(r.tier[1])+' bulk':r.id==='PF05'?'10%':'—']))
}
function format(v){return Number(v.toFixed(5))}
function card(p,m,o,c){
 const r=p.line
 if(p.type==='bags')return `<p>Our pear tree needs <b>${r.need} cubic feet</b> of soil. Each bag holds <b>${r.pack} cubic feet</b>.</p>`
 if(p.type==='pear')return `<div class="earned"><span>🍐</span> Golden pear earned!</div><p>“You saved my tree!” You need <b>${r.packs} bags</b>. Each bag costs <b>${money(r.price)}</b>.</p>`
 if(p.type==='short')return `<p>Pay once for all ${m.times} deliveries. Add the two costs, subtract the discount, then add tax.</p>
 ${table(['Order','Amount'],[['Your item · '+m.pages[0].line.name,money(m.season.lines.find(x=>x.id===m.pages[0].line.id).full)],['Everything else',money(sum(m.season.lines.filter(x=>x.id!==m.pages[0].line.id),'full'))],['Discount',money(m.season.discount)],['Tax',money(m.season.sales)]])}
 <details><summary>See all items</summary>${invoiceTable(m.season)}</details>`
 if(r)return `<div class="eyebrow">${shops[store(r)]}</div><div class="tag"><div><b>${r.id} · ${esc(r.spec)}</b><p>${r.mode==='meter'?'Billed by exact usage':'One package'} · ${r.pack} ${r.unit}</p></div><strong>${money(r.price)}</strong></div>
 <p class="job">${esc(r.why)}</p>
 ${r.mode==='cut'?'<p>Use 8 ft boards. Put two equal pieces on a board if they fit. Enter the length of the needed pieces, then count boards.</p>':r.mode==='meter'?'<p>Divide the amount by the billing unit, then multiply by its price. Keep the exact amount until the last step.</p>':'<p>Use the amount for one delivery. Divide by package size and round up to a whole package. Multiply packages by the price tag.</p>'}
 ${source(r,false,o.c.bookLinks==='yes')}`
 if(p.type==='work'){
  if(m.n===1&&o.c.bookPath!=='Full')return '<p>Pip needs a pen beside the tree. Partridges live mostly on the ground.</p>'+table(['Gift','Price'],m.first.lines.filter(x=>['TR01','TR02','AN01'].includes(x.id)).map(x=>[x.name,money(x.full)]))
  if(o.c.bookPath!=="Full"){
   const lookup={2:["HS13","HS15"],3:["HS01","HS02","HS03"],5:["JW01"],12:["LB05"]}[m.n]
   return "<p>"+notes[m.n-1]+"</p>"+(lookup?table(["Item","Price"],lookup.map(id=>{const item=o.book[id];return [id+" · "+item.name,money(item.price)+(m.n===12?" per hour":" each")]})):"")+(m.n===2?"<p>Buy two boxes and two packs.</p>":"")
  }
  const ids=new Set(m.first.lines.map(x=>x.id))
  for(const [, ,list] of choices[m.n])for(const id of list)ids.add(id)
  ids.add('CN02')
  return `<p>${notes[m.n-1]} Care period · ${o.c.care||7} days.</p>
  <details><summary>Look up my catalog prices</summary>${table(['Code','Name','Size','Price'],[...ids].map(id=>{const x=o.book[id];return [id,x.name,x.spec,money(x.price)+(x.tier?' · '+money(x.tier[1])+' at '+x.tier[0]+'+':'')]}))}</details>
  <details><summary>My checked costs</summary>${table(['Item','Cost'],o.entries.filter(e=>e.n===m.n).map(e=>[e.id+' '+e.name,money(e.full)]))}</details>`
 }
 if(p.type==="calendar"&&o.c.bookPath!=="Full")return `<p>Every day from Day ${m.n} through Day 12, send ${m.n} ${m.n===1?"bird-and-tree pair":"gifts"} from this present. Include the first and last day. How many gifts does that make in all?</p>`
 if(p.type==='calendar')return `<p>Send ${m.n} gift units on each day from Day ${m.n} through Day 12. Count both ends. One delivery costs ${money(m.first.total)}. For this comparison, imagine buying fresh supplies every time.</p>`
 if(p.type==='stock')return `<p>Plan all ${m.times} deliveries together. Your practice order is included. Subtract supplies on the shelf before buying new packages.</p>
 ${table(['Product','Need','On shelf','Package size'],p.part.map(x=>[x.id+' '+x.name,x.need+' '+x.unit,x.start,x.pack]))}`
 if(p.type==='subtotal')return table(['Group','Item','Your cost'],m.first.lines.map(x=>[x.bucket,x.id+' '+x.name,money(x.full)]))
 const inv=p.type==='invoice'?m.first:m.season
 return `<p>${p.type==='short'?'Your teacher supplies the other line amounts. Add the full costs below, subtract discounts, then add tax.':p.type==='season'?'This order covers all '+m.times+' appearances. Reuse marked equipment and pool compatible supplies. Do not add the practice bill again.':'Use only your practice order for one delivery.'}</p>
 ${p.type==='short'?invoiceTable(inv)+'<p>Teacher-supplied sales tax · '+money(inv.sales)+'</p>':(p.type==='season'?invoiceTable(inv,false):'')+table(['Group','Before discounts'],buckets.map(k=>[k,money(inv.totals[k])]))}
 <p>Simulated tax · ${inv.rate/100}% on merchandise, rental and construction after discounts. No tax on wages, transportation or shipping. Round tax to cents.</p>
 ${inv.lines.some(x=>x.id==='PF05')?'<p>Take 10% off costumes. Round that discount first.</p>':''}
 ${join(inv.lines.filter(x=>x.tier),x=>'<p>'+x.id+' · Regular price minus bulk price '+money(x.tier[1])+', times all '+x.packs+' packages.</p>')}`
}
export function shopping(m,o,s,c){

 if(m.done)return '<div class="earned">'+symbols[m.n-1]+' Ornament earned · +100 XP</div>'+guide(m,'sent',o.next?'Delivered! Visit the front yard to see your gifts, or open present '+o.next.n+'.':'Every gift is delivered! Let’s finish the report.')+`<h2>✓ Invoice filed · ${money(m.total)}</h2><div class="actions">${o.next?start(o.next):go('audit','Finish the report')}${go('town','Explore my village')}${go('yard','See your gifts')}${go('bank','Optional business game')}</div>
 ${invoiceTable(m.season)}<p>Tax ${money(m.season.sales)} · Discount ${money(m.season.discount)}</p><p>${esc(s[m.base+'Why'])}</p>${btn('revise','Revise order')}`
 if(!m.selected||s[code(m)]==='choose'){
  const missing=choices[m.n].find(([key,,ids])=>!ids.includes(s['opt'+m.n+key]))
  const task=m.selected?'Your supplies are ready. Select “Start my shopping list” below.':missing&&choices[m.n].length>1?missing[1]+'.':''
  return guide(m,'choose',task)+choose(m,o,s)
 }
 const first=m.pages.findIndex(p=>!completed(p,s))
 const limit=first<0?m.pages.length:first
 const index=Math.min(limit,Math.max(0,Number.isInteger(+s[code(m)])?+s[code(m)]:limit))
 const p=m.pages[index]
 if(!p)return guide(m,'explain')+`<h2>Last step · Explain your choice</h2>${field(s,m.base+'Why','Explain one cost or choice in your order. Write a sentence.','long')}${btn('fileOrder','File this invoice and deliver the gifts →')}`
 return guide(m,p.type)+`<div class="questSteps" aria-label="Order progress">${join([['Choose',true],['Calculate',!m.pages.some(x=>['item','bags','pear','work'].includes(x.type)&&!completed(x,s))],['Count repeats',m.pages.filter(x=>x.type==='calendar').every(x=>completed(x,s))],['Check bill',first<0],['Send',m.done]],([label,ok])=>'<span>'+(ok?'✓ ':'○ ')+label+'</span>')}</div><div class="jobProgress"><span>Step ${index+1} of ${m.pages.length}</span><progress value="${m.correct}" max="${count(m)}"></progress><span>${m.correct}/${count(m)} correct</span></div>
 <details class="cart"><summary>🛒 Cart · ${m.first.lines.length} items · ${m.correct}/${count(m)} checks</summary><p>Practice order for one delivery. You pay only when you send the final order.</p>${table(['Shop','Item','Package price'],m.first.lines.map(r=>[shops[store(r)],r.name,money(r.price)]))}</details>
 <article class="jobcard"><h2>${esc(p.title)}</h2>${card(p,m,o,c)}
 ${p.questions.some(q=>q.unit==='USD')?'<small>Round to cents. Half a cent rounds up.</small>':''}
 ${inputs(p.questions,s,c)}<div class="actions">${btn('checkOrder:'+index,'Check & continue →')}${btn('previous:'+index,index?'Previous step':'Change supplies')}</div></article>
 ${o.c.bookPath!=='Full'?'':`<details><summary>View shopping worksheet · ${m.first.lines.length} items</summary>${table(['Product','Size','Price','Need','Packages','Cost'],m.first.lines.map(x=>{
 const task=m.pages.find(t=>t.line?.id===x.id)
 const values=task?task.questions.map(q=>s[q.id]||'—'):[]
 return [x.id+' '+x.name,x.spec,money(x.price),values[0]||'Teacher line',values.length===3?values[1]:'—',values.at(-1)||'—']
 }))}</details>${menu()}`}`
}
export function supplies(o){
 const latest=new Map()
 for(const p of o.inventory)latest.set(p.pool?p.id:p.id+p.n,p)
 return `<h1>Supply shelf</h1><p>Use matching product codes first. Different feeds stay separate. Short board ends and liner scraps cannot replace whole pieces.</p>
 ${table(['Day','Item','Start','Bought','Used','Left','Pack price','Per unit','Value left'],o.inventory.map(p=>[p.n,p.id+' '+p.name,p.start,format(p.packs*p.pack),format(p.need),format(p.remaining)+' '+p.unit,money(p.tier?p.tier[1]:p.price),money(Math.round((p.tier?p.tier[1]:p.price)/p.pack)),money(p.value)]))}
 <h3>Remaining material value · ${money(sum([...latest.values()],'value'))}</h3>`
}
export function records(o,s,detail=false){
 const filed=o.modules.filter(m=>m.done)
 return `<h1>My invoices</h1><p>Only filed orders charge your card. Practice costs help you plan.</p>
 ${table(['Gift','Invoices filed','Tax','Total'],filed.map(m=>[m.title,m.times+' deliveries',money(m.season.sales),money(m.total)]))}
 ${join(filed,m=>`<details ${detail?'open':''}><summary>Day ${m.n} · ${m.title}</summary>${invoiceTable(m.season)}<p>${esc(s[m.base+'Why'])}</p></details>`)}
 <details><summary>Checked practice expenses · one delivery</summary>${table(['Day','Product','Amount','Packages','Cost'],o.entries.map(r=>[r.n,r.id+' '+r.name,format(r.need),format(r.packs),money(r.full)]))}</details>`
}
export function delivery(o,s){
 return `<h1>Count the repeats</h1><p>Each verse returns every day from its first appearance. Solve the count in each present. Count the bird and tree together.</p>
 ${table(['Verse','Per delivery','Deliveries','Gift units'],o.modules.map(m=>[m.title,m.n,m.times,m.done?m.n*m.times:'To solve']))}
 ${o.next?start(o.next):go('audit','Add up Christmas')}`
}
export function auditBook(o,s,c){
 if(o.next)return delivery(o,s)
 if(!o.finished)return guide(o.modules[11],'final')+`<p>Leave ticket sales and loans out of the bill.</p>
 ${table(['Verse','Gift units','Order total'],o.modules.map(m=>[m.title,m.n*m.times,money(m.total)]))}
 ${inputs(o.final,s,c)}${btn('finishOrder','Check my totals →')}`
 const rows=o.modules.flatMap(m=>m.rows)
 const by=fn=>sum(rows.filter(fn),'net')
 const grouped=Object.entries({Animals:by(p=>p.dep==='AN'&&p.id!=='AN07'),Housing:by(p=>p.dep==='HS'),Food:by(p=>p.dep==='FD'),...Object.fromEntries(buckets.map(k=>[k,by(p=>p.bucket===k)]))})
 const tax=o.modules.reduce((v,m)=>v+m.season.sales,0)
 const savings=o.modules.reduce((v,m)=>v+m.season.discount,0)
 const hidden=rows.filter(r=>!['AN','LB'].includes(r.dep)&&!['JW01','JW02','JW03'].includes(r.id)).sort((a,b)=>b.net-a.net)[0]
 const largest=[...o.modules].sort((a,b)=>b.total-a.total)[0]
 const index=fixed(o.c.bookIndex)
 return `<div class="eyebrow">Chief Christmas Procurement Officer · ${esc(s.alias)} · ${esc(s.bookDate)} · ${esc(o.version)}</div>
 <h1>${money(o.total)} for 364 gifts</h1>
 <p>184 gift animals, 12 pear trees, 40 rings and 140 professional engagements. Four rented cows per milking are separate. The same worker may return.</p>
 <p>Most expensive verse · ${largest.title} (${money(largest.total)}). Largest supporting line outside gift animals, rings and wages · ${esc(hidden.name)} (${money(hidden.net)}).</p>
 ${c.review?'':go('festival','Christmas parade & certificate')+go('house','Return to the house')}${btn('print','Print / Save PDF')}
 ${table(['Costs after discounts','Amount'],[...grouped,['Tax',tax],['Discounts taken',savings],['Bulk savings incl. tax',sum(o.modules,'multiBuy')],['Reuse savings incl. tax',sum(o.modules,'reused')]].map(([k,v])=>[k,money(v)]))}
 <p>Animals, housing and food are parts of merchandise. Savings are comparisons, not new deductions. The instructional tax is ${esc(o.c.bookTax||'7.25')}%.</p>
 ${index?`<p>Teacher-verified 2026 PNC repeated-gift benchmark · ${money(index)}. Difference ${money(o.total-index)} (${((o.total-index)*100/index).toFixed(2)}%).</p>`:'<p>PNC comparison pending verification of the 2026 repeated-gift figure.</p>'}
 ${records(o,s,true)}${supplies(o)}`
}
export function bookReview(o,s){
 return `<h2>2026 catalog · ${esc(o.version)}</h2><p>${o.complete}/12 filed · ${o.correct} answers correct · ${money(o.total)}</p>
 ${o.finished?auditBook(o,s,{review:true}):records(o,s)+supplies(o)}
 ${join(o.modules,m=>`<details><summary>${m.title} · ${m.correct}/${m.qs.length}</summary>
 ${table(['Task','Input','Attempts','First attempt','Current'],m.pages.flatMap(p=>p.questions.map(q=>[p.title+' · '+q.label,s[q.id],s[q.id+'Tries'],s[q.id+'First'],answered(s,q)?'Correct':'Open'])))}</details>`)}
 <details><summary>Attempt history · expression, result and revision</summary>${table(['Field','Recorded work'],Object.entries(s).filter(([k])=>k.startsWith('try_')))}</details>`
}
export function resources(o){
 return `<h1>Care & construction</h1><p>These are classroom models only. Ask qualified professionals about real care, safety and permits. Never build an enclosure from these exercises.</p>
 ${join(o.modules,m=>`<details><summary>${m.n} · ${m.title}</summary><p>${notes[m.n-1]}</p>${table(['Item','Planning rule'],m.first.lines.map(r=>[r.name,r.why]))}</details>`)}`
}
export function bookViews(o,s,c,n){
 return {town:()=>town(o,s,c),trophies:()=>trophies(o,s),festival:()=>festival(o,s,c),...Object.fromEntries(shops.slice(0,9).map((_,i)=>['store'+i,()=>market(o,s,i)])),yard:()=>yard(o,s)+'<div class="actions">'+(o.next?btn('shop:'+o.next.n,'Mr. Ledger · Open present '+o.next.n+' →'):go('audit','Finish with Mr. Ledger'))+'</div>',play:()=>estateHTML(o,c,s),house:()=>home(o,s,c),course:()=>home(o,s,c),shop:()=>shopping(o.modules[n-1],o,s,c),catalog:()=>'<h1>2026 price book</h1><p>Use these frozen prices. No outside research is needed. Capacities describe an item, not the number of items in a package.</p>'+directory(o.book,false,o.c)+menu(),
 supplies:()=>supplies(o)+menu(),ledger:()=>records(o,s)+menu(),reference:()=>resources(o)+menu(),calendar:()=>delivery(o,s),audit:()=>auditBook(o,s,c)}
}
export function useBook(action,arg,{s,c,o,n,save,navigate,notice,render,playNotes}){
 const m=o.modules[n-1]
 const again=()=>{save();navigate('shop')}
 function check(qs){
  for(const q of qs)attempt(s,q)
  const wrong=qs.find(q=>!answered(s,q))
  if(wrong){
   save();render()
   const focus=document.querySelector('[data-key="'+wrong.id+'"]')
   if(focus){
    if(!s[wrong.id]?.trim())focus.parentElement.nextElementSibling.textContent='Type your answer here.'
    focus.focus()
   }
   return false
  }
  return true
 }
 switch(action){
 case 'compare':{
  const el=document.getElementById('compare')
  el.innerHTML=compare(o,s,arg);save();el.scrollIntoView({block:'center'});return true
 }
 case 'spark':
  if(+document.querySelector('#spark').value===sparkAnswer(s)){
   s.snowStars=String((Number(s.snowStars)||0)+1);save();navigate('trophies');notice('Correct! +5 XP');playNotes()
  }else notice('Try multiplying the rows by the lights in each row.')
  return true
 case 'showGift':s.yardFocus=arg;s.yardDay='12';save();navigate('yard');return true
 case 'clue':notice(clues[+arg-1]+'… Finish present '+o.next.n+' first.');return true
 case 'bird':notice('Pip is a chukar, a kind of partridge. Give him a pen beside the tree.');return true
 case 'bell':notice('Ding! Mr. Ledger drops his biscuit. “Follow the glowing present!”');return true
 case 'pick':{
  const option=choices[n].find(([k,,ids])=>ids.includes(arg))
  if(!option||m.done)return true
  if(option[0]==='liner'&&arg!=='PD07'){notice('That sheet is too small. Add two depths and both margins to the length and width.');return true}
  s['opt'+n+option[0]]=arg;s[code(m)]='choose';again();return true
 }
 case 'begin':delete s[code(m)];again();return true
 case 'previous':s[code(m)]=+arg?String(+arg-1):'choose';again();return true
 case 'checkOrder':{
  const p=m.pages[+arg]
  if(!check(p.questions))return true
  if(p.type==='bags')s.pear='yes'
  s[code(m)]=String(+arg+1);again()
  if(p.type==='bags')return true
  notice('✓ '+(p.line?money(p.line.full)+' added to the practice bill.':'Correct!'))
  return true
 }
 case 'fileOrder':
  if(!(s[m.base+'Why']?.trim().length>=10)){notice('Write at least 10 characters about your choice.');return true}
  s[m.base+'Filed']='yes';s.yardFocus=s.yardDay=String(n);again();playNotes();return true
 case 'revise':
  if(confirm('Reopen this order? Later invoices will pause until you recheck the supplies. Your answers stay saved.')){
   delete s[m.base+'Filed'];delete s.bookFinished;s[code(m)]='choose';again()
  }
  return true
 case 'finishOrder':
  if(check(o.final)){s.bookFinished='yes';s.bookDate=new Date().toLocaleDateString();save();navigate('festival');playNotes()}
  return true
 }
 return false
}
