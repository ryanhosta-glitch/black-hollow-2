import {fixed,money,read} from './engine.mjs'
import {esc} from './ui.mjs'

const sessions=new WeakMap()
const operations={'+':(a,b)=>a+b,'−':(a,b)=>a-b,'×':(a,b)=>a*b,'÷':(a,b)=>a/b}
const numberText=value=>value.toLocaleString('en-US',{maximumSignificantDigits:12})
function tapeFor(work,key){
 if(!sessions.has(work))sessions.set(work,new Map())
 const tapes=sessions.get(work)
 if(!tapes.has(key))tapes.set(key,[])
 return tapes.get(key)
}
function tapeRows(entries,format){
 return entries.map(({entry,total})=>`<tr><td>${esc(entry)}</td><td>${esc(format(total))}</td></tr>`).join('')
}
function calculator(work,key,name,cents){
 const entries=tapeFor(work,key),format=cents?money:numberText
 return `<form class="tape-calculator" data-tape="${esc(key)}" ${cents?'data-cents':''} aria-label="${esc(name)} calculator">
 <div class="tape-controls">
 ${cents?'':`<label>Operation<select name="operator" ${entries.length?'':'disabled'}><option>+</option><option>−</option><option>×</option><option>÷</option></select></label>`}
 <label>${cents?'Amount to add':'Number'}<input name="amount" inputmode="decimal" autocomplete="off" maxlength="24" placeholder="${cents?'0.00':'0'}"></label>
 <button>${cents?'Add':'Add to tape'}</button></div>
 <div class="tape-paper"><div class="tape-lines" ${entries.length?'':'hidden'}>
 <table aria-label="Calculation tape"><thead><tr><th scope="col">Entry</th><th scope="col">Running total</th></tr></thead><tbody>${tapeRows(entries,format)}</tbody></table></div>
 <p class="tape-empty" ${entries.length?'hidden':''}>Your entries will appear here.</p>
 <output class="tape-total" aria-live="polite">Running total <b>${format(entries.at(-1)?.total||0)}</b></output></div>
 <p class="tape-feedback" role="status"></p>
 <div class="tape-actions"><button type="button" data-action="calculator:undo" ${entries.length?'':'disabled'}>Undo last</button>
 <button type="button" data-action="calculator:clear" ${entries.length?'':'disabled'}>Clear tape</button></div></form>`
}

export const workingCalculator=(work,key)=>calculator(work,key,'Working notes',false)
export const invoiceCalculator=(work,key,label,open=false)=>`<details class="invoice-calculator" ${open?'open':''}><summary>Calculator · ${esc(label)}</summary>${calculator(work,key,label,true)}</details>`

export function updateCalculator(form,action,work){
 const entries=tapeFor(work,form.dataset.tape),cents=form.hasAttribute('data-cents'),format=cents?money:numberText
 const input=form.elements.amount,operation=form.elements.operator,feedback=form.querySelector('.tape-feedback')
 feedback.textContent=''
 if(action==='add'){
  const typed=input.value.trim(),negative=typed.startsWith('-')||typed.startsWith('−')
  const value=cents?fixed(typed):negative?-read(typed.slice(1)):read(typed)
  const op=cents?'+':operation.value
  const previous=entries.at(-1)
  const total=previous?operations[op](previous.total,value):value
  if(!Number.isFinite(value)||!Number.isFinite(total)||(cents&&!Number.isSafeInteger(total))||entries.length===500){
   feedback.textContent=entries.length===500?'Clear the tape to start another calculation.':op==='÷'&&value===0?'Use a number other than zero to divide.':cents?'Enter a dollar amount with up to two decimal places.':'Check the number you entered.'
   input.focus();return
  }
  entries.push({entry:(previous?op+' ':'')+(cents?money(value):typed),total:cents?total:Number(total.toPrecision(12))})
  input.value=''
 }else if(action==='undo')entries.pop()
 else entries.length=0
 const lines=form.querySelector('.tape-lines')
 lines.hidden=!entries.length
 form.querySelector('.tape-empty').hidden=Boolean(entries.length)
 form.querySelector('tbody').innerHTML=tapeRows(entries,format)
 form.querySelector('.tape-total b').textContent=format(entries.at(-1)?.total||0)
 lines.scrollTop=lines.scrollHeight
 for(const control of form.querySelectorAll('select,button[type=button]'))control.disabled=!entries.length
 if(operation&&!entries.length)operation.value='+'
 input.focus()
}
