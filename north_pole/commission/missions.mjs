import {money} from './engine.mjs'
import {status} from './questions.mjs'
import {button,esc,field,join,table} from './ui.mjs'
import {itemList} from './catalogview.mjs'
import {missionWorld} from './progression.mjs'
import {learningHelp} from './student-route.mjs'

const phases=[
 ['Set the pen’s size','Mark the floor','Order the mesh','Weigh the pen supplies','Check the supports'],
 ['Split the seed','Stock the feed shelf','Label an equal share','Split the dovecote bill'],
 ['Lay out the run','Fill the two-week feeder','Count the eggs','Check the hen price','Budget each egg'],
 ['Convert the cage width','Weigh the seed bag','Draw the cage floor','Mark the cage volume','Compare the second cage'],
 ['Read the gold stamp','Compare 18-karat gold','Label the purity','Weigh the gold in the order','Redeem a coupon'],
 ['Mark the meadow fence','Draw the meadow','Leave room for the gate','Stock goose feed','Value the fence offcuts'],
 ['Dig the pond','Fill the cistern','Set the pump timer','Cut the pond liner','Budget the pump power'],
 ['Book dairy workers','Pay their wages','Choose quart bottles','Count pint servings','Check cup servings','Price a gallon'],
 ['Book a rehearsal','Schedule the stage','Pay the dancers','Apply a costume discount','Plan the break'],
 ['Survey the floor','Mark the room edge','Convert the trim length','Order the tiles','Pay the troupe'],
 ['Schedule the pipers','Pay the performance fee','Pay for practice','Check the rental discount'],
 ['Weigh the drum kits','Load the van','Check spare capacity','Book the vans','Pay the drummers','Apply the rental discount']
]
const standard=['Read the unit price','Check the feed price','Pack the order','Record the leftovers','Calculate the tax','Prepare the shipment','Compare the merchants','Total the order']
export const missionLabels=m=>m.qs.map((q,i)=>{
 const fixed=phases[m.n-1]
 if(i<fixed.length)return fixed[i]
 if(q.prompt.startsWith('Place the lumber'))return 'Purchase the lumber'
 if(q.prompt.startsWith('Book the equipment van'))return 'Reserve the equipment van'
 if(q.prompt.includes('entire investigation cost')||q.prompt.startsWith('Add each delivered line'))return standard[7]
 if(q.prompt.includes('per ounce'))return standard[1]
 if(q.skill==='packs')return standard[2]
 if(q.prompt.includes('unused amount'))return standard[3]
 if(q.prompt.includes('sales tax'))return standard[4]
 if(q.prompt.includes('delivered total'))return standard[5]
 if(q.skill==='compare')return standard[6]
 return standard[0]
})
export function fractionTiles(q){
 if(q.id==='q2_2')return {size:16,mode:'fraction'}
 if(q.id==='q5_0')return {size:12,mode:'numerator'}
 return null
}
function taskAid(m,q,s){
 const model=fractionTiles(q)
 if(model){
  const selected=(s['tiles_'+q.id]||'').split(',').map(Number).filter(Boolean)
  return `<figure class="task-aid"><div class="fraction-model fraction-builder" style="--cells:${model.size}" aria-label="Build a fraction of the whole">
  ${join(Array.from({length:model.size},(_,i)=>i+1),i=>button('shade:'+q.id+'/'+i,String(i),'aria-pressed="'+selected.includes(i)+'"'))}</div>
  <figcaption>Tap equal parts to build your answer. You can also type your own calculation.</figcaption></figure>`
 }
 if(q.skill==='packs'){
  const value=/^\d+$/.test(s[q.id]||'')?Number(s[q.id]):0
  return `<figure class="task-aid"><div class="actions">${button('quantity:'+q.id+'/-1','Remove a package',value?'':'disabled')}
  <output>${value} in the cart</output>${button('quantity:'+q.id+'/1','Add a package')}</div>
  <figcaption>Set the cart quantity, then check that it covers the full order.</figcaption></figure>`
 }

 const n=m.n
 if(/per ounce|fraction|purity|gold|portions|karat/.test(q.prompt.toLowerCase())){
  const size=n===5?24:8
  const count=n===5?14:/3\/4/.test(q.prompt)?6:1
  return `<figure class="task-aid"><div class="fraction-model" aria-hidden="true" style="--cells:${size}">${join(Array.from({length:size},(_,i)=>i),i=>`<i${i<count?' class="filled"':''}></i>`)}</div><figcaption>${n===5?'A gold stamp compares parts out of 24.':'Start with one whole split into eight equal parts.'}</figcaption></figure>`
 }
 if(/floor|perimeter|wall|pond|cage|fence|liner/.test(q.prompt.toLowerCase())&&n<=10){
  const sizes={1:['6 ft','4 ft'],3:['6 ft','5 ft'],4:['3 ft','2 ft'],6:['80 ft','40 ft'],7:['60 ft','40 ft'],10:['30 ft','24 ft']}
  if(sizes[n])return `<figure class="task-aid"><div class="measure-diagram"><span>${sizes[n][0]}</span><span>${sizes[n][1]}</span></div><figcaption>Plan view · use the dimensions in the task.</figcaption></figure>`
 }
 if(/hours|7:15|rehearsal|show/.test(q.prompt.toLowerCase())&&n>=8){
  const times=n===8?['7:15','8:15','9:15','9:45']:n===9?['1:15 rehearsal','2:45 break','4:00 show','5:00 end']:['Setup','Practice','Performance','Pack up']
  return `<figure class="task-aid"><ol class="mission-clock">${join(times,t=>'<li>'+t+'</li>')}</ol><figcaption>Check which time is paid before writing the total.</figcaption></figure>`
 }
 if(n===12&&/van|kits|trips/.test(q.prompt))
  return '<figure class="task-aid"><div class="van-aid" aria-hidden="true">▣ ▣ ▣ ▣ ▣</div><figcaption>One van has five spaces and a 200 lb equipment limit. Each kit weighs 45 lb.</figcaption></figure>'
 return ''
}
export function workshopMath(m,s,c){
 if(!m.qs.length)return '<h2>Open the catalog first</h2>'+button('step:1','Visit the shop')
 const titles=missionLabels(m)
 const selected=m.qs[Number(s['task'+m.n])]||m.qs.find(q=>status(s,q)!=='Correct')||m.qs.at(-1)
 const index=m.qs.indexOf(selected)
 const current=status(s,selected)
 const tries=Number(s[selected.id+'tries'])||0
 const hints=c.hints!=='no'&&c.difficulty!=='Challenge'&&!s.challenge
 const help=learningHelp(selected)
 const good=current==='Correct'
 const next=m.qs.slice(index+1).find(q=>status(s,q)!=='Correct')||m.qs.find(q=>status(s,q)!=='Correct')
 const reference=m.catalog?itemList(m,c,{totals:true,override:[m.a,...m.rows.filter(r=>r!==m.a&&r!==m.b)]}):
  table(['Offer','Package','Price','Shipping'],[m.a,m.b].map((x,i)=>[i?'B':'A',x.pack+' '+x.unit,money(x.p),money(x.freight)]))
 return `<section class="mission-math">
 <div class="mission-top">${missionWorld(m,s)}<div><h2>The workbench</h2><p>${m.correct} of ${m.qs.length} work orders ready. Every check opens part of this site plan.</p>
 <details><summary>Work orders</summary><div class="actions">${join(titles,(label,i)=>button('task:'+i,(status(s,m.qs[i])==='Correct'?'✓ ':'')+label,i===index?'aria-current="step"':''))}</div></details></div></div>
 <article class="math-work-order" id="${selected.id}">
 <div class="eyebrow">Work order ${index+1} of ${m.qs.length}</div>
 <h3>${titles[index]}</h3><p>${esc(selected.prompt)}</p>${taskAid(m,selected,s)}
 <div class="actions">${field(s,selected.id,selected.unit==='USD'?'Amount in dollars':selected.unit?'Answer in '+selected.unit:'Your answer',selected.options,selected.options?'':'inputmode="decimal"')}
 ${button('check:'+selected.id,'Check My Answer')}</div>
 <p role="status">${good?'✓ '+titles[index]+' complete. Added to the workbench.':current==='Try again'?(hints?esc(selected.hints[0]||help[tries>1?1:0]):'Check your numbers and the unit the question asks for.') :''}</p>
 ${hints&&!good?`<details><summary>Get a hint</summary><p>${esc(selected.hints[0]||help[0])}</p><details><summary>Show a strategy</summary><p>${esc(selected.hints[1]||help[1])}</p><details><summary>See an example</summary><p>${esc(help[2])}</p></details></details></details>`:''}
 ${good?`<details><summary>See the calculation</summary>${esc(selected.formula)} = ${esc(selected.expected)} ${selected.unit}</details>`:''}
 ${good?(next?button('task:'+m.qs.indexOf(next),'Next work order →'):button('step:3','Choose the final order →')):''}
 </article>
 <details><summary>Catalog, quantities and charges</summary>${reference}</details>
 </section>`
}
