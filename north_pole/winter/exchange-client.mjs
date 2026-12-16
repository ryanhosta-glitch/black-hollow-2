export async function request(room,key,action){
 if(location.hostname.endsWith('.github.io'))throw Error('Use the school exchange host for live rooms.')
 const response=await fetch('./exchange-api',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify({...action,room}),signal:AbortSignal.timeout(8000)})
 if(!response.headers.get('content-type')?.includes('application/json'))throw Error('Live hosting is unavailable here. Use the school exchange address or play in practice mode.')
 const data=await response.json()
 if(!response.ok)throw Error(data.error||'Cannot reach the exchange.')
 return data
}

// An agent code selects a local file. The random seat key still authorizes the wallet.
export async function fingerprint(text){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))
 return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
}
export const agentTag=(room,alias)=>fingerprint('holly-seat-v1/'+room+'/'+alias.trim().toLowerCase())
