import {roundDiv,fixed,sum} from './engine.mjs'
export const choices={
 1:[['tree','Pick a living pear tree',['TR01','TR02']],['lumber','Pick 8-foot framing stock',['CN02','CN06']]],
 2:[['bed','Choose bedding',['BD01','BD02']]],
 3:[['coop','Pick a coop for three hens',['HS01','HS02','HS03']]],
 4:[['bed','Choose bedding',['BD01','BD02']]],
 5:[['band','Choose a gold band',['JW01','JW02','JW03']]],
 6:[['feed','Choose a feed for this model',['FD03','FD04']]],
 7:[['liner','One seamless sheet must cover the pond and edges. Choose a liner.',['PD01','PD02','PD03','PD04','PD07']]],
 8:[['van','Choose a vehicle for supplies',['TP01','TP02']]],
 9:[['van','Choose a vehicle for the troupe',['TP04','TP02']]],
 10:[['van','Choose a vehicle for the gear',['TP01','TP02']]],
 11:[['pipes','Rent for two days per booking or buy once',['PF10','PF11']]],
 12:[['drum','Rent for one event or buy',['PF12','PF13']],['sticks','Choose a pack of sticks',['PF02','PF03']]]
}
export const buckets=['Merchandise','Labor','Rental','Construction','Transportation','Shipping']
function bucket(p){
 if(['JW06','TR07','TP09'].includes(p.id))return 'Shipping'
 if(p.dep==='TP')return 'Transportation'
 if(p.dep==='LB'||p.id==='PD14')return 'Labor'
 if(['AN07','DY08','DY10','PD13','PF10','PF12','PF17','PF18','PF19'].includes(p.id))return 'Rental'
 if(p.dep==='CN'||['PF01','PD07','PD08'].includes(p.id))return 'Construction'
 return 'Merchandise'
}
export function selected(n,s){
 return Object.fromEntries(choices[n].map(([key,,ids])=>[key,ids.includes(s['opt'+n+key])?s['opt'+n+key]:ids[0]]))
}
export function specifications(n,s,c,book){
 const pick=selected(n,s),care=+(c.care||7),rows=[]
 function item(id,amount,why,mode='repeat'){
  const p=book[id],override=c['bookNeed'+n+id]
  rows.push({...p,qty:override?Number(override):amount,why:override?'Teacher amount per order · '+override+' '+p.unit:why,mode:p.unit==='h'?'meter':mode,bucket:bucket(p)})
 }
 const feed=(id,per,rule)=>item(id,n*per*care,n+' birds × '+rule+' lb each day × '+care+' days')
 const van=(id='TP03')=>item(id,1,'One vehicle day for this delivery')
 const show=(people,wage,practice,performance=2)=>{
  item(wage,people*(practice+performance),people+' professionals × ('+practice+' rehearsal hours + '+performance+' paid show hours)')
  item('PF17',practice,'Rent the room for '+practice+' rehearsal hours')
  item('PF18',performance,'Book the venue for '+performance+' hours')
 }
 switch(n){
 case 1:
  item('TR03',4,'One tree needs 4 cubic feet of soil.')
  item('TR04',6,'Spread 6 cubic feet of mulch.')
  item('AN01',1,'One simulated chukar')
  item(pick.tree,1,'One living tree')
  item('TR05',2,'Two stakes per tree')
  item('TR06',2,'One tie for each of two stakes')
  item('CN01',32,'Four separate posts, each 8 ft long')
  item(pick.lumber,52,'Four 6 ft, four 4 ft and four 3 ft pieces. Use the cutting plan in the workshop.','cut')
  item('CN07',64,'Two sheets, each 4 × 8 ft')
  item('CN08',84,'Walls and roof of a 6 × 4 × 3 ft pen. Count square feet.')
  item('CN12',16,'Four brackets on each of four posts')
  item('CN11',80,'Use 80 screws')
  item('CN13',2,'Two hinges')
  item('CN14',1,'One latch')
  item('CN15',400,'Two 50 lb bags per post × four posts')
  item('EQ01',1,'One feeder');item('EQ02',1,'One waterer')
  item('BD01',4,'6 × 4 ft floor, bedding 2/12 ft deep')
  feed('FD01',1/8,'1/8')
  item('TP07',1,'One transport crate');item('TR07',1,'One tree delivery')
  break
 case 2:
  item('AN02',2,'Two approved domestic doves');item('HS09',1,'One aviary for the pair')
  item('HS14',4,'Four perches');item('HS13',2,'Two nest boxes');item('HS15',2,'Two packs of nesting material')
  item('HS16',2,'Two toys');item('EQ01',1,'One feeder');item('EQ02',1,'One waterer')
  feed('FD05',1/16,'1/16');item(pick.bed,1,'4 × 3 ft floor × 1/12 ft deep');item('TP07',1,'One crate for the pair')
  break
 case 3:
  item('AN03',3,'Three laying hens');item(pick.coop,1,'One coop for the group')
  item('HS07',1,'One 6 × 10 ft pen');item('HS13',2,'Two nest boxes')
  item('EQ03',1,'One feeder');item('EQ04',1,'One waterer');feed('FD02',.25,'1/4')
  item('FD07',.375,'Three hens × 1/8 lb for the week');item('BD01',5,'Model allowance of 5 ft³ per coop');van();break
 case 4:
  item('AN04',4,'Four domestic birds');item('HS10',1,'One 48 × 24 × 36 inch cage')
  item('HS14',6,'Six perches');item('HS16',4,'Four toys');item('EQ01',2,'Two feeders');item('EQ02',2,'Two waterers')
  feed('FD06',.75/16,'(3/4 ÷ 16)')
  item(pick.bed,2,'Model 4 × 2 ft floor × 1/4 ft deep');van();break
 case 5:
  item(pick.band,5,'Five solid gold bands');item('JW04',5,'One box per ring')
  item('JW07',5,'Wrap all five');item('JW05',2,'Resize two');item('JW06',1,'One insured shipment');break
 case 6:
  item('AN05',6,'Six mature females');item('HS11',1,'One shelter per flock');item('HS13',3,'Three nests')
  item('CN09',96,'30 × 20 ft rectangle. Leave a 4 ft gate opening.')
  item('CN17',1,'One gate');item('CN16',11,'Gate starts at a corner on a 30 ft side. Mark posts at 0, 4, 14, 24 and 30 ft. Space other sides every 10 ft. Count corners once.')
  item('EQ03',1,'One feeder');item('EQ10',2,'Two tubs');feed(pick.feed,.5,'1/2')
  item('BD03',1,'One bale per shelter');van();break
 case 7:
  item('AN06',7,'Seven simulated swans');item('PD07',1200,'One uncut sheet for a 30 × 20 ft base, two 3 ft sides and two 2 ft margins in each direction. Enter ft².','sheet')
  item('PD08',1200,'Cover the same area with strips.');item('PD05',3,'Move 30 × 20 × 3 × 7.48 gallons in 2 h. Each pump moves 3,000 gallons an hour.')
  item('PD09',3,'One matching filter per pump');item('PD10',75,'25 ft of tubing per pump');item('PD11',1,'One aerator')
  item('PD13',2,'Excavator for two days');item('PD14',16,'16 hours of excavation')
  item('PD15',13464,'30 × 20 × 3 × 7.48 gallons','meter')
  item('PD16',3*.25*24*care,'Three 250 W pumps × 24 h × '+care+' days ÷ 1,000','meter')
  item('HS12',1,'One shelter');feed('FD04',.75,'3/4');van();break
 case 8:
  item('LB01',20,'Eight workers × 2½ hours');item('AN07',4,'Four cows for one day with professional handling')
  item('DY10',4,'Four stations for one day');item('DY01',4,'Four pails','reuse')
  item('DY02',4,'Four containers','reuse');item('DY07',8,'Eight stools','reuse')
  item('DY04',32,'Eight workers × two pairs × two gloves')
  item('DY03',8,'Four stations × two filters');item('DY05',1,'Allow one gallon for sanitation')
  item('DY09',11,'Four cows × 2¾ gallons, one bottle per gallon')
  item('DY08',1,'One day of cold storage');van(pick.van);break
 case 9:
  show(9,'LB02',4.5);item('LB06',6,'Six hours of choreography')
  item('PF05',9,'Nine costumes. Enter full cost before the 10% discount.','reuse')
  item('PF06',9,'Nine pairs','reuse');item('PF19',1,'One day of sound equipment')
  item('PF20',1,'One music license');van(pick.van);break
 case 10:
  show(10,'LB03',4);item('LB11',6,'Six hours of supervision')
  item('PF07',10,'Ten costumes','reuse');item('PF08',10,'Ten pairs','reuse')
  item('PF01',528,'24 × 20 ft plus 10% for waste. Count square feet.','reuse')
  van(pick.van);break
 case 11:
  show(11,'LB04',2)
  if(pick.pipes==='PF10')item('PF10',22,'Eleven instruments × two days')
  else item('PF11',11,'Buy eleven instruments once','reuse')
  item('PF09',11,'Eleven costumes','reuse');item('PF16',11,'Eleven stands','reuse');van('TP04');break
 case 12:
  show(12,'LB05',2.5);item(pick.drum,12,'Twelve drums for the show');item('PF14',12,'Twelve stands')
  item(pick.sticks,24,'Two pairs per drummer');item('PF15',12,'Twelve pairs of ear protectors');item('TP08',12,'Twelve protective cases')
  van('TP01');item('TP06',70,'35 miles each way for one round trip')
  item('TP05',70/15,'70 miles ÷ 15 miles per gallon. Use the exact fraction.','meter');break
 }
 return rows
}

