import {money,roundDiv} from './engine.mjs'

export const notes=[
 'A partridge spends most of its time on the ground. Give it a separate pen beside the tree. Never hang a pen from a branch. The load puzzle is only pretend engineering.',
 'Use a domestic dove pair in this story. Wild doves can be protected. The birds share one aviary with room to perch and nest.',
 'These French hens might be Faverolles. Egg counts change with age, health and daylight. Five eggs per hen is a weekly estimate. Check space separately from the advertised coop size.',
 'An older lyric says “colly birds.” We model four domestic songbirds. There are 12 inches in a foot and 16 ounces in a pound.',
 'Karat tells us how many parts out of 24 are gold by mass. A ring’s price also pays for design and skilled work.',
 'Give each group its own yard. The gate uses part of the fence line. A post at a corner counts for both sides.',
 'Pretend swans only. This box-shaped pond is a geometry puzzle, not a real habitat plan. A specialist would have to design one. Each group gets its own pond.',
 'Pay trained workers for their time. A dairy service handles the cows. Keep the milk clean and cold. A gallon holds 4 quarts, 8 pints or 16 cups.',
 'Pay the dancers for three 1½-hour rehearsals. The 45-minute show has a two-hour minimum, so pay for two hours. Use the same costumes every time.',
 'Book two 2-hour rehearsals and a 2-hour show. Allow 10% more floor area for waste. These tiles are for a maths model only. A professional must approve a real stage.',
 'Hire the same musicians twice. Each booking has a two-hour rehearsal and a two-hour show. Compare two days of rental per visit with owning the instruments.',
 'Pay for 2½ hours of practice and a two-hour show. Check the weight limit for equipment only. Musicians travel separately and need hearing protection.'
]
export function challenges(n,b,first,season,care){
 const tasks=[]
 const cost=(id,count)=>b[id].price*count
 const q=(label,expr,value,unit='')=>tasks.push([label,value,unit,expr])
 const usd=(label,expr,cents)=>q(label,expr,cents/100,'USD')
 const line=id=>first.lines.find(p=>p.id===id)
 const sum=(...ids)=>ids.reduce((v,id)=>v+line(id).full,0)
 switch(n){
 case 1:{
 const tree=first.lines.find(p=>['TR01','TR02'].includes(p.id))
 usd('Bird plus your tree, before fees?',tree.id+' + AN01',tree.full+line('AN01').full)
 usd('Two stakes and two ties together?','2 × (TR05 + TR06)',sum('TR05','TR06'))
 q('Floor area of a 6 × 4 ft pen?','6 × 4',24,'ft²')
 q('Four walls if the pen is 3 ft tall?','2 × (6 + 4) × 3',60,'ft²')
 q('Roof area of this flat-top pen?','6 × 4',24,'ft²')
 q('How many 8 ft boards for four pieces of each length 6, 4 and 3 ft? Pair equal pieces when possible.','4 single boards + 2 paired boards + 2 paired boards',8,'boards')
 q('How much lumber remains when the 12 pieces are cut?','8 × 8 − 4 × (6 + 4 + 3)',12,'ft')
 q('How many screws remain after using 80?', 'Packages × size − 80',line('CN11').remaining,'screws')
 q('Pretend weights in pounds: frame 42, bird 1½, water 8.3, feed 2¼ and bedding 3. Combined weight?','42 + 1.5 + 8.3 + 2.25 + 3',57.05,'lb')
 q('Triple that load for a pretend safety check.','57.05 × 3',171.15,'lb')
 const tier=b.CN02.tier
 usd('If you need 49 CN02 boards, how much would buying 50 cost at the bulk rate?','50 × '+money(tier[1]),tier[1]*50)
 usd('Which costs less, 49 at the regular rate or 50 at the bulk rate? Enter the lower total.','Compare both products',Math.min(cost('CN02',49),tier[1]*50))
 break}
 case 2:
 usd('Nest boxes and nesting packs together?','HS13 + HS15 line costs',sum('HS13','HS15'))
 q('Both birds eat 1/16 lb each daily. How much together?','2 × 1/16',.125,'lb')
 usd('Price per pound for FD05? Round to cents.','Bag price ÷ bag size',Math.round(b.FD05.price/b.FD05.pack+1e-8))
 q('How many pounds feed all 22 doves for their care periods?','22 × days ÷ 16',22*care/16,'lb')
 q('How many feed bags saved by pooling all 11 orders?','11 × bags for one pair − pooled bags',line('FD05').packs*11-season.lines.find(p=>p.id==='FD05').packs,'bags')
 break
 case 3:
 usd('Compare HS01, HS02 and HS03. What is the price gap from lowest to highest?','Highest − lowest',Math.max(...['HS01','HS02','HS03'].map(id=>cost(id,1)))-Math.min(...['HS01','HS02','HS03'].map(id=>cost(id,1))))
 q('Area of the 6 × 10 ft pen?','6 × 10',60,'ft²')
 q('Three hens average five eggs each this week. How many eggs?','3 × 5',15,'eggs')
 q('How many complete dozens?','Divide by 12 and drop the remainder',1,'dozens')
 q('How many extra eggs?','Subtract the complete dozens',3,'eggs')
 q('Bags of layer feed for all ten deliveries?','Round up (30 × days × ¼) ÷ bag size',season.lines.find(p=>p.id==='FD02').packs,'bags')
 break
 case 4:
 for(const inch of [48,24,36])q(inch+' inches in feet?',inch+' ÷ 12',inch/12,'ft')
 q('Floor area in square feet?','Length × width',8,'ft²')
 q('Volume in cubic feet?','Floor area × height',24,'ft³')
 usd('Perches plus toys?','HS14 and HS16 line totals',sum('HS14','HS16'))
 q('Four birds each eat ¾ ounce per day. Daily ounces for the cage?','4 × ¾',3,'oz')
 q('Ounces over the care period?','3 × days',3*care,'oz')
 q('Unused seed in the first bag order?','Purchased pounds − ounces ÷ 16',line('FD06').remaining,'lb')
 break
 case 5:
 for(const [i,k] of [10,14,18].entries()){
 const id='JW0'+(i+1),g=3+i
 usd('Price for five '+k+' karat bands?','5 × '+id,cost(id,5))
 q(k+' karat as a fraction out of 24. Give an equivalent fraction.','Divide both terms by a common factor',k/24,'fraction')
 q('For '+k+' karat, simplify '+k+'/24. What denominator remains?','Divide by the greatest common factor',k===18?4:12,'')
 q(k+' karat as a decimal to 3 places?',k+' ÷ 24',Math.round(k/24*1000)/1000,'decimal')
 q(k+' karat as a percentage to two places?',k+' ÷ 24 × 100',Math.round(k/24*10000)/100,'%')
 q('Grams of gold in one '+g+' g, '+k+' karat band? Use an exact fraction.','Mass × karats ÷ 24',g*k/24,'g')
 q('Grams of gold in five such bands? Use exact values.','5 × mass × karats ÷ 24',5*g*k/24,'g')
 usd('Price per gram of pure gold content for '+id+'? Use exact mass, then round to cents.','Price × 24 ÷ (mass × karats)',roundDiv(cost(id,24),g*k))
 }
 usd('Boxes and wrapping?','JW04 + JW07 lines',sum('JW04','JW07'))
 usd('Resizing and insured shipping?','JW05 + JW06 lines',sum('JW05','JW06'))
 break
 case 6:{
 q('30 × 20 ft yard area?','30 × 20',600,'ft²')
 q('Yard perimeter?','2 × (30 + 20)',100,'ft')
 q('Unused fence after the gate opening?','Roll length purchased − (perimeter − 4)',line('CN09').remaining,'ft')
 usd('Nests and shelter?','HS11 + HS13 lines',sum('HS11','HS13'))
 q('Daily feed in pounds for six geese at ½ lb each?','6 × ½',3,'lb')
 q('Estimated weekly eggs at three per goose in laying season?','6 × 3',18,'eggs')
 q('Compare seven 30 × 20 ft runs with one 70 × 60 ft model yard of equal total area. Each yard has one 4 ft gate. How many feet of fence saved? Classroom comparison only.','7 × 96 − (2 × (70 + 60) − 4)',416,'ft')
 break}
 case 7:
 q('Surface of a 30 by 20 ft pond?','30 × 20',600,'ft²')
 q('Volume at 3 ft deep?','Area × 3',1800,'ft³')
 q('Liner length with 3 ft depth and 2 ft overlap at each end?','30 + 2 × (3 + 2)',40,'ft')
 q('Liner width with the same margins?','20 + 2 × (3 + 2)',30,'ft')
 q('How many underlayment strips 10 ft wide and 50 ft long cover a 40 × 30 ft liner?','30 ÷ 10',3,'strips')
 q('Gallons per hour to circulate all water every two hours?','Volume × 7.48 ÷ 2',6732,'GPH')
 usd('Excavator and labor together?','PD13 and PD14 line totals',sum('PD13','PD14'))
 break
 case 8:
 q('Four cows each produce 2¾ gallons. Total milk?','4 × 2¾',11,'gal')
 for(const [u,f] of [['quarts',4],['pints',8],['cups',16]])q('Convert the total milk to '+u+'.','Gallons × '+f,11*f,u)
 usd('Pails and containers?','DY01 + DY02 lines',sum('DY01','DY02'))
 usd('Sanitation and cold storage?','DY05 + DY08 lines',sum('DY05','DY08'))
 break
 case 9:
 q('Three 1½-hour rehearsals. Hours per dancer?','3 × 1½',4.5,'h')
 q('Total rehearsal hours for nine dancers?','9 × 4.5',40.5,'h')
 usd('Rehearsal wages only?','40.5 × LB02',roundDiv(cost('LB02',81),2))
 usd('Show pay for 45 minutes at the two-hour minimum?','9 × 2 × LB02',cost('LB02',18))
 usd('Sound and music rights?','PF19 + PF20',sum('PF19','PF20'))
 break
 case 10:
 q('24 × 20 ft stage area?','24 × 20',480,'ft²')
 q('Extra allowance at 10%?','Area × 0.10',48,'ft²')
 q('How many square feet remain after reserving the allowance?','Purchased area − 528',line('PF01').remaining,'ft²')
 usd('Rehearsal pay for ten performers at four hours each?','40 × LB03',cost('LB03',40))
 usd('Show pay at a two-hour minimum?','20 × LB03',cost('LB03',20))
 usd('Costumes plus footwear?','PF07 + PF08 lines',sum('PF07','PF08'))
 break
 case 11:
 q('Hours across eleven pipers for one two-hour rehearsal?','11 × 2',22,'h')
 usd('Rehearsal wages alone?','22 × LB04',cost('LB04',22))
 usd('Show wages at a two-hour minimum?','22 × LB04',cost('LB04',22))
 usd('Rent eleven sets of pipes for two days?','22 × PF10',cost('PF10',22))
 usd('Buy eleven instruments?','11 × PF11',cost('PF11',11))
 if(b.PF10.price)q('First whole rental day when buying one instrument costs less?','Divide purchase by daily rental, drop the fraction and add one',Math.floor(b.PF11.price/b.PF10.price)+1,'days')
 break
 case 12:
 usd('Rehearsal wages at 2½ hours each?','30 × LB05',cost('LB05',30))
 usd('Show pay at a two-hour minimum?','24 × LB05',cost('LB05',24))
 usd('Lower cost for 12 drums, one day of rental or purchase?','Compare PF12 and PF13 × 12',Math.min(cost('PF12',12),cost('PF13',12)))
 usd('Lower price for 24 pairs of sticks, PF02 or PF03?','Compare 24 singles with two packs',Math.min(cost('PF02',24),cost('PF03',2)))
 q('One kit weighs 18.5 lb for the drum, 7.25 for the stand and 4.75 for the case. Combined weight?','18.5 + 7.25 + 4.75',30.5,'lb')
 q('Weight of twelve kits?','12 × weight per kit',366,'lb')
 q('How many trips at 400 lb of equipment per trip?','Divide total weight by 400 and round up',1,'trips')
 }
 return tasks
}
