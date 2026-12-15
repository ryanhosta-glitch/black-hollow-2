import {sampleOffer,money} from './engine.mjs'
import {status} from './questions.mjs'

export function periods(c){
 return ({3:[4,8,12],4:[3,6,9,12],5:[3,6,9,12,13]})[c.periods]||[3,6,9,12]
}

// Only prepare untouched lines. Student quotes, even unfinished ones, take priority.
export function prepare(d,s,c,fields){
 if(c['off'+d.n]==='yes')return
 for(const item of d.items)for(const alt of item===d.focus?[false,true]:[false]){
  const id=item.id+(alt?'B':'')
  if(fields.some(k=>s[id+k]))continue
  for(const [k,v] of Object.entries(sampleOffer(d,item,c,alt)))s[id+k]=v
 }
}
function question(id,expected,unit,variables,prompt,hint,formula){
 return {id,expected,unit,prompt,hint,formula,signature:JSON.stringify([expected,variables])}
}
export function core(m,s){
 const n=m.n,choice=s['pick'+n],line=choice==='B'?m.b:m.a
 if(!m.qs.length||!['A','B'].includes(choice))return []
 const rest=m.total-line.total
 const fees=money(line.savings)+' discount, '+money(line.sales)+' tax and '+money(line.freight)+' shipping'
 return [
  question('units'+n,n*(13-n),'',n,
   'Send '+n+' gift '+(n===1?'unit':'units')+' each day from Day '+n+' through Day 12. How many of this gift over the whole song?',
   'Count both the first and last day. Multiply the number of deliveries by the group size.',
   n+' × '+(13-n)),
  question('bill'+n,m.total/100,'USD',m.rows.map(r=>[r.id,r.p,r.pack,r.need,r.savings,r.sales,r.freight]),
   'Buy '+line.packages+' package(s) of '+line.name+' at '+money(line.p)+' each. Apply '+fees+'. All other items for this verse cost '+money(rest)+' altogether. What is the full verse cost in dollars?',
   'Multiply the number of packages by the price. Subtract the discount, then add tax, shipping and other costs. Use cents.',
   line.packages+' × '+money(line.p)+' − '+money(line.savings)+' + '+money(line.sales)+' + '+money(line.freight)+' + '+money(rest))
 ]
}
export function course(modules,s,c){
 const stops=periods(c)
 const filed=modules.filter(m=>m.done||m.coreDone)
 const next=modules.find(m=>!m.done&&!m.coreDone&&c['off'+m.n]!=='yes')
 const units=modules.map(m=>m.n*(13-m.n)),costs=modules.map(m=>m.total)
 const checks=[
  question('songCount',units.reduce((a,b)=>a+b,0),'',units,'How many gift units did the client promise altogether?','Add the gift counts from all twelve rows. The partridge and its tree count as one.','Sum of the twelve gift counts'),
  question('songCost',costs.reduce((a,b)=>a+b,0)/100,'USD',costs,'How much money does the client need for the whole song?','Add the verse costs once each. Repeated deliveries are already included.','Sum of the twelve verse costs')
 ]
 const ready=filed.length===12
 const passed=ready&&checks.every(q=>status(s,q)==='Correct')&&s.takeaway?.trim().length>=20
 return {stops,next,count:filed.length,ready,checks,passed:!!passed}
}
export function receipt(o,s){
 if(!o.course.passed)return
 // Preserve a dated submission independently of further experimentation.
 s.receipt=JSON.stringify({date:new Date().toLocaleDateString(),reflection:s.takeaway,
  rows:o.modules.map(m=>[m.title,m.n*(13-m.n),s['pick'+m.n],m.total,m.researched]),
  total:o.stats.total,day12:o.schedule.at(-1).cost})
}
export function submitted(s){
 if(!s.receipt)return null
 const r=JSON.parse(s.receipt)
 const cents=x=>Number.isSafeInteger(x)&&x>=0
 if(!r||typeof r.date!=='string'||typeof r.reflection!=='string'||!cents(r.day12)||!cents(r.total)||
 !Array.isArray(r.rows)||r.rows.length!==12||!r.rows.every((a,i)=>Array.isArray(a)&&a.length===5&&typeof a[0]==='string'&&a[1]===(i+1)*(12-i)&&['A','B'].includes(a[2])&&cents(a[3])&&cents(a[4]))||
 r.rows.reduce((v,a)=>v+a[3],0)!==r.total)throw Error('Invalid class report')
 return r
}
