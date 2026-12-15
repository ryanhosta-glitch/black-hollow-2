import {esc,button as btn,field,join,table} from './ui.mjs'
import {money} from './engine.mjs'
import {status} from './questions.mjs'
import {submitted} from './course.mjs'
import {itemList} from './catalogview.mjs'
import {priceTypes} from './catalog.mjs'
import {missionWorld} from './progression.mjs'

const launch=(m,label)=>btn('lesson:'+m.n,label)
const finish=()=>btn('go:audit','Calculate the final cost →')
const keepPlaying=()=>btn('go:house','Return to Holly House')
export function banner(o,s,card){
 const {count,stops,next,ready}=o.course
 const done=submitted(s)
 const stage=next?stops.findIndex(stop=>stop>=next.n):-1
 const action=done?btn('go:course','Open my report'):ready?finish():next?launch(next,(s.last||count?'Continue':'Start')+' · Day '+next.n+' →'):'Remaining cases are closed'
 const guide=done?'Free play · Your report is safe. Explore the house or try the business game.':ready?'Add up the twelve invoices and explain one hidden cost.':next?'Period '+(stage+1)+' · Price each gift through Day '+stops[stage]+'. Then take a break.':'Check with your teacher about the remaining gifts.'
 return `<div class="pathline">
 <div class="direction"><strong>${done?'Class report saved · '+money(done.total):'Class mission · '+count+' of 12 gifts priced'}</strong>
 <span>${guide}</span></div>
 <div class="primary">${action}</div>
 ${done?'':btn('go:course','View my plan')}${card}</div>`
}
export function planView(o,s,c){
 const {stops,ready,next,count}=o.course
 const r=submitted(s)
 return `<div class="eyebrow">Class mission · ${count}/12 gifts priced</div>
 <h1>What does Christmas cost?</h1>
 ${r?reportCard(s)+keepPlaying()+'<details><summary>Revisit your working estimates</summary>':''}
 <details open><summary>How to play one day</summary><ol><li>Choose offer A or B. Use the research desk if your teacher asks for a real price.</li><li>Count the repeats. For example, a gift that starts on Day 10 arrives on Days 10, 11 and 12.</li><li>Calculate the cost, then check both answers. A filed gift appears in the yard.</li></ol></details><p>Price each verse once. Count its repeated gifts, compare two offers, then calculate the cost. The supporting items use classroom quotes unless you have already researched them. You can replace quotes at any time.</p>
 <p>Stop after one section each lesson. Your file remembers your work. The longer investigations, calendar challenges and house activities are optional.</p>
 ${next?launch(next,'Continue with Day '+next.n+' →'):ready?finish():'Your teacher has closed the remaining cases.'}
 ${join(stops,(end,i)=>{
 const start=stops[i-1]||0
 const list=o.modules.slice(start,Math.min(12,end))
 const complete=list.length&&list.every(m=>m.done||m.coreDone)
 return `<article><h2>Period ${i+1} · ${list.length?'Days '+(start+1)+'–'+end:'Final accounting'}${complete?' ✓':''}</h2>
 <div class="actions">${join(list,m=>btn('lesson:'+m.n,(m.done||m.coreDone?'✓ ':'')+m.n+' · '+m.title,c['off'+m.n]==='yes'?'disabled':''))}
 ${i===stops.length-1?(ready?finish():'Then add up the twelve invoices and explain a hidden cost.') : ''}</div></article>`
 })}${r?'</details>':''}`
}
function problems(qs,s,c){
 return join(qs,(q,i)=>{
 const state=status(s,q),tries=+s[q.id+'tries']||0
 const hints=state==='Try again'&&c.hints!=='no'&&c.difficulty!=='Challenge'&&!s.challenge
 const message=state==='Open'?'':state==='Correct'?'✓ Correct':state==='Review changed inputs'?'The order changed. Check this answer again.':'Try this one again.'
 return `<article class="answer"><div class="eyebrow">${q.id.startsWith('order')?'Prepare materials':i===0?'Count the gifts':'Calculate the cost'}</div>
 ${field(s,q.id,q.prompt,null,'placeholder="'+(q.unit==='USD'?'Dollars and cents, like 14.50':'Enter your answer')+'"')}
 <div role="status">${message}
 ${hints?esc(q.hint):''}${hints&&tries>=2?'<p>'+esc(q.formula)+'</p>':''}
 ${hints&&tries>=3?'<details><summary>Show solution</summary>'+esc(q.formula)+' = '+esc(q.expected)+'</details>':''}</div></article>`
 })
}
function offer(r,k,picked,c){
 const times=13-r.n
 const factors={
  once:'one shared purchase',
  delivery:times+' deliveries',
  gift:r.n+' per delivery × '+times+' deliveries',
  care:r.n+' birds × '+times+' deliveries × '+(c.care||7)+' care days',
  daily:(times+Number(c.care||7)-1)+' days'
 }
 const label=picked?'✓ Selected offer '+k:'Choose offer '+k
 return `<button class="quoteCard" data-action="choose:${k}" aria-pressed="${picked}">
 <small>${r.pricing?esc(priceTypes[r.pricing]):r.source==='Simulation'?'Simulated classroom quote':esc(r.source)+' · '+esc(r.vendor)}</small>
 <strong>${esc(r.product)}</strong>
 <span>${money(r.p)} per package of ${esc(r.pack)} ${esc(r.unit)}</span>
 <span>${esc(r.qty)} ${esc(r.unit)} × ${factors[r.basis]}</span>
 <span>Need ${r.need} ${esc(r.unit)} · Buy ${r.packages} package${r.packages===1?'':'s'}</span>
 <b>${label}</b></button>`
}
function catalogLesson(m,s,c){
 const selected=s['pick'+m.n]
 const ready=m.qs.length&&!m.missingResearch
 const work=m.short.find(q=>status(s,q)!=='Correct')
 const heading=work?.id.startsWith('units')?'Count the deliveries':work?.id.startsWith('order')?'Prepare the order':'Total the invoice'
 const offers=ready?`<div class="quoteGrid">${offer(m.a,'A',selected==='A',c)}${offer(m.b,'B',selected==='B',c)}</div>`:'<p>The catalog needs a usable package price for each item before this order can open.</p>'
 return `<div class="eyebrow">Aunt Holly’s gift orders · Present ${m.n}</div>
 <h1>${m.title}</h1><div class="mission-top">${missionWorld(m,s)}
 <div class="class-work-order">
 ${selected&&m.short.length?`<h2 tabindex="-1">${work?heading:'Order ready to send'}</h2>
 ${work?`${problems([work],s,c)}
 ${btn('verify-order:'+work.id,work.id.startsWith('units')?'Record deliveries':work.id.startsWith('order')?'Prepare this shipment':'Balance the invoice')}`:
  `<p>✓ The deliveries, supply order, and invoice all balance.</p>${btn('sign','Send my order →')}`}
 <details><summary>Change merchant</summary>${offers}</details>`:`<h2>Choose a merchant</h2>${offers}`}
 </div></div>
 <details ${work?.id.startsWith('bill')?'open':''}><summary>Open the itemized purchasing basket</summary>
 ${itemList(m,c,{totals:work?.id.startsWith('bill')||Boolean(m.coreDone)})}</details>
 <details><summary>Gift notes and other ways to play</summary><p>${esc(m.background)} ${esc(c['brief'+m.n])}</p>
 <div class="actions">${btn('day:'+m.n,'More work orders for this gift')}${btn('go:course','Class plan')}</div></details>`
}
export function lesson(m,s,c,o){
 if(m.catalog)return catalogLesson(m,s,c)
 const {stops}=o.course
 const index=stops.findIndex(end=>end>=m.n)
 const ready=m.qs.length&&!m.missingResearch
 const selected=s['pick'+m.n]
 const evidence=m.missingResearch?'Your teacher needs one real price. Open the research desk, choose an item and switch its evidence type to Research. Enter the real price and cite the listing or price sheet.':'Finish incomplete quotes at the research desk, then come back here.'
 return `<div class="eyebrow">Class mission · Period ${index+1} · Day ${m.n} of 12 · Stop after Day ${stops[index]}</div>
 <h1>${m.title}</h1>
 <div class="trail" aria-label="Day progress">${join(o.modules,x=>'<span class="'+(x.n===m.n?'current':x.coreDone||x.done?'filed':'')+'">'+(x.n!==m.n&&(x.coreDone||x.done)?'✓':x.n)+'</span>')}</div>
 <details><summary>Read the gift notes</summary><p>${esc(m.background)} ${esc(c['brief'+m.n])}</p></details>
 <h2>1. ${ready?'Choose an offer for '+esc(m.a.name):'Complete your research'}</h2>
 ${ready?`<div class="quoteGrid">${offer(m.a,'A',selected==='A',c)}${offer(m.b,'B',selected==='B',c)}</div>
 <details><summary>Why are we buying whole packages?</summary><p>Divide the amount you need by the package size, then round up to buy enough for every delivery.</p></details>`:`<p>${evidence}</p>`}
 <div class="actions">${btn('sources','Research or edit quotes')}${btn('go:course','Period plan')}</div>
 ${ready&&m.short.length?`<h2>2. Solve both problems for offer ${selected}</h2>
 <p>Count every delivery, including the first one. The other costs below already cover every delivery.</p>
 <details><summary>See the other costs in this verse</summary>${table(['Item','Cost including fees'],m.rows.filter(r=>r!==m.a&&r!==m.b).map(r=>[r.name,money(r.total)]))}</details>
 ${problems(m.short,s,c)}${btn('sign','3. Check answers and file this gift →')}`:'<p>Next, solve two problems and file the gift to add it to your yard.</p>'}`
}
export function checkpoint(o,n){
 const m=o.modules[n-1],{next,stops,ready}=o.course
 const end=stops.includes(n)&&o.modules.slice(0,n).every(x=>x.done||x.coreDone)
 return `<div class="eyebrow">Class mission · ${o.course.count}/12</div><h1>${m.title} · ${money(m.total)}</h1>
 <p>✓ Gift filed. You budgeted for ${m.n*(13-m.n)} gift units. Your order is now in the front yard.</p>
 ${end&&stops.at(-1)!==n?'<h2>Period complete · a good place to stop</h2><p>Check the save status above. Come back with the same agent code or export your work.</p>':''}
 <div class="actions">${ready?finish():next?launch(next,'Next · Day '+next.n):''}
 ${btn('go:course','Period plan')}${btn('go:yard','See deliveries')}${btn('go:files','Save & export')}</div>`
}
export function audit(o,s,c){
 if(!o.course.ready)return planView(o,s,c)
 return `<h1>One promise, twelve invoices</h1>
 <p>Use the full order costs here. Leave out bank loans and ticket sales. Each row includes every repeat of one verse. Add down both columns. Count a partridge with its tree as one unit and each professional visit as one engagement.</p>
 ${table(['Gift','Gift units','Full cost'],o.modules.map(m=>[m.title,m.n*(13-m.n),money(m.total)]))}
 ${problems(o.course.checks,s,c)}
 ${field(s,'takeaway','What hidden cost surprised you? Explain using a number from your work (at least 20 characters).','long')}
 ${btn('submitCourse',s.receipt?'Update my class report':'Check and save my class report')}`
}
export function reportCard(s,printable=true){
 const r=submitted(s)
 if(!r)return ''
 return `<article class="classreport"><div class="eyebrow">Christmas procurement · Agent ${esc(s.alias)} · ${esc(r.date)}</div>
 <h2>${money(r.total)} for 364 gift units</h2>
 <p>Day 12 alone added ${money(r.day12)}. This is a classroom estimate using researched or simulated quotes. Later play leaves this report unchanged.</p>
 ${table(['Verse','Units','Offer','Cost','Researched quotes'],r.rows.map(([name,count,pick,cost,research])=>[name,count,pick,money(cost),research]))}
 <p>${esc(r.reflection)}</p>${printable?btn('printClass','Print class report / Save PDF'):''}</article>`
}
