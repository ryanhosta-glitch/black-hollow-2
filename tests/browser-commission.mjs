import {chromium} from 'playwright-core'
import {mkdir,mkdtemp,readFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {overview,decode,encode} from '../north_pole/commission/model.mjs'
import {status} from '../north_pole/commission/questions.mjs'
import {profile} from './commission-profile.mjs'
const evidence='tests/artifacts/commission'
await mkdir(evidence,{recursive:true})
let dir=await mkdtemp(join(tmpdir(),'bh-commission-'))
const base='http://localhost:8054/',path='north_pole/commission/'
const errors=[]
let context,page
async function capture(name){
 try{
  await page.screenshot({path:join(evidence,name),animations:'disabled',timeout:12000})
 }catch(error){
  if(error.name!=='TimeoutError')throw error
  console.warn('Screenshot unavailable within the capture window: '+name)
 }
}
async function start(){
 context=await chromium.launchPersistentContext(dir,{
  downloadsPath:dir,
  acceptDownloads:true,
  executablePath:process.env.CHROMIUM||process.env.CHROMIUM_PATH||undefined,
  viewport:{width:1366,height:768},
  reducedMotion:'reduce',
  args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']
 })
 page=context.pages()[0]
 page.setDefaultTimeout(45000)
 page.on('pageerror',e=>{console.error(e);errors.push(e)})
 await page.route('**/*',async route=>{
 const url=new URL(route.request().url())
 if(url.origin!==new URL(base).origin)return route.abort()
 let file=url.pathname.slice(1)
 if(file.endsWith('/'))file+='index.html'
 try{await route.fulfill({body:await readFile(file),contentType:({html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',png:'image/png',jpg:'image/jpeg',glb:'model/gltf-binary',mp3:'audio/mpeg'})[file.split('.').at(-1)]||'application/octet-stream'})}
 catch{await route.abort()}
 })
}
// The lengthy invoice walk uses DOM controls so background compositor stalls
// cannot block mouse acknowledgements. Each action still uses the real app handler.
async function activate(locator){
 await locator.evaluate(control=>{
  if(control.disabled||!control.getClientRects().length)throw Error('Unavailable control: '+control.textContent)
  control.click()
 })
}
async function click(action){
 const controls=page.locator('[data-action="'+action+'"]')
 const visible=controls.filter({visible:true}).first()
 if(await visible.count())return activate(visible)
 const control=controls.first()
 await control.evaluate(button=>{
  for(let element=button.parentElement;element;element=element.parentElement)if(element.tagName==='DETAILS')element.open=true
 })
 return activate(control)
}
const field=k=>page.locator('[data-key="'+k+'"]')
function fillControl(locator,value){
 return locator.evaluate((control,value)=>{
  if(control.disabled||control.readOnly||!control.getClientRects().length)throw Error('Input unavailable: '+control.outerHTML)
  control.value=value
  control.dispatchEvent(new Event('input',{bubbles:true}))
  control.dispatchEvent(new Event('change',{bubbles:true}))
 },String(value))
}
const fill=(key,value)=>fillControl(field(key),value)
function submitCheckout(code,allowUnpaid=false){
 return page.locator('#card-payment').evaluate((form,{code,allowUnpaid})=>{
  form.querySelector('#card-code').value=code
  const unpaid=form.querySelector('#accept-unpaid')
  if(unpaid&&allowUnpaid)unpaid.checked=true
  form.requestSubmit()
 },{code,allowUnpaid})
}
async function createIdentity(){
 if(!await page.locator('#commission-identity').count())return
 await fill('commissionName','Agent Snowflake')
 await fill('commissionDepartment','Workshop')
 await fill('attire','Claret coat')
 await activate(page.getByRole('button',{name:'Start my adventure'}))
}
const open=async(alias='Elf123')=>{
 await activate(page.getByText('Continue a saved visit',{exact:true}))
 await fillControl(page.locator('#code'),alias)
 await page.press('#code','Enter')
 await createIdentity()
}
async function workshop(){
 await activate(page.getByText('Explore the rest of Holly House',{exact:true}))
 await click('go:workshop')
}
const upload=(selector,data)=>page.setInputFiles(selector,{name:'work.json',mimeType:'application/json',buffer:Buffer.from(data)})
const historicalFiles=['legacy','catalog'].map(name=>'tests/fixtures/commission/'+name+'.json')
async function verifyDayShortcuts(){
 await page.goto(base+path)
 await activate(page.getByText('Use a day shortcut',{exact:true}))
 const form=page.locator('#day-shortcut')
 const dayCode=form.getByLabel('Day shortcut code')
 const submit=form.getByRole('button',{name:'Open my assigned day'})
 await form.getByLabel('Your private agent code').fill('winter_elf-02')
 await dayCode.fill('wrong-code');await activate(submit)
 await form.getByRole('alert').getByText(/did not match/).waitFor()
 await dayCode.fill('holly08');await activate(submit)
 await page.locator('.mission-strip').getByText(/Day 8 ·/).waitFor()
 const work=await page.evaluate(()=>JSON.parse(localStorage.getItem('bh-christmas:v1:winter_elf-02')).work)
 assert.equal(work.last,'8')
 assert.equal(work.order2,'1.25')
 assert.equal(overview(work,{}).course.count,7)
 assert.equal(work.shortcutCredits,'2,3,4,5,6,7')
 assert.equal(work.creditAwards,'1,2,3,4,5,6,7')
 assert.ok(!work.signed8)
 await click('go:ledger')
 await activate(page.locator('#day-receipt-2 > summary'))
 await page.locator('#day-receipt-2').getByText('Teacher-credited order · Standard supplier',{exact:true}).waitFor()
 await page.reload();await open('WINTER_ELF-02')
 await click('mission')
 await page.locator('.mission-strip').getByText(/Day 8 ·/).waitFor()
 await click('go:shortcut')
 await dayCode.fill('HOLLY12');await activate(submit)
 await page.locator('.mission-strip').getByText(/Day 12 ·/).waitFor()
 assert.ok(!(await page.locator('#card-payment').count()))
 await page.goto(base+path)
 await activate(page.getByText('Use a day shortcut',{exact:true}))
 await form.getByLabel('Your private agent code').fill('First-Visit-Shortcut')
 await dayCode.fill('HOLLY05');await activate(submit)
 await createIdentity()
 await page.locator('.mission-strip').getByText(/Day 5 ·/).waitFor()
 const fresh=await page.evaluate(()=>JSON.parse(localStorage.getItem('bh-christmas:v1:first-visit-shortcut')).work)
 assert.equal(fresh.last,'5')
 assert.equal(overview(fresh,{}).course.count,4)
 assert.equal(fresh.commissionPayDays,'1,2,3,4')
 assert.equal(fresh.creditAwards,'1,2,3,4')
 console.log('Verified day shortcuts with existing and new student codes')
}
async function verifyPublishedSaves(){
 const [legacy,catalog]=await Promise.all(historicalFiles.map(file=>readFile(file,'utf8')))
 const newer={catalogVersion:'2027-01-class',catalogDate:'2027-01-01',goods:'17',care:'14',product_AN01_price:'30'}
 const serveNewer=route=>route.fulfill({json:newer})
 await page.route('**/classroom.json',serveNewer)
 await page.goto(base+path)
 await page.evaluate(([legacy,catalog])=>{
  // These are the keys written by the already-published versions.
  localStorage.setItem('bh-christmas:v1:archive_elf-01',legacy)
  localStorage.setItem('bh-christmas:v1:winter_elf-02',catalog)
 },[legacy,catalog])
 await open('ARCHIVE_eLf-01')
 await activate(page.getByText('Explore the rest of Holly House',{exact:true}))
 await click('go:course')
 await page.getByRole('heading',{name:'$122,005.43 for 364 gift units'}).waitFor()
 await page.getByText('Class mission · 12/12 gifts priced',{exact:true}).waitFor()
 const restored=await page.evaluate(()=>JSON.parse(localStorage.getItem('bh-christmas:v1:archive_elf-01')).work)
 const {creditAwards,...legacyWork}=restored
 assert.equal(creditAwards,'1,2,3,4,5,6,7,8,9,10,11,12')
 assert.deepEqual(legacyWork,JSON.parse(legacy).work)
 await page.reload()
 await open('winter_elf-02')
 await activate(page.getByText('Explore the rest of Holly House',{exact:true}))
 await click('go:course')
 await page.getByText('Class mission · 1/12 gifts priced',{exact:true}).waitFor()
 await click('lesson:2')
 assert.equal(await field('order2').inputValue(),'1.25')
 assert.equal(await field('units2').count(),0)
 await page.evaluate(()=>localStorage.removeItem('bh-christmas:v1:archive_elf-01'))
 await page.reload()
 await activate(page.getByText('Continue a saved visit',{exact:true}))
 await upload('#import',legacy)
 await activate(page.getByText('Explore the rest of Holly House',{exact:true}))
 await click('go:course')
 await page.getByRole('heading',{name:'$122,005.43 for 364 gift units'}).waitFor()
 await page.goto(base+path+'teacher.html')
 await page.getByRole('heading',{name:'North Pole Teacher Office'}).waitFor()
 assert.equal(await page.getByRole('link',{name:'Winter Exchange desk',exact:true}).first().getAttribute('href'),'exchange-teacher.html')
 await page.getByRole('link',{name:'Student access',exact:true}).click()
 await page.getByRole('heading',{name:'Get students into the game'}).waitFor()
 await page.setInputFiles('#files',historicalFiles)
 const summary=page.waitForEvent('download')
 await click('summary')
 const rows=JSON.parse(await readFile(await (await summary).path(),'utf8'))
 assert.deepEqual(rows.map(({agent,catalog,classGifts,submittedCents,completed,correct})=>
  [agent,catalog,classGifts,submittedCents,completed,correct]),[
  ['Archive_Elf-01','Legacy quotes',12,12200543,1,12],
  ['Winter_Elf-02','2026-12-15',1,null,0,0]
 ])
 await page.unroute('**/classroom.json',serveNewer)
 console.log('Verified published student codes, legacy import and teacher review')
}
try{
 await start()
 await page.addInitScript(()=>{
  window.showSaveFilePicker=async ({suggestedName})=>{
   if(window.cancelTestBackup)throw new DOMException('Canceled','AbortError')
   return {
    name:suggestedName,
    async createWritable(){return {
     async write(data){window.testBackupFile={name:suggestedName,data}},
     async close(){window.testBackupFile.closed=true}
    }}
   }
  }
 })
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.setViewportSize({width:1280,height:720})
 await verifyPublishedSaves()
 await verifyDayShortcuts()
 await page.goto(base+'north_pole/winter/')
 await page.waitForURL(base+path)
 await page.evaluate(raw=>localStorage.setItem('bh-christmas-catalog:v1:earlierwinter',raw),
  encode({alias:'EarlierWinter',entered:'yes',villageVersion:'1',scratch:'My first winter notes'}))
 await open('EarlierWinter')
 await page.waitForURL(base+'north_pole/winter/?resume=1')
 await page.getByRole('button',{name:'Agent · EarlierWinter'}).waitFor()
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('bh-christmas-catalog:v1:earlierwinter')).work.scratch),'My first winter notes')
 await page.goto(base+path)
 await click('door')
 await createIdentity()
 await page.getByRole('heading',{name:'Holly House'}).waitFor()
 await page.getByText('Welcome, Agent Snowflake.').waitFor()
 const financeNav=page.getByRole('navigation',{name:'Christmas clock and money'})
 await financeNav.getByRole('button',{name:'Winter Exchange'}).waitFor()
 await financeNav.getByRole('button',{name:'Gazette News'}).waitFor()
 await financeNav.getByText(/12 gifts left/).waitFor()
 assert.equal(await page.locator('#code, canvas').count(),0)
 assert.equal(await page.locator('.present-grid button').count(),12)
 assert.equal(await page.locator('.present-grid .next-gift').count(),1)
 const wrapping=await page.locator('.parcel-art').evaluateAll(parcels=>parcels.map(parcel=>parcel.style.backgroundPosition))
 assert.equal(new Set(wrapping).size,12)
 await page.locator('.parlor-artwork').evaluate(image=>image.decode())
 await page.locator('.holly-portrait').evaluate(image=>image.decode())
 for(const label of ['Window','Hearth','Bell']){
  assert.equal(await page.getByRole('button',{name:label,exact:true}).count(),0)
 }
 await page.locator('.next-step[open]').waitFor()
 await click('minimize-step')
 await page.locator('.next-step:not([open]) > summary').waitFor()
 await click('gift:1')
 await page.locator('.next-step[open]').waitFor()
 await fill('units1','11')
 await activate(page.getByRole('button',{name:'Check my count'}))
 assert.match(await page.locator('#gift-feedback').innerText(),/bird with its tree is one gift/)
 await fill('units1','12')
 await activate(page.getByRole('button',{name:'Check my count'}))
 await page.getByRole('heading',{name:'The tree is glowing!'}).waitFor()
 assert.equal(await page.locator('.lit-tree .parlor-tree-glow').evaluate(el=>getComputedStyle(el).opacity),'1')
 await capture('first-light.png')
 assert.deepEqual(await page.evaluate(()=>performance.getEntriesByType('resource')
  .filter(entry=>entry.name.endsWith('three.module.js')).map(entry=>entry.name)),[])
 await click('go:files')
 await fillControl(page.locator('#code'),'Winter')
 await page.press('#code','Enter')
 await page.getByRole('heading',{name:'Agent Winter'}).waitFor()
 await click('exit');await open('Winter')
 await page.locator('.lit-tree').waitFor()
 await activate(page.getByText('Explore the rest of Holly House',{exact:true}))
 const savedWinter=async()=>decode(await page.evaluate(()=>localStorage.getItem('bh-christmas:v1:winter')))
 const working=async()=>overview(await savedWinter(),{})
 await click('go:course')
 for(let day=1;day<=12;day++){
  await click('lesson:'+day)
  const art=page.locator('.mission-world .gift-artwork')
  assert.ok(await art.getAttribute('aria-label'))
  assert.match(await art.evaluate(el=>getComputedStyle(el).backgroundImage),/gifts-\d\d-\d\d\.jpg/)
  if(day===1){
   await page.setViewportSize({width:390,height:844})
   assert.ok(await page.evaluate(()=>document.body.scrollWidth<=390))
   await page.setViewportSize({width:1366,height:768})
   assert.equal(await page.locator('.class-work-order [data-action^="choose:"]').filter({visible:true}).count(),2)
   const priceList=page.locator('details').filter({has:page.getByText('See all items and price sources for this gift',{exact:true})}).last()
   await activate(priceList.locator('summary').first())
   await priceList.getByText(/Looking here doesn’t buy anything/).waitFor()
   assert.equal(await priceList.getByRole('columnheader',{name:'Order',exact:true}).count(),0)
  }
  await click('choose:'+(day%2?'B':'A'))
  assert.equal((await savedWinter())['pick'+day],day%2?'B':'A')
  const m=(await working()).modules[day-1]
  if(day===1){
   assert.equal(await field('units1').count(),0)
   assert.equal(await page.locator('#card-payment').count(),0)
   await fill('order1','0');await click('verify-order:order1')
   assert.match(await page.locator('.answer [role=status]').innerText(),/Check the units next to the answer box/)
   await click('go:help')
   await page.getByRole('heading',{name:"I'm Stuck"}).waitFor()
   await page.getByText(/Deliveries counted/).waitFor()
   await page.getByRole('button',{name:'Take Me There'}).waitFor()
   await page.getByRole('button',{name:'Take Me There'}).press('Enter')
   assert.equal(await field('order1').inputValue(),'0')
   await click('go:supplies')
   await page.getByRole('heading',{name:'My Supplies'}).waitFor()
   assert.equal(await page.getByText(/Swan, simulated/).count(),0)
   await click('mission')
  }
  for(const q of m.short){
   if(status(await savedWinter(),q)==='Correct')continue
   if(q.id==='bill1'){
    await page.getByText(/Optional · Check the subtotals/).waitFor()
    await page.locator('.order-prices tbody tr').first().waitFor()
    assert.equal(await page.locator('.optional-subtotals:not([open])').count(),1)
    assert.equal(await page.locator('.order-prices [data-key^="subtotal"]').count(),0)
   }
   assert.equal(await field(q.id).count(),1,'Day '+day+' expected '+q.id+' on screen')
   await field(q.id).fill(String(q.expected))
   await click('verify-order:'+q.id)
   assert.equal(status(await savedWinter(),q),'Correct','Day '+day+' failed to verify '+q.id)
  }
  if(day===1){
   await page.locator('#pay-order[open] #card-code').waitFor()
   assert.equal(await page.locator('.class-work-order h2:focus').textContent(),'Order ready to send')
   await activate(page.locator('.optional-subtotals > summary'))
   await click('check-subtotals')
   await page.getByText(/Check your addition for/).waitFor()
   const challenge=page.locator('.optional-subtotals')
   for(const group of await challenge.locator('.subtotal-group').all()){
    if(!await group.getAttribute('open'))await group.evaluate(detail=>detail.open=true)
    const amounts=await group.locator('tbody td:last-child').allTextContents()
    const subtotal=amounts.reduce((total,price)=>total+Math.round(Number(price.replace(/[^0-9.]/g,''))*100),0)
    await fillControl(group.locator('input[data-key]'),(subtotal/100).toFixed(2))
   }
   const calc=challenge.locator('.invoice-calculator').first()
   await activate(calc.locator('summary'))
   for(const amount of ['1,652.96','114.23']){
    await calc.locator('input').fill(amount)
    await activate(calc.getByRole('button',{name:'Add',exact:true}))
   }
   assert.match(await calc.locator('output').textContent(),/\$1,767\.19/)
   await activate(calc.getByRole('button',{name:'Undo last',exact:true}))
   assert.match(await calc.locator('output').textContent(),/\$1,652\.96/)
   await click('check-subtotals')
   await page.getByText('Share earned. Find it in your practice portfolio.').waitFor()
   const practice=JSON.parse((await savedWinter()).practiceMarket)
   assert.deepEqual(practice.subtotalAwards,[1])
   assert.equal(practice.players[0].shares[0],1)
   assert.ok(!(await savedWinter()).signed1)
   await click('go:collection')
   await page.getByRole('heading',{name:'Calculated orders'}).waitFor()
   await click('ledger-day:1')
   await page.locator('#day-receipt-1[open] .purchase-receipt').waitFor()
   await page.locator('#day-receipt-1').getByRole('button',{name:'Review and pay'}).click()
  }
  assert.ok(!(await savedWinter())['signed'+day])
  await page.locator('#pay-order[open] #card-code').waitFor()
  if(day===1){
   await page.locator('.christmas-card').evaluate(image=>image.decode())
   const receipt=page.getByRole('region',{name:'Order receipt preview'})
   const lineTotals=await receipt.locator('tbody tr td:last-child').allTextContents()
   const cents=label=>Math.round(Number(label.replace(/[^0-9.]/g,''))*100)
   assert.equal(lineTotals.reduce((total,price)=>total+cents(price),0),m.total)
   await submitCheckout('Wrong-Agent')
   await page.getByText(/code doesn’t match this visit/).waitFor()
   assert.ok(!(await savedWinter()).signed1)
  }
  await submitCheckout('winter',true)
  assert.equal((await savedWinter())['signed'+day],'yes','Day '+day+' card payment did not file the order')
  await page.getByText(/Gift filed/).waitFor()
  if(day===1){
   await page.getByText('Commission pay posted · $18,000.00',{exact:true}).waitFor()
   await financeNav.getByText(/11 gifts left/).waitFor()
   await activate(page.getByText('View paid receipt',{exact:true}))
   await page.getByRole('region',{name:'Paid receipt',exact:true}).getByText('Total paid',{exact:true}).waitFor()
  }
  if(day%3===0)console.log('Verified classroom delivery '+day)
  if(day===1){
   assert.equal(await page.locator('#commission-credits').textContent(),'25')
   await click('go:exchange')
   await page.locator('#qty').fill('60')
   await activate(page.locator('#buy'))
   await page.getByText(/comes from your estate card/).waitFor()
   await activate(page.locator('#confirm-trade'))
   await page.getByText(/You own 61/).waitFor()
   let funded=JSON.parse((await savedWinter()).practiceMarket).players[0]
   assert.ok(funded.estateTransfers>0)
   await activate(page.locator('#sell'))
   await activate(page.locator('#confirm-trade'))
   await page.getByText(/You own 1\b/).waitFor()
   funded=JSON.parse((await savedWinter()).practiceMarket).players[0]
   assert.equal(funded.estateTransfers,-100000)
   await click('go:gazette');await click('clue:0')
   await page.getByText(/A brass key is taped/).waitFor()
   await click('go:bank')
   await activate(page.locator('#loans summary'))
   await fillControl(page.locator('#amount'),'1000')
   assert.match(await page.locator('#quote').innerText(),/1,050/)
   await click('borrow')
   await activate(page.locator('#loans summary'))
   await click('settle')
   await click('trade:1B')
   await page.locator('.till').waitFor()
   await click('go:course')
  }
  if(day===3){
   await page.getByText(/Period complete/).waitFor()
   await click('go:files')
   await page.evaluate(()=>window.cancelTestBackup=true)
   await click('backup-folder')
   await page.locator('#backup-status').getByText(/Save canceled/).waitFor()
   await page.evaluate(()=>window.cancelTestBackup=false)
   await click('backup-folder')
   await page.locator('#backup-status').getByText(/Backup file saved: BlackHollow-Christmas/).waitFor()
   const chosenBackup=await page.evaluate(()=>window.testBackupFile)
   assert.equal(chosenBackup.closed,true)
   const downloading=page.waitForEvent('download')
   await activate(page.getByRole('button',{name:'Download backup (.json)',exact:true}))
   const backup=await downloading
   assert.match(backup.suggestedFilename(),/^BlackHollow-Christmas-\d{4}-\d{2}-\d{2}-\d{6}\.json$/)
   const raw=await readFile(await backup.path(),'utf8')
   assert.equal(chosenBackup.data,raw)
   const before=decode(raw)
   assert.equal(before.signed3,'yes')
   assert.equal(JSON.parse(before.practiceMarket).players[0].shares[0],1)
   await context.close()
   dir=await mkdtemp(join(tmpdir(),'bh-commission-restore-'))
   await start()
   await page.goto(base+path)
   await activate(page.getByText('Restore a backup',{exact:true}))
   await page.locator('.backup-drop').evaluate((target,{filename,raw})=>{
    const dataTransfer=new DataTransfer()
    dataTransfer.items.add(new File([raw],filename,{type:'application/json'}))
    target.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer}))
   },{filename:backup.suggestedFilename(),raw})
   await page.getByRole('heading',{name:'Holly House',exact:true}).waitFor()
   await page.getByText('Backup opened. 3 of 12 gifts ready.',{exact:true}).waitFor()
   assert.deepEqual(await savedWinter(),before)
   await click('go:course')
  }
 }
 await click('go:audit')
 for(const q of (await working()).course.checks){
  await fill(q.id,String(q.expected));await click('verify-final:'+q.id)
 }
 await fill('takeaway','The pump needed power even after Day 12.')
 await click('submitCourse')
 await page.getByRole('heading',{name:'Christmas at Holly House'}).waitFor()
 assert.equal(await page.locator('.estate-arrival').count(),12)
 await capture('finale.png')
 await click('go:house')
 assert.equal(await page.locator('.present-filed .gift-artwork').count(),12)
 await click('go:collection')
 await page.getByText('Make this estate yours',{exact:true}).click()
 await fill('estateName','Juniper Court')
 await field('paint').selectOption('Midnight blue')
 await click('apply-design')
 await field('plot1').selectOption('Near the trees')
 await click('go:sidequests')
 await click('quest:transport')
 await fill('quest_transport','2');await click('questCheck:transport')
 await page.getByText(/two-trip route is marked/).waitFor()
 await page.reload();await open('Winter')
 await page.getByRole('heading',{name:'Juniper Court'}).waitFor()
 await activate(page.getByText('Explore the rest of Holly House',{exact:true}))
 await click('go:course')
 await page.locator('.classreport').waitFor()
 await page.pdf({path:join(evidence,'class.pdf'),preferCSSPageSize:true})
 await click('go:house');await page.getByRole('heading',{name:'Juniper Court'}).waitFor()
 await click('preferences')
 await field('graphics').selectOption('low')
 await click('go:village')
 const canvas=page.locator('.world-viewport canvas')
 await page.locator('.world-viewport canvas[data-ready="yes"]').waitFor({timeout:60000})
 await page.locator('.world-viewport canvas[data-gingerlight~="hall"][data-gingerlight~="shop"]').waitFor({timeout:60000})
 await canvas.press('ArrowDown')
 await page.locator('canvas[data-tile="448"]').waitFor()
 await page.getByRole('button',{name:'Walk east'}).click()
 await page.locator('canvas[data-tile="449"]').waitFor()
 await page.getByRole('button',{name:'Overview',exact:true}).click()
 await page.getByText('Village map & fast travel',{exact:true}).click()
 await page.locator('[data-travel="shop"]').click()
 await canvas.press('e')
 await page.getByRole('heading',{name:'Holly House Supply Shop'}).waitFor()
 await page.locator('.room-visit canvas[data-ready="yes"]').waitFor()
 await page.getByRole('button',{name:'Walk to the counter'}).press('Enter')
 await page.getByRole('heading',{name:/Prices for Day /}).waitFor()
 const enterProject=async(day,name,feature)=>{
  await click('go:village')
  await canvas.waitFor()
  await activate(page.getByText('Village map & fast travel',{exact:true}))
  await page.locator('[data-travel="plot'+day+'"]').press('Enter')
  await canvas.press('e')
  await page.getByRole('heading',{name,exact:true}).waitFor()
  if(feature)await page.locator('.room-visit canvas[data-architecture="'+feature+'"]').waitFor()
  await page.getByRole('button',{name:'Walk to the counter'}).press('Enter')
  await page.getByRole('heading',{name:new RegExp('Prices for Day '+day+' ·')}).waitFor()
  await page.getByRole('button',{name:'Open this gift order'}).waitFor()
 }
 await enterProject(5,'The Goldsmith’s Shop')
 await page.locator('[data-room-prices] tbody tr').filter({hasText:/gold band/i}).first().waitFor()
 assert.equal(await page.getByText(/swan, simulated/i).count(),0)
 await enterProject(9,'Christmas Dance Hall','hall')
 await enterProject(7,'Swan Conservatory','conservatory')
 await click('preferences')
 await click('audio-mute')
 await page.getByRole('button',{name:'Unmute all'}).waitFor()
 await click('go:house')
 await activate(page.getByText('Explore the rest of Holly House',{exact:true}));await click('go:yard');assert.equal(await page.locator('.lawn button').count(),12)
 const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('bh-christmas:v1:winter')).work.receipt)
 await click('go:bank')
 await activate(page.locator('#loans summary'))
 const reserve=(await working()).stats.total
 await fillControl(page.locator('#amount'),String(Math.ceil(reserve/100)+50000));await click('borrow')
 for(let day=2;day<=12;day++)await click('trade:'+day+'B')
 await page.getByText(/Season complete/).waitFor()
 await activate(page.locator('#loans summary'));await click('settle')
 page.once('dialog',d=>d.accept());await click('newSeason')
 await page.locator('[data-action="trade:1A"]').waitFor()
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('bh-christmas:v1:winter')).work.receipt),before)
 console.log('PASS class and banking route',dir)
 await page.route('**/classroom.json',r=>r.fulfill({json:{}}))
 await page.goto(base+'casa_game.html')
 await page.click('#procurement')
 await capture('house.png')
 await open();await workshop()
 await page.locator('canvas[data-ready=yes]').waitFor({timeout:15000})
 await page.waitForTimeout(400)
 await capture('room.png')
 await click('pause')
 await click('do_tea');await click('do_basket')
 assert.match(await page.locator('#tasks').innerText(),/cocoa.*Pip/)
 await click('fast');await click('pause')
 await page.getByText('★ 2 stars').waitFor({timeout:20000})
 await click('arrange')
 await page.selectOption('#piece','sofa')
 await page.selectOption('#square','38');await click('place')
 assert.match(await page.locator('#tips').innerText(),/empty tile/)
 await page.selectOption('#square','28');await click('place')
 assert.match(await page.locator('#tips').innerText(),/Moved/)
 await click('arrange');await click('coat')
 await click('do_desk')
 await page.getByText(/The request/).first().waitFor({timeout:15000})
 await click('go:house');await workshop()
 assert.equal(await page.locator('[data-action="do_sofa"]').getAttribute('title'),'E4')
 for(let i=1;i<=12;i++){
 await click('day:'+i);await click('step:1');await click('samples')
 await click('step:2')
 assert.equal(await page.locator('.math-work-order').count(),1)
 assert.ok(await page.locator('[data-action^="task:"]').count()>=8)
 await click('go:house');await workshop()
 }
 await click('day:1');await click('step:2')
 for(let i=0;i<3;i++){await fill('q1_0','3');await click('check:q1_0')}
 await page.locator('.math-work-order [role=status]').filter({hasText:/\S/}).waitFor()
 await fill('q1_0','20 ft');await click('check:q1_0')
 await page.getByText('See the calculation').waitFor()
 await click('step:1');await page.locator('#d1i7 summary').click()
 await fill('d1i7price','19.95')
 await page.reload();await open();await workshop();await click('resume:1')
 assert.equal(await field('d1i7price').inputValue(),'19.95')
 await click('step:2')
 const draft=decode(await page.evaluate(()=>localStorage.getItem('bh-christmas:v1:elf123')))
 const tasks=overview(draft,{}).modules[0].qs
 for(const [index,q] of tasks.entries()){
 if(index===0)continue
 await activate(page.getByText('Work orders',{exact:true}))
 await activate(page.locator('details button[data-action="task:'+index+'"]'))
 if(q.options)await field(q.id).selectOption(q.expected)
 else await fill(q.id,String(q.expected))
 await click('check:'+q.id)
 }
 await click('step:3');await field('pick1').selectOption('B');await fill('reason1','The second quote has good nutrition.')
 await click('step:5');await fill('reflect1','I rounded up to buy enough feed.');await click('complete')
 await page.getByText(/Gift filed/).waitFor()
 await click('go:yard')
 assert.equal(await page.locator('.parade svg').count(),1)
 await click('yardDay:12')
 assert.equal(await page.locator('.parade svg').count(),12)
 assert.equal(await page.locator('.lawn button').count(),1)
 await click('go:files')
 await click('save')
 const downloading=page.waitForEvent('download');await click('export')
 const saved=await readFile(await (await downloading).path(),'utf8')
 assert.equal(decode(saved).q1_0attempts,'4')
 await context.close();await start();await page.route('**/classroom.json',r=>r.fulfill({json:{}}));await page.goto(base+path);await open();await workshop()
 await click('day:1');await click('step:1');assert.equal(await field('d1i7price').inputValue(),'19.95')
 await click('go:files');await activate(page.getByText('Restore a backup',{exact:true}));await upload('#import','{')
 await page.locator('#restore-status').getByText(/couldn’t be opened/).waitFor()
 const s=profile()
 await upload('#import',encode(s))
 await activate(page.getByText('Explore the rest of Holly House',{exact:true}))
 await click('go:yard')
 await page.getByText(/364 gifts so far/).waitFor()
 assert.equal(await page.locator('.lawn button').count(),12)
 await capture('yard.png')
 await click('yardFocus:7')
 assert.equal(await page.locator('.parade svg').count(),42)
 assert.equal(await page.locator('.parade .fresh').count(),7)
 await click('go:house');await workshop()
 await click('go:report')
 await fill('final0','The cost of housing.')
 await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')))
 assert.equal(await page.locator('.paper p').first().textContent(),'The cost of housing.')
 await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')))
 const pdf=await page.pdf({path:join(evidence,'report.pdf'),preferCSSPageSize:true})
 assert.ok(pdf.length>10000)
 await click('go:calendar')
 for(const q of overview(s,{}).quiz)await fill(q.id,String(q.expected))
 await click('cal')
 await page.getByText(/Verified · 364/).waitFor()
 await click('motion');await click('preferences');await click('audio-quiet');await click('audio-quiet')
 await click('go:ledger');await click('go:calendar')
 await page.setViewportSize({width:390,height:844})
 assert.ok(await page.evaluate(()=>document.body.scrollWidth<=390))
 await click('go:house');await click('go:files');await click('exit')
 await page.getByRole('link',{name:/Black Hollow/}).click()
 await page.locator('#storyChoice').waitFor()
 await page.route('**/classroom.json',r=>r.fulfill({json:{off1:'yes',care:'10',calculator:'no',evidence2:'yes',links2:'https://example.org/teacher-test'}}))
 await page.goto(base+path);await open('NewRules')
 assert.ok(await page.locator('[data-action="gift:1"]').isDisabled())
 await workshop()
 await click('day:2');await click('step:1')
 await page.getByText(/Document at least one real price/).waitFor()
 assert.equal(await page.locator('main a[target="_blank"]').count(),1)
 assert.equal(await page.locator('[data-action=calc]').count(),0)
 await page.route('**/classroom.json',r=>r.fulfill({json:{closed:'yes'}}))
 await page.reload();await page.getByText(/closed by your teacher/).waitFor()
 await context.close();dir=await mkdtemp(join(tmpdir(),'bh-teacher-'));await start();await page.goto(base+path+'teacher.html')
 await page.locator('summary').first().click()
 await fill('care','15')
 await fill('dayShortcut6','CLASS-06')
 const settings=page.waitForEvent('download')
 await activate(page.locator('#day-shortcuts [data-action="settings"]'))
 const result=await settings;assert.equal(result.suggestedFilename(),'classroom.json')
 const classroom=JSON.parse(await readFile(await result.path(),'utf8'))
 assert.equal(classroom.care,'15')
 assert.equal(classroom.dayShortcut6,'CLASS-06')
 await upload('#files',saved);await click('review:0')
 await page.locator('#detail h1').waitFor()
 const classExport=page.waitForEvent('download');await click('summary')
 assert.equal(JSON.parse(await readFile(await (await classExport).path(),'utf8'))[0].agent,'Elf123')
 await page.addInitScript(()=>{
  const write=Storage.prototype.setItem
  Storage.prototype.setItem=function(key,value){
   if(this===window.localStorage&&key.startsWith('bh-christmas:v1:'))throw new DOMException('Test storage is blocked','QuotaExceededError')
   return write.call(this,key,value)
  }
 })
 await page.goto(base+path)
 await activate(page.getByText('Restore a backup',{exact:true}))
 await upload('#import',saved)
 await page.getByRole('heading',{name:'Holly House',exact:true}).waitFor()
 await page.locator('#save-warning').getByText(/Browser save unavailable/).waitFor()
 await click('go:files')
 const fallbackDownload=page.waitForEvent('download')
 await activate(page.getByRole('button',{name:'Download backup (.json)',exact:true}))
 assert.deepEqual(decode(await readFile(await (await fallbackDownload).path(),'utf8')),decode(saved))
 assert.deepEqual(errors,[])
 console.log('PASS commission browser',dir)
}finally{await context?.close()}
