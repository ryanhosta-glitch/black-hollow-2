// Pure, integer-cent market rules shared by practice, file rounds and the classroom host.
export const stocks=[
 ['TREE','Evergreen Nursery',2450],['BIRD','Feather & Fur',1825],['TOOL','North Star Hardware',4275],
 ['FEED','Holly Hollow Feed',1520],['GOLD','Golden Goose Jewelers',6340],['POND','Frostwater Pond Supply',3110],
 ['TUNE','Jingle Bell Music',2780],['SLED','Sleigh Freight',3650],['SHOW','Christmas Costume Co.',2200]
]
export const giftStock=[0,1,3,1,4,2,5,7,8,8,6,6]
export const events={
 Blizzard:['Blizzard! Sleigh deliveries surge. Outdoor shows face delays.',{SLED:8,SHOW:-6,FEED:3}],
 Harvest:['A bumper harvest brings down feed prices. Nurseries have more to sell.',{FEED:-7,TREE:4}],
 Parade:['Parade weekend! Music and costume bookings jump.',{TUNE:8,SHOW:7}],
 Rush:['Gold rush! Jewelers report a record week.',{GOLD:9}],
 Shortage:['Lumber is scarce. Hardware prices climb.',{TOOL:7,TREE:-3}],
 Thaw:['The ice melts. Pond repairs and birdwatching are back.',{POND:8,BIRD:5,SLED:-3}],
 Dividend:['Dividend day! Earn 1% of the opening value of your shares.',{}],
 Quiet:['Quiet market. Prices move a little closer to their starting values.',{}]
}
export const reactions=['Beautiful lights','Great animal care','Wonderful show']
export const categories=['Net worth','Investment gains','Ticket sales','Estate assets','First-try accuracy','Improvement']
const bounded=(n,limit=1e12)=>Number.isSafeInteger(n)&&n>=0&&n<=limit
export function check(ok,message='Invalid market data'){if(!ok)throw Error(message)}
const vec=(fn=()=>0)=>stocks.map(fn)
const add=(a,b)=>a+b
const clip=(x,max)=>Math.min(max,Math.max(-max,x))
export function newRoom(){
 return {season:1,revision:0,turn:0,settings:{capital:100000,interest:5,volatility:1,trading:true,board:true,visits:true},
  prices:vec(s=>s[2]),history:[vec(s=>s[2])],players:[],news:['The exchange is open. Look for supplies your classmates may need next.'],log:[]}
}
const empty=()=>({days:[],cash:0,bills:0,debt:0,sales:0,assets:0,accuracy:0,finished:false,plots:[]})
function wallet(r){return {cash:r.settings.capital,debt:0,capital:r.settings.capital,bonus:0,shares:vec(),trend:[],paid:0,dividends:0,actions:[],visits:[],likes:[0,0,0],seq:0}}
export function enroll(r){
 const i=r.players.length
 check(i<80,'Room full')
 const name=['Frost','Polar','Ruby','Snow','Mint','Pine','Silver','Holly'][i%8]+['Fox','Otter','Owl','Hare','Lynx','Robin','Stag','Finch','Seal','Panda'][Math.floor(i/8)]
 const p={name,work:empty(),seen:[],...wallet(r),hidden:false}
 r.players.push(p);return p
}
export function value(r,p){
 const w=p.work,shares=p.shares.map((n,i)=>n*r.prices[i]).reduce(add,0)
 const gain=p.cash+shares-p.debt-p.capital-p.bonus-(p.subtotalAwardValue||0)-(p.estateTransfers||0)
 const total=w.cash+w.assets+p.cash+shares-w.debt-w.bills-p.debt
 return {total,shares,gain,scores:[total,gain,w.sales,w.assets,w.accuracy,total-(p.trend[0]??total)]}
}
function note(r,text){r.news=[text,...r.news].slice(0,8)}
function record(r,p,text){
 r.log=[{name:p?.name||'Teacher',text,turn:r.turn,season:r.season},...r.log].slice(0,500)
 if(p)p.actions=[text,...p.actions].slice(0,24)
}
export function moveEstateFunds(r,amount,estateCash){
 const p=r.players[0]
 check(r.players.length===1&&Number.isSafeInteger(amount)&&amount!==0,'Enter a positive dollar amount.')
 check(amount>0?amount<=estateCash:-amount<=p.cash,'Check your available cash before transferring.')
 const net=(p.estateTransfers||0)+amount
 check(bounded(Math.abs(net))&&bounded(p.cash+amount),'This transfer is too large.')
 p.cash+=amount
 p.estateTransfers=net
 record(r,p,(amount>0?'From estate card ':'To estate card ')+Math.abs(amount)+'¢')
 r.revision++
}

