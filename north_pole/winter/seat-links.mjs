import {agentTag,fingerprint} from './exchange-client.mjs'
import {decode} from './model.mjs'
import {esc,download} from './ui.mjs'

const valid=alias=>/^[-a-z0-9_]{3,32}$/i.test(alias)
export function seatEditor(root,room,rows,privateList,send,readWork=decode){
 const base=JSON.stringify([rows.map(r=>r.tag),rows.map(r=>r.keyHash)])
 const get=id=>root.querySelector('#'+id)
 root.innerHTML=`<summary>Link existing agent codes · ${rows.filter(r=>r.tag).length} of ${rows.length} linked</summary>
 <p>Enter the code each student already uses beside their generated name. Or import their work files and select a code from the suggestions. Import your private seat list to include existing keys in the merged download.</p>
 <label>Private seat list, previous merged list or student JSON files<input type="file" id="matchFiles" accept=".json" multiple></label>
 <datalist id="knownAgents"></datalist>
 <p>Blank fields keep current matches. To correct a match, enter the right code. Unlink removes the match and leaves the wallet on its seat. Replace key invalidates the old key immediately.</p>
 <div class="scroll"><table><thead><tr><th>Player</th><th>Existing agent code</th><th>Seat key</th><th>Correct a match</th></tr></thead><tbody>
 ${rows.map((r,i)=>`<tr><td>${esc(r.name)}<br>${r.days} orders</td><td><input id="agent${i}" list="knownAgents" maxlength="32" autocomplete="off" aria-label="Agent code for ${esc(r.name)}" placeholder="${r.tag?'Linked · import to view':'Unlinked'}"></td>
 <td><span id="seat${i}"></span> <button data-rotate="${i}">Replace key</button></td>
 <td><label><input type="checkbox" id="unlink${i}" ${r.tag?'':'disabled'}> Unlink</label></td></tr>`).join('')}</tbody></table></div>
 <button id="linkSeats">Save matches</button> <button id="mergedList">Download private merged list</button>
 <p id="matchStatus" role="status"></p><small>Keep this list private. Give each student only their own class ID, generated name and seat key. The host stores fingerprints, so reopen your downloaded list to see codes in a future session.</small>`
 const say=t=>get('matchStatus').textContent=t
 const refresh=()=>rows.forEach((r,i)=>{
  const info=privateList.get(r.name)
  if(info?.alias&&!get('agent'+i).value)get('agent'+i).value=info.alias
  get('seat'+i).textContent=info?.key?'Available · …'+info.key.slice(-5):'Import key'
 })
 refresh()
 get('matchFiles').onchange=async e=>{
  try{
   const imported=new Map(),agents=new Set()
   for(const file of e.target.files){
    if(file.size>4000000)throw Error('File too large.')
    const raw=await file.text(),data=JSON.parse(raw)
    if(data.app==='bh-christmas'){agents.add(readWork(raw).alias);continue}
    if(data.room!==room||!Array.isArray(data.codes))throw Error('Choose a private list from this class.')
    for(const {name,key,alias} of data.codes){
     const r=rows.find(x=>x.name===name)
     if(!r||key&&await fingerprint(key)!==r.keyHash)throw Error('Unknown player or outdated key. Check the seat list.')
     if(alias&&(!valid(alias)||r.tag&&await agentTag(room,alias)!==r.tag))throw Error('Saved code conflicts with the current match for '+name+'.')
     imported.set(name,{...privateList.get(name),...imported.get(name),...key&&{key},...alias&&{alias}})
    }
   }
   for(const alias of agents){
    const tag=await agentTag(room,alias),r=rows.find(x=>x.tag===tag)
    if(r)imported.set(r.name,{...privateList.get(r.name),...imported.get(r.name),alias})
   }
   if(!root.isConnected)return
   for(const [name,info] of imported)privateList.set(name,info)
   get('knownAgents').innerHTML=Array.from(agents,v=>'<option value="'+esc(v)+'"></option>').join('')
   refresh();say('Imported locally. Check every match and select Save matches.')
  }catch(err){say(err.message)}
 }
 async function read(){
  const values=rows.map((r,i)=>({alias:get('agent'+i).value.trim(),remove:get('unlink'+i).checked}))
  const tags=await Promise.all(values.map(async({alias,remove},i)=>{
   if(remove)return ''
   if(!alias)return rows[i].tag
   if(!valid(alias))throw Error('Check the agent code for '+rows[i].name+'.')
   return agentTag(room,alias)
  }))
  if(new Set(tags.filter(Boolean)).size!==tags.filter(Boolean).length)throw Error('Each code can be assigned only once. Check for duplicate codes.')
  return {values,tags}
 }
 get('linkSeats').onclick=async()=>{
  try{
   const {values,tags}=await read()
   const changes=rows.filter((r,i)=>r.tag!==tags[i])
   if(changes.length&&!confirm('Update '+changes.length+' matches in '+room+'? Work stays with each agent. Money and shares stay with each player name.'))return
   await send('links',{base,tags},()=>rows.forEach((r,i)=>privateList.set(r.name,{...privateList.get(r.name),alias:tags[i]?values[i].alias||privateList.get(r.name)?.alias:''})))
  }catch(e){say(e.message)}
 }
 get('mergedList').onclick=async()=>{
  try{
   const {values,tags}=await read()
   if(rows.some((r,i)=>r.tag!==tags[i]))throw Error('Save your changes first.')
   const codes=rows.map((r,i)=>({name:r.name,key:privateList.get(r.name)?.key||'',alias:r.tag?values[i].alias:''}))
   if(codes.some((x,i)=>!x.key||rows[i].tag&&!x.alias)&&!confirm('Some keys or linked codes are unavailable. Download a partial list with blanks?'))return
   download(room+'-private-merged.json',JSON.stringify({room,codes},null,2))
  }catch(e){say(e.message)}
 }
 root.querySelectorAll('[data-rotate]').forEach(b=>b.onclick=()=>{
  const target=rows[+b.dataset.rotate].name
  if(confirm('Replace the key for '+target+'? The old key will stop working. Download the replacement before leaving. Unsaved match edits will be discarded.'))send('reissue',{base,target})
 })
}
