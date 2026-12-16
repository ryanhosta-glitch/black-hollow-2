import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {days,commissionDays} from '../north_pole/commission/content.mjs'
import {money,read,calendar,simulated,roundDiv,plan} from '../north_pole/commission/engine.mjs'
import {check,status,matches} from '../north_pole/commission/questions.mjs'
import {overview,config,encode,decode,keyFor,visitRules,fields,grantShortcutCredit} from '../north_pole/commission/model.mjs'
import {profile} from './commission-profile.mjs'
import {helpKey,learningHelp,missionState,studentReview} from '../north_pole/commission/student-route.mjs'
import {interiorPlan,roomDoor,roomGrid} from '../north_pole/commission/interior-plan.mjs'
import {creditAccount,discoverStory,purchaseEquipment,recordCredits,validIdentity,weatherAt} from '../north_pole/commission/headquarters.mjs'
import {assignedDay,shortcutCodes} from '../north_pole/commission/day-shortcut.mjs'
import {prepare,periods,receipt,submitted} from '../north_pole/commission/course.mjs'
import {account,trade,finance,recordCommissionPay,commissionDayPay} from '../north_pole/commission/bank.mjs'
import {constructionStage,progress as estateProgress} from '../north_pole/commission/progression.mjs'

test('published shortcut codes select every day and honor current classroom closures',()=>{
 const classroom=config(JSON.parse(readFileSync(new URL('../north_pole/commission/classroom.json',import.meta.url),'utf8')))
 assert.equal(shortcutCodes(classroom).size,12)
 for(let day=1;day<=12;day++)assert.equal(assignedDay(classroom,' holly'+String(day).padStart(2,'0')+' '),day)
 assert.throws(()=>assignedDay({...classroom,off8:'yes'},'HOLLY08'),/Day 8 is closed/)
 assert.throws(()=>assignedDay({...classroom,closed:'yes'},'HOLLY08'),/Day 8 is closed/)
 assert.throws(()=>assignedDay({...classroom,dayShortcut8:''},'HOLLY08'),/did not match/)
 assert.throws(()=>config({...classroom,dayShortcut8:'holly01'}),/different shortcut codes/)
 assert.throws(()=>config({...classroom,dayShortcut8:'bad code'}),/3–32 letters/)
})

test('teacher credit gives the prior orders and benefits without replacing student work or checking the active day',()=>{
 const c=config(JSON.parse(readFileSync(new URL('../north_pole/commission/classroom.json',import.meta.url),'utf8')))
 const s={alias:'ShortcutQA',order2:'1.25',pick2:'B',scratch:'My own working'}
 grantShortcutCredit(s,c,12)
 const saved=encode(s)
 grantShortcutCredit(s,c,12)
 assert.equal(encode(s),saved)
 const initial=overview(decode(saved),c)
 assert.equal(initial.course.count,11)
 assert.equal(initial.course.ready,false)
 assert.equal(initial.correct,0)
 assert.equal(s.order2,'1.25')
 assert.equal(s.pick2,'B')
 assert.equal(initial.modules[1].shortcutCredit,true)
 assert.equal(initial.modules[11].coreDone,false)
 assert.equal(constructionStage(initial.modules[6],s),7)
 assert.equal(creditAccount(initial,s).balance,275)
 assert.equal(estateProgress(initial,s).xp,11*40)
 const bank=account(initial,s,c)
 assert.equal(bank.paidDays,11)
 assert.equal(bank.purchases,initial.modules.slice(0,11).reduce((sum,m)=>sum+m.total,0))
 assert.ok(bank.purchases>0)
 assert.equal(overview(decode(saved),{...c,goods:'20'}).stats.total,initial.stats.total)
 const day=commissionDays(c)[11]
 prepare(day,s,c,fields)
 s.pick12='B'
 for(const q of overview(s,c).modules[11].short){s[q.id]=String(q.expected);check(s,q)}
 s.signed12='yes'
 assert.equal(overview(s,c).course.ready,true)
 for(const q of overview(s,c).course.checks){s[q.id]=String(q.expected);check(s,q)}
 s.takeaway='The final delivery includes a transportation cost.'
 receipt(overview(s,c),s)
 const report=submitted(decode(encode(s)))
 assert.equal(report.rows[1][2],'A')
 assert.equal(report.rows[11][2],'B')
 assert.deepEqual(report.creditedDays,[1,2,3,4,5,6,7,8,9,10,11])
})

