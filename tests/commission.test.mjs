import test from 'node:test'
import assert from 'node:assert/strict'
import {days} from '../north_pole/commission/content.mjs'
import {money,read,calendar,simulated,roundDiv,plan} from '../north_pole/commission/engine.mjs'
import {check,status,matches} from '../north_pole/commission/questions.mjs'
import {overview,config,encode,decode} from '../north_pole/commission/model.mjs'
import {profile} from './commission-profile.mjs'
test('two complete purchasing profiles and repeated deliveries',()=>{
 const a=overview(profile(),{}),b=overview(profile(true),{})
 assert.equal(a.complete,12);assert.equal(b.complete,12)
 assert.notEqual(a.stats.total,b.stats.total)
 assert.deepEqual(a.schedule.map(r=>r.units),[1,3,6,10,15,21,28,36,45,55,66,78])
 assert.equal(a.schedule.at(-1).gifts,364)
 assert.deepEqual(a.modules.map(m=>m.n*(13-m.n)),[12,22,30,36,40,42,42,40,36,30,22,12])
 assert.equal(a.stats.animals,184);assert.equal(a.stats.trees,12);assert.equal(a.stats.rings,40)
 assert.equal(a.schedule.reduce((v,r)=>v+r.cost,0),a.stats.total)
 assert.equal(a.modules[5].a.packages,5);assert.equal(a.modules[5].a.unused,14)
 assert.equal(a.modules[9].a.packages,23);assert.equal(a.modules[9].a.unused,4)
 assert.equal(a.modules[0].a.need,10.5)
 assert.equal(a.modules[0].a.packages,1)
 assert.equal(a.modules[0].a.unitPrice,80)
 assert.equal(b.modules[0].a.unitPrice,71)
 assert.equal(a.rows.find(x=>x.id==='d7i1').need,9600)
 console.log(a.questions.length,money(a.stats.total),money(b.stats.total))
})
test('price edit invalidates only affected work, save roundtrip, config, alternate',()=>{
 const s=profile(),old=overview(s,{}),id=days[0].focus.id
 s[id+'price']='20.95'
 const x=overview(decode(encode(s)),{})
 assert.equal(x.complete,11)
 assert.equal(x.stats.total-old.stats.total,100)
 assert.equal(status(s,x.modules[0].qs[0]),'Correct')
 assert.equal(status(s,x.modules[0].qs.at(-2)),'Review changed inputs')
 assert.equal(overview(s,{care:'14'}).stats.food,x.stats.food*2)
 s[id+'discount']='10';s[id+'ship']='2.31'
 const p=plan(days[0],s,{goods:'7.25'})
 assert.equal(p.a.savings,210);assert.equal(p.a.sales,137);assert.equal(p.a.total,2253)
 s.pick1='B';assert.equal(plan(days[0],s,{}).rows.filter(r=>r.category==='Food')[0].id,id+'B')
 assert.throws(()=>decode('{"version":1}'))
 assert.throws(()=>decode(encode({alias:'abc',q1_0:[]})))
 assert.throws(()=>config({links1:'javascript:alert(1)'}))
 assert.throws(()=>config({care:'-1'}))
})
test('equivalence, currency, units and attempts',()=>{
 assert.equal(read('$1,234.50'),1234.5)
 assert.equal(read('1 3/4 lb','lb'),1.75)
 assert.ok(matches({expected:.75},'6/8'));assert.ok(matches({expected:58.33,unit:'%'},'58.33%'))
 assert.equal(roundDiv(105,10),11)
 const s=profile(),q=overview(s,{}).questions[0]
 const t={[q.id]:'0'};check(t,q);t[q.id]='20 ft';check(t,q)
 assert.equal(t[q.id+'first'],'no');assert.equal(t[q.id+'attempts'],'2')
})
test('reuse, first purchase shipping, care horizon and service taxation',()=>{
 const s=profile()
 s.d11i2Bbasis='once';s.pick11='B';s.d11i2Bship='20'
 const o=overview(s,{goods:'10',service:'5',other:'1',care:'10'})
 const pipes=o.modules[10].b
 assert.equal(pipes.category,'Equipment')
 assert.equal(pipes.at(10).total,0)
 assert.equal(pipes.at(11).total,pipes.at(12).total)
 assert.equal(pipes.at(12).freight,2000)
 assert.equal(o.rows.find(r=>r.id==='d7i6').need,180)
 assert.equal(o.rows.find(r=>r.id==='d8i0').sales,11000)
 assert.equal(o.modules[0].a.at(1).packages,1)
 assert.equal(o.modules[0].a.at(12).packages,1)
 assert.equal(o.modules[0].b.at(12).packages,1)
})
test('reprice a secondary line without disturbing other investigations',()=>{
 const s=profile()
 s.d1i1price='53.10'
 const o=overview(s,{})
 assert.equal(o.complete,11)
 assert.equal(o.correct,o.questions.length-1)
 assert.equal(status(s,o.modules[0].qs.at(-1)),'Review changed inputs')
})
test('documented evidence can be required independently of arithmetic',()=>{
 const s=profile()
 const o=overview(s,{evidence1:'yes',evidence5:'yes'})
 assert.equal(o.modules[0].done,true)
 assert.equal(o.modules[4].done,false)
 assert.equal(o.correct,143)
 assert.equal(o.researched,6)
 assert.equal(o.badges.includes('Research Specialist'),false)
})

