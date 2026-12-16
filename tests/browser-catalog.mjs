import {chromium} from 'playwright-core'
import {mkdtemp,readFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {overview,decode,encode} from '../north_pole/winter/model.mjs'
import {profile} from './commission-profile.mjs'
let dir=await mkdtemp(join(tmpdir(),'bh-commission-'))
const base='http://localhost:8054/',path='north_pole/winter/'
const errors=[]
let context,page
async function start(){
 context=await chromium.launchPersistentContext(dir,{downloadsPath:dir,acceptDownloads:true,executablePath:process.env.CHROMIUM||'/usr/bin/chromium',viewport:{width:1366,height:768},args:['--no-sandbox']})
 page=context.pages()[0]
 page.setDefaultTimeout(4000)
 page.on('pageerror',e=>{console.error(e);errors.push(e)})
 await page.route('**/*',async route=>{
 const url=new URL(route.request().url())
 if(url.origin!==new URL(base).origin)return route.abort()
 let file=url.pathname.slice(1)
 if(file.endsWith('/'))file+='index.html'
 try{await route.fulfill({body:await readFile(file),contentType:({html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json'})[file.split('.').at(-1)]||'application/octet-stream'})}
 catch{await route.abort()}
 })
}
const click=a=>page.locator('[data-action="'+a+'"]:visible').first().click()
const field=k=>page.locator('[data-key="'+k+'"]')
const open=async()=>{await page.fill('#code','Elf123');await page.press('#code','Enter')}
import {choices} from '../north_pole/winter/orders.mjs'
import {keyFor} from '../north_pole/winter/model.mjs'
const state=async()=>decode(await page.evaluate(key=>localStorage.getItem(key),keyFor('Elf123')))
try{
 await start()
 await page.goto(base+path+'?resume=1')
 await page.screenshot({timeout:20000,path:'/tmp/gate.png'})
 const time=Date.now()
 await open()
 await page.waitForSelector('.study')
 await page.screenshot({timeout:20000,path:'/tmp/study.png'})
 await click('shop:1')
 await page.locator('main > .owlGuide').getByText(/Pip is a chukar/).waitFor()
 await page.evaluate(async()=>{const image=new Image();image.src='ledger.webp';await image.decode()})
 await page.screenshot({timeout:20000,path:'/tmp/day1.png'})
 const faces=new Set()
 const box=page.locator('.mathline input')
 await box.fill('3');await box.press('Enter')
 await page.waitForSelector('.mathline summary')
 await box.fill('2');await box.press('Enter')
 await page.waitForSelector('.earned')
 console.log('Browser time to pear in ms',Date.now()-time)
 await page.screenshot({timeout:20000,path:'/tmp/pear.png'})
 const old=await state()
 delete old.villageVersion
 Object.assign(old,{place_sofa:'24',stars:'11',bankBook:'[[1,17500,500]]',scratch:'keep my notes'})
 const key=keyFor(old.alias)
 await page.evaluate(([k,v])=>localStorage.setItem(k,v),[key,encode(old)])
 await page.reload();await open()
 await page.waitForSelector('.ornament')
 assert.equal(await page.evaluate(k=>localStorage.getItem(k+':before-village'),key),encode(old))
 assert.deepEqual(await state(),{...old,villageVersion:'1'})
 for(const width of [390,1024,1366]){
  await page.setViewportSize({width,height:768})
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await click('ask');await click('closeHelp')
 await click('go:town')
 const plaza=page.locator('#plaza[data-ready=yes]')
 await plaza.waitFor({timeout:15000})
 await page.waitForTimeout(450)
 await page.screenshot({timeout:20000,path:'/tmp/town.png'})
 await page.setViewportSize({width:390,height:844})
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.setViewportSize({width:1366,height:768})
 await plaza.press('w')
 await page.locator('#trail').click()
 await page.locator('#enterSite:enabled').waitFor({timeout:10000})
 await page.locator('#enterSite').click()
 await page.locator('.shelves').waitFor()
 for(const k of [0,1]){
  const tag=page.locator('.shelves details').nth(k)
  await tag.locator('summary').click();await tag.getByText('Compare price',{exact:true}).click()
 }
 await page.getByText(/Price difference per package/).waitFor()
 await click('go:house')
 await click('clue:4')
 await click('bell')
 await click("go:catalog");await page.waitForSelector("#catalogSearch");await click("go:house")
 await click("go:play");await page.locator("canvas[data-ready=yes]").waitFor({timeout:15000});await click("go:house")
 for(let n=1;n<=12;n++){
  if(n===2){
   await click('go:town')
   await page.locator('#travel').evaluate(el=>el.parentElement.open=true)
   await page.locator('[data-travel="10"]').click()
   const tag=page.locator('details:has([data-action="cart:BD01"])')
   await tag.locator('summary').click()
   await click('cart:BD01')
   assert.equal((await state()).opt2bed,'BD01')
  }else await click('shop:'+n)
  faces.add(await page.locator('.owlFace:visible').evaluate(el=>getComputedStyle(el).backgroundPosition))
  if(n===3)await page.locator('main > .owlGuide').getByText(/Marans and Faverolles/).waitFor()
  if(n===10)await page.locator('main > .owlGuide').getByText(/A lord was a nobleman/).waitFor()
  if(n===5)await page.screenshot({timeout:20000,path:'/tmp/day5.png'})
  if(n>1){
   for(const [k,,ids] of choices[n])await click('pick:'+(k==='liner'?ids.at(-1):ids[0]))
   await click('begin')
  }
  const s=await state(),m=overview(s,{}).modules[n-1]
  for(const [i,p] of m.pages.entries()){
   if(n===1&&!i)continue
   await page.locator('.owlGuide:visible strong').waitFor()
   for(const q of p.questions)await field(q.id).fill(String(q.answer))
   await click('checkOrder:'+i)
  }
  await field(m.base+'Why').fill('We used the price per package to find our total.')
  await click('fileOrder')
  assert.equal(overview(await state(),{}).complete,n)
  if(n===1){assert.equal(overview(await state(),{}).entries.length,1);await click("go:yard");await click("go:house");await page.locator(".drawer summary").click();await click("go:bank")}
  await click('go:house')
 }
 assert.equal(faces.size,12)
 await click('go:audit')
 for(const q of overview(await state(),{}).final)await field(q.id).fill(String(q.answer))
 await click('finishOrder')
 await page.screenshot({timeout:20000,path:'/tmp/festival.png'})
 await page.getByText("Chief Christmas Officer" ,{exact:true}).waitFor();await click("go:audit")
 await page.getByText(/for 364 gifts/).waitFor()
 await click('go:town');await plaza.waitFor({timeout:15000})
 await page.waitForTimeout(500)
 await page.screenshot({timeout:20000,path:'/tmp/full.png'})
 await page.locator('#exhibits').evaluate(e=>e.parentElement.open=true)
 await page.locator('#exhibits button').nth(6).click()
 await page.locator('#perform').click()
 await page.locator('#wide').click()
 await page.locator('#builder summary').click()
 const edit=op=>page.locator('[data-edit="'+op+'"]').click()
 await edit('rotate');await edit('place');await edit('store');await edit('undo');await edit('redo');await edit('auto')
 await page.locator('.townPanel [data-action="go:bank"]').click()
 for(let d=1;d<=12;d++)await click('trade:'+d+'A')
 const prev=await state()
 page.once('dialog',d=>d.accept());await click('newSeason')
 const before=await state()
 assert.equal(before.bankBook,old.bankBook)
 assert.equal(before.fairs,prev.market)
 assert.equal(before.scratch,old.scratch)
 assert.equal(overview(before,{}).finished,true)
 await page.reload();await open()
 assert.deepEqual(await state(),before)
 await click('go:house')
 await page.locator('.speech [data-action="go:audit"]').click()
 await page.pdf({path:'/tmp/holly.pdf'})
 assert.deepEqual(errors,[])
 console.log('12 presents and report passed')
}finally{await context?.close()}
