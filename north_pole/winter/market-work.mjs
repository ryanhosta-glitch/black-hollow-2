import {account} from './bank.mjs'
import {layout,store} from './village.mjs'
import {stocks,enroll,newRoom,check,sync,giftStock,grantSubtotalShare} from './exchange.mjs'
const indexes=[1,0,2,3,4,5,8,6,7]
export function snapshot(o,s,c){
 const a=account(o,s,c)
 let assets=0,first=0,attempts=0
 const days=a.purchased.map(m=>{
  const demand=stocks.map(()=>0)
  for(const line of m.rows){
   const amount=line.net??line.total
   if(['HS','CN','EQ'].includes(line.dep)||(!line.dep&&['Housing','Equipment','Construction'].includes(line.category)))assets+=amount
   if(line.dep&&amount>0){
    const i=indexes[store(line)]
    demand[i]=Math.min(5,demand[i]+1)
   }
  }
  const i=giftStock[m.n-1]
  demand[i]=Math.max(3,demand[i])
  for(const q of m.qs){
   const result=s[q.id+(s.edition?'First':'first')]
   if(result){attempts++;if(result==='yes'||result==='1')first++}
  }
  return {n:m.n,demand}
 })
 return {cash:a.cash,debt:a.debt,bills:a.bills,sales:a.sales,assets,days,accuracy:attempts?Math.round(first*100/attempts):0,
  finished:days.length===12&&!!(o.finished||s.receipt||s.completed),plots:layout(s).map(([tile])=>tile)}
}
export function practice(s,w){
 const r=s.practiceMarket?JSON.parse(s.practiceMarket):newRoom()
 check(r.players.length<=1&&r.prices.length===stocks.length&&r.prices.every(Number.isSafeInteger))
 const p=r.players[0]||enroll(r)
 sync(r,p,w)
 return r
}
export function subtotalAwarded(s,day){
 return Boolean(s.practiceMarket&&JSON.parse(s.practiceMarket).subtotalAwards?.includes(day))
}
export function awardSubtotalShare(s,w,day){
 if(subtotalAwarded(s,day))return false
 const room=practice(s,w)
 grantSubtotalShare(room,day)
 const raw=JSON.stringify(room)
 check(raw.length<=32000,'Your practice wallet is full. Export your work to keep a copy.')
 s.practiceMarket=raw
 return true
}
