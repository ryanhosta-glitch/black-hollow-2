import {status} from './questions.mjs'
import {money} from './engine.mjs'
import {submitted} from './course.mjs'
import {masteredQuests} from './sidequests.mjs'
import {giftArtwork,parlorArtwork} from './illustrations.mjs'
import {button,esc,field,join} from './ui.mjs'

export const projects=[
 ['Pear Tree Yard','🌳','Wren lantern','Partridge pen','🐦'],
 ['Dovecote','🕊','Silver dove','Sheltered aviary','🕊'],
 ['French Hen Run','🐔','Scarlet feather','Henhouse and run','🐔'],
 ['Songbird Pavilion','🎶','Songbird bell','Flight pavilion','🐤'],
 ['Goldsmith’s Window','💍','Golden ring','Jeweler’s display','💍'],
 ['Goose Meadow','🪿','Meadow star','Fenced meadow','🪿'],
 ['Swan Pond','🦢','Crystal swan','Lined pond','🦢'],
 ['Holly Dairy','🥛','Milk-glass drop','Dairy station','🐄'],
 ['Dancers’ Hall','🩰','Ribbon slipper','Rehearsal hall','💃'],
 ['Spring-Floor Theater','🎭','Velvet mask','Sprung stage','🎭'],
 ['Pipers’ Bandstand','🎵','Bagpipe charm','Covered bandstand','🎵'],
 ['Drummers’ Courtyard','🥁','Tin drum','Delivery yard','🥁']
]
export const ranks=['Apprentice','Gift Keeper','Estate Steward','Christmas Quartermaster']
export const designOptions={
 paint:['Cranberry','Evergreen','Midnight blue','Frosted plum'],
 path:['Brick','Flagstone','Snow'],
 wreath:['Holly','Ribbon','Dried oranges'],
 lantern:['Amber','Rose','Ivory'],
 garden:['Pines','Holly bushes','Snow garden'],
 trimming:['Paper stars','Velvet bows','Orange slices'],
 attire:['Pine coat','Claret coat','Midnight cape','Golden scarf']
}
const artTone=['#ae4757','#37816a','#4a66a3','#94618c']
const laneTone=['#a96852','#979b9e','#e4ebef']
const glowTone=['#ffd577','#ffacba','#fff2c6']
const shape=['♠','✿','❄'],trim=['✦','♢','◉'],attire=['🧥','🧣','🎩','🧤']
const ornaments=['✦','♢','✧','♪','◉','❋','❅','◇','❀','✶','♫','❂']
const plotBays=['Along the path','Near the trees']

