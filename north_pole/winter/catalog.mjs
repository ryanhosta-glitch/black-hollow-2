import {prices,references} from './prices2026.mjs'
import {fixed,validURL} from './engine.mjs'
export const classifications=['Unverified reference price','Simulated classroom quotation','Published market benchmark','Verified retail price']
const refs={AN:[2],TR:[3,4,5],FD:[6],BD:[6],EQ:[7],HS:[8],CN:[9],PD:[10,11],DY:[12],PF:[13,14,15]}
export const departments={AN:'Animals',TR:'Trees',FD:'Feed',BD:'Bedding',EQ:'Equipment',HS:'Housing',CN:'Construction',PD:'Pond',JW:'Jewelry',DY:'Dairy',LB:'Workers',PF:'Performance',TP:'Transport'}
const simulatedFrom={AN:6,TR:1,FD:5,BD:3,EQ:10,HS:9,CN:7,PD:7,JW:1,DY:1,LB:1,PF:5,TP:1}
const bulk={CN01:[32,970],CN02:[50,394],CN03:[50,772],CN04:[50,925],CN05:[50,1357]}
const sizes={
 TR03:[2,'ft³'],TR04:[2,'ft³'],CN07:[32,'ft²'],CN08:[200,'ft²'],CN09:[100,'ft'],CN10:[50,'ft'],CN11:[100,'screws'],CN13:[2,'hinges'],CN15:[50,'lb'],CN18:[16,'ft²'],
 PD01:[500,'ft²'],PD02:[500,'ft²'],PD03:[260,'ft²'],PD04:[70,'ft²'],PD07:[2500,'ft²'],PD08:[500,'ft²'],PD10:[25,'ft'],PD12:[50,'lb'],PD15:[1000,'gal'],PD16:[1,'kWh'],PD14:[1,'h'],
 DY03:[50,'filters'],DY04:[100,'gloves'],DY06:[6,'rolls'],PF01:[24,'ft²'],PF02:[1,'pair'],PF03:[12,'pairs'],PF17:[1,'h'],PF18:[1,'h'],TP05:[1,'gal'],TP06:[1,'mi']
}
export function catalog(c={}){
 const out={}
 for(const [id,name,spec,original] of prices){
  const dep=id.slice(0,2),num=Number(id.slice(2)),k='book'+id
  const [size,unit]=sizes[id]||(['FD','BD'].includes(dep)&&id!=='BD03'?[parseFloat(spec),dep==='FD'?'lb':'ft³']:dep==='CN'&&num<=6?[parseInt(spec),'ft']:[1,dep==='LB'?'h':'unit'])
  const fallback=num>=simulatedFrom[dep]?1:0
  const type=c[k+'Type']||classifications[fallback]
  const links=id==='AN01'?[0,1]:id==='AN07'?[]:refs[dep]||[]
  const url=c[k+'Link']||'',date=c[k+'Date']||''
  const price=c[k+'Cost']?fixed(c[k+'Cost']):original
  const pack=c[k+'Size']?fixed(c[k+'Size'],5)/1e5:size
  const tier=bulk[id]?[bulk[id][0],c[k+'Tier']?fixed(c[k+'Tier']):bulk[id][1]]:null
  if(!classifications.includes(type)||!(price>=0&&price<=100000000&&pack>=.01&&pack<=10000)||tier&&!(tier[1]>=0&&tier[1]<=price)||url&&!validURL(url)||date&&(!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))))throw Error('Check catalog entry '+id)
  if(classifications.indexOf(type)>1&&(!url||!date||c[k+'Approve']!=='yes'))throw Error(id+' needs an exact source, verification date and teacher approval.')
  out[id]={id,name,dep,spec,price,pack,unit,tier,type,url,date,links:links.map(i=>references[i]),description:c[k+'Note']||departments[dep]+' · '+name+' ('+spec+')',approved:c[k+'Approve']==='yes'}
 }
 return out
}
export function checkRules(c){
 if(c.care&&!/^(?:[1-9]\d?|[12]\d\d|3[0-5]\d|36[0-5])$/.test(c.care))throw Error('Choose 1–365 care days.')
 const rate=fixed(c.bookTax||'7.25')
 if(!(rate>=0&&rate<=10000))throw Error('Catalog tax must be 0–100%.')
 for(const [k,v] of Object.entries(c)){
  if(!v)continue
  if(/^bookNeed/.test(k)&&!(fixed(v,5)>0&&Number(v)<=10000))throw Error('Check quantity '+k)
 }
 if(c.bookIndex&&(!(fixed(c.bookIndex)>0)||!validURL(c.bookIndexURL)||c.bookIndexVerified!=='yes'))throw Error('The 2026 comparison requires a verified positive repeated-gift amount and HTTPS source.')
 catalog(c)
}
export function freeze(c){
 const settings=Object.fromEntries(Object.entries(c).filter(([k,v])=>(k.startsWith('book')||k==='care')&&v))
 checkRules(settings)
 let hash=0
 for(const ch of JSON.stringify(settings))hash=(Math.imul(31,hash)+ch.charCodeAt(0))>>>0
 return JSON.stringify({version:'2026.1-'+hash.toString(36),settings})
}
export function thaw(s){
 const parsed=JSON.parse(s.edition)
 if(!parsed?.settings||Array.isArray(parsed.settings)||Object.values(parsed.settings).some(x=>typeof x!=='string')||freeze(parsed.settings)!==s.edition)throw Error('Invalid catalog edition')
 return parsed
}