import {arrivals} from '../north_pole/commission/yard.mjs'
test('front yard replays completed orders without duplicating equipment or charging again',()=>{
 const s=profile(),o=overview(s,{})
 for(const day of o.schedule){
 const groups=arrivals(o.modules,day.n)
 assert.equal(groups.reduce((t,g)=>t+g.count,0),day.gifts)
 assert.equal(groups.reduce((t,g)=>t+g.spent,0),day.total)
 assert.equal(groups.reduce((t,g)=>t+g.added,0),day.cost)
 }
 assert.equal(arrivals(o.modules,12)[6].lines.find(r=>r.id==='d7i1').newPacks,0)
 delete s.done1
 assert.equal(arrivals(overview(s,{}).modules,1).length,0)
})

import {arrange,clock,gate,route,routine,valid,wishes} from '../north_pole/commission/life.mjs'
test('estate keeps paths clear, saves decor and unlocks furniture',()=>{
 const s=profile()
 const layout=arrange(s,0)
 assert.equal(valid(layout),true)
 assert.equal(valid({...layout,sofa:25}),false)
 assert.equal(valid({...layout,sofa:gate}),false)
 assert.equal(valid({...layout,sofa:28}),true)
 s.place_sofa='28'
 const upgraded=arrange(decode(encode(s)),12)
 assert.equal(upgraded.sofa,28)
 assert.equal(Object.keys(upgraded).length,12)
 for(const tile of Object.values(upgraded))assert.ok(route(gate,tile,new Set(Object.values(upgraded))))
})
test('wishes follow actions only and leave expenses and achievements intact',()=>{
 const s=profile(),before=overview(s,{})
 assert.ok(routine(s,'tea'))
 assert.equal(routine(s,'tea'),false)
 routine(s,'basket');routine(s,'tree')
 assert.deepEqual(wishes(s),[])
 assert.equal(s.stars,'3')
 assert.equal(clock(s).label,'Shift 1 · 10:00 am')
 for(let j=4;j<24;j++)routine(s,'fire')
 assert.equal(clock(s).label,'Shift 2 · 8:00 am')
 assert.equal(wishes(s).length,3)
 assert.equal(overview(s,{}).stats.total,before.stats.total)
 assert.equal(overview(s,{}).complete,12)
})

