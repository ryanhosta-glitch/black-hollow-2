import {design} from './progression.mjs'
import {art} from './art.mjs'
import {giftCount} from './course.mjs'
import {button,esc,field,join} from './ui.mjs'
import {learningHelp} from './student-route.mjs'

const portrait=`<svg viewBox="0 0 104 104" aria-hidden="true">
 <circle cx="52" cy="52" r="50" fill="#633247" stroke="#edbb72" stroke-width="3"/>
 <path d="M15 87c9-20 35-24 62-20l11 20q-36 31-73 0" fill="#163e35"/>
 <path d="m43 74 10 18 13-18" fill="#f0dfb8"/><path d="m52 79 13 8v-13zm0 0-12 8V74z" fill="#b6404d"/>
 <path d="m26 46 3-29 20 14c6-2 14-1 18 2l15-13-2 31c9 29-51 35-57 10z" fill="#c67e4d" stroke="#532d32" stroke-width="3"/>
 <path d="m30 35 2-12 10 10m31 2 6-9-1 15" stroke="#f3b2a1" stroke-width="4"/>
 <path d="M32 57q9-9 20 2 12-8 22 0-5 14-22 14T32 57" fill="#ffdda2"/>
 <circle cx="41" cy="49" r="3" fill="#2a211c"/><circle cx="63" cy="49" r="3" fill="#2a211c"/>
 <path d="m47 59 7 5 7-5m-3 7q6 4 12-2M38 60l-15-2m17 6-17 3m46-6 16-4m-13 8 13 2" stroke="#513036" stroke-width="2" fill="none"/>
 <path d="m79 76 3 4 5-1-2 5 3 4-5 1-2 4-3-4h-5l3-4-2-5 5 1z" fill="#ffdb86"/>
 </svg>`

export const discoveries={
 hearth:'A pearwood fire crackles. On the mantel, a brass plaque reads “Count twice. Wrap once.”',
 bell:'The little brass bell rings once. Aunt Holly calls back, “One ring per delivery, dear!”',
 window:'Your breath fogs the window. The snowy path leads to the yard where your orders will arrive.'
}
const open=m=>button('gift:'+m.n,'Buy Day '+m.n+' of Christmas')
function packages(o,c){
 return `<section class="present-pile" aria-labelledby="present-title"><h2 id="present-title">Under the tree</h2><div class="present-grid">${join(o.modules,m=>{
  const filed=m.coreDone||m.done,closed=c['off'+m.n]==='yes'
  return button('gift:'+m.n,`<span aria-hidden="true" class="parcel${filed?' unwrapped':''}"><i></i></span><span>${filed?'✓ ':''}Present ${m.n}</span>${filed?'<small>'+esc(m.title)+'</small>':''}`,
   (closed?'disabled aria-label="Present '+m.n+', closed by your teacher"':'')+(o.course.next?.n===m.n?' class="next-gift"':''))
 })}</div></section>`
}
export function parlor(o,s,c,discovery,current){
 const first=!s.firstLight&&!o.course.count
 const next=o.modules[current.day-1]
 const speech=first?(next?'“How much would it cost to send every gift in the song? Let’s count the first deliveries and see what we need to buy.”':'“Someone has put all the presents away for now. Come sit by the fire.”'):
  (next?`“We’ve priced ${o.course.count} of 12 gifts. Ready to open the next one?”`:'“You’ve counted every gift. Shall we add up what Christmas costs?”')
 return `<section class="parlor" aria-labelledby="room-title">
  <div class="room-picture ${s.firstLight?'lit-tree':''}">
   ${art(true)}
   <div class="tree-collection trim-${design(s,'trimming')}" aria-label="Collected Christmas ornaments">${join(o.modules.filter(m=>m.coreDone||m.done),m=>'<span aria-hidden="true">'+['✦','◇','❋','❄'][m.n%4]+'</span>')}</div>
   <div class="hotspots" aria-label="Things to discover">
    ${button('discover:hearth','Hearth','class="hotspot hearth"')}
    ${button('discover:bell','Bell','class="hotspot bell"')}
    ${button('discover:window','Window','class="hotspot window"')}
   </div>
   <p class="object-story" role="status" ${discovery?'':'hidden'}>${discovery?esc(discovery):''}</p>
  </div>
  <div class="holly-talk">${portrait}<div><h1 id="room-title">${esc(s.estateName?.trim()||'Holly House')}</h1>${s.commissionName?'<p class="agent-welcome">Welcome, '+esc(s.commissionName)+'.</p>':''}<p><strong>Aunt Holly</strong> ${speech}</p></div>
  <div class="room-cta">${next?first?open(next):button('mission','Buy Day '+next.n+' of Christmas →'):o.course.ready?button('mission',s.receipt?'Read your Christmas report':'Add up the invoices'):''}</div></div>
  ${packages(o,c)}
  <div class="room-village-link">${button('go:village','Step out into the village →')} ${button('go:gazette','Read the North Pole Gazette')}</div>
  <details class="room-tools"><summary>Explore the rest of Holly House</summary><div class="actions">
   ${button('inside:hall','Visit the Grand Christmas Entrance Hall')}${button('go:yard','Visit the snowy yard')}${button('go:course','Open my class plan')}${button('inside:shop','Supply Shop')}${button('go:collection','My estate & collection')}
   ${c.optionalActivities!=='no'?button('go:workshop','Walk around in 3D')+button('go:bank','Visit the bank')+button('go:calendar','Delivery calendar'):''}
  </div></details></section>`
}

