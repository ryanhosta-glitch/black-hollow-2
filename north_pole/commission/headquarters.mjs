import {progress} from './progression.mjs'
import {button,esc,field,join} from './ui.mjs'
import {dailyGazette,dailyGazetteArticle} from '../winter/daily-gazette.mjs'

export const specialties=['Gift Purchasing','Workshop','Village Dispatch']
export const equipment=[
 {id:'lantern',name:'Brass desk lantern',cost:30,minimum:1,icon:'🏮'},
 {id:'compass',name:'Snow-road compass',cost:55,minimum:2,icon:'🧭'},
 {id:'press',name:'Wax seal press',cost:90,minimum:6,icon:'✦'}
]
export const stories=[
 {title:'The Empty Drawer',minimum:0,clerk:'Aunt Holly',news:'A brass key turned up in a basket of pinecones. Aunt Holly has asked the night crew to keep the west corridor lit.',object:'Lift the loose drawer lining',detail:'A brass key is taped beneath the lining. Its paper tag reads “Parcel records”.'},
 {title:'The Midnight Delivery',minimum:2,clerk:'Mr. Ledger',news:'Mr. Ledger heard a delivery bell after the last sleigh had left. The tower log lists an extra stop with no address.',object:'Open the door behind the parcel shelves',detail:'A courier’s note is pinned beside an old route map. Someone delivered a blanket to the night caretaker.'},
 {title:'The Lost Festival Plan',minimum:6,clerk:'Rose, the dance director',news:'Rose is rehearsing a dance for the festival. The last page of the programme has gone missing.',object:'Open the false back of the programme cabinet',detail:'The missing finale is here. It thanks the agents who supplied the village and invites everyone to the festival.'}
]
const validName=/^[\p{L}\p{N}][\p{L}\p{N} _-]{1,23}$/u
export const validIdentity=name=>validName.test(name)
const awarded=s=>new Set((s.creditAwards||'').split(',').filter(x=>/^(?:[1-9]|1[0-2])$/.test(x)))
export const approvedGifts=o=>o.modules.filter(m=>m.done||m.coreDone).map(m=>String(m.n))
export function recordCredits(o,s){
 const awards=new Set([...awarded(s),...approvedGifts(o)])
 if(awards.size)s.creditAwards=[...awards].sort((a,b)=>a-b).join(',')
}
export function creditAccount(o,s){
 const gifts=new Set([...awarded(s),...approvedGifts(o)])
 const owned=equipment.filter(item=>(s.commissionEquipment||'').split(',').includes(item.id))
 const balance=Math.max(0,gifts.size*25-owned.reduce((total,item)=>total+item.cost,0))
 return {balance,owned}
}
export function purchaseEquipment(o,s,id){
 const item=equipment.find(item=>item.id===id),account=creditAccount(o,s)
 if(!item||account.owned.includes(item)||approvedGifts(o).length<item.minimum||account.balance<item.cost)return false
 recordCredits(o,s)
 s.commissionEquipment=[...account.owned.map(item=>item.id),id].join(',')
 return true
}
export function discoverStory(o,s,index){
 const chapter=stories[index]
 if(!chapter||index<0||approvedGifts(o).length<chapter.minimum)return false
 const clues=new Set((s.commissionClues||'').split(',').filter(x=>/^[0-2]$/.test(x)))
 if(index>0&&!clues.has(String(index-1)))return false
 clues.add(String(index));s.commissionClues=[...clues].join(',')
 return true
}
export function weatherAt(date=new Date()){
 return ['Clear skies','Light snow','Flurries'][Math.floor(date.getTime()/900000)%3]
}
const agent=s=>s.commissionName||'Agent'
export function identityView(s,designOptions){
 const identity={commissionDepartment:specialties[0],attire:designOptions.attire[0],...s}
 return `<section class="credential-panel"><h1>Choose your agent identity</h1><p>Make up a nickname for your Christmas buyer. Change your coat or department whenever you like.</p>
 <form id="commission-identity">${field(identity,'commissionName','Agent nickname',null,'maxlength="24" required autocomplete="off"')}
 ${field(identity,'commissionDepartment','Department',specialties,'required')}
 ${field(identity,'attire','Coat',designOptions.attire,'required')}
 <button type="submit">${s.commissionIdentity==='yes'?'Save my identity':'Start my adventure'}</button></form>${s.commissionIdentity==='yes'?button('go:house','Back to Holly House'):button('exit','Back to the porch')}</section>`
}
export function profileView(o,s){
 const {rank,xp,builds}=progress(o,s),{balance}=creditAccount(o,s)
 return `<section class="credential-panel"><p class="eyebrow">North Pole Commission · Official Personnel</p><div class="agent-seal" aria-hidden="true">✦</div><h1>${esc(agent(s))}</h1>
 <p>${esc(rank)} · ${esc(s.commissionDepartment||specialties[0])}</p><p>${esc(s.attire||'Pine coat')}</p>
 <dl><div><dt>Experience</dt><dd>${xp} XP</dd></div><div><dt>Christmas Credits</dt><dd>${balance}</dd></div>
 <div><dt>Orders approved</dt><dd>${builds}/12</dd></div><div><dt>Medals earned</dt><dd>${builds}</dd></div></dl>
 <div class="actions">${button('go:identity','Edit my identity')}${button('go:quarters','My quarters')}${button('go:certificate','View promotion certificate')}</div></section>`
}
export function quartersView(o,s){
 const {balance,owned}=creditAccount(o,s),count=approvedGifts(o).length
 return `<section class="credential-panel quarters"><h1>${esc(agent(s))}’s quarters</h1><p>${balance} Christmas Credits</p>
 <p>${owned.length?owned.map(item=>item.icon+' '+item.name).join(' · '):'Your desk is ready for your first piece of equipment.'}</p>
 <h2>Equipment locker</h2><ul>${join(equipment,item=>`<li>${esc(item.name)} · ${item.cost} credits
 ${owned.includes(item)?'· In your quarters':count<item.minimum?`· Unlocks after ${item.minimum} approved orders`:button('equipment:'+item.id,'Get '+esc(item.name),balance<item.cost?'disabled':'')}</li>`)}</ul>
 <div class="actions">${button('inside:quarters','Enter my quarters')}${button('go:collection','View my village and collectibles')}</div></section>`
}
export function certificateView(o,s){
 const {rank,builds}=progress(o,s)
 const credited=o.modules.filter(m=>m.shortcutCredit).length
 return `<article class="credential-panel promotion-certificate"><p class="eyebrow">North Pole Commission</p><h1>${builds>=2?'Certificate of Promotion':'Apprentice Appointment'}</h1><p>Aunt Holly recognizes</p><h2>${esc(agent(s))}</h2><p>${esc(rank)} · ${builds} approved gift orders${credited?' · '+credited+' teacher-credited':''}</p>${button('print','Print certificate')}</article>`
}
export function gazetteView(o,s,showExchange=true){
 const count=approvedGifts(o).length,clues=(s.commissionClues||'').split(',')
 return `<section class="gazette"><h1>The North Pole Gazette</h1>${dailyGazetteArticle(dailyGazette())}
 ${showExchange?button('go:exchange','Visit the Winter Exchange'):''}<h2>Department announcements</h2>
 <p>${count} of twelve Christmas orders are approved. The Supply Shop is open during village hours.</p>
 ${join(stories,(chapter,index)=>count<chapter.minimum?'':`<article><h2>${esc(chapter.title)}</h2><p><strong>${esc(chapter.clerk)}</strong> reports</p><p>${esc(chapter.news)}</p>
 ${clues.includes(String(index))?`<p class="secret-note">${esc(chapter.detail)}</p>`:index===0||clues.includes(String(index-1))?button('clue:'+index,esc(chapter.object)):'<p>Follow the earlier clue to find this entry.</p>'}</article>`)}
 ${button('inside:hall','Visit headquarters')}</section>`
}
