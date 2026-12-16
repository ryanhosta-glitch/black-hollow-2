import {act,manage,view,stocks,events,reactions,categories,check,sync,tradeWithEstate,moveEstateFunds} from './exchange.mjs'
import {request,agentTag} from './exchange-client.mjs'
import {snapshot,practice} from './market-work.mjs'
import {applyDailyMarket,dailyGazette,dailyGazetteArticle} from './daily-gazette.mjs'
import {money} from './engine.mjs'
import {account} from './bank.mjs'
import {plots} from './village.mjs'
import {scene} from './yard.mjs'
import {table,esc,join} from './ui.mjs'
let live=null,pending
export function disconnect(){live=null;clearTimeout(pending)}
export function queueMarket(s,getOverview,c,getBank){
 const link=live
 if(!link||link.s!==s)return
 clearTimeout(pending)
 pending=setTimeout(async()=>{
  if(live!==link)return
  try{await request(link.room,link.key,{tag:link.tag,op:'sync',work:snapshot(getOverview(),s,c,getBank?.())})}
  catch{link.retry=true}
 },500)
}
const $=id=>document.getElementById(id)
const trend=(points,label)=>{
 if(!points.length)return ''
 const lo=Math.min(...points),hi=Math.max(...points)
 const coords=points.map((v,i)=>[6+288*i/Math.max(points.length-1,1),72-60*(v-lo)/Math.max(hi-lo,1)])
 return `<figure><figcaption>${esc(label)} · ${money(points[0])} → ${money(points.at(-1))}</figcaption>
 <svg role="img" aria-label="${esc(label)} from oldest to newest" viewBox="0 0 300 82"><polyline fill="none" stroke="#efc35a" stroke-width="3" points="${coords.join(' ')}"/>${join(coords,([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="3" fill="white"><title>'+money(points[i])+'</title></circle>')}</svg>
 <details><summary>Read values</summary>${points.map(money).join(' → ')}</details></figure>`
}
export function exchangePage(){
 return `<div id="exchange"><div class="eyebrow">Holly House • Pretend money only</div>
 <h1>Winter Exchange</h1><nav><button data-action="go:house">← Holly House</button><button data-action="go:bank">Estate bank</button><a href="#ranks">Top three ↓</a></nav>
 <details id="connect"><summary>Join your class or load a bulletin</summary>
 <p>Open your usual agent file first. Use the private seat key matched to that code by your teacher. Joining sends gift numbers, supply demand, financial totals, accuracy and display locations and a class-specific fingerprint of your agent code to the class host. Your answers, name and agent code stay here. Classmates see a generated nickname and competition results.</p>
 <form id="join"><label>Class ID<input required id="room" maxlength="12"></label><label>Seat key<input id="seat" type="password" autocomplete="off" required></label><button>Join live</button></form>
 <label>Offline practice bulletin<input type="file" id="bulletin" accept=".json"></label></details>
 <div id="mode"></div><p id="exchangeStatus" role="status"></p>
 ${dailyGazetteArticle(dailyGazette())}
 <details><summary>Ask Mr. Ledger · How the market works</summary>
 <p>A share is a tiny piece of a company. Use pretend dollars to buy whole shares. If the price goes up, your shares are worth more. If it goes down, they are worth less. Selling turns the shares back into pretend dollars.</p>
 <p>Read the Gazette for clues, then compare a company's new price with its last quote. Christmas gift orders can raise demand for supplies. Weather and news can help one company and hurt another.</p>
 <p>Multiply price by shares to find the cost. To find your gain or loss, subtract what you paid from what you receive when you sell. A dividend is a small payment to people who already own shares. Loans must be paid back with interest.</p>
 <p>A newly filed gift changes supply demand once. The Gazette also brings a fictional news event when you open the practice market on a new date. Play the Christmas days at your own pace or try another practice scenario. A live class uses the teacher's news and class gift orders.</p>
 <label>You buy 10 shares for $20 each and sell them for $24 each. How many dollars did you gain?<input id="tutorial" type="number"></label><button id="try">Check my math</button><p role="status" id="lesson"></p></details>
 <section id="ticker"></section>
 <div class="marketGrid"><article><h2>Trading desk</h2><label>Company<select id="company">${join(stocks,([sym,name],i)=>'<option value="'+i+'">'+sym+' · '+name+'</option>')}</select></label>
 <label>Whole shares<input type="number" min="1" value="1" id="qty"></label><p id="quoteStock"></p><div class="actions"><button id="buy">Buy</button><button id="sell">Sell</button></div>
 <div id="trade-review" class="trade-review" aria-live="polite" hidden></div>
 <div id="estate-funding"></div>
 <details id="market-loan"><summary>Exchange loan</summary><label>Whole dollars<input type="number" value="50" id="loan"></label><p id="loanFee"></p><button id="borrowStock">Borrow</button> <button id="repayStock">Repay</button></details>
 </article><div id="chart"></div></div>
 <section id="portfolio"></section>
 <h2 id="ranks">Town square · Top three</h2><label>Compare<select id="category">${join(categories,(name,i)=>'<option value="'+i+'">'+name+'</option>')}</select></label><section id="board"></section>
 <div id="guests"></div><div id="estateVisit"></div></div>`
}
export function openExchange(o,s,c,save,estateAccount,guest=false){
 const panel=$('exchange'),workFor=state=>snapshot(o,state,c,estateAccount?.(state)),work=workFor(s)
 if(guest||location.hostname.endsWith('.github.io')){
  $('join').style.display='none'
  $('connect').querySelector('summary').textContent='Load a class bulletin'
  $('connect').querySelector('p').textContent=guest&&!location.hostname.endsWith('.github.io')?'Save your visit with an agent code before joining a live class. You can practice right here.':'Use your teacher’s bulletin here. Live trading with classmates requires the school exchange site.'
 }
 const bank=estateAccount?.(s)||account(o,s,c)
 const flows=[['Ticket sales',work.sales],['Orders',bank.purchases],['Upgrades',bank.upgrades],['Loan debt',work.debt]]
 const high=Math.max(1,...flows.map(x=>x[1]))
 const bars='<details><summary>Estate sales, spending and debt</summary>'+join(flows,([name,v])=>'<label>'+name+' · '+money(v)+'<progress max="'+high+'" value="'+v+'"></progress></label>')+'</details>'
 let data,local,link=live?.s===s?live:null,busy=false,closed=false
 const say=t=>{if(!closed)$('exchangeStatus').textContent=t}
 const options=(name,fn)=>{$(name).onclick=fn}
 const practiceMode=()=>{
  local=practice(s,work);data=view(local,local.players[0])
  const daily=structuredClone(local)
  if(applyDailyMarket(daily)&&JSON.stringify(daily).length<=32000){
   local=daily
   keep()
  }
  render()
 }
 const keep=()=>{
  if(estateAccount){
   const pending={...s,practiceMarket:JSON.stringify(local)}
   sync(local,local.players[0],workFor(pending))
  }
  const raw=JSON.stringify(local)
  check(raw.length<=32000,'Practice wallet is full. Export your work.')
  s.practiceMarket=raw;save();data=view(local,local.players[0])
 }
 const board=()=>{
  const i=+$('category').value,b=data.boards[i]
  const show=x=>i===4?x+'%':money(x)
  const list=(label,g)=>!g?'':`<article><h3>${label}</h3>${g.top.length?join(g.top,(x,j)=>'<p>'+['🥇','🥈','🥉'][j]+' '+esc(x.name)+' · '+show(x.score)+'</p>'):'Waiting for qualifying players.'}
  ${g.rank?'Your rank · '+g.rank+(g.rank>3?' · Gap to third '+show(g.top[2].score-data.total.scores[i]):''):''}</article>`
  $('board').innerHTML=!link?(s.classPodium?list('Teacher bulletin · Completed reports',{top:JSON.parse(s.classPodium)[i]}):'<p>Join a live class or import your teacher’s bulletin to compare results.</p>'):!b.champs?'<p>Your teacher has hidden rankings.</p>':
  '<p>Finish the twelve orders and report to qualify for the championship. Your current group has the same number of orders and report status.</p><div class="marketGrid">'+list('Christmas champions',b.champs)+list(data.me.work.days.length+' orders filed',b.peers)+'</div>'
 }
 function quote(){
  if(!data)return
  const i=+$('company').value,n=+$('qty').value,price=data.prices[i],rate=data.settings.interest
  const quote=Number.isInteger(n)&&n>0?n+' × '+money(price)+' = '+money(price*n)+' · You own '+data.me.shares[i]:'Choose a whole number of shares.'
  const fromCard=estateAccount&&!link&&Number.isInteger(n)&&n>0?Math.max(0,price*n-data.me.cash):0
  $('quoteStock').textContent=quote+(fromCard?' · Buying uses '+money(fromCard)+' from your estate card.':'')
  $('chart').innerHTML=trend(data.history.map(h=>h[i]),stocks[i][0]+' price')
  $('loanFee').textContent=rate+'% once · Owe '+money((100+rate)*+$('loan').value)+' after borrowing. Loan limit including interest '+money(data.me.capital)+'.'
  for(const k of ['buy','sell','borrowStock','repayStock'])$(k).disabled=!data.settings.trading||busy
 }
 function render(){
  if(closed)return
  const {me:p,total:v,settings:g,prices,history}=data,w=p.work
  const connectedPractice=estateAccount&&!link
  const old=history.at(-2)||prices
  $('mode').innerHTML=link?`<b>Live · ${esc(link.room)} · ${esc(p.name)} · Season ${data.season}</b> <button id="leave">Leave class</button>`:'<b>Practice · Saved locally</b> <button id="nextNews">Simulate market news</button>'
  if(link)options('leave',()=>{disconnect();link=null;practiceMode();say('Back in practice. Your class wallet stays on the host.')})
  else options('nextNews',()=>run({op:'event',event:Object.keys(events).filter(e=>e!=='Dividend')[local.turn%7]}))
  $('market-loan').hidden=Boolean(connectedPractice&&!p.debt)
  $('borrowStock').hidden=Boolean(connectedPractice)
  const card=connectedPractice?estateAccount(s):null
  const visibleBalance=document.querySelector('.estate-cash-glance')
  if(card&&visibleBalance)visibleBalance.textContent='Estate card '+money(card.balance)
  $('estate-funding').innerHTML=card?`<p>Estate card <strong>${money(card.cash)}</strong> · Market cash <strong>${money(p.cash)}</strong></p>
   <p>Buy with market cash first. Your estate card covers the rest if you have enough. Share sales put their proceeds on the estate card.</p>
   ${p.cash>0?'<button id="moveToEstate">Move '+money(p.cash)+' to estate card</button>':''}`:''
  if($('moveToEstate'))options('moveToEstate',()=>run({op:'estate-transfer'}))
  $('ticker').innerHTML=`<div class="marketHero"><div>THE BLACKHOLLOW GAZETTE · Bell ${data.turn}</div><h2>${esc(data.news[0])}</h2>
  <p>${g.trading?'Exchange cash '+money(p.cash)+' · Shares '+money(v.shares)+' · Net worth '+money(v.total):'Trading paused by your teacher'}</p></div>
  <div class="tape">${join(stocks,([code],i)=>'<button data-stock="'+i+'">'+code+' '+money(prices[i])+'<br>'+ (prices[i]===old[i]?'—':(prices[i]>old[i]?'▲ ':'▼ ')+Math.abs(100*(prices[i]-old[i])/old[i]).toFixed(1)+'%')+'</button>')}</div>
  <details><summary>Gazette archive & rules</summary>${join(data.news,n=>'<p>'+esc(n)+'</p>')}<p>Each new gift order increases demand once. Prices drift toward their starting values. Each move is limited to 12% of the last quote. Share trades never change prices.</p></details>`
  $('portfolio').innerHTML=`<h2>Portfolio and estate value · ${money(v.total)}</h2><p>${connectedPractice?'The estate card and market cash are listed separately so you can track transfers.':'Exchange cash stays separate from your Christmas card.'} Loans add debt. Bonus cash and awarded shares are tracked separately from investment gains.</p>
  ${table(['Asset or debt','Value'],[['Estate cash',w.cash],['Buildings and equipment at cost',w.assets],['Exchange cash',p.cash],['Shares',v.shares],['Unpaid bills',-w.bills],['Estate loans',-w.debt],['Exchange loans',-p.debt],['Net worth',v.total]].map(([k,n])=>[k,money(n)]))}
  <p>Investment gain ${money(v.gain)} · Dividends ${money(p.dividends)} · Teacher bonuses ${money(p.bonus)} · Ticket sales ${money(w.sales)}</p>
  ${!link&&local.subtotalAwards?.length?'<p>Subtotal rewards earned · '+local.subtotalAwards.length+' practice '+(local.subtotalAwards.length===1?'share':'shares')+'</p>':''}
  ${table(['Shares','Owned','Current value','Portfolio'],stocks.map(([code],i)=>[code,p.shares[i],money(p.shares[i]*prices[i]),v.shares?Math.round(p.shares[i]*prices[i]*100/v.shares)+'%':'—']))}
  ${bars}${trend(p.trend,'Net worth at market bells')}
  <details><summary>Recent wallet activity</summary>${join(p.actions,x=>'<p>'+esc(x)+'</p>')}</details>`
  board();quote()
  const host=$('host')?.value
  $('guests').innerHTML=link&&g.visits?'<h2>Visit an estate</h2><p>'+reactions.map((x,i)=>x+' × '+p.likes[i]).join(' · ')+'</p>'+(data.hosts.length?'<label>Neighbor<select id="host">'+join(data.hosts,h=>'<option '+(host===h.name?'selected':'')+'>'+esc(h.name)+'</option>')+'</select></label>':'Waiting for a neighbor to finish an order.'):''
  if($('host'))$('host').onchange=estate
  estate()
 }
 function estate(){
  const h=data.hosts.find(h=>h.name===$('host')?.value)
  const layout=h?join(h.days,n=>{
   const t=h.plots[n-1]
   return plots.includes(t)?'<div title="Day '+n+'" style="grid-area:'+(1+Math.floor(t/22))+'/'+(1+(t%11)/2)+'">'+scene({n,count:n})+'</div>':''
  }):''
  $('estateVisit').innerHTML=!h?'':`<h3>${esc(h.name)}’s winter estate</h3><div class="guestMap">${layout}</div><details><summary>View each delivery</summary><div class="visitGrid">${join(h.days,n=>'<figure>'+scene({n,count:n})+'<figcaption>Day '+n+' · '+(h.plots[n-1]<0?'Stored':'Plot '+(h.plots[n-1]+1))+'</figcaption></figure>')}</div></details>
  ${data.me.visits.includes(h.name)?'You already bought a ticket.':'Buy one $2 ticket and send a compliment. '+join(reactions,(t,i)=>'<button data-reaction="'+i+'">'+t+'</button>')}`
 }
 async function run(action,quiet=false){
  if(busy||closed||(!data&&action.op!=='sync'))return
  busy=true;quote()
  try{
   const a={season:data?.season,seq:data?.me.seq,...action}
   if(link){
    const result=await request(link.room,link.key,{...a,tag:link.tag})
    if(closed||live!==link)return
    if(!result.me)throw Error('Use a student seat key.')
    link.seen={season:result.season,turn:result.turn,bonus:result.me.bonus}
    if(!quiet||JSON.stringify(result)!==JSON.stringify(data)){data=result;render()}
   }else{
    if(a.op==='event')manage(local,{...a,revision:local.revision})
    else if(estateAccount&&['buy','sell'].includes(a.op))local=tradeWithEstate(local,a,estateAccount(s).cash)
    else if(estateAccount&&a.op==='estate-transfer'){
     const next=structuredClone(local)
     moveEstateFunds(next,-next.players[0].cash,estateAccount(s).cash)
     local=next
    }
    else act(local,local.players[0],a)
    keep();render()
   }
   if(!quiet)say(action.op==='sync'?'Class connected.':'Done! Check your wallet.')
  }catch(e){
   if(closed)return
   if(!data||action.op==='sync'&&!quiet){disconnect();link=null;practiceMode()}
   say(e.message)
  }finally{busy=false;if(!closed)quote()}
 }
 $('join').onsubmit=async e=>{
  e.preventDefault()
  if(busy)return
  disconnect()
  const room=$('room').value.trim().toUpperCase()
  if(!crypto.subtle)return say('Join on the secure school site.')
  const tag=await agentTag(room,s.alias)
  if(closed)return
  live=link={s,room,tag,key:$('seat').value.trim()}
  $('seat').value=''
  await run({op:'sync',work})
  if(link)$('connect').open=false
 }
 options('try',()=>{$('lesson').textContent=+$('tutorial').value===40?'Correct! Each share earned $4.':'Find the change for one share, then multiply by 10.'})
 for(const k of ['company','qty','loan'])$(k).oninput=()=>{$('trade-review').hidden=true;quote()}
 $('category').onchange=board
 panel.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.stock){$('trade-review').hidden=true;$('company').value=b.dataset.stock;quote();$('company').focus()}
  if(b.dataset.reaction)run({op:'visit',host:$('host').value,i:+b.dataset.reaction})
 }
 for(const op of ['buy','sell'])options(op,()=>{
  const i=+$('company').value,qty=+$('qty').value,price=data.prices[i]
  const short=qty*price-data.me.cash
  const funding=estateAccount&&!link?(op==='sell'?' Sale proceeds go to your estate card.':short>0?' '+money(short)+' comes from your estate card.':''):''
  const order={op,i,qty,price}
  const summary=(op==='buy'?'Buy':'Sell')+' '+qty+' '+stocks[i][0]+' for '+money(qty*price)+'?'+funding
  if(!estateAccount||link){if(confirm(summary))run(order);return}
  if(!Number.isInteger(qty)||qty<=0||qty>10000){say('Choose a whole number of shares between 1 and 10,000.');return}
  const review=$('trade-review')
  review.innerHTML='<p>'+esc(summary)+'</p><div class="actions"><button id="confirm-trade">Confirm '+(op==='buy'?'purchase':'sale')+'</button><button id="cancel-trade">Cancel</button></div>'
  review.hidden=false
  options('confirm-trade',()=>{review.hidden=true;run(order)})
  options('cancel-trade',()=>{review.hidden=true;$(op).focus()})
  $('confirm-trade').focus()
 })
 for(const op of ['loan','repay'])options(op==='loan'?'borrowStock':'repayStock',()=>run({op,qty:+$('loan').value,rate:data.settings.interest}))
 $('bulletin').onchange=async e=>{
  try{
   const file=e.target.files[0]
   check(!link&&file.size<10000,'Use a small bulletin in practice mode.')
   const b=JSON.parse(await file.text())
   check(b.version===1&&/^[a-f0-9-]{36}$/.test(b.id)&&!s['issue_'+b.id.replaceAll('-','')],'Invalid or previously used bulletin.')
   check(b.boards.length===categories.length&&b.boards.every(a=>Array.isArray(a)&&a.length<=3&&a.every(x=>typeof x.name==='string'&&Number.isSafeInteger(x.score))))
   check(b.prices.length===stocks.length&&b.prices.every((v,i)=>Number.isInteger(v)&&v>0&&v<=stocks[i][2]*3)&&Number.isInteger(b.bonus)&&b.bonus>=0&&b.bonus<=1000000&&Object.hasOwn(events,b.event))
   local.prices=b.prices
   manage(local,{op:'event',event:b.event,revision:local.revision})
   if(b.bonus)manage(local,{op:'bonus',amount:b.bonus,target:'all',revision:local.revision})
   s.classPodium=JSON.stringify(b.boards);s['issue_'+b.id.replaceAll('-','')]='yes'
   keep();render();say('Bulletin applied.')
  }catch(e){say(e.message)}
 }
 if(link){$('mode').textContent='Checking class connection…';run({op:'sync',work})}
 else practiceMode()
 const timer=setInterval(()=>{if(link&&!document.hidden){if(link.retry){link.retry=false;run({op:'sync',work},true)}else run({op:'read'},true)}},4000)
 return ()=>{closed=true;clearInterval(timer)}
}

// Keep the room key in memory only. Updates never take focus from a math answer.
export function watchGazette(s){
 const link=live
 const button=document.querySelector('header [data-action="go:exchange"]')
 if(!link||link.s!==s||!button)return
 button.closest('details')?.before(button)
 let running=false
 const update=async()=>{
  if(document.hidden||running||link!==live)return
  running=true
  try{
   const next=await request(link.room,link.key,{tag:link.tag,op:'read'})
   if(!button.isConnected||link!==live)return
   const last=link.seen
   const change=next.me.bonus-(last?.bonus||0)
   const text=last&&next.season!==last.season?'New market season!':
    change>0?'Bonus! +'+money(change):last&&next.turn!==last.turn?next.news[0]:''
   if(text&&button.textContent!=='📰 '+text){
    button.textContent='📰 '+text
    button.classList.add('gazetteAlert')
   }else if(!text&&button.textContent.includes('Reconnecting'))button.textContent='📈 Exchange'
  }catch{
   if(button.isConnected)button.textContent='Exchange · Reconnecting'
  }finally{running=false}
 }
 button.setAttribute('aria-live','polite')
 const timer=setInterval(update,8000)
 return ()=>clearInterval(timer)
}
