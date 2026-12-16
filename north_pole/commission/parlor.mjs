import {design} from './progression.mjs'
import {giftArtwork,parlorArtwork,parcelArtwork} from './illustrations.mjs'
import {giftCount} from './course.mjs'
import {button,esc,field,join} from './ui.mjs'
import {learningHelp} from './student-route.mjs'

const open=m=>button('gift:'+m.n,'Buy Day '+m.n+' of Christmas')
function packages(o,s,c,next){
 return `<section class="present-pile" aria-labelledby="present-title"><h2 id="present-title">Under the tree</h2><div class="present-grid">${join(o.modules,m=>{
  const filed=m.coreDone||m.done,closed=c['off'+m.n]==='yes'
  const active=!filed&&!closed&&next===m.n
  const inProgress=s['pick'+m.n]||s['units'+m.n]||s['visit'+m.n]
  const detail=closed?'Closed':filed?'✓ '+m.title:active?(inProgress?'Continue this gift':'Next gift'):inProgress?'In progress':''
  return button('gift:'+m.n,`<span class="present-picture" aria-hidden="true">${filed?giftArtwork(m.n):parcelArtwork(m.n)}</span>
   <span class="present-label"><span>Present ${m.n}</span>${detail?'<small>'+esc(detail)+'</small>':''}</span>`,
   (closed?'disabled ':'')+'class="present-card'+(active?' next-gift':'')+(filed?' present-filed':'')+'"')
 })}</div></section>`
}
export function parlor(o,s,c,current){
 const first=!s.firstLight&&!o.course.count
 const next=o.modules[current.day-1]
 const speech=first?(next?'“How much would it cost to send every gift in the song? Let’s count the first deliveries and see what we need to buy.”':'“Someone has put all the presents away for now. Come sit by the fire.”'):
  (next?`“We’ve priced ${o.course.count} of 12 gifts. Ready to open the next one?”`:'“You’ve counted every gift. Shall we add up what Christmas costs?”')
 return `<section class="parlor" aria-labelledby="room-title">
  <div class="parlor-stage">
   <div class="room-picture ${s.firstLight?'lit-tree':''}">
    ${parlorArtwork()}
    <div class="tree-collection trim-${design(s,'trimming')}" aria-label="Collected Christmas ornaments">${join(o.modules.filter(m=>m.coreDone||m.done),m=>'<span aria-hidden="true">'+['✦','◇','❋','❄'][m.n%4]+'</span>')}</div>
   </div>
   <div class="holly-talk"><img class="holly-portrait" src="assets/aunt-holly.jpg" width="300" height="300" alt="Aunt Holly, the fox who runs Holly House">
    <div><h1 id="room-title">${esc(s.estateName?.trim()||'Holly House')}</h1>${s.commissionName?'<p class="agent-welcome">Welcome, '+esc(s.commissionName)+'.</p>':''}<p><strong>Aunt Holly</strong> ${speech}</p></div>
    <div class="room-cta">${next?first?open(next):button('mission','Buy Day '+next.n+' of Christmas →'):o.course.ready?button('mission',s.receipt?'Read your Christmas report':'Add up the invoices'):''}</div>
   </div>
  </div>
  ${packages(o,s,c,current.day)}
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
 if(reward)return `<section class="first-reward" aria-labelledby="reward-title"><div class="room-picture lit-tree reward-tree">${parlorArtwork(true)}</div>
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
   ${giftArtwork(m.n)}
  </div></section>`
}
