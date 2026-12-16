import {money,sum} from './engine.mjs'
import {status} from './questions.mjs'
export const esc=v=>String(v??'').replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';')
export const join=(arr,f)=>arr.map(f).join('')
export const button=(action,label,extra='')=>`<button data-action="${action}" ${extra}>${label}</button>`
export function field(s,k,label,options,attrs=''){
 const v=esc(s[k])
 const a=`data-key="${k}" maxlength="500" ${attrs}`
 return `<label>${esc(label)}${options==='long'?`<textarea ${a}>${v}</textarea>`:options?`<select ${a}><option value="">Choose…</option>${join(options,x=>`<option ${s[k]===x?'selected':''}>${esc(x)}</option>`)}</select>`:`<input ${a} value="${v}">`}</label>`
}
export const table=(heads,rows)=>`<div class="scroll" tabindex="0"><table><thead><tr>${join(heads,x=>'<th>'+esc(x)+'</th>')}</tr></thead><tbody>${join(rows,r=>'<tr>'+join(r,x=>'<td>'+esc(x)+'</td>')+'</tr>')}</tbody></table></div>`
export function download(name,data){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}))
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
export function invoice(rows){
 return '<h3>Itemized purchases · '+money(sum(rows,'total'))+'</h3>'+table(['Day','Item','Vendor','Need','Per unit','Package','Count','Extended','Discount','Taxable','Tax','Shipping','Wages¹','Total','Basis','Source'],rows.map(r=>[r.n,r.name,r.vendor,r.need+' '+r.unit,money(r.unitPrice),r.pack+' @ '+money(r.p),r.packages,...['extended','savings','taxable','sales','freight','labor','total'].map(k=>money(r[k])),r.qty+' / '+r.basis,r.source+' · '+r.id]))+'<small>¹ Wages are included in totals. Unit prices are rounded for display. Scroll sideways for details.</small>'
}
export function breakdown(o){
 const groups=[...new Set(o.rows.map(r=>r.category))].map(cat=>[cat,sum(o.rows.filter(r=>r.category===cat),'total')]).sort((a,b)=>b[1]-a[1])
 const sorted=[...o.modules].sort((a,b)=>b.total-a.total)
 const bars=items=>join(items,([x,v])=>`<div class="bar"><span>${esc(x)}</span><meter min="0" max="${Math.max(1,...items.map(i=>i[1]))}" value="${v}"></meter><b>${money(v)}</b></div>`)
 return `<h2>${money(o.stats.total)} · obligation</h2>
 <p>Day 12 alone adds ${money(o.schedule.at(-1).cost)}. Included tax ${money(sum(o.rows,'sales'))} · shipping ${money(sum(o.rows,'freight'))}.</p>
 <p>Largest category · ${esc(groups[0]?.[0]||'Pending')} &nbsp; Highest gift budget · ${o.rows.length?sorted[0].title:'Pending'}</p>
 <details open><summary>All costs by category</summary>${bars(groups)}</details>
 <details><summary>By investigation</summary>${bars(sorted.map(m=>[m.title,m.total]))}</details>
 <details open><summary>Running cost by delivery day</summary>${bars(o.schedule.map(r=>['Day '+r.n,r.total]))}</details>
 ${table(['Measure','Total'],Object.entries(o.stats).map(([k,v])=>[k,['infrastructure','transport','consumables','total'].includes(k)?money(v):v]))}
 ${invoice(o.rows)}`
}
export function review(o,s,teacher=false){
 return join(o.modules,m=>`<article><h2>${m.n} · ${m.title} — ${money(m.total)}</h2>
 <p>${m.state} · ${m.correct}/${m.qs.length} correct · ${m.n*(13-m.n)} gift units · Plan ${esc(s['pick'+m.n])}</p>
 <p>${esc(s['reason'+m.n])}</p><p>${esc(s['reflect'+m.n])}</p>
 ${table(['Research','Product','Source','Price / pack','Date','Evidence','Notes'],[...m.rows,m.a,m.b].filter((r,i,a)=>r&&a.indexOf(r)===i).map(r=>[r.id+' '+r.name,r.product,r.source+' · '+r.vendor,money(r.p)+' / '+r.pack+' '+r.unit,r.date,r.url,r.dimensions+' '+r.notes]))}
 ${teacher?table(['Prompt','Response','Attempts','First correct','Status'],m.qs.map(q=>[q.prompt,s[q.id],s[q.id+'attempts'],s[q.id+'first'],status(s,q)])):''}</article>`)
}
