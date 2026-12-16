import {esc,join,field,button as btn,table} from './ui.mjs'
import {money,roundDiv,sum} from './engine.mjs'
import {departments,classifications,catalog,checkRules} from './catalog.mjs'
import {references} from './prices2026.mjs'

const link=url=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(new URL(url).hostname)} ↗</a>`
export function source(p,teacher=false,links=false){
 const sim=p.type===classifications[1]
 const urls=p.url?[p.url]:p.links
 return `<details class="source"><summary>View source · ${esc(p.id)}</summary><b>${esc(p.type)} · ${money(p.price)}</b>
 <p>${sim?'Simulated vendor quotation prepared for the BlackHollow Christmas mathematics investigation.':p.type===classifications[0]?'Classroom price only. The individual listing has not been independently verified.':'Teacher verification · '+esc(p.date)}</p>
 <p>${esc(p.description)}</p>
 ${urls.length?`Reference · ${join(urls,u=>teacher||links&&p.approved?link(u)+' ':esc(new URL(u).hostname)+' ')}`:''}
 ${!teacher&&urls.length&&!(links&&p.approved)?'<small>Web visits are off. Everything you need is in the catalog.</small>':''}</details>`
}
export function directory(book,teacher=false,c={}){
 return `<label>Find an item by name or code<input type="search" id="catalogSearch" placeholder="Try FD01 or feed"></label><p id="found" role="status"></p>
 <div id="directory">${join(Object.entries(departments),([dep,title])=>{
 const products=Object.values(book).filter(p=>p.dep===dep)
 return `<details class="department"><summary>${title} · ${products.length}</summary>${join(products,p=>{
 const k='book'+p.id
 return `<article data-product="${esc([p.id,p.name,p.spec,p.type,title].join(' ').toLowerCase())}">
 <b>${p.id} · ${esc(p.name)}</b><p>${money(p.price)} · ${esc(p.spec)} · ${p.pack} ${p.unit} per sale</p>
 ${p.tier?'Bulk price · '+money(p.tier[1])+' for each of '+p.tier[0]+' or more.':''}
 <small>${esc(p.type)}</small>${source(p,teacher,c.bookLinks==='yes')}
 ${teacher?`<details><summary>Edit & approve ${p.id}</summary><div class="grid">
 ${field(c,k+'Cost','Price in dollars')}${field(c,k+'Type','Classification',classifications)}
 ${p.tier?field(c,k+'Tier','Bulk price in dollars'):''}
 ${field(c,k+'Note','Description')}${field(c,k+'Link','Exact HTTPS listing or source')}
 ${field(c,k+'Date','Verified on',null,'type="date"')}${field(c,k+'Approve','Approve this reference for students',['yes','no'])}
 </div></details>`:''}</article>`
 })}</details>`
 })}</div>`
}
export function filterCatalog(input){
 const needle=input.value.trim().toLowerCase()
 let count=0
 for(const dep of document.querySelectorAll('#directory .department')){
  let visible=0
  for(const el of dep.querySelectorAll('[data-product]')){
   el.hidden=!el.dataset.product.includes(needle)
   if(!el.hidden)visible++
  }
  dep.hidden=!visible;dep.open=!!needle&&!!visible;count+=visible
 }
 document.querySelector('#found').textContent=count+' products'
}

export function teacherCatalog(c,specs){
 const book=catalog(c)
 return `<details><summary>2026 catalog · review prices and release an edition</summary>
 <p>All 144 values are frozen classroom prices. Check the listing before marking it verified. Approve district links individually and enable student links only after review. A published benchmark needs its source and date too.</p>
 <div class="grid">${field({bookPath:c.bookPath||'Short'},'bookPath','Assignment length',['Short','Full'])}${field(c,'bookTax','Simulated sales tax % (7.25)')}${field(c,'bookLinks','Show approved external links (default no)',['yes','no'])}
 ${field(c,'bookIndex','Verified 2026 PNC cumulative index in dollars')}${field(c,'bookIndexURL','PNC source URL')}${field(c,'bookIndexVerified','Verified 2026 repeated-gift figure',['yes','no'])}</div>
 <p>Full covers every worksheet. Short assigns one item, one challenge, a repeat count and an invoice per gift. All remaining line amounts are teacher supplied in Short. Review the classroom assumptions before release.</p>
 <details><summary>Quantities per first delivery</summary><p>Overrides apply to the shopping list. Workshop examples retain the stated model. Care days are set below.</p>
 ${join(specs,(list,i)=>`<details><summary>Day ${i+1}</summary><div class="grid">${join(list,p=>field(c,'bookNeed'+(i+1)+p.id,p.id+' · '+p.name+' ('+p.qty+' '+p.unit+')'))}</div></details>`)}</details>
 <a href="${references[2]}" target="_blank" rel="noopener noreferrer">Check the PNC benchmark ↗</a>
 <p>${btn('verify','Refresh verification audit')}</p><div id="verification">${verification(c)}</div>
 ${directory(book,true,c)}
 ${field(c,'bookApproved','Approve this classroom edition for publication',['yes','no'])}
 <p>Download classroom.json below. Installing it through the existing release process updates new files only.</p></details>`
}
export function verification(c){
 checkRules(c)
 const pending=Object.values(catalog(c)).filter(p=>classifications.indexOf(p.type)<2)
 return `<details><summary>${pending.length} prices without independent verification</summary>${table(['ID','Item','Type','Price'],pending.map(p=>[p.id,p.name,p.type,money(p.price)]))}</details>`
}
