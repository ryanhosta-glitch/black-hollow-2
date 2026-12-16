import {fixed,roundDiv,sum} from './engine.mjs'

// Each row gives an event, upgrade, base turnout, admission in dollars,
// upgrade price, future visitor boost, and whether light snow helps the event.
export const events=[
 ['Pear orchard birdwatch','Larger pen and covered viewing hide',150,9,2400,40,false],
 ['Dove sketch walk','Quiet observation gallery',180,10,1700,30,false],
 ['Henhouse discovery trail','Indoor egg science lab',230,11,2800,50,false],
 ['Winter birdsong walk','Listening room with live microphones',260,12,2100,35,true],
 ['Gold ring photo booth','Heated jewelry exhibition',320,14,3800,55,true],
 ['Goose meadow tour','Raised viewing shelter',350,14,2400,45,false],
 ['Swan lake lantern walk','Glass lakeside pavilion',430,16,5100,75,true],
 ['Dairy discovery day','Indoor butter making workshop',470,16,2800,45,false],
 ['Snowflake dance recital','Heated ballroom show',520,18,4200,70,true],
 ['Leaping acrobats on the lawn','Covered theatre with sprung stage',610,18,4600,65,false],
 ['Pipers by torchlight','Indoor concert hall',720,20,5100,80,true],
 ['Christmas drum parade','Grand finale under a heated canopy',900,22,6500,0,true]
]
const skies=[
 ['☀','Winter sunshine',110,110,100,'More visitors want to be outside.'],
 ['❄','Soft snowfall',70,140,105,'Snow brings crowds to festive shows but fewer people to outdoor tours.'],
 ['☂','Freezing rain',45,55,95,'The paths are slippery. Covered attractions stay popular.'],
 ['☁','Cold and calm',100,100,100,'Expect the usual crowd.']
]
const forecast=[1,0,2,1,3,0,1,2,0,3,1,1]
export const commissionDayPay=1800000
export function recordCommissionPay(s,day){
 const days=new Set((s.commissionPayDays||'').split(',').filter(Boolean))
 days.add(String(day))
 s.commissionPayDays=[...days].sort((a,b)=>a-b).join(',')
}

export function terms(c){
 const start=fixed(c.fund||'25000'),rate=fixed(c.interest||'5')
 if(!(start>=0&&rate>=0&&rate<=10000))throw Error('Check starting dollars and interest (0–100%).')
 return {start,rate}
}
export function financeData(s){
 const data=s.bankBook?JSON.parse(s.bankBook):[]
 if(!Array.isArray(data)||data.length>500)throw Error('Invalid bank statement')
 let due=0
 for(const entry of data){
  if(!Array.isArray(entry)||entry.length!==3||!entry.every(Number.isSafeInteger))throw Error('Invalid bank entry')
  const [day,amount,rate]=entry
  if(day<1||day>12||!amount||Math.abs(amount)>10000000000||rate<0||rate>10000||(amount<0&&rate))throw Error('Invalid loan')
  due+=amount+roundDiv(Math.abs(amount)*rate,10000)
  if(due<0)throw Error('Invalid repayment')
 }
 if(!/^[AB]{0,12}$/.test(s.market||'')||!/^\d{1,7}$/.test(s.season||'0'))throw Error('Invalid season')
 if(s.fairs&&(!/^(?:[AB]{12})+$/.test(s.fairs)||s.fairs.length>31992))throw Error('Invalid festival history')
 if(s.commissionPayDays){
  const days=s.commissionPayDays.split(',')
  if(new Set(days).size!==days.length||!days.every(day=>/^(?:[1-9]|1[0-2])$/.test(day)))throw Error('Invalid commission pay history')
 }
 return data
}

function options(day,bonus,season){
 const [event,upgrade,base,ticket,price,boost,festive]=events[day-1]
 const weather=skies[forecast[(day-1+season*5)%12]]
 const [icon,sky,outside,festival,inside,description]=weather
 const offers=[event,upgrade].map((name,i)=>{
  const percent=i?inside:festive?festival:outside
  const crowd=roundDiv((base+bonus)*percent,100)
  const admission=(ticket+(i?5:0))*100,cost=i?price*100:0
  // Stable surprise within the stated forecast range, including after reload.
  const variation=((day*17+season*13+i*7)%21)-10
  const guests=roundDiv(crowd*(100+variation),100)
  const sales=guests*admission
  return {name,crowd,percent,admission,cost,guests,sales,net:sales-cost,boost:i?boost:0,choice:i?'B':'A'}
 })
 return {day,icon,sky,description,base,bonus,offers}
}

export function account(o,s,c){
 const {start,rate}=terms(c)
 const book=financeData(s),season=Number(s.season||0),choices=s.market||''
 const loans=book.map(([day,amount,r])=>({day,amount,rate:r,fee:roundDiv(Math.abs(amount)*r,10000)}))
 const debt=sum(loans,'amount')+sum(loans,'fee')
 const purchased=o.modules.filter(m=>m.done||m.coreDone)
 const purchases=sum(purchased,'total')
 const history=[]
 let bonus=0
 for(let i=0;i<choices.length;i++){
  const event=options(i+1,bonus,season)
  const offer=event.offers[choices[i]==='A'?0:1]
  history.push({...event,...offer})
  bonus+=offer.boost
 }
 const archive=[]
 const fairs=s.fairs||''
 for(let start=0;start<fairs.length;start+=12){
  const prior=(season-(fairs.length-start)/12+10000000)%10000000
  let crowd=0,sales=0,expenses=0
  for(let i=0;i<12;i++){
   const offer=options(i+1,crowd,prior).offers[fairs[start+i]==='A'?0:1]
   sales+=offer.sales;expenses+=offer.cost;crowd+=offer.boost
  }
  archive.push({season:prior+1,sales,expenses})
 }
 const sales=sum(history,'sales')+sum(archive,'sales'),upgrades=sum(history,'cost')+sum(archive,'expenses'),interest=sum(loans,'fee')
 const paidDays=(s.commissionPayDays||'').split(',').filter(Boolean).length
 const pay=paidDays*commissionDayPay
 const marketTransfers=s.practiceMarket?JSON.parse(s.practiceMarket).players[0].estateTransfers||0:0
 const profit=sales-upgrades-purchases-interest
 const balance=start+profit+debt+pay-marketTransfers
 const cash=Math.max(0,balance),bills=Math.max(0,-balance)
 const next=choices.length<12?options(choices.length+1,bonus,season):null
 const missing=o.modules.find(m=>!(m.done||m.coreDone))
 return {start,rate,season,archive,loans,debt,purchased,purchases,history,sales,upgrades,interest,profit,balance,cash,bills,next,missing,pay,paidDays,marketTransfers,
  unlocked:!!next&&(!missing||missing.n>next.day),finished:!next&&!missing}
}

export function trade(o,s,c,day,choice){
 const a=account(o,s,c)
 if(!a.unlocked||a.next.day!==day)return false
 const offer=a.next.offers.find(x=>x.choice===choice)
 if(!offer||offer.cost>a.cash)return false
 s.market=(s.market||'')+choice
 return true
}

export function finance(o,s,c,amount,repay=false){
 const a=account(o,s,c)
 if(!Number.isSafeInteger(amount)||amount<=0||amount>10000000000)return false
 if(repay&&amount>Math.min(a.cash,a.debt))return false
 const book=financeData(s)
 if(book.length>=500)return false
 book.push([a.next?.day||12,repay?-amount:amount,repay?0:a.rate])
 s.bankBook=JSON.stringify(book)
 return true
}
