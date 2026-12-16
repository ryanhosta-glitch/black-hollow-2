import {seatEditor} from '../winter/seat-links.mjs'
import {request} from '../winter/exchange-client.mjs'
import {events,enroll,newRoom,sync,view} from '../winter/exchange.mjs'
import {snapshot,practice} from '../winter/market-work.mjs'
import {decode,overview,config,visitRules} from './model.mjs'
import {money,fixed} from './engine.mjs'
import {table,esc,download} from './ui.mjs'
const $=k=>document.getElementById(k)
const eventOptions=Object.keys(events).map(e=>'<option>'+e+'</option>').join('')
let room,username,key,data,busy=false,privateList=new Map()
const message=t=>$('status').textContent=t
function render(codes){
 const {roster,season,turn,settings:g,news,log}=data
 const label=x=>x.name+(x.tag&&privateList.get(x.name)?.alias?' · '+privateList.get(x.name).alias:'')
 const people=roster.map(x=>'<option value="'+esc(x.name)+'">'+esc(label(x))+'</option>').join('')
 $('desk').innerHTML=`<div class="marketHero"><h2>${esc(room)} · Season ${season} · Bell ${turn}</h2>${esc(news[0])}</div>
 <nav><button id="refresh">Refresh roster</button><button id="add">Add seats</button><button id="logout">Sign out</button></nav>
 ${codes.length?'<article><b>Save these new keys now. They appear only once.</b><button id="keys">Download private seat list</button>'+table(['Player','Private seat key'],codes.map(x=>[x.name,x.key]))+'</article>':''}
 <details id="match"></details>
 <h2>Surprise the class</h2>
 <div class="grid"><article><label>Recipient<select id="who"><option value="all">Whole class</option>${people}</select></label>
 <label>Bonus in dollars<input id="bonus" type="number" value="50"></label><button id="give">Give bonus</button></article>
 <article><label>Gazette event<select id="event">${eventOptions}</select></label><p id="preview"></p><button id="ring">Ring the bell</button></article></div>
 <details><summary>Competition settings</summary>
 <label>Starting exchange dollars for new players and seasons<input id="capital" value="${g.capital/100}"></label>
 <label>One-time exchange loan interest (%)<input id="rate" value="${g.interest}"></label>
 <label>Price movement<select id="vol">${[.5,1,1.5].map(x=>'<option '+(x===g.volatility?'selected':'')+'>'+x+'</option>').join('')}</select></label>
 ${[['trading','Allow trading'],['board','Show top three'],['visits','Open estate visits']].map(([k,t])=>'<label><input type="checkbox" id="'+k+'" '+(g[k]?'checked':'')+'>'+t+'</label>').join('')}
 <button id="apply">Update controls</button> <button id="reset">New competition season</button></details>
 <h2>Private review</h2><p>Order totals and achievements come from local saves. Verify questionable results with student exports.</p>
 ${table(['Player','Filed','Final','Net worth','Bonuses','Status'],roster.map(p=>[label(p),p.days,p.finished?'Yes':'—',money(p.total),money(p.bonus),p.hidden?'Held':'Active']))}
 <label>Account<select id="holdName">${people}</select></label><button id="hold">Hold or release account</button>
 <details><summary>Last 500 actions</summary>${table(['Season','Bell','Player','Activity'],log.map(x=>[x.season,x.turn,x.name,x.text]))}</details>`
 seatEditor($('match'),room,roster,privateList,send,decode)
 if(codes.length)$('keys').onclick=()=>download(room+'-private-seats.json',JSON.stringify({room,codes},null,2))
 $('event').onchange=()=>$('preview').textContent=events[$('event').value][0];$('event').onchange()
 $('refresh').onclick=()=>send('read')
 $('logout').onclick=()=>location.reload()
 $('add').onclick=()=>send('add',{count:+$('count').value})
 $('ring').onclick=()=>send('event',{event:$('event').value})
 $('hold').onclick=()=>send('hold',{target:$('holdName').value})
 $('give').onclick=()=>{
  const target=$('who').value,amount=fixed($('bonus').value)
  if(amount>0&&confirm('Give '+money(amount)+' to '+(target==='all'?'each player':target)+'?'))send('bonus',{target,amount})
  else if(!(amount>0))message('Enter a positive dollar amount.')
 }
 $('apply').onclick=()=>send('settings',{capital:fixed($('capital').value),interest:+$('rate').value,volatility:+$('vol').value,trading:$('trading').checked,board:$('board').checked,visits:$('visits').checked})
 $('reset').onclick=()=>{if(confirm('Reset only exchange wallets, investments, bonuses and loans? Academic progress and estate bank balances stay saved.'))send('season')}
}
async function send(op,extra={},after=()=>{}){
 if(busy)return
 busy=true
 try{
  data=await request(room,key,{op,username,revision:data?.revision,...extra})
  const codes=data.codes;delete data.codes
  after()
  for(const {name,key} of codes)privateList.set(name,{...privateList.get(name),key})
  render(codes)
  if(op==='links')$('match').open=true
  message('Class updated. Students see changes on the next refresh.')
 }catch(e){message(e.message)}finally{busy=false}
}
$('login').onsubmit=e=>{
 e.preventDefault()
 if(busy)return
 privateList=new Map();data=null
 room=$('room').value.trim().toUpperCase();username=$('username').value.trim();key=$('key').value.trim();$('key').value=''
 $('desk').innerHTML='';send(e.submitter.value,{count:+$('count').value})
}
$('imports').onchange=async()=>{
 const out=$('offline')
 try{
  const c=config(await fetch('./classroom.json',{cache:'no-store'}).then(r=>r.json()))
  const group=newRoom(),names=[]
  for(const f of $('imports').files){
   if(f.size>4000000)throw Error('Oversized file')
   const s=decode(await f.text()),w=snapshot(overview(s,c),s,visitRules(s,c))
   if(names.includes(s.alias.toLowerCase()))throw Error('Use one file per player.')
   names.push(s.alias.toLowerCase())
   const p=enroll(group),local=practice(s,w).players[0]
   for(const k of ['cash','debt','bonus','shares','capital','trend','subtotalAwardValue'])p[k]=local[k]
   sync(group,p,w)
  }
  out.innerHTML=table(['Private agent','Round name'],group.players.map((p,i)=>[names[i],p.name]))+
   '<label>Class bonus in dollars<input id="gift" value="0"></label><label>News<select id="story">'+eventOptions+'</select></label><button id="sendFile">Download class bulletin</button><p id="offlineMessage"></p>'
  $('sendFile').onclick=()=>{
   const bonus=fixed($('gift').value)
   if(!(bonus>=0&&bonus<=1000000)){$('offlineMessage').textContent='Enter $0–10,000.';return}
   const boards=view(group,group.players[0]).boards.map(x=>x.champs.top)
   download('gazette.json',JSON.stringify({version:1,id:crypto.randomUUID(),bonus,event:$('story').value,boards,prices:group.prices}))
  }
 }catch(e){out.textContent=e.message}
}

if(location.hostname.endsWith('.github.io')){
 $('login').hidden=true
 $('login').style.display='none'
 $('login').previousElementSibling.textContent='This public site supports offline class rounds. For live classes, seat matching and private bonuses, open this page on the school exchange host.'
 $('imports').closest('details').open=true
}
