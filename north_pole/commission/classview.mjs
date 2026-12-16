import {esc,button as btn,field,join,table} from './ui.mjs'
import {money,sum} from './engine.mjs'
import {status} from './questions.mjs'
import {submitted} from './course.mjs'
import {itemList,productPicture} from './catalogview.mjs'
import {priceTypes} from './catalog.mjs'
import {missionWorld} from './progression.mjs'
import {learningHelp} from './student-route.mjs'
import {guide} from '../winter/guide.mjs'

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
 <p>Choose a present, work out what it needs, and send its order. Your project appears in the village.</p>
 <details><summary>How deliveries repeat</summary><p>A gift that starts on Day 10 arrives on Days 10, 11 and 12. Plan for all its deliveries in the same order.</p></details>
 ${next?launch(next,'Continue with Day '+next.n+' →'):ready?finish():'Your teacher has closed the remaining cases.'}
 ${join(stops,(end,i)=>{
 const start=stops[i-1]||0
 const list=o.modules.slice(start,Math.min(12,end))
 const complete=list.length&&list.every(m=>m.done||m.coreDone)
 return `<article><h2>Period ${i+1} · ${list.length?'Days '+(start+1)+'–'+end:'Final accounting'}${complete?' ✓':''}</h2>
 <div class="actions">${join(list,m=>btn('lesson:'+m.n,esc(m.n+' · '+m.title)+`<small class="gift-status">${m.done||m.coreDone?'Completed':s['pick'+m.n]||s['units'+m.n]||s['visit'+m.n]?'In Progress':'Not Started'}</small>`,c['off'+m.n]==='yes'?'disabled':''))}
 ${i===stops.length-1?(ready?finish():'Then add up the twelve invoices and explain a hidden cost.') : ''}</div></article>`
 })}${r?'</details>':''}`
}
function problems(qs,s,c){
 return join(qs,q=>{
 const state=status(s,q),tries=+s[q.id+'tries']||0
 const help=learningHelp(q),hints=c.hints!=='no'&&c.difficulty!=='Challenge'&&!s.challenge
 const unit=q.unit==='USD'?'dollars':q.unit
 const message=state==='Open'?'':state==='Correct'?'✓ Correct':state==='Review changed inputs'?'The order changed. Check this answer again.':state==='Check edit'?'Check your updated answer.':hints?help[tries>1?1:0]:'Check your numbers and the unit the question asks for.'
 return `<article class="answer">
 ${field(s,q.id,q.prompt+(unit?' (answer in '+unit+')':''),null,'inputmode="decimal" placeholder="'+(q.unit==='USD'?'Dollars and cents, like 14.50':'Enter your answer')+'"')}
 <div role="status">${esc(message)}</div>
 ${hints?`<details class="math-help"><summary>Get a hint</summary><p>${esc(help[0])}</p><details><summary>Show a strategy</summary><p>${esc(help[1])}</p><details><summary>See an example</summary><p>${esc(help[2])}</p></details></details></details>`:''}</article>`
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
 const label=picked?'✓ Selected supplier':'Choose '+(k==='A'?'this supplier':'this alternative')
 return `<button class="quoteCard" data-action="choose:${k}" aria-pressed="${picked}">
 <small>${esc(r.vendor)}</small><strong>${productPicture(r)} ${esc(r.product)}</strong>
 <span class="price-fact">${money(r.p)} for ${esc(r.pack)} ${esc(r.unit)}</span>
 <span>For ${esc(factors[r.basis])}</span>
 ${Number(r.discount)>0?'<span>'+esc(r.discount)+'% discount</span>':''}
 ${r.freight>0?'<span>'+money(r.freight)+' shipping</span>':''}
 <small>${r.pricing?esc(priceTypes[r.pricing]):r.source==='Simulation'?'Simulated classroom quote':esc(r.source)}</small>
 <b>${label}</b></button>`
}
const purchaseFacts=q=>q?.purchase?`<div class="cost-facts" aria-label="Numbers for this calculation">
 <strong>${productPicture(q.purchase)} ${esc(q.purchase.product)}</strong>${q.kind==='pond'?'<span>1 cubic foot holds 7.48 gallons</span>':`<span class="price-fact">${money(q.purchase.p)} for ${esc(q.purchase.pack)} ${esc(q.purchase.unit)}</span>${['demand','trips'].includes(q.kind)?'':`<span>Amount needed · ${esc(q.purchase.need)} ${esc(q.purchase.unit)}</span>`}`}</div>`:''
const billGroups=[
 ['Trees and planting',r=>r.category==='Trees'||r.catalogId?.startsWith('TR')],
 ['Gifts and care',r=>['Animals','Food','Bedding','Water','Maintenance','Supplies'].includes(r.category)],
 ['Buildings and equipment',r=>['Housing','Construction','Equipment'].includes(r.category)],
 ['Delivery and services',()=>true]
]
function billLines(m,s){
 const sections=billGroups.map(([label],i)=>({label,rows:[],key:'subtotal'+m.n+'_'+i}))
 for(const row of m.rows)sections[billGroups.findIndex(([,includes])=>includes(row))].rows.push(row)
 return `<section class="bill-groups" aria-label="Prices to add to your order"><p>Open every group and add the ${m.rows.length} prices in the <strong>Cost with fees</strong> column. Use each price once.</p>
 ${btn('show-bill','Show every price','aria-expanded="false"')}
 ${join(sections.filter(group=>group.rows.length),({label,rows,key},i)=>`<details ${i===0?'open':''}><summary>${esc(label)} · ${rows.length} ${rows.length===1?'item':'items'}</summary>
 ${table(['Item','Cost with fees'],rows.map(r=>[r.product,money(r.total)]))}${field(s,key,'Your subtotal for '+label+' (optional)',null,'inputmode="decimal"')}</details>`)}</section>`
}
function purchaseReceipt(m,paid=false){
 const rows=m.rows
 const costs=[
  ['Items before fees',sum(rows,'extended')],
  ['Discounts',-sum(rows,'savings')],
  ['Tax',sum(rows,'sales')],
  ['Shipping fees',sum(rows,'freight')]
 ]
 return `<section class="purchase-receipt" aria-label="${paid?'Paid receipt':'Order receipt preview'}">
 ${table(['Item','Quantity','Price per pack','Line total'],rows.map(r=>[r.product,r.packages+' × '+r.pack+' '+r.unit,money(r.p),money(r.total)]))}
 <dl class="receipt-totals">${join(costs.filter(([label,amount])=>amount||label==='Items before fees'),([label,amount])=>`<dt>${label}</dt><dd>${money(amount)}</dd>`)}
 <dt><strong>${paid?'Total paid':'Total to pay'}</strong></dt><dd><strong>${money(m.total)}</strong></dd></dl>
 <p><small>Line totals include applicable discounts, tax and shipping fees. The delivery vehicle and other services are listed with the items.</small></p></section>`
}
function payForGift(m,guest){
 if(m.coreDone||m.done)return `<p>✓ Paid · ${money(m.total)}. Your project is in the village.</p>${btn('go:yard','See my delivery')}
 <details><summary>View paid receipt</summary>${purchaseReceipt(m,true)}</details>`
 return `<p>✓ Your math checks out. Review what you’ll buy, then pay with your pretend Christmas Card.</p>
 <details id="pay-order"><summary>Review & pay for this gift</summary>
 <p><strong>${money(m.total)}</strong> pays for the whole order, including standard supplies, delivery and any fees.</p>
 <img class="christmas-card" src="assets/christmas-card.jpg" width="760" height="507" loading="lazy" alt="BlackHollow Christmas Estate student rewards card">
 ${purchaseReceipt(m)}
 <form id="card-payment">
 <label>${guest?'Create a private agent code':'Confirm your private agent code'}<input id="card-code" type="password" minlength="3" maxlength="32" pattern="[-a-zA-Z0-9_]{3,32}" autocomplete="off" autocapitalize="none" spellcheck="false" required aria-describedby="card-code-help"></label>
 <p id="card-code-help">${guest?'Choose 3–32 letters, numbers, dashes or underscores. This saves your visit and approves the pretend payment.':'Use the same code you entered to open this visit.'}</p>
 <p id="card-status" role="status"></p>
 <button>Pay ${money(m.total)} with Christmas Card</button></form></details>`
}
function catalogLesson(m,s,c,guest){
 const selected=s['pick'+m.n]
 const ready=m.qs.length&&!m.missingResearch
 const work=m.short.find(q=>status(s,q)!=='Correct')
 const heading=work?.id.startsWith('units')?'Count the gifts':work?.id.startsWith('order')?'Work out the supply cost':'Add up this gift order'
 const offers=ready?`<div class="quoteGrid">${offer(m.a,'A',selected==='A',c)}${offer(m.b,'B',selected==='B',c)}</div>`:'<p>Some prices are missing. Ask your teacher to check this gift.</p>'
 const invoice=work?.id.startsWith('bill')
 const unitCheck=m.short.find(q=>q.id.startsWith('units')&&status(s,q)==='Correct')
 const birdPrice=m.n===1&&m.short.find(q=>q.id==='order1'&&status(s,q)==='Correct')
 return `<div class="eyebrow">The Cost of Christmas · Day ${m.n} of 12</div>
 ${selected?`<h1>${m.title}</h1>`:guide(m,'choose','Pick one offer for this gift. Its price, pack size or delivery terms can change your total.')}
 <div class="mission-top">
 <div class="class-work-order">
 ${selected&&m.short.length?`<h2 tabindex="-1">${work?heading:'Order ready to send'}</h2>
 ${unitCheck?`<p class="checked-count">✓ ${esc(s[unitCheck.id])} gifts planned across the deliveries.</p>`:''}
 ${birdPrice?`<p class="checked-count">✓ Birds added to your basket · ${money(Math.round(birdPrice.expected*100))} before tax and shipping.</p>`:''}
 ${work?`${purchaseFacts(work)}${invoice?billLines(m,s):''}${problems([work],s,c)}
 ${btn('verify-order:'+work.id,work.id==='order1'?'Check Price & Add to Basket':invoice?'Check gift total':'Check My Answer')}`:
  payForGift(m,guest)}
 <details><summary>Change supplier</summary><p>A different offer can change quantities and prices. Check any affected answers again.</p>${offers}</details>`:`<h2>Choose a supplier</h2>${offers}`}
 </div>${missionWorld(m,s)}</div>
 <p class="gift-list-help">Use this list to look up prices, pack sizes and items for Day ${m.n}. Work out the highlighted supply question and check the whole order. The other supplies are listed for you to review before paying.</p>
 <details><summary>See all items and price sources for this gift</summary>
 <p>These are the items planned for this order. Looking here doesn’t buy anything. Use the price sources if you want to see where the numbers came from.</p>
 ${itemList(m,c,{totals:invoice||Boolean(m.coreDone||m.done),showOrder:invoice||Boolean(m.coreDone||m.done)})}</details>
 <details><summary>Gift notes and other ways to play</summary><p>${esc(m.background)} ${esc(c['brief'+m.n])}</p>
 <div class="actions">${c.optionalActivities!=='no'?btn('day:'+m.n,'Extra math for this gift'):''}${btn('go:course','All gifts')}</div></details>`
}
export function lesson(m,s,c,o,guest=false){
 if(m.catalog)return catalogLesson(m,s,c,guest)
 const {stops}=o.course
 const index=stops.findIndex(end=>end>=m.n)
 const ready=m.qs.length&&!m.missingResearch
 const selected=s['pick'+m.n]
 const work=m.short.find(q=>status(s,q)!=='Correct')
 const evidence=m.missingResearch?'Your teacher needs one real price. Open the research desk, choose an item and switch its evidence type to Research. Enter the real price and cite the listing or price sheet.':'Finish incomplete quotes at the research desk, then come back here.'
 return `<div class="eyebrow">Class mission · Period ${index+1} · Day ${m.n} of 12 · Stop after Day ${stops[index]}</div>
 <h1>${m.title}</h1>
 <div class="trail" aria-label="Day progress">${join(o.modules,x=>'<span class="'+(x.n===m.n?'current':x.coreDone||x.done?'filed':'')+'">'+(x.n!==m.n&&(x.coreDone||x.done)?'✓':x.n)+'</span>')}</div>
 <details><summary>Read the gift notes</summary><p>${esc(m.background)} ${esc(c['brief'+m.n])}</p></details>
 ${ready&&m.short.length?`<div class="class-work-order"><h2 tabindex="-1">${work?.id.startsWith('units')?'Count the deliveries':work?'Total the invoice':'Order ready to send'}</h2>
 ${work?problems([work],s,c)+btn('verify-order:'+work.id,'Check My Answer'):payForGift(m,guest)}
 ${work?.id.startsWith('bill')?`<details><summary>See the other costs in this gift</summary>${table(['Item','Cost including fees'],m.rows.filter(r=>r!==m.a&&r!==m.b).map(r=>[r.name,money(r.total)]))}</details>`:''}
 </div>`:''}
 ${ready?`<details ${selected?'':'open'}><summary>Choose a supplier</summary><div class="quoteGrid">${offer(m.a,'A',selected==='A',c)}${offer(m.b,'B',selected==='B',c)}</div></details>`:`<p>${evidence}</p>`}
 <details><summary>Price sources and gift notes</summary>${btn('sources','Review or edit prices')}${btn('go:course','All gifts')}</details>`
}
export function checkpoint(o,n){
 const m=o.modules[n-1],{next,stops,ready}=o.course
 const end=stops.includes(n)&&o.modules.slice(0,n).every(x=>x.done||x.coreDone)
 return `<div class="eyebrow">Gift complete · ${o.course.count}/12</div><h1>${m.title} · ${money(m.total)}</h1>
 <p>✓ Gift filed. You budgeted for ${m.n*(13-m.n)} gift units. Your order is now in the front yard.</p>
 <details><summary>View paid receipt</summary>${purchaseReceipt(m,true)}</details>
 ${end&&stops.at(-1)!==n?'<h2>Period complete · a good place to stop</h2><p>Check the save status above. Come back with the same agent code or export your work.</p>':''}
 <div class="actions">${ready?finish():next?launch(next,'Next · Day '+next.n):''}
 ${btn('go:course','Period plan')}${btn('go:yard','See deliveries')}${btn('go:files','Save & export')}</div>`
}
export function audit(o,s,c){
 if(!o.course.ready)return planView(o,s,c)
 const work=o.course.checks.find(q=>status(s,q)!=='Correct')
 const costs=work?.id==='songCost'
 return `<h1>One promise, twelve invoices</h1>
 ${work?`<p>${costs?'Add the full cost of each gift order. These amounts already include every delivery.':'Add the number of gifts from each finished order.'}</p>
 ${table(['Gift',costs?'Full cost':'Gift count'],o.modules.map(m=>[m.title,costs?money(m.total):m.n*(13-m.n)]))}
 ${problems([work],s,c)}${btn('verify-final:'+work.id,'Check My Answer')}`:
 `<p>✓ ${esc(s.songCount)} gifts · ${money(o.stats.total)} for all twelve orders.</p>
 ${field(s,'takeaway','What hidden cost surprised you? Explain using a number from your work (at least 20 characters).','long')}
 ${btn('submitCourse',s.receipt?'Update my class report':'Save my class report')}`}`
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