export function firstGift(s,c,m,reward){
 const q=giftCount(m.n)
 const start=m.n
 const label=m.n===1?'a partridge and a pear tree':m.title.toLowerCase()
 const markers=join(Array.from({length:13-start},(_,i)=>i+start),day=>`<li>${day}</li>`)
 if(reward)return `<section class="first-reward" aria-labelledby="reward-title"><div class="room-picture lit-tree reward-tree">${art(true)}</div>
  <div class="gift-slip"><h1 id="reward-title">The tree is glowing!</h1><p><strong>${q.formula} = ${q.expected} gift units.</strong> Your count is written on the gift tag.</p>
  <div class="actions">${button('lesson:'+m.n,m.n===1?'Buy supplies for the pear tree gift →':'Buy supplies for this gift →')}${button('go:house','Explore Holly House')}</div></div></section>`
 const tried=s[q.id+'checked']===s[q.id]&&s[q.id+'tries']
 const hint=c.hints!=='no'&&c.difficulty!=='Challenge'
 return `<section class="first-mission" aria-labelledby="gift-title">
  <div class="gift-slip">
   <div class="eyebrow">Present ${m.n} · A note from Aunt Holly</div><h1 id="gift-title">${esc(m.title)}</h1>
   <p>${m.n===1?'The bird and its tree share one ribbon. That makes one gift each day':'Send '+m.n+' gifts of '+esc(label)+' each day'} from Day ${start} through Day 12.</p>
   <ol class="delivery-tags" aria-label="Delivery days" start="${start}">${markers}</ol>
   <form id="gift-check">
    ${field(s,q.id,'How many whole gifts will you send?',null,'inputmode="numeric" autocomplete="off" required')}
    <button>Check my count</button>
   </form>
   <p id="gift-feedback" role="status">${tried&&hint?esc(learningHelp(q)[Number(tried)>1?1:0]):''}</p>
   ${hint?`<details><summary>Get a hint</summary><p>${esc(learningHelp(q)[0])}</p><details><summary>Show a strategy</summary><p>${esc(learningHelp(q)[1])}</p><details><summary>See an example</summary><p>${esc(learningHelp(q)[2])}</p></details></details></details>`:''}
   ${button('go:house','Back to the parlor')}
  </div></section>`
}