test('Commission credits are earned once and keep player rewards separate from orders',()=>{
 const work={alias:'SnowAgent'}
 const order={modules:[{n:1,coreDone:true},{n:2,done:false}]}
 assert.equal(validIdentity('Agent Snowflake'),true)
 assert.equal(validIdentity('<script>'),false)
 recordCredits(order,work);recordCredits(order,work)
 assert.equal(creditAccount(order,work).balance,25)
 assert.equal(purchaseEquipment(order,work,'lantern'),false)
 const finished={modules:[{n:1,coreDone:true},{n:2,done:true}]}
 recordCredits(finished,work)
 assert.equal(purchaseEquipment(finished,work,'lantern'),true)
 assert.equal(purchaseEquipment(finished,work,'lantern'),false)
 assert.equal(creditAccount(order,decode(encode(work))).balance,20)
 assert.equal(discoverStory(finished,work,1),false)
 assert.equal(discoverStory(finished,work,0),true)
 assert.equal(discoverStory(finished,work,1),true)
 assert.equal(discoverStory(finished,work,2),false)
 assert.equal(decode(encode(work)).commissionClues,'0,1')
 assert.notEqual(weatherAt(new Date(0)),weatherAt(new Date(900000)))
})

test('village interiors have distinct reachable counters and displays',()=>{
 const ids=['hall','shop','bank',...Array.from({length:12},(_,i)=>String(i+1))]
 const rooms=ids.map(interiorPlan)
 assert.equal(new Set(rooms.map(room=>room.title)).size,15)
 for(const room of rooms)for(const destination of [room.counter,room.exhibitTile]){
  const walk=roomGrid.route(roomDoor,destination,room.blocked)
  assert.ok(walk?.length,room.title)
  assert.ok(walk.every(tile=>!room.blocked.has(tile)),room.title)
  assert.equal(roomGrid.near(walk.at(-1),destination),true)
 }
 assert.equal(interiorPlan('9').architecture,'hall')
 assert.equal(interiorPlan('7').architecture,'conservatory')
 assert.equal(interiorPlan('0'),null)
 assert.equal(interiorPlan('constructor'),null)
})

test('published student codes, signatures and reports survive later classroom editions',()=>{
 const newer={catalogVersion:'2027-01-class',catalogDate:'2027-01-01',goods:'17',care:'14',product_AN01_price:'30'}
 const load=name=>decode(readFileSync(new URL('./fixtures/commission/'+name+'.json',import.meta.url),'utf8'))
 const legacy=load('legacy')
 const catalog=load('catalog')
 assert.equal(keyFor(legacy.alias),'bh-christmas:v1:archive_elf-01')
 assert.equal(keyFor(catalog.alias),'bh-christmas:v1:winter_elf-02')
 const previous=overview(legacy,visitRules(legacy,newer))
 assert.equal(previous.course.count,12)
 assert.equal(previous.complete,1)
 assert.equal(previous.correct,12)
 assert.equal(previous.course.passed,true)
 assert.equal(previous.stats.total,12200543)
 assert.equal(submitted(legacy).total,12200543)
 assert.equal(submitted(legacy).date,'12/14/2026')
 const frozen=visitRules(catalog,newer)
 assert.equal(frozen.catalogVersion,'2026-12-15')
 assert.equal(frozen.goods,'6')
 const resumed=overview(catalog,frozen)
 assert.equal(resumed.course.count,1)
 assert.equal(resumed.stats.total,1920828)
 const partial=resumed.modules[1].short
 assert.equal(status(catalog,partial[0]),'Correct')
 assert.equal(status(catalog,partial[1]),'Open')
 assert.equal(catalog.order2,'1.25')
 assert.equal(catalog.estateName,'Juniper Court')
 assert.equal(catalog.plot1,'1')
 for(const work of [legacy,catalog])assert.deepEqual(decode(encode(work)),work)
})

