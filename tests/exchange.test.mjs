import {test} from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {once} from 'node:events'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {act,manage,view,events,enroll,newRoom,sync,value,validateExchange,giftStock,tradeWithEstate} from '../north_pole/winter/exchange.mjs'
import {applyDailyMarket,dailyGazette} from '../north_pole/winter/daily-gazette.mjs'
import {awardSubtotalShare,practice,subtotalAwarded} from '../north_pole/winter/market-work.mjs'
import {agentTag} from '../north_pole/winter/exchange-client.mjs'
import {classroom} from '../tools/christmas-exchange.mjs'
const order=(n,finished=false)=>({cash:30000,bills:500,debt:2500,sales:8000,assets:4000,accuracy:95,finished,plots:[],days:Array.from({length:n},(_,i)=>({n:i+1,demand:[4,1,0,1,0,0,0,1,0]}))})
test('practice share purchases can draw estate cash and sales return their proceeds',()=>{
 const room=newRoom(),p=enroll(room),price=room.prices[0],qty=50
 const buy={season:1,seq:0,op:'buy',i:0,qty,price}
 assert.throws(()=>tradeWithEstate(room,buy,0))
 assert.throws(()=>tradeWithEstate(room,{...buy,price:price+1},50000))
 assert.equal(p.estateTransfers,undefined)
 const invested=tradeWithEstate(room,buy,50000),buyer=invested.players[0]
 assert.equal(buyer.estateTransfers,qty*price-100000)
 assert.equal(buyer.cash,0)
 assert.equal(value(invested,buyer).gain,0)
 const sold=tradeWithEstate(invested,{...buy,op:'sell',seq:1},0),seller=sold.players[0]
 assert.equal(seller.estateTransfers,-100000)
 assert.equal(seller.shares[0],0)
 assert.equal(value(sold,seller).gain,0)
 validateExchange({practiceMarket:JSON.stringify(sold)})
})
test('a subtotal reward persists as one tradeable practice share without creating investment gain',()=>{
 const s={alias:'Student',bill1:'125.50'}
 assert.ok(awardSubtotalShare(s,order(0),1))
 validateExchange(s)
 const restored=JSON.parse(JSON.stringify(s))
 const room=practice(restored,order(0)),player=room.players[0],company=giftStock[0]
 assert.equal(player.shares[company],1)
 assert.equal(value(room,player).gain,0)
 assert.equal(restored.bill1,'125.50')
 assert.ok(subtotalAwarded(restored,1))
 assert.equal(awardSubtotalShare(restored,order(0),1),false)
 act(room,player,{op:'sell',i:company,qty:1,price:room.prices[company],season:1,seq:0})
 restored.practiceMarket=JSON.stringify(room)
 assert.equal(awardSubtotalShare(restored,order(0),1),false)
 assert.equal(value(room,player).gain,0)
 assert.equal(newRoom().subtotalAwards,undefined)
})
test('the fictional Gazette moves practice prices once per edition and never catches up missed days',()=>{
 const room=newRoom()
 const player=enroll(room)
 sync(room,player,order(2))
 const first=dailyGazette(new Date(2026,11,16,8))
 assert.deepEqual(first,dailyGazette(new Date(2026,11,16,15)))
 assert.ok(first.weather&&first.outlook&&first.dispatch)
 const lastBell=room.turn
 assert.ok(applyDailyMarket(room,first))
 assert.equal(room.turn,lastBell+1)
 assert.equal(room.news[0],events[first.event][0])
 assert.equal(player.cash,100000)
 const practiceMarket=JSON.stringify(room),restored=JSON.parse(practiceMarket)
 validateExchange({practiceMarket})
 assert.equal(applyDailyMarket(restored,first),false)
 assert.equal(applyDailyMarket(restored,dailyGazette(new Date(2026,11,15))),false)
 assert.deepEqual(restored,room)
 assert.ok(applyDailyMarket(restored,dailyGazette(new Date(2026,11,20))))
 assert.equal(restored.turn,lastBell+2)
 assert.deepEqual(restored.players[0].work,player.work)
})
test('order demand, revisions, trade limits, correction, dividends and loans',()=>{
 const r=newRoom(),p=enroll(r),q=enroll(r)
 const send=a=>act(r,p,{season:r.season,seq:p.seq,...a})
 const issue=event=>manage(r,{op:'event',event,revision:r.revision})
 const price=r.prices[0]
 send({op:'buy',i:0,qty:10,price})
 assert.equal(value(r,p).gain,0)
 assert.throws(()=>send({op:'buy',i:0,qty:1000,price}))
 sync(r,q,order(1))
 assert.ok(r.prices[0]>price)
 assert.throws(()=>send({op:'sell',i:0,qty:1,price}))
 assert.throws(()=>send({op:'sell',i:0,qty:11,price:r.prices[0]}))
 sync(r,q,order(0));sync(r,q,order(1))
 assert.equal(r.turn,1)
 issue('Dividend')
 assert.ok(p.dividends>0)
 send({op:'sell',qty:10,i:0,price:r.prices[0]})
 assert.ok(value(r,p).gain>0)
 const before=value(r,p).total
 send({op:'loan',qty:100,rate:5})
 assert.equal(value(r,p).total,before-500)
 send({op:'repay',qty:105})
 assert.equal(p.debt,0)
 for(let j=0;j<100;j++){
  const old=r.prices;issue(Object.keys(events)[j%8])
  assert.ok(r.prices.every((v,i)=>Math.abs(v-old[i])<=old[i]*.12))
 }
})
test('teacher awards, anonymous groups, admission, opt-out and new season',()=>{
 const r=newRoom(),players=Array.from({length:7},()=>enroll(r)),p=players[0]
 const teacher=a=>manage(r,{revision:r.revision,...a})
 players.forEach((x,i)=>sync(r,x,order(i<2?2:12,i>2)))
 teacher({op:'bonus',target:p.name,amount:1500})
 teacher({op:'bonus',target:'all',amount:5000})
 assert.equal(p.bonus,6500)
 assert.equal(value(r,p).gain,0)
 const v=view(r,p)
 assert.equal(v.boards[0].champs.top.length,3)
 assert.equal(v.boards[0].peers.top.length,2)
 assert.equal(v.boards[0].champs.rank,0)
 assert.ok(!('work' in v.hosts[0]))
 const ticket={op:'visit',host:players[1].name,i:0,season:1,seq:0}
 act(r,p,ticket)
 assert.equal(players[1].likes[0],1)
 assert.throws(()=>act(r,p,{...ticket,seq:1}))
 teacher({op:'settings',...r.settings,board:false,trading:false,visits:false})
 assert.equal(view(r,p).boards[0].peers,null);assert.equal(view(r,p).hosts.length,0)
 assert.throws(()=>act(r,p,{season:1,seq:1,op:'buy',qty:1,i:0,price:r.prices[0]}))
 const data=JSON.stringify(p.work)
 teacher({op:'season'})
 assert.equal(JSON.stringify(p.work),data);assert.equal(r.season,2)
 assert.throws(()=>act(r,p,ticket))
})

