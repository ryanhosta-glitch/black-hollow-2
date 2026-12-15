import {days} from './content.mjs'
import {classroomProduct,pricedProduct} from './catalog.mjs'
export const sum=(a,key)=>a.reduce((s,r)=>s+r[key],0)
export const money=c=>(c/100).toLocaleString('en-US',{style:'currency',currency:'USD'})
export function read(input,unit=''){
 let s=String(input).trim().replace(/^\$\s*/,'').replace(/^(\d{1,3}(?:,\d{3})+)(?=\.|\s|$)/,m=>m.replaceAll(',',''))
 if(unit&&s.toLowerCase().endsWith(unit.toLowerCase()))s=s.slice(0,-unit.length).trim()
 const f=s.match(/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/)
 if(f&&+f[3])return +(f[1]||0)+f[2]/f[3]
 return /^(?:\d+\.?\d*|\.\d+)$/.test(s)?Number(s):NaN
}
export function fixed(x,d=2){
 const s=String(x).trim().replace(/^\$\s*/,'').replace(/^(\d{1,3}(?:,\d{3})+)(?=\.|$)/,m=>m.replaceAll(',',''))
 if(!new RegExp('^(?:[0-9]{1,7}(?:[.][0-9]{0,'+d+'})?|[.][0-9]{1,'+d+'})$').test(s))return NaN
 const [a,b='']=s.split('.')
 return Number(a+b.padEnd(d,'0'))
}
export const roundDiv=(a,b)=>Number((BigInt(a)*2n+BigInt(b))/(2n*BigInt(b)))
export function alternatives(d){
 if(d.n===8||d.n===11)return [d.focus.basis,'once']
 if(d.n===4)return ['gift','delivery']
 return [d.focus.basis]
}
export function sampleOffer(d,i,c,alt=false){
 const x=spec(i,c),data=simulated(x)
 if(c.catalogVersion){
  const product=pricedProduct(offerProduct(d,i,alt),c)
  return {vendor:product.vendor,product:product.name,price:product.price,pack:product.pack,source:'Catalog',
   date:product.date,ship:'0',discount:d.n===5&&i===d.focus&&alt?'5':'0',
   url:product.url,dimensions:product.dimensions,catalogId:product.id,pricing:product.pricing,
   basis:alt&&[8,11].includes(d.n)?'once':x.basis}
 }
 if(!alt)return data
 const purchase=[8,11].includes(d.n)
 const bulk=['Food','Construction','Water','Equipment'].includes(x.category)
 data.basis=purchase?'once':x.basis
 data.product=purchase?'Purchase · complete set':x.name+(bulk?' · bulk':' · alternative')
 const factor=purchase?(d.n===11?1800:375):bulk?175:115
 data.price=c[i.id+'Bprice']||String(roundDiv(fixed(x.price)*factor,100)/100)
 data.pack=c[i.id+'Bpack']||(bulk?String(fixed(x.pack,5)*2/1e5):x.pack)
 return data
}
export function offerProduct(d,item,alt=false){
 if(!alt&&item.product)return item.product
 if(alt&&d.shop)return d.shop
 const bulk=['Food','Construction','Water','Equipment'].includes(item.category)
 const purchase=[8,11].includes(d.n)
 const faculty=alt&&purchase
 const price=alt?String(roundDiv(fixed(item.price)*(purchase?(d.n===11?1800:375):bulk?175:115),100)/100):item.price
 const pack=alt&&bulk?String(fixed(item.pack,5)*2/1e5):item.pack
 const name=faculty?'Buy the full '+item.name.toLowerCase()+' set':item.name+(alt?(bulk?' · larger pack':' · alternate quote'):'')
 return classroomProduct('BH-'+item.id.toUpperCase()+(alt?'-B':''),name,price,pack,item.unit,item.name)
}
export function spec(item,c){
 const id=item.id
 return {...item,name:c[id+'name']||item.name,qty:c[id+'qty']||item.qty,price:c[id+'price']||item.price,pack:c[id+'pack']||item.pack}
}
export function simulated(item){
 return {vendor:'Classroom · simulated',product:item.name,price:item.price,pack:item.pack,source:'Simulation',date:new Date().toISOString().slice(0,10),ship:'0',discount:'0'}
}
export const taxClass=cat=>['Services','Transportation','Labor'].includes(cat)?'service':['Maintenance','Rental','Water'].includes(cat)?'other':'goods'
export function quote(d,item,s,c,alt=false){
 const x=spec(item,c),id=x.id+(alt?'B':'')
 const fields=Object.fromEntries(['vendor','product','url','price','pack','ship','date','notes','source','discount','dimensions','basis','catalogId','pricing'].map(k=>[k,(s[id+k]||'').trim()]))
 let {price,pack,ship,discount,vendor,product,date,source,url}=fields
 const basis=alt&&alternatives(d).includes(fields.basis)?fields.basis:x.basis
 const p=fixed(price),size=fixed(pack,5),shipping=fixed(ship||0),off=fixed(discount||0),tax=fixed(c[taxClass(x.category)]||0)
 if(!(vendor&&product&&/^\d{4}-\d\d-\d\d$/.test(date)&&Number.isFinite(Date.parse(date))&&['Simulation','Teacher','Research','Catalog'].includes(source)&&(!url||validURL(url))&&(source!=='Research'||url||fields.notes)&&p>=0&&p<=100000000&&size>0&&shipping>=0&&off>=0&&off<=10000&&tax>=0&&tax<=10000))return null
 if(['each','kit','pair','sheet','trip','tile','show','visit','job'].includes(x.unit)&&size%100000)return null
 if(size<1||p*1e5/size>1e12)return null
 const category=alt&&x.category==='Rental'&&basis==='once'?'Equipment':x.category
 const rate=fixed(c[taxClass(category)]||0)
 function at(day){
 const repeats=Math.max(0,day-d.n+1),animals=repeats*d.n
 const care=+(c.care||7)
 const count={gift:animals,delivery:repeats,once:+!!repeats,care:animals*care,daily:repeats?repeats+care-1:0}[basis]
 const need=fixed(x.qty,5)*count,packages=Math.ceil(need/size),extended=p*packages
 if(!Number.isSafeInteger(extended)||extended>1e12||!Number.isSafeInteger(need))return null
 const savings=roundDiv(BigInt(extended)*BigInt(off),10000)
 const net=extended-savings,taxable=rate?net:0,sales=roundDiv(BigInt(net)*BigInt(rate),10000),freight=packages?shipping:0
 return {need:need/1e5,packages,unused:(packages*size-need)/1e5,extended,savings,taxable,sales,freight,total:net+sales+freight,labor:category==='Labor'?net:0}
 }
 const final=at(12)
 if(!final)return null
 return {...x,...fields,id,basis,category,n:d.n,p,size,rate,at,...final,unitPrice:roundDiv(p*1e5,size)}
}
export function validURL(url){
 try{let u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password&&!/\s/.test(url)}catch{return false}
}
export function plan(d,s,c){
 const a=quote(d,d.focus,s,c),b=quote(d,d.focus,s,c,true)
 const rows=d.items.map(i=>i===d.focus?(s['pick'+d.n]==='B'?b:a):quote(d,i,s,c)).filter(Boolean)
 return {a,b,rows,total:sum(rows,'total')}
}
export function calendar(rows){
 let prev=0,gifts=0
 return days.map(({n})=>{
 const total=rows.reduce((v,r)=>v+r.at(n).total,0),cost=total-prev,units=n*(n+1)/2
 prev=total;gifts+=units
 return {n,units,gifts,total,cost}
 })
}
export function totals(rows){
 const qty=(category,unit)=>sum(rows.filter(r=>r.category===category&&(!unit||r.unit===unit)),'need')
 const cost=(...cats)=>sum(rows.filter(r=>cats.includes(r.category)),'total')
 return {animals:qty('Animals'),trees:qty('Trees'),rings:qty('Jewelry'),hours:qty('Labor'),food:qty('Food'),water:qty('Water'),infrastructure:cost('Housing','Construction'),transport:cost('Transportation'),consumables:cost('Food','Water','Supplies','Maintenance'),total:sum(rows,'total')}
}
