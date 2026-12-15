import {account} from './bank.mjs'
import {art} from './art.mjs'
import {money,sum} from './engine.mjs'
import {join,button,table,esc} from './ui.mjs'

// Replay the signed invoices, never create another transaction.
export function arrivals(modules,day){
 return modules.filter(m=>(m.done||m.coreDone)&&m.n<=day).map(m=>{
  const lines=m.rows.map(r=>{
   const now=r.at(day),prior=r.at(day-1)
   return {...r,ordered:now.packages,newPacks:now.packages-prior.packages,spent:now.total,added:now.total-prior.total}
  })
  return {n:m.n,title:m.title,count:m.n*(day-m.n+1),lines,spent:sum(lines,'spent'),added:sum(lines,'added')}
 })
}
const dot=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`
const place=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`
const stroke=(d,c,w)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`
const gold='#ffc044',red='#b42640',pine='#126055',ink='#203448',white='#fffdf1'
function bird(n){
 const color=[null,'#a85a36','#eee4d7','#edb369','#284568',null,'#e3e6eb',white][n]
 const long=n>5,y=long?12:27
 return stroke('M28 53v9h5M43 53v9h5','#d97a29',3)+
 path('M52 40L5 31Q13 63 43 55Q58 52 52 40',color)+
 stroke(long?'M44 45C72 27 31 14 54 12':'M44 46L53 27',color,11)+
 (n===3?dot(50,18,6,red)+dot(59,20,5,red)+dot(54,36,5,red):'')+
 dot(54,y,10,color)+path('M62 '+(y-3)+'l12 5-12 3Z','#df7623')+dot(57,y-2,2,ink)+
 path('M41 42Q31 34 15 40Q28 59 41 42',n===1?'#f3c987':n===4?'#477099':'#a1b2c6')+
 (n===2?stroke('M46 32l9 5',ink,3):'')
}
const pear=stroke('M35 60V18M35 42L18 26M35 33L50 18','#694534',6)+
 dot(19,24,16,pine)+dot(45,22,19,pine)+dot(30,12,15,'#2c8050')+
 [[15,24],[35,9],[49,27],[31,32]].map(([x,y])=>dot(x,y,4,gold)+dot(x,y-4,2.6,gold)).join('')
function performer(n){
 const coat=[pine,red,'#563a86',pine,red][n-8],dance=n===9||n===10
 const cap=n>=11?path('M22 11L25 0H46L48 11Z',red)+stroke('M21 11H49',ink,4)+dot(35,3,3,gold):path('M24 13Q22-4 39 2Q49 4 46 14L32 8Z','#5b3429')
 return stroke(dance?'M34 37L17 55L9 53M36 37L56 53L64 48':'M31 37L26 60H21M39 37L44 60H50',ink,5)+
 stroke(dance?'M32 28L15 18L12 6M39 28L56 18L59 6':'M30 25L15 39M40 25L56 39',coat,6)+
 path(n===9?'M27 23H43L44 32L60 44Q35 54 10 44L26 32Z':'M26 23H44L47 44H23Z',coat)+
 stroke('M29 24L35 29L41 24',gold,3)+dot(35,14,10,n%2?'#b87853':'#f4b68b')+cap+dot(31,15,1.4,ink)+dot(39,15,1.4,ink)+
 (n===8?stroke('M46 45Q56 24 66 45',ink,2)+path('M45 43H67L64 61H48Z','#8398ae')+stroke('M47 44H65',white,3):
 n===11?stroke('M22 36L12 4M29 36L22 8M34 19L51 52',ink,4)+dot(26,35,11,red)+stroke('M17 32L33 39M25 26L22 44',gold,2):
 n===12?path('M18 34H53V51H18Z',red)+stroke('M18 34H53M18 51H53',gold,4)+stroke('M18 35L26 50L35 35L44 50L53 35',white,2)+stroke('M15 36L33 26M55 36L37 26','#775332',3):'')
}
function sprite(n){
 if(n===1)return place(0,1,.95,pear)+place(29,24,.61,bird(1))
 if(n===5)return path('M7 24H65V59H7Z','#7d163b')+path('M10 28H62L55 52H17Z',red)+'<circle cx="36" cy="30" r="19" fill="none" stroke="#ffc044" stroke-width="7"/>'+path('M25 11L30 4H42L47 11L36 21Z',white)
 return n<8?bird(n):performer(n)
}
const canopy=stroke('M10 90V14H230V90',ink,5)+
 Array.from({length:11},(_,i)=>place(10+i*20,0,1,path('M0 3H20V14Q10 26 0 14Z',i%2?white:red))).join('')+
 stroke('M9 3H231',gold,4)
export function scene(g){
 const n=g.n
 const backdrop=n===7?'<ellipse cx="120" cy="78" rx="107" ry="29" fill="#539ec0"/>'+stroke('M36 81h39m61 9h49','#c7efff',3):
 n===3||n===6?path('M24 35H86V83H24Z','#b44838')+path('M13 40L54 6L97 40Z',ink)+stroke('M13 35L54 4L97 35',white,7)+path('M41 83V57H65V83Z',ink):
 n>=9?path('M9 82H231L217 98H23Z','#805132')+stroke('M12 81H228',gold,5):''
 const k=Math.min(g.count,3)
 return `<svg aria-hidden="true" viewBox="0 0 240 110"><ellipse cx="120" cy="88" rx="108" ry="18" fill="#94b6cd" opacity=".55"/>${backdrop}
 ${Array.from({length:k},(_,j)=>place(120+(j-(k-1)/2)*61-37,18+j%2*6,k===1?1.18:1,sprite(n))).join('')}${g.upgraded?canopy:''}</svg>`
}
export function yard(o,s){
 const latest=Math.max(1,...o.modules.filter(m=>m.done||m.coreDone).map(m=>m.n))
 const day=+s.yardDay>=1&&+s.yardDay<=12&&Number.isInteger(+s.yardDay)?+s.yardDay:latest
 const groups=arrivals(o.modules,day)
 const ledger=account(o,s,{}).history
 for(const g of groups)g.upgraded=ledger[g.n-1]?.choice==='B'
 const focus=groups.find(g=>g.n===+s.yardFocus)||groups.at(-1)
 const show=ledger[focus?.n-1]
 const manifest=focus?`<article id="delivery" tabindex="-1"><div class="eyebrow">Completed · Investigation ${focus.n}</div>
 <h2>${focus.title} · ${focus.count} ${focus.n>=8?'engagements':'gift units'}</h2>
 ${show?`<p class="till">${show.icon} Day ${focus.n} · ${show.name} · ${show.guests} visitors · ${money(show.sales)} in ticket sales. ${show.boost?'This upgrade brings '+show.boost+' extra potential visitors to later events.':''}</p>`:''}
 <p>${focus.n} today × ${day-focus.n+1} deliveries so far. ${focus.n>=8?'Each figure marks one paid engagement. The same person may return.':focus.n===1?'Each symbol includes a partridge and a pear tree.':''}</p>
 <div class="parade">${Array.from({length:focus.count},(_,i)=>`<svg aria-hidden="true" class="${i>=focus.count-focus.n?'fresh':''}" viewBox="-3 -4 80 73">${sprite(focus.n)}</svg>`).join('')}</div>
 <p>Gold marks today’s arrivals. Added today <b>${money(focus.added)}</b> · Spent so far <b>${money(focus.spent)}</b></p>
 ${table(['Purchased item','Selected product','Package','New today','Packs to date','Cost to date'],focus.lines.map(r=>[r.name,r.product,r.pack+' '+r.unit,r.newPacks,r.ordered,money(r.spent)]))}
 <p>Supplies bought earlier can cover another delivery. Shared equipment stays on the books only once.</p></article>`:''
 return `<div class="eyebrow">Department of Christmas Procurement</div><h1>The front yard</h1>
 <nav class="yard-days" aria-label="Delivery day">${join(o.modules,m=>button('yardDay:'+m.n,m.n,'aria-label="Day '+m.n+'" '+(day===m.n?'aria-current="date"':'')))}</nav>
 <p role="status"><b>Day ${day} · ${sum(groups,'n')} arriving today · ${sum(groups,'count')} gifts so far · ${money(sum(groups,'spent'))}</b></p>
 <div class="estate">${art()}<div class="lawn">${join(groups,g=>button('yardFocus:'+g.n,scene(g)+'<span>'+esc(g.title)+' × '+g.count+'</span>',g===focus?'aria-pressed="true"':'aria-pressed="false"'))||'<p>No arrivals yet. Complete an investigation, then visit on or after its first delivery day.</p>'}</div></div>
 <p>Only completed purchases appear. Choose a day to replay deliveries, then select a group to count every gift and unpack the order.</p>
 ${button('go:house','Return to the Christmas house')} ${button('go:calendar','Delivery calendar')}${manifest}`
}