export function tradeWithEstate(room,action,estateCash){
 const next=structuredClone(room),p=next.players[0]
 const cost=action.qty*action.price
 if(action.op==='buy'&&cost>p.cash)moveEstateFunds(next,cost-p.cash,estateCash)
 act(next,p,action)
 if(action.op==='sell')moveEstateFunds(next,-cost,estateCash)
 return next
}
export function grantSubtotalShare(r,day){
 check(r.players.length===1&&bounded(day,12)&&day>0)
 if(r.subtotalAwards?.includes(day))return false
 const p=r.players[0],i=giftStock[day-1]
 check(p.shares[i]<10000,'This company already has the maximum of 10,000 shares in your wallet.')
 p.shares[i]++
 p.subtotalAwardValue=(p.subtotalAwardValue||0)+r.prices[i]
 r.subtotalAwards=[...(r.subtotalAwards||[]),day]
 record(r,p,'Day '+day+' subtotal reward · 1 '+stocks[i][1]+' share')
 r.revision++
 return true
}
function tick(r,effects,dividend=false){
 r.turn++
 if(dividend)for(const p of r.players){
  const credit=Math.round(value(r,p).shares/100)
  p.cash+=credit;p.dividends+=credit
 }
 r.prices=r.prices.map((v,i)=>{
  const [, ,base]=stocks[i],effect=effects[stocks[i][0]]||0
  const correction=(base-v)*.06
  return Math.max(Math.ceil(base*.4),Math.min(base*3,v+clip(Math.round(effect*r.settings.volatility*v/100+correction),Math.floor(v*.12))))
 })
 r.history=[...r.history,r.prices].slice(-24)
 for(const p of r.players){
  const n=value(r,p).total
  if(!p.trend.length)p.trend.push(n)
  p.trend.push(n);if(p.trend.length>24)p.trend.splice(1,1)
 }
}
export function validateWork(w){
 check(w&&Array.isArray(w.days)&&w.days.length<=12&&new Set(w.days.map(d=>d.n)).size===w.days.length)
 for(const d of w.days)check(bounded(d.n,12)&&d.n>0&&Array.isArray(d.demand)&&d.demand.length===stocks.length&&d.demand.every(x=>bounded(x,5)))
 check(['cash','bills','debt','sales','assets'].every(k=>bounded(w[k]))&&bounded(w.accuracy,100)&&typeof w.finished==='boolean'&&(!w.finished||w.days.length===12))
 check(Array.isArray(w.plots)&&w.plots.length<=16&&w.plots.every(t=>Number.isInteger(t)&&t>=-1&&t<=120))
 return {days:w.days.map(({n,demand})=>({n,demand})),cash:w.cash,bills:w.bills,debt:w.debt,sales:w.sales,assets:w.assets,accuracy:w.accuracy,finished:w.finished,plots:w.plots}
}
export function sync(r,p,data){
 const w=validateWork(data)
 if(JSON.stringify(w)===JSON.stringify(p.work))return
 const fresh=w.days.filter(d=>!p.seen.includes(d.n))
 if(w.days.length<p.work.days.length||w.assets>1e8||w.sales-p.work.sales>1e8)record(r,p,'Review • large change or revised orders')
 p.work=w
 if(!p.trend.length&&w.days.length)p.trend.push(value(r,p).total)
 if(fresh.length){
  p.seen.push(...fresh.map(d=>d.n))
  const effects={},strong=[]
  stocks.forEach(([code],i)=>{
   const change=Math.min(5,fresh.reduce((n,d)=>n+d.demand[i],0))
   if(change){effects[code]=change;strong.push(code)}
  })
  note(r,'Supply orders arrived. More demand for '+(strong.join(', ')||'holiday supplies')+'.')
  tick(r,effects)
 }
 r.revision++
}
export function act(r,p,a){
 const {op,qty,i}=a
 check(a.season===r.season&&a.seq===p.seq,'Already processed or outdated. Refresh the market.')
 check(!p.hidden,'Ask your teacher to review this account.')
 if(op==='visit'){
  const host=r.players.find(h=>h.name===a.host&&!h.hidden)
  check(r.settings.visits&&host&&host!==p&&bounded(i,2)&&!p.visits.includes(host.name)&&host.work.days.length,'Choose another open estate.')
  check(p.cash>=200,'You need $2 for a ticket.')
  p.cash-=200;host.cash+=200;host.likes[i]++;p.visits.push(host.name)
  record(r,host,'Visitor ticket +200¢ · '+reactions[i]);record(r,p,'Visited '+host.name+' −200¢')
 }else{
  check(r.settings.trading,'Trading is paused.')
  check(bounded(qty,10000)&&qty>0,'Enter a positive whole number up to 10,000.')
  if(op==='loan'||op==='repay'){
   const cents=qty*100
   if(op==='loan'){
    check(a.rate===r.settings.interest,'Interest changed. Review the new rate.')
    const due=cents+qty*a.rate
    check(due+p.debt<=r.settings.capital,'That would exceed your exchange credit limit.')
    p.debt+=due;p.cash+=cents;record(r,p,'Borrowed $'+qty+' at '+a.rate+'%')
   }else{
    const amount=Math.min(cents,p.debt)
    check(amount>0&&amount<=p.cash,'Check your balance and loan.')
    p.cash-=amount;p.debt-=amount;record(r,p,'Repaid '+amount+'¢')
   }
  }else{
   check(['buy','sell'].includes(op)&&bounded(i,stocks.length-1))
   check(r.prices[i]===a.price,'Price changed. Review the new quote.')
   const cost=qty*a.price,sign=op==='buy'?1:-1
   check(sign===1?p.cash>=cost:p.shares[i]>=qty,'Check your available money or shares.')
   check(p.shares[i]+sign*qty<=10000,'10,000 shares per company is the limit.')
   p.cash-=cost*sign;p.shares[i]+=qty*sign
   record(r,p,op+' '+qty+' '+stocks[i][0]+' at '+a.price+'¢'+(cost>=500000?' · Review large trade':''))
  }
 }
 p.seq++;r.revision++
}
export function manage(r,a){
 const p=r.players.find(x=>x.name===a.target)
 check(a.revision===r.revision,'The class changed. Refresh before applying this action.')
 switch(a.op){
 case 'event':
  check(Object.hasOwn(events,a.event))
  note(r,events[a.event][0]);tick(r,events[a.event][1],a.event==='Dividend')
  record(r,null,a.event);break
 case 'bonus':{
  check((p||a.target==='all')&&bounded(a.amount,1000000)&&a.amount>0,'Choose a player and a bonus up to $10,000.')
  const winners=p?[p]:r.players
  check(winners.length&&winners.every(x=>x.bonus+a.amount<=1e9),'Check the class and award limits.')
  for(const x of winners){x.cash+=a.amount;x.bonus+=a.amount;record(r,x,'Teacher bonus +'+a.amount+'¢')}
  note(r,p?'A teacher award was delivered!':'Class bonus! Check your wallet.');break
 }
 case 'hold':
  check(p);p.hidden=!p.hidden;record(r,p,p.hidden?'Review hold':'Released');break
 case 'settings':{
  const {capital,interest,volatility,trading,board,visits}=a
  check(bounded(capital,10000000)&&capital>=10000&&bounded(interest,25)&&[.5,1,1.5].includes(volatility)&&[trading,board,visits].every(x=>typeof x==='boolean'),'Choose $100–$100,000 and 0–25% interest.')
  r.settings={capital,interest,volatility,trading,board,visits}
  for(const x of r.players)if(!x.seq&&!x.work.days.length&&!x.bonus){x.cash+=capital-x.capital;x.capital=capital}
  record(r,null,'Settings updated');break
 }
 case 'season':{
  const fresh=newRoom()
  for(const x of r.players){
   record(r,x,'Season closed · '+value(r,x).total+'¢')
   Object.assign(x,wallet(r));x.seen=x.work.days.map(d=>d.n)
  }
  r.season++;r.turn=0;r.prices=fresh.prices;r.history=fresh.history;r.news=fresh.news
  note(r,'New competition! Your schoolwork and estate bank are safe.');break
 }
 default:throw Error('Unknown teacher action')
 }
 r.revision++
}
export function view(r,p){
 const active=r.players.filter(x=>!x.hidden&&x.work.days.length)
 const champs=active.filter(x=>x.work.finished)
 const peers=active.filter(x=>x.work.days.length===p.work.days.length&&x.work.finished===p.work.finished)
 function top(group,i){
  if(!r.settings.board)return null
  const sorted=group.map(x=>({name:x.name,score:value(r,x).scores[i]})).sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name))
  return {top:sorted.slice(0,3),rank:sorted.findIndex(x=>x.name===p.name)+1}
 }
 return {season:r.season,turn:r.turn,settings:r.settings,history:r.history,prices:r.prices,news:r.news,me:p,total:value(r,p),
  boards:categories.map((_,i)=>({champs:top(champs,i),peers:top(peers,i)})),
  hosts:r.settings.visits?active.filter(x=>x!==p).map(x=>({name:x.name,days:x.work.days.map(d=>d.n),plots:x.work.plots})):[]}
}

