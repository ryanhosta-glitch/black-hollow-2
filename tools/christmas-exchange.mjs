// Single-process, loopback-only host. Use an approved TLS reverse proxy for a school LAN.
import {createServer} from 'node:http'
import {readFileSync,writeFileSync,renameSync,mkdirSync,existsSync} from 'node:fs'
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto'
import {join,resolve} from 'node:path'
import {homedir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {newRoom,enroll,manage,act,sync,view,value,check} from '../north_pole/winter/exchange.mjs'
const root=fileURLToPath(new URL('../',import.meta.url))
const prefix='/north_pole/commission/'
const digest=key=>createHash('sha256').update(key).digest()
const token=()=>randomBytes(18).toString('base64url')
export function classroom(directory,secret,teacherUsername=''){
 check(typeof secret==='string'&&secret.length>=24,'Set HOLLY_TEACHER_KEY to a random secret of at least 24 characters.')
 const username=teacherUsername.trim().toLowerCase()
 check(!username||/^[a-z0-9._-]{3,64}$/.test(username),'Set HOLLY_TEACHER_USERNAME to 3–64 letters, numbers, dots, underscores or hyphens.')
 mkdirSync(directory,{recursive:true,mode:0o700})
 function api(key,a){
  const teacher=timingSafeEqual(digest(key),digest(secret))
  if(teacher&&username)check(typeof a.username==='string'&&a.username.trim().toLowerCase()===username,'Check the teacher username and host key.')
  check(typeof a.room==='string'&&/^[A-Z0-9]{4,12}$/.test(a.room),'Use a class ID of 4–12 letters or numbers.')
  const file=join(directory,a.room+'.json')
  const create=teacher&&a.op==='create'
  if(create)check(!existsSync(file),'Choose a new classroom ID.')
  else check(existsSync(file),'Check class ID and key.')
  const r=create?{...newRoom(),keys:[]}:JSON.parse(readFileSync(file,'utf8'))
  const revision=r.revision
  let result
  if(teacher){
   const codes=[]
   if(create||a.op==='add'){
    check(Number.isInteger(a.count)&&a.count>0&&a.count+r.players.length<=80,'Choose 1–80 seats total.')
    for(let i=0;i<a.count;i++){
     const key=token(),p=enroll(r)
     codes.push({name:p.name,key});r.keys.push(digest(key).toString('hex'))
    }
    r.revision++
   }else if(a.op==='links'||a.op==='reissue'){
    const tags=r.players.map((_,i)=>r.links?.[i]||'')
    check(a.base===JSON.stringify([tags,r.keys]),'Seat list changed. Refresh and check the matches again.')
    if(a.op==='links'){
     check(Array.isArray(a.tags)&&a.tags.length===tags.length&&a.tags.every(t=>typeof t==='string'&&(!t||/^[0-9a-f]{64}$/.test(t))))
     const linked=a.tags.filter(Boolean)
     check(new Set(linked).size===linked.length,'Each agent can have only one seat.')
     r.links=a.tags
    }else{
     const i=r.players.findIndex(x=>x.name===a.target)
     check(i>=0)
     const next=token()
     r.keys[i]=digest(next).toString('hex')
     codes.push({name:a.target,key:next})
    }
    r.revision++
   }else if(a.op!=='read')manage(r,a)
   result={codes,revision:r.revision,settings:r.settings,news:r.news,log:r.log,season:r.season,turn:r.turn,
    roster:r.players.map((p,i)=>({name:p.name,tag:r.links?.[i]||'',keyHash:r.keys[i],days:p.work.days.length,finished:p.work.finished,total:value(r,p).total,bonus:p.bonus,hidden:p.hidden}))}
  }else{
   const index=r.keys.indexOf(digest(key).toString('hex'))
   const p=r.players[index]
   check(p,'Check class ID and key.')
   if(r.links?.[index]||(a.tag&&r.links?.includes(a.tag))){
    check(a.tag&&a.tag===r.links[index],'This seat and agent file do not match. Open your original agent code or ask your teacher.')
   }
   if(a.op==='sync'){check(!p.hidden,'Account on teacher review.');sync(r,p,a.work)}
   else if(a.op!=='read')act(r,p,a)
   result=view(r,p)
  }
  if(revision!==r.revision){
   writeFileSync(file+'.tmp',JSON.stringify(r),{mode:0o600});renameSync(file+'.tmp',file)
  }
  return result
 }
 return createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Frame-Options','DENY')
  try{
   const path=new URL(req.url,'http://localhost').pathname
   if(req.method==='POST'&&[prefix+'exchange-api','/north_pole/winter/exchange-api'].includes(path)){
    res.setHeader('Content-Type','application/json')
    check(req.headers['content-type']==='application/json'&&(!req.headers.origin||new URL(req.headers.origin).host===req.headers.host),'Use the same school site.')
    let body=''
    for await(const chunk of req){body+=chunk;check(body.length<16384)}
    const auth=req.headers.authorization||''
    check(auth.startsWith('Bearer '),'Key required')
    res.end(JSON.stringify(api(auth.slice(7),JSON.parse(body))));return
   }
   if(path==='/'){res.writeHead(302,{Location:prefix});res.end();return}
   if(req.method==='GET'&&(/^\/north_pole\/(?:commission|winter)\/(?:[a-z0-9_-]+\.(?:html|mjs|css|webp)|classroom\.json)?$/i.test(path)||/^\/north_pole\/commission\/assets\/[\w/-]+\.(?:json|png|jpg|mp3|glb)$/.test(path)||['build/three.module.js','examples/jsm/loaders/GLTFLoader.js','examples/jsm/utils/BufferGeometryUtils.js'].some(name=>path==='/node_modules/three/'+name))){
    const f=path.endsWith('/')?path+'index.html':path
    res.setHeader('Content-Type',({glb:'model/gltf-binary',mp3:'audio/mpeg',png:'image/png',jpg:'image/jpeg',webp:'image/webp',mjs:'text/javascript',js:'text/javascript',css:'text/css',html:'text/html',json:'application/json'})[f.split('.').pop()])
    res.end(readFileSync(join(root,f)));return
   }
   res.writeHead(404);res.end()
  }catch(e){res.writeHead(400);res.end(JSON.stringify({error:e.code||e instanceof SyntaxError?'Unable to read or save the request.':e.message}))}
 })
}
if(resolve(process.argv[1]||'')===fileURLToPath(import.meta.url)){
 const port=Number(process.env.PORT||8181)
 classroom(process.env.HOLLY_DATA||join(homedir(),'.holly-exchange'),process.env.HOLLY_TEACHER_KEY,process.env.HOLLY_TEACHER_USERNAME)
 .listen(port,'127.0.0.1',()=>console.log('Classroom running at http://127.0.0.1:'+port+prefix))
}