test('classroom host shares purchases, tickets and news across seats and preserves work across seasons', async()=>{
 const directory=await mkdtemp(join(tmpdir(),'blackhollow-exchange-'))
 const teacher=randomBytes(24).toString('hex')
 const username='test-teacher'
 let server
 const start=async()=>{
  server=classroom(directory,teacher,username).listen(0,'127.0.0.1')
  await once(server,'listening')
 }
 const stop=()=>new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()))
 const request=async(key,op,fields={},status=200)=>{
  const response=await fetch('http://127.0.0.1:'+server.address().port+'/north_pole/commission/exchange-api',{
   method:'POST',
   headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
   body:JSON.stringify({room:'CLASS',op,username:key===teacher?username:undefined,...fields}),
  })
  assert.equal(response.status,status)
  return response.json()
 }
 const manageClass=async(op,fields={})=>{
  const {revision}=await request(teacher,'read')
  return request(teacher,op,{revision,...fields})
 }
 try{
  await start()
  const artwork=await fetch('http://127.0.0.1:'+server.address().port+'/north_pole/commission/assets/christmas-card.jpg')
  assert.equal(artwork.headers.get('content-type'),'image/jpeg')
  assert.equal((await artwork.arrayBuffer()).byteLength>0,true)
  await request(teacher,'create',{count:2,username:'wrong'},400)
  await request(teacher,'create',{count:2,username:undefined},400)
  const {codes:[investor,neighbor]}=await request(teacher,'create',{count:2})
  const market=await request(investor.key,'read')
  assert.equal(market.prices.length,9)
  const invested=await request(investor.key,'buy',{season:1,seq:0,i:0,qty:10,price:market.prices[0]})
  assert.equal(invested.me.shares[0],10)
  await request(neighbor.key,'sync',{work:order(1)})
  const affected=await request(investor.key,'read')
  assert.ok(affected.prices[0]>market.prices[0])
  assert.ok(affected.total.gain>0)
  assert.equal(affected.hosts[0].name,neighbor.name)
  const hostBefore=await request(neighbor.key,'read')
  const ticketed=await request(investor.key,'visit',{season:1,seq:1,host:neighbor.name,i:0})
  assert.equal(ticketed.me.cash,affected.me.cash-200)
  assert.equal((await request(neighbor.key,'read')).me.cash,hostBefore.me.cash+200)
  await request(investor.key,'bonus',{target:'all',amount:5000},400)
  await manageClass('bonus',{target:'all',amount:5000})
  await manageClass('bonus',{target:investor.name,amount:1500})
  await manageClass('event',{event:'Blizzard'})
  await manageClass('event',{event:'Dividend'})
  const saved=await request(investor.key,'read')
  assert.equal(saved.me.bonus,6500)
  assert.ok(saved.me.dividends>0)
  assert.match(saved.news.join(' '),/Blizzard!/)
  await stop()
  await start()
  assert.deepEqual(await request(investor.key,'read'),saved)
  const roster=(await request(teacher,'read')).roster
  const base=JSON.stringify([roster.map(seat=>seat.tag),roster.map(seat=>seat.keyHash)])
  const tag=await agentTag('CLASS','Returning-Agent')
  await manageClass('links',{base,tags:['',tag]})
  await request(neighbor.key,'read',{},400)
  await request(neighbor.key,'read',{tag:await agentTag('CLASS','Wrong-Agent')},400)
  assert.deepEqual((await request(neighbor.key,'read',{tag})).me.work,hostBefore.me.work)
  await manageClass('season')
  const newSeason=await request(neighbor.key,'read',{tag})
  assert.equal(newSeason.season,2)
  assert.deepEqual(newSeason.me.work,hostBefore.me.work)
  assert.deepEqual((await request(investor.key,'read')).me.shares,Array(9).fill(0))
 }finally{
  if(server?.listening)await stop()
  await rm(directory,{recursive:true,force:true})
 }
})
