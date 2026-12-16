import {validateExchange} from '../winter/exchange.mjs'
import {financeData,recordCommissionPay,terms} from './bank.mjs'
import {core,course,prepare,submitted} from './course.mjs'
import {commissionDays} from './content.mjs'
import {plan,calendar,totals,validURL,fixed,sum} from './engine.mjs'
import {questions as makeQuestions,status,matches} from './questions.mjs'
import {shortcutCodes,shortcutCreditDays} from './day-shortcut.mjs'
export const namespace='bh-christmas:v1:'
export const fields=['vendor','product','price','pack','ship','discount','url','source','date','notes','dimensions','basis','catalogId','pricing']
export const keyFor=alias=>namespace+alias.trim().toLowerCase()
export const encode=s=>JSON.stringify({version:1,app:'bh-christmas',work:s})
export function decode(raw){
 if(raw.length>4000000)throw Error('File too large')
 const {version,app,work:s}=JSON.parse(raw)
 if(version!==1||app!=='bh-christmas'||!s||!/^[-a-z0-9_]{3,32}$/i.test(s.alias)||typeof s.alias!=='string')throw Error('Invalid agent or file version')
 for(const [k,v] of Object.entries(s)){
 if(!/^[a-z][a-z0-9_]*$/i.test(k)||Object.hasOwn(Object.prototype,k)||typeof v!=='string'||v.length>32000)throw Error('Invalid answer format')
 if(/(attempts|tries)$/.test(k)&&!/^\d{1,7}$/.test(v))throw Error('Invalid count')
 }
 if(s.edition)throw Error('Use the catalog adventure for this file.')
 validateExchange(s)
 shortcutCreditDays(s)
 if(s.catalogPolicy)config(JSON.parse(s.catalogPolicy))
 financeData(s)
 submitted(s)
 return s
}
export function config(c){
 if(!c||typeof c!=='object'||Array.isArray(c))throw Error('Invalid settings')
 for(const [k,v] of Object.entries(c)){
 if(typeof v!=='string'||v.length>5000||Object.hasOwn(Object.prototype,k))throw Error('Invalid setting '+k)
 if(!v)continue
 if(k.startsWith('links')&&!v.split(/\s+/).filter(Boolean).every(validURL))throw Error('Only verified HTTPS links are allowed')
 if(k==='care'&&(!/^\d+$/.test(v)||+v<1||+v>365))throw Error('Use 1–365 care days')
 if(['goods','service','other'].includes(k)&&!(fixed(v)>=0&&fixed(v)<=10000))throw Error('Tax must be 0–100')
 if(/(qty|pack)$/.test(k)&&!(fixed(v,5)>0&&+v<=10000))throw Error('Invalid amount '+k)
 if(k.endsWith('price')&&!(fixed(v)>=0&&+v<=1000000))throw Error('Invalid price '+k)
 }
 if(c.catalogVersion&&!/^[-a-z0-9.]{1,48}$/i.test(c.catalogVersion))throw Error('Enter a catalog version such as 2026-12-15.')
 if(c.catalogDate&&!/^\d{4}-\d\d-\d\d$/.test(c.catalogDate))throw Error('Enter a catalog publication date.')
 shortcutCodes(c)
 if(JSON.stringify(c).length>32000)throw Error('Classroom settings are too large for a saved visit.')
 terms(c)
 return c
}
export function visitRules(s,current){
 const classroomControls=['guided','optionalActivities']
 const live=Object.fromEntries(Object.entries(current).filter(([k])=>k==='closed'||classroomControls.includes(k)||/^off\d+$/.test(k)))
 // Older files predate catalog rules. The pre-catalog classroom shipped with defaults.
 if(!s.catalogPolicy)return current.catalogVersion?live:current
 const frozen=config(JSON.parse(s.catalogPolicy))
 for(const key of classroomControls)delete frozen[key]
 for(let day=1;day<=12;day++)delete frozen['off'+day]
 return {...frozen,...live}
}
export const badgeNames=['Responsible Birdkeeper','Master of Fractions','Decimal Detective','Master of Measurement','Golden Mathematician','Christmas Engineer','Pond Architect','Professional Payroll Specialist','Stage Manager','Floor Planner','Budget Strategist','Keeper of the Christmas Ledger']
export function grantShortcutCredit(s,c,target){
 const previous=overview(s,c).modules.slice(0,target-1)
 const added=previous.filter(m=>!m.coreDone&&!m.done)
 if(!added.length)return
 if(!s.catalogPolicy)s.catalogPolicy=JSON.stringify(c)
 s.shortcutCredits=shortcutCreditDays(s).concat(added.map(m=>m.n)).sort((a,b)=>a-b).join(',')
 for(const m of added)if(m.catalog)recordCommissionPay(s,m.n)
}
export function overview(s,c){
 if(s.catalogPolicy)c=visitRules(s,c)
 const shortcutCredits=new Set(shortcutCreditDays(s))
 const modules=commissionDays(c).map(d=>{
 const n=d.n,p=plan(d,s,c),qs=makeQuestions(d,p,c)
 const correct=qs.filter(q=>status(s,q)==='Correct').length
 const quotes=[...new Set([...p.rows,p.a,p.b].filter(Boolean))]
 const researched=quotes.filter(r=>r.source==='Research').length
 const missingResearch=!d.catalog&&c['evidence'+n]==='yes'&&!researched
 const ready=!missingResearch&&!!qs.length&&correct===qs.length&&['A','B'].includes(s['pick'+n])&&s['reason'+n]?.trim().length>=20&&s['reflect'+n]?.trim().length>=20
 const done=!!(ready&&s['done'+n])
 const short=core({...d,...p,qs},s)
 const coreDone=!!s['signed'+n]&&!missingResearch&&short.length>0&&short.every(q=>status(s,q)==='Correct')
 const state=done?'Completed':ready?'Ready for review':s['visit'+n]||p.rows.length?'In progress':'Not started'
 if(shortcutCredits.has(n)&&!done&&!coreDone){
  const standard={['pick'+n]:'A'},rules={...c,['off'+n]:'no'}
  prepare(d,standard,rules,fields)
  const order=plan(d,standard,rules)
  const requirements=core({...d,...order,qs:makeQuestions(d,order,rules)},standard)
  const creditXP=requirements.filter(q=>!short.some(draft=>draft.id===q.id&&status(s,draft)==='Correct')).length*5
  return {...d,...order,short,coreDone:true,shortcutCredit:true,creditXP,quotes,researched,missingResearch,qs,correct,ready,done,state:'Teacher credited'}
 }
 return {...d,...p,short,coreDone,quotes,researched,missingResearch,qs,correct,ready,done,state}
 })
 const rows=modules.flatMap(m=>m.rows),schedule=calendar(rows),stats=totals(rows)
 const completed=modules.filter(m=>m.done),badges=completed.map(m=>badgeNames[m.n-1])
 const questions=modules.flatMap(m=>m.qs),attempted=questions.filter(q=>s[q.id+'first'])
 const first=attempted.filter(q=>s[q.id+'first']==='yes').length
 const entries=modules.reduce((v,m)=>v+m.quotes.length,0),researched=sum(modules,'researched')
 if(researched>=12)badges.push('Research Specialist')
 if(completed.length===12)badges.push('Chief Christmas Accountant')
 const quiz=schedule.flatMap(r=>['units','gifts'].map(k=>({id:'cal'+k+r.n,expected:r[k]}))).concat(Object.entries({...stats,engagements:140}).map(([k,v])=>({id:'cal'+k,label:k,expected:['transport','total','consumables','infrastructure'].includes(k)?v/100:v})))
 const calendarDone=quiz.every(q=>matches(q,s[q.id]))
 return {course:course(modules,s,c),modules,rows,schedule,stats,badges,questions,attempted,first,entries,researched,quiz,calendarDone,complete:completed.length,correct:sum(modules,'correct')}
}