test('guided recovery follows each real order and survives reload without clearing a draft',async()=>{
 const {commissionDays}=await import('../north_pole/commission/content.mjs')
 const c={catalogVersion:'2026-12-15',goods:'6'}
 const s={alias:'GuideTest',catalogPolicy:JSON.stringify(c)}
 assert.equal(missionState(overview(s,c),s,c).action,'gift:1')
 s.routeMode='class'
 for(const day of commissionDays(c)){
  s.last=String(day.n)
  prepare(day,s,c,fields)
  s['pick'+day.n]='A'
  const questions=overview(s,c).modules[day.n-1].short
  for(const q of questions){
   const draft=decode(encode({...s,[q.id]:'1.25'}))
   const o=overview(draft,c),step=missionState(o,draft,c)
   assert.equal(step.action,'lesson:'+day.n)
   assert.equal(step.question,q.id)
   assert.equal(draft[q.id],'1.25')
   assert.equal(learningHelp(q).length,3)
   draft.needsHelp=helpKey(step)
   assert.equal(studentReview(o,draft,c).askedForHelp,true)
   s[q.id]=String(q.expected);check(s,q)
  }
  s['signed'+day.n]='yes'
 }
 assert.equal(missionState(overview(s,c),s,c).action,'go:audit')
 const live=visitRules(s,{...c,guided:'no',optionalActivities:'no'})
 assert.equal(live.guided,'no')
 assert.equal(live.optionalActivities,'no')
})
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

test('commission pay and a bridge loan can fund the twelve most expensive offers',()=>{
 const c=config(JSON.parse(readFileSync('north_pole/commission/classroom.json','utf8')))
 const s={alias:'PaydayQA',catalogPolicy:JSON.stringify(c)}
 for(const d of commissionDays(c)){
  prepare(d,s,c,fields)
  s['pick'+d.n]='A'
  const a=overview(s,c).modules[d.n-1].total
  s['pick'+d.n]='B'
  if(a>overview(s,c).modules[d.n-1].total)s['pick'+d.n]='A'
 }
 let loanTaken=false
 for(let n=1;n<=12;n++){
  const prepared=overview(s,c),gift=prepared.modules[n-1]
  const shortfall=gift.total-account(prepared,s,c).cash
  if(shortfall>0){
   assert.ok(finance(prepared,s,c,shortfall))
   loanTaken=true
  }
  for(const q of gift.short){s[q.id]=String(q.expected);check(s,q)}
  s['signed'+n]='yes'
  recordCommissionPay(s,n)
  recordCommissionPay(s,n)
 }
 const saved=decode(encode(s)),ready=overview(saved,c),before=account(ready,saved,c)
 assert.equal(ready.course.count,12)
 assert.ok(loanTaken)
 assert.equal(before.pay,12*commissionDayPay)
 assert.ok(finance(ready,saved,c,before.debt,true))
 const after=account(ready,saved,c)
 assert.equal(after.debt,0)
 assert.equal(after.bills,0)
 assert.ok(after.cash>0)
 assert.equal(overview(saved,c).stats.total,ready.stats.total)
})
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

test('the first present counts toward the invoice through save, reopen and quote choice',async()=>{
 const {giftCount,prepare}=await import('../north_pole/commission/course.mjs')
 const {fields}=await import('../north_pole/commission/model.mjs')
 const s={alias:'HollyTest',units1:'11'}
 const first=giftCount(1)
 check(s,first)
 assert.equal(status(s,first),'Try again')
 s.units1='12'
 check(s,first)
 s.firstLight='1'
 const saved=decode(encode(s))
 prepare(days[0],saved,{},fields)
 for(const pick of ['A','B']){
  saved.pick1=pick
  const m=overview(saved,{}).modules[0]
  assert.equal(status(saved,m.short[0]),'Correct')
  assert.equal(status(saved,m.short[1]),'Open')
  assert.equal(m.coreDone,false)
 }
 assert.equal(saved.units1attempts,'2')
 assert.equal(saved.firstLight,'1')
 assert.equal(giftCount(2).expected,22)
})

