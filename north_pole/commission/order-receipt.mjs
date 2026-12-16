import {fixed,money,sum} from './engine.mjs'
import {button,esc,field,join,table} from './ui.mjs'
import {matches,status} from './questions.mjs'
import {giftStock,stocks} from '../winter/exchange.mjs'
import {subtotalAwarded} from '../winter/market-work.mjs'

const billGroups=[
 ['Trees and planting',r=>r.category==='Trees'||r.catalogId?.startsWith('TR')],
 ['Gifts and care',r=>['Animals','Food','Bedding','Water','Maintenance','Supplies'].includes(r.category)],
 ['Buildings and equipment',r=>['Housing','Construction','Equipment'].includes(r.category)],
 ['Delivery and services',()=>true]
]
export function billSections(m){
 const sections=billGroups.map(([label],i)=>({label,rows:[],key:'subtotal'+m.n+'_'+i}))
 for(const row of m.rows)sections[billGroups.findIndex(([,includes])=>includes(row))].rows.push(row)
 return sections.filter(group=>group.rows.length)
}
export function pendingSubtotals(m,s){
 return billSections(m).filter(group=>!matches({unit:'USD',expected:sum(group.rows,'total')/100},s[group.key]))
}
const priceTable=rows=>table(['Item','Cost with fees'],rows.map(r=>[r.product,money(r.total)]))

function calculator(label,open=false){
 return `<details class="invoice-calculator" ${open?'open':''}><summary>Calculator · ${esc(label)}</summary>
 <form class="invoice-calculator-form" aria-label="${esc(label)} calculator">
 <label>Amount to add<input inputmode="decimal" autocomplete="off" maxlength="20" placeholder="0.00"></label>
 <div class="actions"><button>Add</button><button type="button" data-action="invoice-calculator:undo" disabled>Undo last</button><button type="button" data-action="invoice-calculator:clear" disabled>Clear</button></div>
 <output aria-live="polite">Running total ${money(0)}</output>
 </form></details>`
}

const calculatorEntries=new WeakMap()
export function updateInvoiceCalculator(form,action){
 const input=form.querySelector('input')
 const output=form.querySelector('output')
 const entries=calculatorEntries.get(form)||[]
 if(action==='add'){
  const cents=fixed(input.value)
  if(!Number.isSafeInteger(cents)||entries.length>=500){
   output.textContent='Enter a dollar amount with up to two decimal places. Clear the calculator after 500 entries.'
   input.focus();return
  }
  entries.push(cents)
  input.value=''
 }else if(action==='undo')entries.pop()
 else entries.length=0
 calculatorEntries.set(form,entries)
 output.textContent='Running total '+money(entries.reduce((total,cents)=>total+cents,0))
 for(const control of form.querySelectorAll('button[type=button]'))control.disabled=!entries.length
 input.focus()
}

export function orderPrices(m,calculatorEnabled){
 return `<section class="order-prices" aria-label="All prices for this gift"><p>Add the ${m.rows.length} prices below to find the gift total. Use each price once.</p>
 ${calculatorEnabled?calculator('Gift total',true):''}${priceTable(m.rows)}</section>`
}

export function billLines(m,s,calculatorEnabled){
 const reward=subtotalAwarded(s,m.n)
 return `<section class="bill-groups" aria-label="Optional subtotal challenge">
 <p>Earn one practice share by checking the subtotals for this gift. You can skip this challenge and still send the order.</p>
 ${join(billSections(m),({label,rows,key})=>`<details class="subtotal-group"><summary>${esc(label)} · ${rows.length} ${rows.length===1?'item':'items'}</summary>
 ${priceTable(rows)}${calculatorEnabled?calculator(label):''}${!reward?field(s,key,'Subtotal for '+label,null,'inputmode="decimal"'):''}</details>`)}
 <div class="subtotal-reward"><strong>Optional · Earn 1 ${esc(stocks[giftStock[m.n-1]][1])} practice share</strong>
 ${reward?'<p>Share earned. Find it in your practice portfolio.</p>'+button('go:exchange','Open Winter Exchange'):'<p>Add every group and check your subtotals. You can earn one share per gift. Your gift total and card payment still use their usual checks.</p>'+button('check-subtotals','Check my subtotals')}
 <p class="subtotal-feedback" role="status"></p></div></section>`
}
export function purchaseReceipt(m,paid=false){
 const rows=m.rows
 const costs=[
  ['Items before fees',sum(rows,'extended')],
  ['Discounts',-sum(rows,'savings')],
  ['Tax',sum(rows,'sales')],
  ['Shipping fees',sum(rows,'freight')]
 ]
 return `<section class="purchase-receipt" aria-label="${paid?'Paid receipt':'Order receipt preview'}">
 ${m.shortcutCredit?'<p>Teacher-credited order · Standard supplier</p>':''}
 ${table(['Item','Quantity','Price per pack','Line total'],rows.map(r=>[r.product,r.packages+' × '+r.pack+' '+r.unit,money(r.p),money(r.total)]))}
 <dl class="receipt-totals">${join(costs.filter(([label,amount])=>amount||label==='Items before fees'),([label,amount])=>`<dt>${label}</dt><dd>${money(amount)}</dd>`)}
 <dt><strong>${paid?'Total paid':'Total to pay'}</strong></dt><dd><strong>${money(m.total)}</strong></dd></dl>
 <p><small>Line totals include applicable discounts, tax and shipping fees. The delivery vehicle and other services are listed with the items.</small></p></section>`
}

export function checkedOrders(o,s){
 const paid=o.modules.filter(m=>m.done||m.coreDone)
 const calculated=o.modules.filter(m=>!m.done&&!m.coreDone&&m.short.some(q=>q.id==='bill'+m.n&&status(s,q)==='Correct'))
 return {paid,calculated}
}

export function ordersLedger(o,s){
 const {paid,calculated}=checkedOrders(o,s)
 const list=(orders,complete)=>join(orders,m=>`<details class="ledger-order" id="day-receipt-${m.n}"><summary><span>Day ${m.n} · ${esc(m.title)}</span> <strong>${money(m.total)}</strong></summary>
 ${purchaseReceipt(m,complete)}${complete?'':button('lesson:'+m.n,'Review and pay')}</details>`)
 return `<section class="estate-ledger" aria-labelledby="estate-ledger-title">
 <h2 id="estate-ledger-title">Itemized spending</h2>
 <div class="ledger-totals"><div><span>Paid</span><strong>${money(sum(paid,'total'))}</strong></div>
 <div><span>Calculated · Awaiting payment</span><strong>${money(sum(calculated,'total'))}</strong></div></div>
 ${paid.length?`<h3>Paid orders</h3>${list(paid,true)}`:''}
 ${calculated.length?`<h3>Calculated orders</h3>${list(calculated,false)}`:''}
 ${paid.length||calculated.length?'':'<p>Your order appears here when you check its gift total. Open it to see every price.</p>'+button('mission','Work on a gift')}
 </section>`
}
