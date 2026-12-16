import {catalogEdition,namedProducts,priceTypes,pricedProduct,productPriceKey} from './catalog.mjs'
import {commissionDays} from './content.mjs'
import {fixed,money,offerProduct,validURL} from './engine.mjs'
import {esc,field,join,table} from './ui.mjs'

export function catalogProducts(c){
 const products=new Map(Object.values(namedProducts).map(p=>[p.id,p]))
 for(const d of commissionDays(c))for(const item of d.items){
  for(const alt of item===d.focus?[false,true]:[false]){
   const p=offerProduct(d,item,alt)
   products.set(p.id,p)
  }
 }
 return [...products.values()].map(p=>pricedProduct(p,c))
}
export function sourceLink(url){
 return validURL(url)?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Source ↗</a>`:'<a href="#classroom-quote">Classroom source</a>'
}
export function productPicture(item){
 const glyph={Animals:'🐦',Food:'🌾',Water:'💧',Transportation:'🛷',Construction:'🪵',Bedding:'🌿',Labor:'🎵',Equipment:'🧰',Maintenance:'🧹',Rental:'🧾',Services:'✉️'}[item.category]||'🎁'
 return `<span class="product-picture" aria-hidden="true">${glyph}</span>`
}
export function catalogView(c,teacher){
 const productData=catalogProducts(c)
 return `<h1>${teacher?'Publish a catalog edition':'Supply Shop · All products'}</h1>
 <p>Edition ${esc(c.catalogVersion||catalogEdition)} · Package prices in USD. Supplier links are optional reading. All information needed to finish the adventure is here.</p>
 <p id="classroom-quote">Holly House classroom prices are fictional quotes for the game. A benchmark divides the published group value into individual units. A reference link may show a different product or price. Verified prices reflect the listed source and location when checked.</p>
 ${teacher?`<div class="grid">${field(c,'catalogVersion','New version')}${field(c,'catalogDate','Publication date',null,'type="date"')}</div>`:''}
 <div class="scroll"><table><thead><tr><th>Product</th><th>Package</th><th>Price</th><th>Vendor and source</th><th>Price status / date</th>${teacher?'<th>Override (USD)</th>':''}</tr></thead><tbody>
 ${join(productData,p=>`<tr><td><strong>${esc(p.id)}</strong> · ${esc(p.name)}<br><small>${esc(p.dimensions)}</small></td><td>${esc(p.pack)} ${esc(p.unit)}</td>
 <td>${money(fixed(p.price))}</td><td>${esc(p.vendor)} · ${sourceLink(p.url)}</td>
 <td>${esc(priceTypes[p.pricing])} · ${p.pricing==='reference'?'Price unverified':p.pricing==='classroom'?'Issued '+esc(p.date):'Checked '+esc(p.date)}</td>
 ${teacher?`<td>${field(c,productPriceKey(p.id),'Price for '+p.id,null,'inputmode="decimal"')}</td>`:''}</tr>`)}
 </tbody></table></div>`
}
export function itemList(m,c,{totals=false,override,showOrder=true}={}){
 const rows=override||m.rows
 return `<p id="classroom-quote">Classroom quotations cover practice supplies and services. Care allowance is ${Number(c.care||7)} days per delivery.</p>
 <div class="scroll"><table><thead><tr><th>Item</th><th>Package price</th>${showOrder?'<th>Order</th>':''}<th>Vendor</th>${totals?'<th>Delivered cost</th>':''}</tr></thead><tbody>
 ${join(rows,r=>`<tr><td>${productPicture(r)} ${esc(r.product||r.name)}<br><small>${esc(r.catalogId)} · ${esc(r.dimensions)}</small></td>
 <td>${money(r.p)} / ${esc(r.pack)} ${esc(r.unit)}</td>${showOrder?`<td>${r.packages} packages for ${r.need} ${esc(r.unit)}</td>`:''}
 <td>${esc(r.vendor)} · ${sourceLink(r.url)}<br><small>${esc(priceTypes[r.pricing]||r.source)} · ${r.pricing==='reference'?'Price unverified':esc(r.date)}</small></td>
 ${totals?'<td>'+money(r.total)+'</td>':''}</tr>`)}
 </tbody></table></div>`
}