test('the December catalog covers every order and freezes teacher price changes per visit',async()=>{
 const {commissionDays}=await import('../north_pole/commission/content.mjs')
 const {fields,visitRules}=await import('../north_pole/commission/model.mjs')
 const {catalogProducts}=await import('../north_pole/commission/catalogview.mjs')
 const {prepare}=await import('../north_pole/commission/course.mjs')
 const c={catalogVersion:'2026-12-15',catalogDate:'2026-12-15',goods:'6'}
 const s={alias:'December',catalogPolicy:JSON.stringify(c)}
 const newer={...c,catalogVersion:'2026-12-16',product_AN01_price:'20',goods:'8',off1:'yes'}
 const old=visitRules(s,newer)
 assert.equal(old.catalogVersion,'2026-12-15')
 assert.equal(old.goods,'6')
 assert.equal(old.off1,'yes')
 assert.deepEqual(visitRules({alias:'Legacy'},newer),{off1:'yes'})
 const products=catalogProducts(c)
 assert.equal(new Set(products.map(p=>p.id)).size,products.length)
 assert.ok(products.length>=100)
 assert.ok(products.every(p=>p.price&&p.pack&&p.unit&&p.date&&p.vendor&&p.pricing))
 assert.equal(products.find(p=>p.id==='EQ06').price,'13.49')
 assert.equal(catalogProducts(newer).find(p=>p.id==='AN01').pricing,'classroom')
 for(const d of commissionDays(c))prepare(d,s,c,fields)
 s.pick1='A'
 const data=decode(encode(s)),o=overview(data,newer)
 assert.equal(o.modules[0].a.p,1112)
 assert.equal(o.modules[0].b.p,1050)
 assert.equal(o.modules[0].a.rate,600)
 assert.equal(o.modules[0].a.extended,13344)
 assert.equal(o.modules[0].a.sales,801)
 assert.ok(o.modules.every(m=>m.rows.length===m.items.length&&m.qs.length>0))
 assert.ok(o.modules[0].rows.some(r=>r.catalogId==='TR03'&&r.need===24&&r.packages===12))
 assert.ok(o.modules[0].rows.some(r=>r.catalogId==='TR07'&&r.extended===59940))
 assert.equal(o.modules[7].rows.find(r=>r.catalogId==='AN08').extended,700000)
})

test('twelve catalog orders, supplies, estate and finale depend on checked work and survive reopening',async()=>{
 const {commissionDays}=await import('../north_pole/commission/content.mjs')
 const {fields}=await import('../north_pole/commission/model.mjs')
 const {prepare,receipt}=await import('../north_pole/commission/course.mjs')
 const {collection,phaseState,progress}=await import('../north_pole/commission/progression.mjs')
 const {missionLabels,workshopMath}=await import('../north_pole/commission/missions.mjs')
 const {challengeFor,masteredQuests}=await import('../north_pole/commission/sidequests.mjs')
 const c={catalogVersion:'2026-12-15',goods:'6'}
 const s={alias:'North',catalogPolicy:JSON.stringify(c),estateName:'Juniper Court',paint:'Midnight blue',plot7:'1'}
 for(const d of commissionDays(c)){
  prepare(d,s,c,fields)
  s['pick'+d.n]=d.n%2?'B':'A'
  const m=overview(s,c).modules[d.n-1]
  const labels=missionLabels(m)
  assert.equal(labels.length,m.qs.length)
  for(let i=0;i<m.qs.length;i++){
   s['task'+d.n]=String(i)
   assert.match(workshopMath(m,s,c),/math-work-order/)
  }
  assert.equal(phaseState(m,s).stage,0)
  s['signed'+d.n]='yes'
  assert.equal(overview(s,c).modules[d.n-1].coreDone,false)
  for(const q of m.short.slice(0,2)){s[q.id]=String(q.expected);check(s,q)}
  const prepared=overview(s,c).modules[d.n-1]
  assert.equal(phaseState(prepared,s).stage,2)
  assert.equal(prepared.coreDone,false)
  const invoice=m.short.at(-1)
  s[invoice.id]=String(invoice.expected+1)
  check(s,invoice)
  assert.equal(overview(s,c).modules[d.n-1].coreDone,false)
  s[invoice.id]=String(invoice.expected)
  check(s,invoice)
  assert.equal(phaseState(overview(s,c).modules[d.n-1],s).stage,3)
 }
 const o=overview(s,c)
 assert.equal(o.modules[6].short[1].expected,71808)
 assert.equal(o.modules[11].short[1].expected,3)
 assert.equal(o.course.count,12)
 assert.equal(o.schedule.at(-1).gifts,364)
 assert.equal(o.schedule.at(-1).total,o.stats.total)
 for(const q of o.course.checks){s[q.id]=String(q.expected);check(s,q)}
 s.takeaway='Each pond needed a pump and an electricity budget.'
 receipt(overview(s,c),s)
 const challenge=challengeFor('transport')
 s[challenge.id]='2';check(s,challenge)
 assert.equal(masteredQuests(s).length,1)
 const saved=decode(encode(s)),final=overview(saved,c)
 assert.deepEqual(progress(final,saved),progress(overview(s,c),s))
 assert.equal(progress(final,saved).rank,'Christmas Quartermaster')
 const finale=collection(final,saved,true)
 assert.match(finale,/Christmas at Juniper Court/)
 assert.equal((finale.match(/estate-arrival/g)||[]).length,12)
 assert.match(finale,/pond-fill/)
 assert.match(finale,/364 gifts/)
 saved.bill7='1'
 assert.equal(phaseState(overview(saved,c).modules[6],saved).filed,false)
 assert.equal(JSON.parse(saved.receipt).total,final.stats.total)
})

