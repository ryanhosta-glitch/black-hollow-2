import {money,roundDiv,fixed} from './engine.mjs'
import {esc,button as btn,join,table} from './ui.mjs'
import {account} from './bank.mjs'
import {scene} from './yard.mjs'

const result=value=>value<0?'Loss of '+money(-value):value?'Profit of '+money(value):'Break-even'
export function wallet(o,s,c){
 const a=account(o,s,c)
 return btn('go:bank','Estate card · '+money(a.cash)+(a.bills?' · bills due':''))
}
export function offerBank(o,s,c){
 const a=account(o,s,c)
 return `<p>Estate card · ${money(a.cash)} available${a.bills?' · '+money(a.bills)+' in unpaid bills':''}. Your order is counted once. The bank game can wait until after class.</p>
 ${btn('go:bank',a.unlocked?'Optional · Run Day '+a.next.day+'’s business':'View estate account')}`
}

function trading(a,c,s){
 const d=a.next
 if(!a.unlocked){
  if(a.missing){
   const m=a.missing
   return `<article><h2>First, file Day ${m.n} · ${esc(m.title)}</h2><p>Complete the order in your present. Recheck any order you edited. Your earlier event results stay in the book.</p>
    ${c['off'+m.n]==='yes'?'This case is closed by your teacher.':btn('lesson:'+m.n,'Open Day '+m.n)}</article>`
  }
  return `<article><h2>Season complete · ${result(a.profit)}</h2>
   <p>After all bills and loans, you have ${money(a.start+a.profit)} in net funds. ${a.debt?'You still owe the bank '+money(a.debt)+'. Paying principal changes your cash and debt equally.':''}</p>
   <p>Host another season with your existing gifts. Keep all money, bills and loans. Only the weather and visitor bonuses start fresh.</p>
   ${btn('newSeason','Host another season')} ${btn('go:course','Class mission')}</article>`
 }
 const gift=a.purchased.find(m=>m.n===d.day)
 return `<div class="forecast">
 <div>${scene({n:d.day,count:d.day})}</div><div><div class="eyebrow">Event ${d.day} of 12 · ${esc(gift.title)}</div>
 <h2>${d.icon} ${d.sky}</h2><p>${d.description} Expect about ${d.base} visitors plus ${d.bonus} from earlier upgrades, before weather. The actual crowd may vary by 10% after weather.</p></div></div>
 <p><b>Pick one event.</b> Open for free or pay for a covered attraction. Check the forecast first. Your choice is final for this season.</p><div class="offers">${join(d.offers,r=>{
 const short=r.cost-a.cash
 return `<article><div class="eyebrow">${r.cost?'Upgrade · covered':'Open air · no extra cost'}</div><h3>${r.name}</h3>
 <p>${r.percent}% of the usual crowd · about <b>${r.crowd}</b> visitors × <b>${money(r.admission)}</b></p>
 <p>Pay ${money(r.cost)} before opening. ${r.boost?'Add '+r.boost+' potential visitors every remaining day.':'No extra visitors on later days.'}</p>
 <p>Expected result today <b>${result(r.crowd*r.admission-r.cost)}</b></p>
 ${btn('trade:'+d.day+r.choice,r.cost?'Pay & open':'Open for visitors',short>0?'disabled':'')}
 ${short>0?'<small> Need '+money(short)+' more. Check the bank below.</small>':''}</article>`
 })}</div><small>Choose once per day. Visits are supervised, with no animal handling. Ticket prices, attendance and upgrades are simulated. Both plans include required care.</small>`
}
export function preview(value,rate){
 const amount=fixed(value)
 if(!(amount>0))return 'Enter a positive amount with up to two decimal places.'
 const fee=roundDiv(amount*rate,10000)
 return 'Borrow '+money(amount)+' + '+money(fee)+' interest = '+money(amount+fee)+' owed.'
}
function loanPanel(a){
 const suggested=Math.max(1000,Math.ceil((a.bills+(a.next?.offers[1].cost||0)-a.cash)/100000)*1000)
 const amount=Math.min(9999999,suggested)
 const pay=Math.min(a.debt,a.cash,100000000)
 return `<details id="loans"><summary>Bank counter · borrow or repay · ${a.rate/100}% simple interest</summary>
 <p>Borrowing adds cash and debt. Interest is charged once per loan, rounded to the nearest cent. It never grows while you’re away. Deposits pay overdue supplier bills first.</p>
 <label>Amount in play dollars<input id="amount" inputmode="decimal" value="${amount}"></label>
 <p id="quote" aria-live="polite">${preview(amount,a.rate)}</p>
 <div class="actions">${btn('borrow','Take this loan')}${btn('repay','Repay typed amount',pay?'':'disabled')}${pay?btn('settle','Repay '+money(pay)):''}</div>
 ${a.loans.length?table(['Event day','Cash transfer','Rate','Interest'],a.loans.map(l=>[l.day,money(l.amount),l.amount>0?l.rate/100+'%':'Repayment',money(l.fee)])):''}</details>`
}