export function fitForPlot(s,n){
 return s['plot'+n]==='1'?1:0
}
export function design(s,name){
 const selected=designOptions[name].indexOf(s[name])
 return selected<0?0:selected
}
export function phaseState(m,s){
 const correct=new Set([...m.short,...m.qs].filter(q=>status(s,q)==='Correct').map(q=>q.id))
 const filed=Boolean(m.done||m.coreDone)
 const supply=correct.has('order'+m.n)||correct.size>=2
 return {correct,filed,supply,stage:filed?3:supply?2:correct.size?1:0}
}
export const constructionStates=['Undeveloped plot','Blueprint approved','Supplies planned','Order checked','Structure completed','Structure furnished','Animals or performers arrived','Christmas decorations unlocked']
export function constructionStage(m,s){
 const current=phaseState(m,s)
 if(current.filed)return 7
 if(m.short.some(q=>q.id==='bill'+m.n&&status(s,q)==='Correct'))return 3
 if(current.supply)return 2
 return current.stage
}
export function progress(o,s){
 const chapters=o.modules.map(m=>({...phaseState(m,s),n:m.n}))
 const builds=chapters.filter(x=>x.filed).length
 const solved=chapters.reduce((t,x)=>t+x.correct.size,0)
 const firstRecorded=Boolean(s.firstLight)&&!chapters[Number(s.firstLight)-1]?.correct.has('units'+s.firstLight)
 const xp=(solved+Number(firstRecorded))*5+builds*25+masteredQuests(s).length*10
 return {chapters,builds,xp,rank:ranks[builds===12?3:builds>=6?2:builds>=2?1:0]}
}
function plotScene(n,state,s,fete=false){
 const [label,icon,,building,incoming]=projects[n-1]
 const lane=fitForPlot(s,n)
 const paint=artTone[design(s,'paint')]
 const habitat=state.stage>=2
 const filed=state.filed
 const pond=n===7
 const roof=pond?'M29 89q53-53 118-14t55 30H29Z':'M46 80 115 30l70 50v7H46Z'
 const pondFill=pond&&filed?'<ellipse class="pond-fill" cx="112" cy="102" rx="85" ry="31" fill="#4f9cc0"/><path d="M46 109q21-8 42 0t41 0 48 0" fill="none" stroke="#b5e4e5" stroke-width="3"/>':''
 return `<svg viewBox="0 0 230 158" role="img" aria-label="${esc(label)}, ${filed?'completed':habitat?'materials ready':state.stage?'plans ready':'snow-covered'}">
 <rect width="230" height="158" rx="10" fill="#193b42"/><circle cx="185" cy="33" r="15" fill="#f5dcb1"/>
 <path d="M0 112q53-22 108 4t122-18v60H0Z" fill="#e2eaf1"/>
 <path d="M94 158 108 119H${lane?159:126}l42 39Z" fill="${laneTone[design(s,'path')]}"/>
 <text x="${lane?42:195}" y="103" fill="#386950" font-size="53" text-anchor="middle">${shape[design(s,'garden')]}</text>
 <g class="${filed?'built-installation':''}" transform="translate(${lane?22:-14} 0)">
  <path d="${roof}" fill="${habitat?paint:'#78959b'}" opacity="${state.stage?.98:.3}"/>
  ${pond?pondFill:`<path d="M56 84h116v49H56Z" fill="${habitat?paint:'#acbbc0'}" opacity="${state.stage?1:.45}"/><path d="M69 96h27v24H69zm62 0h28v24h-28z" fill="${filed?glowTone[design(s,'lantern')]:'#427173'}"/><path d="M107 102q10-13 20 0v31h-20z" fill="#253b3c"/><text x="116" y="91" text-anchor="middle" fill="#ffddba" font-size="18">${['◎','♢','◉'][design(s,'wreath')]}</text>`}
  ${habitat&&!filed?'<path class="material-crates" d="M144 117h22v19h-22Zm-107 3h24v18H37Z" fill="#d5945c" stroke="#65413b" stroke-width="2"/>':''}
  ${filed?`<text class="estate-arrival ${fete?'festival-move':''}" x="118" y="136" font-size="29" text-anchor="middle">${incoming}</text>
  <text x="183" y="50" text-anchor="middle" fill="#ffe69c" font-size="19">${trim[design(s,'trimming')]}</text>`:''}
 </g></svg>`
}
export function missionWorld(m,s){
 const state=phaseState(m,s)
 const [,,,building]=projects[m.n-1]
 const materials=m.short.find(q=>q.id==='order'+m.n)
 const detail=materials&&status(s,materials)==='Correct'?(materials.unit==='USD'?money(Math.round(materials.expected*100)):materials.expected+' '+(materials.unit||'packages')):''
 const message=state.filed?'Supplies delivered · Ready for Christmas guests':state.supply?'Supplies prepared for your order':'Project preview · Send your order to bring it to life'
 return `<figure class="mission-world${state.filed?' gift-delivered':''}">${giftArtwork(m.n)}<figcaption><strong>${building}</strong><span>${message}${detail?' · '+detail:''}</span></figcaption></figure>`
}
export function collection(o,s,finale=false,optional=true){
 const {chapters,builds,rank,xp}=progress(o,s)
 const completed=chapters.filter(x=>x.filed)
 const report=submitted(s)
 const name=(s.estateName||'Holly House').trim()||'Holly House'
 const designForm=join(Object.entries(designOptions),([key,options])=>field(s,key,({paint:'Building color',path:'Pathway',garden:'Landscaping',trimming:'Tree decorations',attire:'Character clothing'})[key]||key[0].toUpperCase()+key.slice(1),options))
 const estate=`<div class="estate-atlas" aria-label="Estate map">${join(chapters,x=>{
  const [label,,ornament,building]=projects[x.n-1]
  return `<article class="estate-plot">${plotScene(x.n,x,s,finale)}<h2>${label}</h2><p>${x.filed?building+' · '+ornament:x.supply?'Supplies planned':x.stage?'Site plans underway':'Awaiting a project'}</p>
  ${!finale&&x.stage?field({...s,['plot'+x.n]:plotBays[fitForPlot(s,x.n)]},'plot'+x.n,'Placement for '+label,plotBays):''}</article>`
 })}</div>`
 if(finale&&report)return `<section class="finale"><div class="room-picture lit-tree reward-tree">${parlorArtwork(true)}</div>
 <h1>Christmas at ${esc(name)}</h1><p>The lamps are lit. The band is here. You made all twelve deliveries possible.</p>
 <p class="finale-cost">${money(report.total)} <span>for ${report.rows.reduce((a,r)=>a+r[1],0)} gifts</span></p>
 <div class="actions">${button('go:collection','Skip the celebration')}${button('go:course','View my report')}${button('go:certificate','View certificate')}${button('go:village','Visit and photograph my village')}</div>${estate}</section>`
 return `<section class="estate-book"><div class="eyebrow">Estate & collection</div><h1>${esc(name)}</h1>
 <p><strong>${rank}</strong> · ${builds} of 12 projects opened · ${xp} XP <span aria-label="Your chosen outfit">${attire[design(s,'attire')]}</span></p>
 ${report?button('go:finale','Play the Christmas finale'):''}
 <details><summary>Make this estate yours</summary><div class="grid">${field(s,'estateName','Estate name',null,'maxlength="36"')}${designForm}</div>${button('apply-design','Save and show my design')}</details>
 ${estate}
 <details><summary>Collected ornaments and mastery</summary>
 ${s.firstLight?'<p>✦ First light · Your first correct delivery count lit the parlor tree.</p>':''}
 ${completed.length?join(completed,x=>`<p>${ornaments[x.n-1]} <strong>${projects[x.n-1][2]}</strong> · ${projects[x.n-1][3]} opened ${o.modules[x.n-1].done?'· Extended investigation mastered':''}</p>`):'<p>Your first completed investigation earns an ornament for the tree.</p>'}
 ${join(masteredQuests(s),q=>'<p>✧ ' + esc(q.title) + ' · ' + esc(q.result) + '</p>')}
 </details>
 <div class="actions">${optional?button('go:sidequests','Visit the curiosity cabinet'):''}${button('print','Print my estate overview')}${button('go:house','Back to the parlor')}</div></section>`
}