// Validate optional local-only fields before accepting an imported student file.
export function validateExchange(s){
 if(s.classPodium){
  const boards=JSON.parse(s.classPodium)
  check(Array.isArray(boards)&&boards.length===categories.length&&boards.every(a=>Array.isArray(a)&&a.length<=3&&a.every(x=>typeof x.name==='string'&&x.name.length<=60&&Number.isSafeInteger(x.score))))
 }
 if(!s.practiceMarket)return
 const r=JSON.parse(s.practiceMarket)
 const prices=a=>Array.isArray(a)&&a.length===stocks.length&&a.every(n=>bounded(n,100000))
 check(r&&Array.isArray(r.players)&&r.players.length===1&&bounded(r.turn)&&r.season===1&&prices(r.prices)&&Array.isArray(r.history)&&r.history.length<=24&&r.history.every(prices))
 if(r.practiceEdition!==undefined)check(bounded(r.practiceEdition))
 if(r.subtotalAwards!==undefined)check(Array.isArray(r.subtotalAwards)&&r.subtotalAwards.length<=12&&new Set(r.subtotalAwards).size===r.subtotalAwards.length&&r.subtotalAwards.every(day=>bounded(day,12)&&day>0))
 const p=r.players[0]
 if(p.subtotalAwardValue!==undefined)check(bounded(p.subtotalAwardValue))
 if(p.estateTransfers!==undefined)check(bounded(Math.abs(p.estateTransfers))&&typeof p.estateTransfers==='number')
 check(prices(p.shares)&&['cash','capital','debt','bonus','dividends','seq'].every(k=>bounded(p[k]))&&Array.isArray(p.trend)&&p.trend.every(Number.isSafeInteger))
 check(Array.isArray(r.news)&&Array.isArray(r.log)&&Array.isArray(p.actions)&&Array.isArray(p.seen)&&typeof r.settings.trading==='boolean'&&bounded(r.settings.interest,25))
 validateWork(p.work)
}
