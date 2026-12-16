import {profile} from './commission-profile.mjs'
import {encode} from '../north_pole/commission/model.mjs'
import {agentTag} from '../north_pole/winter/exchange-client.mjs'
import {readFile} from 'node:fs/promises'
import {classroom} from '../tools/christmas-exchange.mjs'
import {chromium} from 'playwright-core'
import {mkdtemp} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {randomBytes} from 'node:crypto'
import assert from 'node:assert/strict'
const key=randomBytes(24).toString('hex'),dir=await mkdtemp(tmpdir()+'/holly-')
const start=async()=>{
 const server=classroom(dir,key)
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 return server
}
let host=await start(),browser
const url=()=>'http://127.0.0.1:'+host.address().port+'/north_pole/commission/'
const errors=[]
const api=async(secret,op,extra={})=>{
 const r=await fetch(url()+'exchange-api',{method:'POST',headers:{Authorization:'Bearer '+secret,'Content-Type':'application/json'},body:JSON.stringify({room:'TEST',op,...extra})})
 return r.json()
}
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']})
 const page=async()=>{
  const p=await browser.newPage({viewport:{width:1280,height:760}})
  p.on('pageerror',e=>{errors.push(e);console.log(e.message)})
  p.setDefaultTimeout(8000);p.on('dialog',d=>d.accept())
  return p
 }
 const t=await page()
 await t.goto(url()+'exchange-teacher.html')
 await t.fill('#room','TEST');await t.fill('#key',key);await t.fill('#count','2')
 await t.click('[value="create"]');await t.waitForSelector('#keys')
 const codes=await t.locator('#desk article table tr td:nth-child(2)').allTextContents()
 assert.equal(codes.length,2)
 assert.ok((await api(codes[0],'bonus',{amount:50000})).error)
 assert.ok((await api(codes[0],'read',{room:'OTHER'})).error)
 for(const code of codes){
  const p=await page()
  await p.goto(url());await p.click('.arrival summary');await p.fill('#code','Winter');await p.press('#code','Enter')
  if(await p.locator('#commission-identity').count()){
   await p.fill('[data-key=commissionName]','Agent Snowflake')
   await p.selectOption('[data-key=commissionDepartment]','Workshop')
   await p.selectOption('[data-key=attire]','Claret coat')
   await p.click('#commission-identity button')
  }
  await p.click('.student-more summary')
  await p.click('[data-action="go:exchange"]')
  await p.click('#buy');await p.waitForSelector('#exchangeStatus:not(:empty)')
  await p.click('#connect summary');await p.fill('#room','TEST');await p.fill('#seat',code);await p.click('#join button')
  await p.waitForSelector('#leave')
  if(code===codes[0]){
   await p.click('#buy')
   await p.getByText(/You own 1/).waitFor()
   await p.screenshot({path:'/tmp/market.png',fullPage:true})
  }
 }
 const seat=browser.contexts()[1].pages()[0]
 await seat.click('main [data-action="go:house"]')
 await t.click('#refresh');await t.click('#give')
 await seat.locator('header .gazetteAlert').waitFor({timeout:16000})
 await seat.click('header .gazetteAlert')
 await seat.getByText(/Class bonus!/).first().waitFor()
 assert.equal((await api(codes[0],'read')).me.bonus,5000)
 await t.click('#ring')
 await seat.getByText(/Blizzard!/).first().waitFor()
 const neighbor=browser.contexts()[2].pages()[0]
 const order={days:[{n:1,demand:[4,2,0,1,0,0,0,1,0]}],assets:20000,cash:50000,sales:0,debt:0,bills:0,finished:false,accuracy:90,plots:[24]}
 const last=(await api(codes[0],'read')).prices[0]
 await api(codes[1],'sync',{work:order})
 await seat.locator('.guestMap svg').first().waitFor()
 await seat.locator('#estateVisit button').first().click()
 await seat.getByText(/already bought/).waitFor()
 assert.ok((await api(codes[0],'read')).prices[0]>last)
 await neighbor.click('#leave')
 await t.setInputFiles('#imports',{name:'work.json',mimeType:'application/json',buffer:Buffer.from(encode(profile()))})
 await t.locator('#imports').evaluate(el=>el.parentElement.parentElement.open=true)
 await t.fill('#gift','25')
 const [bulletin]=await Promise.all([t.waitForEvent('download'),t.click('#sendFile')])
 await neighbor.setInputFiles('#bulletin',await bulletin.path())
 await neighbor.getByText('Bulletin applied.').waitFor()
 await neighbor.reload()
 await neighbor.click('.arrival summary');await neighbor.fill('#code','Winter');await neighbor.press('#code','Enter')
 await neighbor.click('.student-more summary')
 await neighbor.click('[data-action="go:exchange"]')
 await neighbor.getByText(/Teacher bonuses .25.00/).waitFor()
 const saved=await api(codes[0],'read')
 assert.equal(saved.me.shares[0],1)
 assert.ok(!JSON.stringify(saved).includes('Winter"'))
 await t.click('#refresh')
 await t.locator('#match summary').click()
 await t.fill('#agent0','Winter')
 await t.fill('#agent1','WINTER')
 await t.click('#linkSeats')
 await t.getByText(/Each code can be assigned only once/).waitFor()
 await t.fill('#agent1','Autumn')
 await t.click('#linkSeats')
 await t.getByText('Link existing agent codes · 2 of 2 linked').waitFor()
 assert.match(await t.locator("#who option").nth(1).innerText(),/Winter/)
 await seat.click("#leave")
 await seat.locator("#connect summary").click()
 await seat.fill("#room","TEST");await seat.fill("#seat",codes[0]);await seat.click("#join button");await seat.waitForSelector("#leave")
 await seat.getByText(/You own 1/).waitFor()
 const tag=await agentTag('TEST','winter')
 assert.ok((await api(codes[0],'sync',{tag:await agentTag('TEST','Autumn'),work:order})).error)
 assert.deepEqual(await api(codes[0],'read',{tag}),saved)
 const [file]=await Promise.all([t.waitForEvent('download'),t.click('#mergedList')])
 const merged=JSON.parse(await readFile(await file.path(),'utf8'))
 assert.equal(merged.codes[0].alias,'Winter')
 assert.equal(merged.codes[0].key,codes[0])
 await t.reload()
 await t.fill('#room','TEST');await t.fill('#key',key);await t.click('[value="read"]')
 await t.locator('#match summary').click()
 await t.setInputFiles('#matchFiles',await file.path())
 await t.getByText(/Imported locally/).waitFor()
 assert.equal(await t.inputValue('#agent0'),'Winter')
 await t.click('[data-rotate="0"]')
 await t.waitForSelector('#keys')
 const replacement=await t.locator('#desk article table tr td:nth-child(2)').first().innerText()
 assert.ok((await api(codes[0],'read',{tag})).error)
 codes[0]=replacement
 assert.deepEqual(await api(replacement,'read',{tag}),saved)
 assert.ok(!(await readFile(dir+'/TEST.json','utf8')).includes('Winter"'))
 await browser.close()
 await new Promise(r=>host.close(r));host=await start()
 assert.deepEqual(await api(codes[0],'read',{tag}),saved)
 assert.deepEqual(errors,[])
 console.log('PASS live teacher, two seats, authorization, trading, bonus, event and restart')
}finally{await browser?.close();host.close()}
