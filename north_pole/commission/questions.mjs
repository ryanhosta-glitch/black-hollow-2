import {money,read,roundDiv,fixed} from './engine.mjs'
const examples={
 product:['Think of equal groups.','Multiply the factors.','3 rows of 4 chairs give 3 × 4 = 12 chairs.'],
 divide:['Find one equal share.','Divide the total by the number of shares.','For $9 across 4 shares, 9 ÷ 4 = $2.25.'],
 packs:['A partial package still needs a whole purchase.','Divide demand by capacity and round up.','13 ÷ 6 = 2 remainder 1, so buy 3.'],
 add:['List every part once.','Add all parts, subtracting any reductions.','For a $7 bill with $2 off plus $1 tax, 7 − 2 + 1 = $6.'],
 percent:['A percent is a share of 100.','Multiply the fraction by 100 for percentage points. Reverse that for a rate.','One quarter × 100 = 25%. A 25% share of 20 is 5.'],
 compare:['Check that the two plans cover the same need.','Compare both final amounts with fees.','A costs $4 plus $3 and B costs $6 delivered. B costs less.'],
 convert:['Choose a conversion factor that cancels the starting unit.','Multiply to count smaller pieces or divide to group into larger ones.','3 feet × 12 inches per foot = 36 inches.'],
}
export function questions(d,{a,b,rows,total},c){
 if(!a||!b||rows.length!==d.items.length)return []
 const out=[],n=d.n,repeats=13-n,care=+(c.care||7)
 const row=cat=>rows.find(r=>r.category===cat)
 const wage=rows[0],pay=(r,h)=>roundDiv(r.p*h*1e5,r.size*100)
 function q(skill,prompt,value,formula,unit='',places=0,deps=[],options){
 const id='q'+n+'_'+out.length
 const expected=unit==='USD'?value/100:value
 const signature=JSON.stringify([prompt,expected,formula,deps.map(r=>
   skill==='divide'||skill==='product'||(skill==='percent'&&!prompt.includes('sales tax'))?[r.id,r.price,r.pack]:[r.id,r.price,r.pack,r.discount,r.ship,r.rate,r.need])])
 out.push({id,n,skill,prompt,expected,formula,unit,places:unit==='USD'?2:places,signature,options,difficulty:out.length<3?'Core':'Applied',hints:examples[skill]})
 }
 const usd=(skill,p,v,f,deps)=>q(skill,p,v,f,'USD',2,deps)
 const mul=(p,v,f,u,places=0)=>q('product',p,v,f,u,places)
 const conv=(p,v,f,u,places=0)=>q('convert',p,v,f,u,places)
 const packs=(p,v,f)=>q('packs',p,v,f)
 const labor=(p,h,r=wage)=>usd('product',p+' Use the exact package rate before fees or discounts.',pay(r,h*100),h+' × '+money(r.p)+' ÷ '+r.pack,[r])
 const food=row('Food')
 switch(n){
 case 1:
 mul('Perimeter of the 6 by 4 ft pen?',20,'2 × (6 + 4)','ft')
 mul('Floor area?',24,'6 × 4','ft²')
 mul('Mesh area for four 3 ft walls plus the roof?',84,'20 × 3 + 24','ft²')
 q('add','Weight in lb of a 42 lb pen, 1½ lb bird, 8.3 lb water, 2¼ lb food and 3 lb bedding?',57.05,'42 + 1.5 + 8.3 + 2.25 + 3','lb',2)
 mul('Design load at a safety factor of 2½?',142.625,'57.05 × 2.5','lb',3)
 break
 case 2:
 q('divide','How many 1/8 lb portions fit into 3/4 lb?',6,'3/4 × 8')
 mul('Feed for one pair for '+care+' days at '+food.qty+' lb per bird per day? Give a fraction or decimal.',+food.qty*2*care,food.qty+' × 2 × '+care,'lb',5)
 q('divide','Write 6/16 as an equivalent fraction or decimal.',.375,'6 ÷ 16','',3)
 usd('divide','Share the first aviary package equally between two families. Cost per family?',roundDiv(rows[1].p,2),money(rows[1].p)+' ÷ 2',[rows[1]])
 break
 case 3:
 mul('A 6 by 5 ft run gives how much area per hen for three hens?',10,'6 × 5 ÷ 3','ft²')
 mul('One hen uses 1¾ lb of a trial feed each week. How much for three in two weeks?',10.5,'1.75 × 3 × 2','lb',1)
 q('add','Weekly laying table · Rose 3, May 4, Dot 5. Fill the flock total.',12,'3 + 4 + 5','eggs')
 usd('divide','First hen package cost per hen before fees?',wage.unitPrice,money(wage.p)+' ÷ '+wage.pack,[wage])
 usd('divide','At 12 eggs per trio per week, allocate the full commission cost across the first week of eggs from all ten trios. Cost per egg?',roundDiv(total,120),money(total)+' ÷ (12 × 10)',rows)
 break
 case 4:
 conv('36 inches in feet?',3,'36 ÷ 12','ft')
 conv('A 28 oz feed bag in pounds?',1.75,'28 ÷ 16','lb',2)
 mul('Floor area of a 36 × 24 in cage in square feet?',6,'3 × 2','ft²')
 mul('Volume if height is 24 inches?',12,'6 × 2','ft³')
 mul('How many more square feet of floor in a 48 × 24 inch alternative?',2,'4 × 2 − 6','ft²')
 break
 case 5:
 q('divide','Simplify 14/24. Which numerator goes over 12?',7,'14 ÷ 2')
 q('divide','18 karat gold as a decimal or equivalent fraction?',.75,'18 ÷ 24','',2)
 q('percent','14 karat purity in percent?',58.33,'14 ÷ 24 × 100','%',2)
 mul('Gold mass of five 6 g bands at 14 karat?',17.5,'5 × 6 × 14 ÷ 24','g',1)
 usd('percent','Savings on five packages of A with a special 15% coupon?',roundDiv(a.p*75,100),money(a.p)+' × 5 × 0.15',[a])
 break
 case 6:
 mul('Perimeter of an 80 × 40 ft yard?',240,'2 × (80 + 40)','ft')
 mul('Area of that yard?',3200,'80 × 40','ft²')
 q('add','Length to fence after a 4 ft gate?',236,'240 − 4','ft')
 mul('Six geese each use 3½ lb of feed in a trial week. Total?',21,'6 × 3.5','lb')
 usd('product','Value of unused fence in A before fees, using the exact rate?',roundDiv(a.p*fixed(a.unused,5),a.size),a.unused+' × '+money(a.p)+' ÷ '+a.pack,[a])
 break
 case 7:
 mul('Volume of the 60 by 40 by 4 ft pond?',9600,'60 × 40 × 4','ft³')
 conv('Pond fill at 7.48 gallons per cubic foot?',71808,'9600 × 7.48','gal')
 q('divide','Hours for a 3000 gal/h pump to move that volume?',23.936,'71808 ÷ 3000','h',3)
 mul('Flat liner area including two depths and two 1 ft margins on each dimension?',3500,'(60 + 8 + 2) × (40 + 8 + 2)','ft²')
 mul('Energy for 500 watts running 24 hours each day through six arrivals and the remaining care days?',12*(5+care),'0.5 × 24 × '+(5+care),'kWh')
 break
 case 8:
 mul('Paid hours across eight workers from 7:15 to 9:45?',20,'8 × 2.5','h')
 labor('Pay for those eight workers?',20)
 conv('24 gallons in quarts?',96,'24 × 4','qt')
 conv('24 gallons in pints?',192,'24 × 8','pt')
 conv('24 gallons in cups?',384,'24 × 16','cups')
 usd('divide','Full cost per gallon at 24 gallons per visit?',roundDiv(total,120),money(total)+' ÷ (24 × 5)',rows)
 break
 case 9:
 mul('Rehearsal hours across all nine dancers for one visit?',13.5,'9 × 1.5','h',1)
 mul('Paid stage hours for all dancers over four shows with the minimum?',72,'9 × 2 × 4','h')
 labor('Total stage pay for four bookings?',72)
 usd('percent','Cost of one A costume package after 20% off? Round savings first.',a.p-roundDiv(a.p,5),money(a.p)+' − 20% of '+money(a.p),[a])
 q('add','Minutes between rehearsal and show?',75,'60 + 15','min')
 break
 case 10:
 mul('Area of 30 × 24 ft floor?',720,'30 × 24','ft²')
 mul('Floor perimeter?',108,'2 × (30 + 24)','ft')
 conv('Perimeter in inches?',1296,'108 × 12','in')
 q('divide','How many 2 ft square tiles cover the floor?',180,'720 ÷ (2 × 2)','tiles')
 labor('Three shows, ten performers, three hours each. Total performer wages?',90)
 break
 case 11:
 mul('Paid hours for 11 pipers at two visits including 1¼ hours practice and minimum booking?',71.5,'11 × 2 × (1.25 + 2)','h',1)
 labor('Total performance pay excluding practice?',44)
 labor('Practice pay over both visits?',27.5,rows[1])
 usd('percent','Group savings of 10% on four A rental packages?',roundDiv(a.p*4,10),money(a.p)+' × 4 ÷ 10',[a])
 break
 case 12:
 mul('Combined weight of twelve kits?',540,'12 × 45','lb')
 q('divide','How many complete kits per van with 5 spaces and a 200 lb limit?',4,'200 ÷ 45 rounded down')
 q('add','Unused weight capacity after four kits?',20,'200 − 4 × 45','lb')
 packs('Trips for twelve kits?',3,'12 ÷ 4')
 labor('Pay for all show hours excluding practice?',24)
 usd('percent','Savings with a 12% discount on three A packages?',roundDiv(a.p*36,100),money(a.p)+' × 3 × 0.12',[a])
 break
 }
 usd('divide','Offer A · price per '+a.unit+' of '+a.name+' before fees?',a.unitPrice,money(a.p)+' ÷ '+a.pack,[a])
 if(n<=3){const feed=n===1&&d.catalog?food:a;usd('divide',d.catalog?'Price per ounce of feed before fees?':'A · price per ounce of feed before fees?',roundDiv(feed.p*1e5,feed.size*16),money(feed.p)+' ÷ ('+feed.pack+' × 16)',[feed])}
 packs('A · whole packages for '+a.need+' '+a.unit+' across '+repeats+' deliveries at '+a.pack+' per package?',a.packages,a.need+' ÷ '+a.pack+' rounded up')
 q('add','A · unused amount after meeting that demand?',a.unused,a.packages+' × '+a.pack+' − '+a.need,a.unit,5)
 if(![1,3,8,12].includes(n))usd('percent','A · sales tax after discount?',a.sales,'('+money(a.extended)+' − '+money(a.savings)+') × '+a.rate/100+'%',[a])
 usd('add','A · delivered total with discount, tax and shipping?',a.total,money(a.extended)+' − '+money(a.savings)+' + '+money(a.sales)+' + '+money(a.freight),[a])
 q('compare','Which full offer costs less including fees?',a.total===b.total?'Equal':a.total<b.total?'A':'B',money(a.total)+' vs '+money(b.total),'',0,[a,b],['A','B','Equal'])
 const others=rows.filter(r=>r.id!==a.id&&r.id!==b.id)
 const rest=others.reduce((v,r)=>v+r.total,0)
 const budget=d.catalog?'Add each delivered line above. Use offer A for the comparison item. What is the total purchase order?':'Budget check · Use offer A even if you intend to pick B. The other items together cost '+money(rest)+' after fees. What is the entire investigation cost with A, including its tax and shipping?'
 usd('add',budget,rest+a.total,d.catalog?[...others,a].map(r=>money(r.total)).join(' + '):money(rest)+' + '+money(a.total),[...others,a])
 if(d.catalog&&n===1){
  const lumber=rows.find(r=>r.id==='d1i5')
  usd('product','Place the lumber order. What do '+lumber.packages+' packs of framing boards cost at '+money(lumber.p)+' each before fees?',lumber.extended,lumber.packages+' × '+money(lumber.p),[lumber])
 }
 if(d.catalog&&n===12){
  const van=rows.findLast(r=>r.category==='Transportation')
  usd('product','Book the equipment van. What do '+van.need+' trips cost at '+money(van.p)+' for '+van.pack+' trip packages?',van.extended,van.packages+' × '+money(van.p),[van])
 }

 return out
}
export function matches(q,v){
 if(q.options)return v===q.expected
 const x=read(v,q.unit)
 return Number.isFinite(x)&&Math.abs(x-q.expected)<1e-8
}
export function status(s,q){
 const k=q.id
 if(!s[k+'sig'])return 'Open'
 if(s[k+'sig']!==q.signature)return 'Review changed inputs'
 if(s[k+'checked']!==s[k])return 'Check edit'
 return matches(q,s[k])?'Correct':'Try again'
}
export function check(s,q){
 const k=q.id
 if(!s[k]||status(s,q)==='Correct')return
 if(s[k+'sig']!==q.signature)s[k+'tries']='0'
 s[k+'sig']=q.signature;s[k+'checked']=s[k]
 s[k+'tries']=String(+(s[k+'tries']||0)+1)
 s[k+'attempts']=String(+(s[k+'attempts']||0)+1)
 if(!s[k+'first'])s[k+'first']=matches(q,s[k])?'yes':'no'
}