import {prepare,periods,receipt,submitted} from '../north_pole/commission/course.mjs'
import {fields} from '../north_pole/commission/model.mjs'
test('short route prices twelve verses and preserves the submitted report through free play',()=>{
 const s={alias:'Jolly'},c={}
 assert.deepEqual(periods(c),[3,6,9,12])
 assert.deepEqual(periods({periods:'3'}),[4,8,12])
 assert.deepEqual(periods({periods:'5'}),[3,6,9,12,13])
 for(const d of days){
  prepare(d,s,c,fields)
  s['pick'+d.n]=d.n%2?'A':'B'
  const m=overview(s,c).modules[d.n-1]
  assert.equal(m.short.length,2)
  for(const q of m.short){s[q.id]=String(q.expected);check(s,q)}
  s['signed'+d.n]='yes'
 }
 const o=overview(s,c)
 assert.equal(o.course.count,12)
 assert.equal(o.complete,0)
 assert.equal(o.course.checks[0].expected,364)
 assert.equal(o.course.checks[1].expected,o.stats.total/100)
 for(const q of o.course.checks){s[q.id]=String(q.expected);check(s,q)}
 s.takeaway='The pond required a continuous pump.'
 receipt(overview(s,c),s)
 s.d1i1price='111'
 const revised=overview(s,c)
 assert.equal(revised.course.count,11)
 assert.equal(submitted(decode(encode(s))).total,o.stats.total)
 assert.notEqual(revised.stats.total,o.stats.total)
 assert.equal(overview(s,{evidence2:'yes'}).course.count,10)
})
test('classroom preparation respects existing quotes and teacher closures',()=>{
 const s={d1i1product:'Student choice'}
 prepare(days[0],s,{},fields)
 assert.equal(s.d1i1product,'Student choice')
 assert.equal(s.d1i1price,undefined)
 prepare(days[1],s,{off2:'yes'},fields)
 assert.equal(s.d2i0price,undefined)
})

import {account,trade,finance} from '../north_pole/commission/bank.mjs'
test('same purchases can earn a profit or loss without changing the class total',()=>{
 const s=profile(),o=overview(s,{}),initial=o.stats.total
 for(const choice of ['A','B']){
  const run={...s},c={fund:'170000'}
  for(let day=1;day<=12;day++){
   assert.ok(trade(o,run,c,day,choice))
   assert.equal(trade(o,run,c,day,choice),false)
  }
  const a=account(o,decode(encode(run)),c)
  assert.ok(a.finished)
  assert.equal(a.profit>0,choice==='B')
  assert.equal(a.profit,a.sales-initial-a.upgrades)
  assert.equal(overview(run,c).stats.total,initial)
  assert.equal(a.cash-a.debt-a.bills,a.start+a.profit)
  assert.equal(a.history[0].percent,choice==='A'?70:105)
  assert.equal(a.history[3].percent,choice==='A'?140:105)
  assert.equal(a.history[1].bonus,choice==='A'?0:40)
 }
})
test('loans are not revenue and never compound on reload',()=>{
 const s=profile(),o=overview(s,{}),c={fund:'0',interest:'5'}
 assert.equal(trade(o,s,c,1,'B'),false)
 assert.ok(finance(o,s,c,10010))
 const a=account(o,decode(encode(s)),c)
 assert.equal(a.debt,10511)
 assert.equal(a.interest,501)
 assert.equal(a.cash,0)
 assert.equal(a.bills,o.stats.total-10010)
 assert.equal(a.profit,-o.stats.total-501)
 assert.equal(finance(o,s,c,1,true),false)
 assert.ok(finance(o,s,c,14000000))
 const b=account(o,s,c)
 assert.equal(finance(o,s,c,b.debt+1,true),false)
 assert.ok(finance(o,s,c,10000,true))
 const after=account(o,s,c)
 assert.equal(after.profit,b.profit)
 assert.equal(after.cash,b.cash-10000)
 assert.equal(after.debt,b.debt-10000)
 assert.equal(after.cash-after.debt-after.bills,after.start+after.profit)
 assert.throws(()=>config({interest:'101'}))
 assert.throws(()=>decode(encode({...s,market:'AAABX'})))
 assert.throws(()=>decode(encode({...s,bankBook:'[[1,-100,0]]'})))
})
test('game waits for filed orders and never duplicates a revised charge',()=>{
 const s=profile()
 delete s.done1
 const o=overview(s,{})
 assert.equal(trade(o,s,{},1,'A'),false)
 const before=account(o,s,{})
 s.done1='yes'
 const next=overview(s,{})
 assert.equal(account(next,s,{}).purchases-before.purchases,next.modules[0].total)
 assert.ok(trade(next,s,{},1,'A'))
 delete s.done1
 assert.equal(trade(overview(s,{}),s,{},2,'A'),false)
 s.done1='yes'
 assert.equal(trade(overview(s,{}),s,{},1,'A'),false)
 assert.equal(account(next,s,{}).purchases,next.stats.total)
})
