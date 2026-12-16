import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog,freeze,checkRules} from '../north_pole/winter/catalog.mjs'
import {overview,encode,decode} from '../north_pole/winter/model.mjs'
import {attempt,answered} from '../north_pole/winter/procurement.mjs'
import {calculate} from '../north_pole/winter/arithmetic.mjs'
import {choices} from '../north_pole/winter/orders.mjs'
import {account} from '../north_pole/winter/bank.mjs'
export function student(config={},alternate=false){
 const s={alias:'Winter26',edition:freeze(config),entered:'yes'}
 for(const [n,options] of Object.entries(choices)){
  for(const [key,,ids] of options)s['opt'+n+key]=key==='liner'||alternate?ids.at(-1):ids[0]
 }
 return s
}
function solve(s,q){
 assert.ok(Number.isFinite(q.answer),q.label)
 s[q.id]='99999999999';attempt(s,q);assert.ok(!answered(s,q),q.label)
 s[q.id]=String(q.answer);attempt(s,q);assert.ok(answered(s,q),q.label)
}
export function complete(s){
 for(let n=1;n<=12;n++){
  const m=overview(s,{}).next
  assert.equal(m.n,n)
  for(const q of m.qs)solve(s,q)
  s[m.base+'Why']='I chose enough supplies for all the animals.'
  s[m.base+'Filed']='yes'
 }
 const o=overview(s,{})
 assert.equal(o.complete,12)
 for(const q of o.final)solve(s,q)
 s.bookFinished='yes'
 return overview(decode(encode(s)),{})
}
test('frozen catalog and safe expressions',()=>{
 const b=catalog()
 assert.equal(Object.keys(b).length,144)
 assert.equal(b.AN06.price,191250)
 assert.equal(b.FD01.pack,50)
 assert.equal(b.CN02.tier[1],394)
 assert.throws(()=>checkRules({bookAN01Type:'Verified retail price'}))
 assert.throws(()=>checkRules({bookTax:'222'}))
 assert.equal(calculate('4 × 10.78'),43.12)
 assert.equal(calculate('2 1/2 + 6/8'),3.25)
 assert.ok(Number.isNaN(calculate('alert(3)')))
 assert.ok(Number.isNaN(calculate('1/0')))
})
test('every input across all twelve full investigations and inventory balances',()=>{
 const s=student({bookPath:'Full'}),o=complete(s)
 assert.ok(o.finished)
 assert.equal(o.final[0].answer,364)
 assert.equal(o.total,account(o,s,{}).purchases)
 assert.equal(o.total,overview(s,{bookAN01Cost:'999'}).total)
 const find=(n,id)=>o.modules[n-1].season.lines.find(r=>r.id===id)
 assert.equal(find(1,'CN02').packs,96)
 assert.equal(find(1,'CN02').discount,96*44)
 assert.equal(find(1,'CN01').discount,48*108)
 assert.equal(find(1,'FD01').packs,1)
 assert.equal(find(1,'BD01').remaining,1.5)
 assert.equal(find(2,'BD01').start,1.5)
 assert.equal(find(3,'FD02').packs,2)
 assert.equal(find(4,'FD06').need,11.8125)
 assert.equal(find(7,'PD05').packs,18)
 assert.equal(find(7,'PD15').full,44431)
 assert.equal(find(8,'DY04').packs,2)
 assert.equal(find(9,'PF05').packs,9)
 assert.equal(find(10,'PF01').packs,22)
 assert.equal(find(11,'PF10').packs,44)
 assert.equal(find(12,'TP05').full,1517)
 for(const m of o.modules){
  for(const inv of [m.first,m.season]){
   assert.equal(inv.sales,Math.round(inv.taxable*725/10000))
   assert.equal(inv.total,inv.lines.reduce((t,r)=>t+r.full-r.discount,0)+inv.sales)
   for(const r of inv.lines){
    assert.ok(Math.abs(r.start+r.packs*r.pack-r.need-r.remaining)<1e-6)
    assert.ok(r.remaining>=0)
   }
  }
  assert.equal(m.rows.reduce((v,r)=>v+r.at(12).total,0),m.total)
 }
 console.log(o.correct,o.total,encode(s).length)
 s.opt1tree='TR02'
 assert.equal(overview(s,{}).complete,0)
})
test('alternate products, teacher prices, taxes and short route',()=>{
 const s=student({bookPath:'Short',bookTax:'0',bookAN01Cost:'19.99'},true)
 const o=complete(s)
 assert.equal(o.modules[0].first.lines.find(x=>x.id==='AN01').price,1999)
 assert.equal(o.modules[0].first.sales,0)
 assert.equal(o.modules[10].season.lines.find(x=>x.id==='PF11').packs,11)
 assert.ok(o.finished)
})

import {way,sites,plots,layout,edit,itinerary,store} from '../north_pole/winter/village.mjs'
import {trade,finance} from '../north_pole/winter/bank.mjs'

test('full estate has paths to every store and display, including expansion plots',()=>{
 const blocks=new Set([...sites,...plots])
 assert.equal(blocks.size,sites.length+plots.length)
 for(let i=0;i<121;i++){
  const path=way(104,i,blocks)
  assert.ok(path,'reachable '+i)
  assert.ok(path.every(t=>!blocks.has(t)))
  if(!blocks.has(i))assert.equal(path.at(-1)??104,i)
 }
 const slots=layout({})
 assert.equal(edit(slots,1,'place',slots[0][0]),null)
 assert.equal(edit(slots,1,'place',sites[1]),null)
 const rotated=edit(slots,1,'rotate')
 assert.equal(rotated[1][1],1)
 const stored=edit(rotated,1,'store')
 assert.equal(stored[1][0],-1)
 assert.deepEqual(edit(stored,1,'auto'),rotated)
 assert.deepEqual(layout({villageMap:JSON.stringify(rotated)}),rotated)
 assert.throws(()=>decode(encode({alias:'Elf123',villageMap:'[]'})))
 assert.equal(new Set(Object.values(catalog()).map(store)).size,9)
})
test('village and returning seasons keep all answers, loans, purchases and equipment',()=>{
 const s=student(),o=complete(s)
 assert.ok(o.finished)
 assert.equal(itinerary(o,s).action,'go:festival')
 s.place_sofa='26';s.stars='15';s.coat='2'
 assert.ok(finance(o,s,{},100000))
 for(let i=1;i<=12;i++)assert.ok(trade(o,s,{},i,'A'))
 const old=decode(encode(s)),a=account(o,s,{})
 s.villageVersion='1';s.villageMap=JSON.stringify(edit(layout(s),0,'rotate'))
 const restored=decode(encode(s))
 for(const [k,v] of Object.entries(old))assert.equal(restored[k],v,k)
 assert.equal(JSON.stringify(account(overview(restored,{}),restored,{})),JSON.stringify(a))
 s.fairs=s.market;delete s.market;s.season='1'
 const next=account(overview(s,{}),s,{})
 for(const k of ['sales','debt','cash','bills','profit','purchases','interest','upgrades'])assert.equal(next[k],a[k],k)
 assert.ok(trade(o,s,{},1,'A'))
 assert.ok(account(o,s,{}).profit>a.profit)
 assert.equal(overview(s,{}).total,o.total)
})