export function statement(a){
 return `<h2>Business statement</h2>
 ${a.archive?.length?table(['Previous season','Ticket sales','Upgrade costs'],a.archive.map(r=>[r.season,money(r.sales),money(r.expenses)])):''}
 ${table(['Business result','Amount'],[['Ticket sales',money(a.sales)],['Gift orders',money(-a.purchases||0)],['Upgrades',money(-a.upgrades||0)],['Loan interest',money(-a.interest||0)],['Profit or loss',money(a.profit)]])}
 <p>Starting cash and borrowed money are not sales. Your card balance minus unpaid bills and loan debt equals starting money plus profit or loss.</p>
 ${a.history.length?table(['Day','Weather','Activity','Visitors','Sales','Upgrade','Net event gain'],a.history.map(h=>[h.day,h.sky,h.name,h.guests,money(h.sales),money(h.cost),money(h.net)])):''}
 <details><summary>Gift orders · ${a.purchased.length}/12 · ${money(a.purchases)}</summary>
 <p>Filing a verse reserves the full cost of every repeat. An edited order leaves the book until you file it again. The class report stays separate.</p>
 ${table(['Day','Order','Cost'],a.purchased.map(m=>[m.n,m.title,money(m.total)]))}</details>`
}
export function bankPage(o,s,c){
 const a=account(o,s,c),last=a.history.at(-1)
 return `<div class="eyebrow">Black Hollow · Optional business game · Season ${a.season+1}</div>
 <h1>Holly House Bank</h1><p>Optional game · Can ticket sales pay for Christmas? Return to <b>${s.edition?'Holly House':'Class mission'}</b> at any time.</p>
 <div class="banktop"><div class="playcard"><div>✦ &nbsp; ESTATE CARD</div><strong>${money(a.cash)}</strong><div>Available play money</div><small>Agent ${esc(s.alias)} · Simulation only</small></div>
 <div><b>Starting cash ${money(a.start)}</b><p>Loan balance ${money(a.debt)} · Unpaid bills ${money(a.bills)}</p>
 ${s.edition?'<p>Equipment and buildings at purchase cost · '+money(a.purchased.reduce((sum,m)=>sum+m.season.lines.filter(r=>['HS','CN','EQ'].includes(r.dep)).reduce((cost,r)=>cost+r.net,0),0))+'</p>':''}
 <h3>${result(a.profit)} ${a.finished?'':'so far'}</h3>
 <small>Earn enough to cover all twelve orders, upgrades and interest. This game never changes your class grade or original Christmas cost.</small></div></div>
 ${a.bills?'<p><b>Card empty.</b> New income pays bills first. You can still open a free event or keep working on your assignment.</p>':''}
 ${last?`<p class="till" role="status">Day ${last.day} · ${last.name} drew ${last.guests} visitors × ${money(last.admission)}. Earned ${money(last.sales)} − ${money(last.cost)} spent = <b>${money(last.net)}</b>.</p>`:''}
 ${trading(a,c,s)}${loanPanel(a)}${statement(a)}
 <div class="actions">${btn('go:course','Class mission')}${btn('go:yard','View the yard')}</div>`
}
