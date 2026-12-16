import {sampleOffer,money,roundDiv} from './engine.mjs'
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
export function giftCount(n){
 const deliveries=13-n
 return question('units'+n,n*deliveries,'',n,
  'Send '+n+' gift '+(n===1?'unit':'units')+' each day from Day '+n+' through Day 12. How many of this gift over the whole song?',
  'Count both the first and last day. Multiply the number of deliveries by the group size.',
  n+' × '+deliveries)
}
export function core(m,s){
 const n=m.n,choice=s['pick'+n],line=choice==='B'?m.b:m.a
 if(!m.qs.length||!['A','B'].includes(choice))return []
 if(m.catalog)return catalogChecks(m,line)
 const rest=m.total-line.total
 const fees=money(line.savings)+' discount, '+money(line.sales)+' tax and '+money(line.freight)+' shipping'
 return [
  giftCount(n),
  question('bill'+n,m.total/100,'USD',m.rows.map(r=>[r.id,r.p,r.pack,r.need,r.savings,r.sales,r.freight]),
   'Buy '+line.packages+' package(s) of '+line.name+' at '+money(line.p)+' each. Apply '+fees+'. All other items for this verse cost '+money(rest)+' altogether. What is the full verse cost in dollars?',
   'Multiply the number of packages by the price. Subtract the discount, then add tax, shipping and other costs. Use cents.',
   line.packages+' × '+money(line.p)+' − '+money(line.savings)+' + '+money(line.sales)+' + '+money(line.freight)+' + '+money(rest))
 ]
}
function catalogChecks(m,line){
 const n=m.n
 const materials=m.rows.find(r=>r.category==='Construction')
 const wages=m.rows.find(r=>r.category==='Labor')
 const transport=m.rows.findLast(r=>r.category==='Transportation')
 const pond=m.rows.find(r=>r.category==='Water')
 const tax=m.rows.find(r=>r.sales>0)
 const work={
  1:['cost',line],2:['demand',line],3:['packs',line],4:['tax',tax||line],5:['discount',m.a],
  6:['demand',materials],7:['pond',pond||materials],8:['wages',wages],9:['wages',wages],
  10:['packs',materials],11:['cost',line],12:['trips',transport]
 }[n]
 // The class poster mentions a 5% simulated coupon even when offer A is selected.
 const [kind,item]=work
 const price=money(item.p),name=item.name
 const repeats=13-n
 const qty=item.qty+' '+item.unit
 const frequency={gift:n*repeats+' gift units',delivery:repeats+' deliveries',once:'one shared order',
  care:n*repeats+' birds × their full care days',daily:'all operating days'}[item.basis]
 const cost=item.extended/100
 const data={
  cost:[cost,'USD','What do '+item.packages+' packages of '+name+' cost at '+price+' each before fees?',item.packages+' × '+price],
  demand:[item.need,item.unit,'How much '+name+' is needed? Allow '+qty+' for each of '+frequency+'. See the item list for the care days if needed.',qty+' × '+frequency],
  pond:[item.need,item.unit,'How many gallons fill a 60 ft × 40 ft × 4 ft pond? Use 7.48 gallons per cubic foot.','60 × 40 × 4 × 7.48'],
  packs:[item.packages,'','How many packages of '+name+' cover '+item.need+' '+item.unit+' at '+item.pack+' per package?',item.need+' ÷ '+item.pack+' rounded up'],
  wages:[cost,'USD','Pay for '+item.need+' hours of '+name+' at '+price+' per '+item.pack+' h. What are the wages before fees?',item.need+' × '+price+' ÷ '+item.pack],
  tax:[item.sales/100,'USD','What is the sales tax on '+name+' at '+item.rate/100+'% of '+money(item.extended-item.savings)+'? Round to cents.',money(item.extended-item.savings)+' × '+item.rate/100+'%'],
  discount:[roundDiv(item.extended*5,100)/100,'USD','How much would a 5% classroom coupon save on '+name+' with a base charge of '+money(item.extended)+'?',money(item.extended)+' × 5%'],
  trips:[item.need,'trip','The van fits four drum kits by weight. How many trips will get twelve kits to the hall?', '12 ÷ 4']
 }[kind]
 const [value,unit,prompt,formula]=data
 const signature=m.rows.map(r=>[r.id,r.p,r.pack,r.need,r.savings,r.sales,r.freight])
 return [giftCount(n),
  {...question('order'+n,value,unit,[item.id,item.p,item.pack,item.need,item.rate],prompt,'Use the package size, rate or quantity shown on the order.',''+formula),purchase:item,kind},
  question('bill'+n,m.total/100,'USD',signature,'Add the delivered prices on the itemized order. What is the full cost of this gift across the song?', 'Add each item once, including labor, supplies and transport.',m.rows.map(r=>money(r.total)).join(' + '))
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
 const creditedDays=o.modules.filter(m=>m.shortcutCredit).map(m=>m.n)
 s.receipt=JSON.stringify({date:new Date().toLocaleDateString(),reflection:s.takeaway,
  ...(creditedDays.length?{creditedDays}:{}),
  rows:o.modules.map(m=>[m.title,m.n*(13-m.n),m.shortcutCredit?'A':s['pick'+m.n],m.total,m.researched]),
  total:o.stats.total,day12:o.schedule.at(-1).cost})
}
export function submitted(s){
 if(!s.receipt)return null
 const r=JSON.parse(s.receipt)
 const cents=x=>Number.isSafeInteger(x)&&x>=0
 if(!r||typeof r.date!=='string'||typeof r.reflection!=='string'||!cents(r.day12)||!cents(r.total)||
 (r.creditedDays!==undefined&&(!Array.isArray(r.creditedDays)||new Set(r.creditedDays).size!==r.creditedDays.length||!r.creditedDays.every(day=>Number.isInteger(day)&&day>=1&&day<=11)))||
 !Array.isArray(r.rows)||r.rows.length!==12||!r.rows.every((a,i)=>Array.isArray(a)&&a.length===5&&typeof a[0]==='string'&&a[1]===(i+1)*(12-i)&&['A','B'].includes(a[2])&&cents(a[3])&&cents(a[4]))||
 r.rows.reduce((v,a)=>v+a[3],0)!==r.total)throw Error('Invalid class report')
 return r
}