export function invoiceFor(rows,repeats,stock,settings,bulk=true,share=true){
 const lines=rows.map(p=>{
  const need=p.qty*(p.mode==='reuse'&&share?1:repeats)
  const pool=!['cut','meter','sheet'].includes(p.mode)&&p.pack>1
  const start=pool?(stock[p.id]||0):0
  const raw=Math.max(0,need-start)/p.pack
  const packs=p.mode==='meter'?raw:p.mode==='cut'?8*repeats:p.mode==='sheet'?repeats:Math.ceil(raw-1e-10)
  const tier=bulk&&p.tier&&packs>=p.tier[0]
  const full=Math.round(p.price*packs+1e-8)
  const discount=tier?(p.price-p.tier[1])*packs:p.id==='PF05'?roundDiv(full,10):0
  const remaining=Number((start+packs*p.pack-need).toFixed(7))
  const net=full-discount
  if(pool)stock[p.id]=remaining
  const value=roundDiv(Math.round(remaining*1e5)*(tier?p.tier[1]:p.price),Math.round(p.pack*1e5))
  return {...p,need,start,packs,remaining,full,discount,net,value,pool,tier}
 })
 const totals=Object.fromEntries(buckets.map(k=>[k,sum(lines.filter(p=>p.bucket===k),'full')]))
 const taxable=sum(lines.filter(p=>['Merchandise','Rental','Construction'].includes(p.bucket)),'net')
 const rate=fixed(settings.bookTax||'7.25')
 const sales=roundDiv(BigInt(taxable)*BigInt(rate),10000)
 const discount=sum(lines,'discount'),total=sum(lines,'net')+sales
 return {lines,totals,taxable,rate,sales,discount,total}
}