test('every extended work order rejects an incorrect answer and preserves its original validation',async()=>{
 const {commissionDays}=await import('../north_pole/commission/content.mjs')
 const {fields}=await import('../north_pole/commission/model.mjs')
 const {prepare}=await import('../north_pole/commission/course.mjs')
 const c={catalogVersion:'2026-12-15',goods:'6'}
 const s={alias:'Workbench',catalogPolicy:JSON.stringify(c)}
 for(const d of commissionDays(c)){
  prepare(d,s,c,fields)
  s['pick'+d.n]='A'
  s['reason'+d.n]='I checked the selected package against the requirement.'
  s['reflect'+d.n]='I counted all deliveries and bought enough supplies.'
  const m=overview(s,c).modules[d.n-1]
  assert.equal(m.ready,false)
  for(const q of m.qs){
   s[q.id]=String(q.options?q.options.find(x=>x!==q.expected):q.expected+1)
   check(s,q)
   assert.equal(status(s,q),'Try again',q.prompt)
   s[q.id]=String(q.expected)
   check(s,q)
   assert.equal(status(s,q),'Correct',q.prompt)
  }
  s['done'+d.n]='yes'
  assert.equal(overview(s,c).modules[d.n-1].done,true)
 }
 assert.equal(overview(decode(encode(s)),c).complete,12)
})

test('every village door is reachable around occupied plots and travel never leaves the map',async()=>{
 const {villageGrid:grid,villageGate,villagePlan,spawnTile,beside}=await import('../north_pole/commission/village-map.mjs')
 const plan=villagePlan(overview({},{}),{})
 assert.equal(plan.locations.length,16)
 assert.equal(plan.blocked.has(villageGate),false)
 for(const place of plan.locations){
  const path=grid.route(villageGate,place.entry,plan.blocked)
  assert.ok(path?.length,place.label)
  assert.ok(path.every(tile=>!plan.blocked.has(tile)),place.label)
  assert.equal(path.at(-1),place.entry)
  assert.ok(beside(path.at(-1),place))
  assert.equal(spawnTile([...plan.blocked][0],plan.blocked),villageGate)
 }
 assert.equal(grid.at(-1,0),null)
 assert.equal(grid.at(23,0),null)
})

test('soundtrack has fifteen distinct local scores and quiet settings round-trip independently',async()=>{
 const {readFile}=await import('node:fs/promises')
 const {audioPreferences,shuffleTracks,audioLocation}=await import('../north_pole/commission/audio.mjs')
 const root=new URL('../north_pole/commission/assets/audio/christmas/',import.meta.url)
 const manifest=JSON.parse(await readFile(new URL('manifest.json',root),'utf8'))
 assert.equal(manifest.tracks.length,15)
 assert.equal(new Set(manifest.tracks.map(t=>t.id)).size,15)
 for(const track of manifest.tracks){
  assert.ok(track.duration>=20&&track.source.startsWith('https://')&&track.license)
  assert.equal((await readFile(new URL(track.midi,root))).subarray(0,4).toString(),'MThd')
  assert.ok((await readFile(new URL(track.audio,root))).length>10000)
 }
 for(const file of manifest.sounds)assert.ok((await readFile(new URL(file.file,root))).length>1000)
 const first=manifest.tracks[0]
 assert.notEqual(shuffleTracks(manifest.tracks,first.id,()=>.999)[0].id,first.id)
 assert.equal(audioLocation('settings'),null)
 assert.equal(audioLocation('finale'),'finale')
 assert.equal(audioPreferences({}).enabled,false)
 const s=decode(encode({alias:'Quiet',master:'24',musicVolume:'0',ambientVolume:'30',interfaceVolume:'12',audioMuted:'yes'}))
 const levels=audioPreferences(s)
 assert.deepEqual([levels.master,levels.musicVolume,levels.ambientVolume,levels.interfaceVolume],[.24,0,.3,.12])
 assert.equal(levels.muted,true)
 assert.equal(audioPreferences({alias:'Other'}).muted,false)
})
