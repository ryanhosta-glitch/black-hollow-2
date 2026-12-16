import {catalog,thaw} from './catalog.mjs'
import {days} from './content.mjs'
import {choices,specifications,invoiceFor,buckets} from './orders.mjs'
import {challenges} from './workshop.mjs'
import {correct} from './arithmetic.mjs'
import {money,roundDiv,sum} from './engine.mjs'

const dollars=c=>c/100
const tag=values=>{
 let h=0
 for(const ch of JSON.stringify(values))h=(Math.imul(h,31)+ch.charCodeAt(0))>>>0
 return h.toString(36)
}
export function answered(s,q){
 return s[q.id+'Mark']===q.sig&&correct(q,s[q.id])
}
export function attempt(s,q){
 const v=s[q.id]?.trim()
 if(!v||answered(s,q))return
 const k=q.id+'Tries'
 s[k]=String((+s[k]||0)+1)
 s[q.id+'Mark']=q.sig
 const ok=correct(q,v)
 if(!s[q.id+'First'])s[q.id+'First']=ok?'yes':'no'
 s['try_'+q.id+'_'+s[k]]=JSON.stringify([v,ok,q.sig])
}
export function procurement(s){
 const {version,settings:c}=thaw(s),book=catalog(c)
 const stock={},inventory=[],entries=[],modules=[]
 let unlocked=true
 for(const d of days){
  const n=d.n,times=13-n,base='p'+n+'_'
  const specs=specifications(n,s,c,book)
  const first=invoiceFor(specs,1,{},c,false)
  const before={...stock},after={...stock}
  const season=invoiceFor(specs,times,after,c)
  const noReuse=invoiceFor(specs,times,{...before},c,true,false)
  const noBulk=invoiceFor(specs,times,{...before},c,false)
  const selected=choices[n].every(([key,,ids])=>ids.includes(s['opt'+n+key])&&(key!=='liner'||s.opt7liner==='PD07'))
  const pages=[],qs=[]
  function page(type,title,items,context={}){
   const key=type+pages.length
   const questions=items.map(([label,answer,unit,formula],j)=>{
    const id=base+key+'_'+j
    return {id,label,answer,unit,formula,sig:tag([label,answer,formula,context.line?.id])}
   })
   qs.push(...questions)
   pages.push({type,title,questions,...context})
  }
  for(const r of first.lines){
   const metered=r.mode==='meter',cut=r.mode==='cut'
   const fields=[['How much do you need?',r.need,r.unit,r.why]]
   if(!metered)fields.push(['How many whole packages?',r.packs,'packs',cut?'Cut each 6 ft piece separately. Pair the 4 ft pieces and pair the 3 ft pieces.':'Divide the amount by '+r.pack+' and round up.'])
   fields.push(['Cost before discounts and tax?',dollars(r.full),'USD',metered?'Amount ÷ '+r.pack+' × '+money(r.price):'Packages × '+money(r.price)])
   page('item',r.name,fields,{line:r})
  }
  const work=challenges(n,book,first,season,+(c.care||7))
  for(let j=0;j<work.length;j+=3)page('work','Workshop · '+(j/3+1),work.slice(j,j+3))
  const categories=buckets.filter(k=>first.lines.some(r=>r.bucket===k))
  const subtotal=categories.map(k=>[k+' subtotal',dollars(first.totals[k]),'USD','Add the '+k.toLowerCase()+' lines before discounts.'])
  page('subtotal','Sort the costs',subtotal)
  const charges=inv=>[
   ['Discounts',dollars(inv.discount),'USD','Add bulk savings and costume discounts. Use 0 when none apply.'],
   ['Taxable purchases',dollars(inv.taxable),'USD','Add merchandise, rentals and construction. Subtract discounts.'],
   ['Sales tax',dollars(inv.sales),'USD','Multiply taxable purchases by '+inv.rate/100+' ÷ 100. Round to cents.'],
   ['Invoice total',dollars(inv.total),'USD','Add every category, subtract discounts and add tax.']
  ]
  page('invoice','One delivery',charges(first))
  const extra={3:['First-week cost per egg at 15 eggs',15],8:['Cost per gallon of milk',11]}[n]
  const repeat=[
   ['Total gift units from this verse',n*times,'gifts',n+' × '+times],
   ['Cost if each order starts from scratch',dollars(first.total*times),'USD','One invoice × '+times]
  ]
  if(n===3)repeat.push(['First order cost per hen',dollars(roundDiv(first.total,3)),'USD','Invoice ÷ 3'])
  if(extra)repeat.push([extra[0],dollars(roundDiv(first.total,extra[1])),'USD','Invoice ÷ '+extra[1]])
  page('calendar','Count the repeats',repeat)
  const pooled=season.lines.filter(r=>r.pool||r.mode==='cut')
  for(let j=0;j<pooled.length;j+=2){
   const part=pooled.slice(j,j+2)
   page('stock','Use your supplies',part.flatMap(r=>[
    [r.id+' · New packages to buy',r.packs,'packs',r.mode==='cut'?'Boards per frame × deliveries':'Subtract stock from total need. Divide by package size and round up.'],
    [r.id+' · Left over',r.remaining,r.unit,'Start + (new packages × size) − total need']
   ]),{part})
  }
  if(times>1||season.total!==first.total)page('season','Your combined order',charges(season))
  if(c.bookPath!=='Full'){
   const itemIndex=[0,8,6,6,0,3,4,0,0,4,3,3][n-1]
   const focus=pages.filter(p=>p.type==='item')[itemIndex]
   const activity=pages.find(p=>p.type==='work')
   const calendar=pages.find(p=>p.type==='calendar')
   pages.splice(0,pages.length,focus,{...activity,questions:activity.questions.slice(0,1)},{...calendar,questions:calendar.questions.slice(0,1)})
   if(n===1){
    const [,bags,cost]=focus.questions
    pages.splice(0,1,{...focus,type:'bags',questions:[{...bags,label:'How many bags do we need?'}]},
     {...focus,type:'pear',questions:[{...cost,label:'What will all the bags cost together?'}]})
   }
   qs.splice(0,qs.length,...pages.flatMap(p=>p.questions))
   page('short','Finish the invoice',[['Total cost for all deliveries',dollars(season.total),'USD','Add the itemized costs. Subtract discounts and add tax.']])
  }
  const verified=qs.filter(q=>answered(s,q)).length
  const done=unlocked&&selected&&verified===qs.length&&s[base+'Filed']==='yes'&&s[base+'Why']?.trim().length>=10
  const rows=season.lines.map((r,index)=>{
   const taxable=['Merchandise','Construction','Rental'].includes(r.bucket)
   const previous=sum(season.lines.slice(0,index).filter(x=>['Merchandise','Construction','Rental'].includes(x.bucket)),'net')
   const tax=v=>roundDiv(BigInt(v)*BigInt(season.rate),10000)
   const total=r.net+(taxable?tax(previous+r.net)-tax(previous):0)
   return {...r,id:r.id,product:r.name,total,at(day){
    const count=Math.max(0,Math.min(times,day-n+1))
    if(!count)return {total:0,packages:0}
    if(r.mode==='reuse'||r.pool||r.mode==='cut')return {total,packages:r.packs}
    return {total:roundDiv(total*count,times),packages:r.packs*count/times}
   }}
  })
  const m={...d,qs,pages,first,season,rows,times,selected,correct:verified,unlocked,done:!!done,total:season.total,
   multiBuy:noBulk.total-season.total,reused:noReuse.total-season.total,base,work,quotes:[],missingResearch:false}
  modules.push(m)
  if(unlocked&&selected)for(const p of pages.filter(p=>p.line&&p.type!=='bags'))if(p.questions.every(q=>answered(s,q)))entries.push({n,...p.line})
  if(done){
   Object.assign(stock,after)
   for(const r of season.lines)if(r.pool||['cut','sheet'].includes(r.mode))inventory.push({n,...r})
  }
  unlocked=!!done
 }
 const filed=modules.filter(m=>m.done),complete=filed.length
 const next=modules[complete],total=sum(filed,'total')
 const final=[
  ['Gift units across the song',sum(filed.map(m=>({v:m.n*m.times})),'v'),'gifts'],
  ['Total cost of Christmas',dollars(total),'USD']
 ].map(([label,answer,unit],i)=>({label,answer,unit,id:'finalBook'+i,sig:tag([answer]),formula:'Add the twelve entries in this column.'}))
 const finished=complete===12&&final.every(q=>answered(s,q))&&s.bookFinished==='yes'
 return {version,c,book,modules,entries,inventory,complete,next,total,final,finished,course:{count:complete,next,ready:complete===12},stats:{total},correct:sum(modules,'correct')}
}
