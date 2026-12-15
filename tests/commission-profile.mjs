
import assert from 'node:assert/strict'
import {days} from '../north_pole/commission/content.mjs'
import {money,read,calendar,simulated,roundDiv,plan} from '../north_pole/commission/engine.mjs'
import {check,status,matches} from '../north_pole/commission/questions.mjs'
import {overview,config,encode,decode} from '../north_pole/commission/model.mjs'
export function profile(big=false,c={}){
 const s={alias:big?'Agent40':'Agent25',entered:'yes'}
 for(const d of days){
 for(const x of d.items)for(const suffix of x===d.focus?['','B']:['']){
 const data=simulated(x)
 if(x.category==='Food'&&!suffix)Object.assign(data,{source:'Research',vendor:'Practice supplier',notes:'Test fixture only',price:big?'28.49':'19.95',pack:big?'40':'25'})
 for(const [k,v] of Object.entries(data))s[x.id+suffix+k]=v
 }
 s['visit'+d.n]='yes';s['pick'+d.n]='A';s['reason'+d.n]='Compare welfare and capacity first.';s['reflect'+d.n]='Rounded up to a whole package.'
 }
 for(const m of overview(s,c).modules){
 assert.ok(m.qs.length>=8&&m.qs.length<=12)
 for(const q of m.qs){
 s[q.id]=String(q.expected)
 check(s,q)
 assert.equal(status(s,q),'Correct',q.prompt)
 }
 s['done'+m.n]='yes'
 }
 return s
}
