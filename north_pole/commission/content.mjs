import {namedProducts} from './catalog.mjs'
export const commission = `Congratulations!

You have been selected as an official purchasing agent for the Department of Christmas Procurement.

Your client has made an extraordinary promise to their true love: to deliver every gift described in the song The Twelve Days of Christmas.

Unfortunately, your client has not considered the actual cost of this promise.

Birds need food. Animals need shelter. Musicians expect payment. Pear trees cannot magically support enormous bird enclosures. Swans require somewhere to swim. Dairy animals do not milk themselves.

Your assignment is to investigate the true cost of fulfilling this Christmas promise responsibly, safely, legally and mathematically.

You will use the Holly House catalog, solve mathematical problems, design solutions and prepare a financial report.

Your client is counting on you.

Christmas may never be the same again.`
export const reflections=[
'Which gift was more expensive than you originally expected?',
'Which hidden expense surprised you most?',
'Which purchasing decision saved the greatest amount of money?',
'Why is the cheapest option not always the best option?',
'How did animal welfare influence your decisions?',
'How did repeated deliveries affect the total?',
'Which mathematical skill was most useful?',
'How would you redesign the Christmas commission to reduce its cost responsibly?',
'What assumptions had the greatest influence on your final total?',
"How much money would your client's true love actually need?"
]
// name | category | frequency | units per occurrence | unit | simulated package price | pack size
const catalog=[
['Partridge in a Pear Tree','Partridges spend much of their time on the ground. Keep a sheltered pen on independent posts beside a living tree. Check local game bird permits with your teacher. Never hang housing from branches. Model loads are not engineering certification.',.125,.1,
`Permitted partridge simulation|Animals|gift|1|each|45
Living pear sapling|Trees|gift|1|each|50
Covered ground pen 6 × 4 × 3 ft|Housing|gift|1|each|99
Independent post kit|Construction|gift|1|kit|24
Mesh for walls and roof|Construction|gift|84|ft²|53|50
Frame lumber|Construction|gift|52|ft|6|8
Exterior fasteners|Construction|gift|32|each|7|50
Feeder|Equipment|gift|1|each|9
Waterer|Equipment|gift|1|each|11
Dry bedding|Supplies|care|0.25|lb|10|8`],
['Turtle Doves','Wild turtle doves may be protected. Investigate local restrictions. Use a simulated domestic ringneck pair instead. Perches at different heights and quiet nests give birds choices.',.0625,.05,
`Domestic dove simulation|Animals|gift|1|each|35
Sheltered aviary for a pair|Housing|delivery|1|each|160
Perch|Equipment|gift|1|each|4
Nesting fibre|Supplies|gift|2|oz|6|8
Water bowl|Equipment|delivery|2|each|7
Cleaning solution|Maintenance|care|0.5|oz|8|32
Foraging tray|Equipment|delivery|1|each|9`],
['French Hens','Faverolles originated in France. Daylight, age and health affect laying. Compare a week with 3, 4 and 5 eggs per hen across the flock. A secure run helps keep predators out.',.25,.125,
`Mature Faverolles hen|Animals|gift|1|each|38
Ventilated coop for three|Housing|delivery|1|each|320
Nest box|Housing|delivery|2|each|18
Secure run 6 × 5 ft|Construction|delivery|1|kit|175
Bedding|Supplies|care|0.25|lb|13|10
Waterer|Equipment|delivery|1|each|18
Feeder|Equipment|delivery|1|each|14`],
['Calling Birds','Older versions sing of “colly birds”, a name for blackbirds. Model domestic canaries in separate flight cages with room to move and safe enrichment. Compare cage sizes before price.',.03125,.025,
`Canary simulation|Animals|gift|1|each|55
Flight cage at least 36 × 24 × 24 in|Housing|gift|1|each|90
Natural perch|Equipment|gift|2|each|5
Bath tray|Equipment|gift|1|each|8
Waterer|Equipment|gift|1|each|5
Cleaning paper|Maintenance|care|1|sheet|9|50`],
['Gold Rings','Compare solid bands, not plated ones. Gold by mass is 10/24 for 10 karat, 14/24 for 14 karat, 18/24 for 18 karat and nominally pure for 24 karat. Retail prices also pay for design and craftsmanship. Record listed mass if available.',0,0,
`Solid 14 karat gold band|Jewelry|gift|1|each|229
Padded box|Supplies|gift|1|each|4
Resize one band per set|Services|delivery|1|job|32`],
['Geese A-Laying','Only females lay eggs. A flock needs shelter, nests and secure outdoor space. Compare one flock shelter with individual shelters. Subtract the gate opening before ordering whole fence rolls.',.5,.5,
`Mature female goose|Animals|gift|1|each|68
Shared shelter for 42|Housing|once|1|each|1600
Fence for one 80 × 40 ft yard less gate|Construction|once|236|ft|89|50
Gate 4 ft|Construction|once|1|each|85
Nesting area|Housing|gift|1|each|15
Bedding|Supplies|care|0.5|lb|12|10
Deep drinking tub|Equipment|delivery|2|each|29`],
['Swans A-Swimming','Simulated swans only. Real aquatic habitats need specialist welfare, water quality and legal review. Model one rectangular pond for arithmetic only. Allow 7.48 US gallons per cubic foot. Drinking water is separate.',.75,1,
`Simulated swan|Animals|gift|1|each|500
Excavate 60 × 40 × 4 ft|Construction|once|9600|ft³|180|100
Pond fill|Water|once|71808|gal|6|1000
Liner with 1 ft overlap each edge|Construction|once|3500|ft²|120|100
3000 gal per hour pump|Equipment|once|1|each|410
Matching filter|Equipment|once|1|each|270
Pump electricity 500 W continuously|Maintenance|daily|12|kWh|0.17
Flock shelter for 42|Housing|once|1|each|2300`],
['Maids A-Milking','Hire eight trained dairy workers from 7:15 to 9:45. A supervised dairy service provides cows and care off site. Milk requires clean equipment and refrigeration. Compare renting a machine each visit with buying one.',0,0,
`Dairy worker|Labor|gift|2.5|h|22
Supervised cow service|Rental|delivery|8|visit|50
Milking machine|Rental|delivery|1|kit|120
Sanitizer|Supplies|delivery|8|oz|9|32
Sealed gallon container|Supplies|delivery|24|each|2
Refrigerator|Equipment|once|1|each|380`],
['Ladies Dancing','Hire nine dancers. Rehearsal runs 1:15–2:45 pm and the show 4–5 pm. Pay a two-hour show minimum, including standby. Check music rights and allow time to change.',0,0,
`Stage booking|Labor|gift|2|h|45
Rehearsal|Labor|gift|1.5|h|32
Fitted costume|Equipment|once|9|each|70
Studio and stage|Rental|delivery|4|h|60
Music licence|Services|delivery|1|show|75`],
['Lords A-Leaping','Book ten professional performers. A sprung floor reduces impact. Cover a 30 × 24 ft space with 2 × 2 ft tiles. A qualified supervisor must approve the installation.',0,0,
`Performer including practice|Labor|gift|3|h|48
Costume|Equipment|once|10|each|64
Sprung tile 2 × 2 ft|Construction|once|180|tile|190|8
Rehearsal hall|Rental|delivery|3|h|85
Professional supervisor|Labor|delivery|3|h|58`],
['Pipers Piping','Hire eleven pipers for a one-hour show with a two-hour paid minimum plus separate practice. Compare group rates and two rentals against owning the same eleven instruments.',0,0,
`Show booking|Labor|gift|2|h|65
Practice|Labor|gift|1.25|h|40
Bagpipes|Rental|gift|1|each|75
Performance space|Rental|delivery|3|h|95`],
['Drummers Drumming','Hire twelve drummers. Protect hearing during practice and performance. Each equipment kit weighs 45 lb. A van holds five kits but its equipment limit is 200 lb. Workers travel separately.',0,0,
`Drummer show|Labor|gift|2|h|55
Rehearsal|Labor|gift|1.5|h|35
Drum rental|Rental|gift|1|each|60
Drumsticks|Equipment|gift|2|pair|11
Stand|Rental|gift|1|each|10
Hearing protection|Equipment|gift|1|pair|25
Crew shuttle|Transportation|delivery|1|trip|120`]
]
export const days=catalog.map(([title,background,feed,water,raw],i)=>{
 if(feed) raw+='\nSpecies feed|Food|care|'+feed+'|lb|23.49|20\nDrinking water|Water|care|'+water+'|gal|1|5'
 raw+='\nDelivery vehicle|Transportation|delivery|'+(i===11?3:1)+'|trip|85'
 const items=raw.split('\n').map((line,k)=>{
 const [name,category,basis,qty,unit,price,pack='1']=line.split('|')
 return {id:'d'+(i+1)+'i'+k,name,category,basis,qty,unit,price,pack}
 })
 return {n:i+1,title,background,items,focus:items.find(x=>x.category==='Food'&&i<3)||items[[0,0,0,1,0,2,2,2,2,2,2,2][i]]}
})


// Publish new layouts under a new edition. Keep this layout for saves pinned to 2026.
const primary={
 d1i0:'AN01',d1i1:'TR01',d1i7:'EQ01',d1i8:'EQ02',d1i9:'BD01',d1i10:'FD01',
 d2i0:'AN03',d2i7:'FD05',
 d3i0:'AN04',d3i4:'BD02',d3i5:'EQ04',d3i6:'EQ03',d3i7:'FD02',
 d4i0:'AN05',d4i6:'FD06',d6i0:'AN06',d6i7:'FD04',
 d7i0:'AN07',d7i8:'FD04',d8i1:'AN08'
}
const extras={
 1:[['TR03','Construction','gift','2'],['TR04','Construction','gift','2'],['TR05','Construction','gift','1'],
  ['TR06','Construction','gift','1'],['TR07','Transportation','gift','1']],
 3:[['FD07','Food','care','0.02']],
 6:[['EQ06','Equipment','delivery','2']]
}
const catalogDays=days.map(d=>{
 const items=d.items.map(item=>{
  const product=namedProducts[primary[item.id]]
  return product?{...item,name:product.name,unit:product.unit,price:product.price,pack:product.pack,product}:item
 }).concat((extras[d.n]||[]).map(([id,category,basis,qty])=>{
  const product=namedProducts[id]
  return {id:'d'+d.n+id,name:product.name,category,basis,qty,unit:product.unit,price:product.price,pack:product.pack,product}
 }))
 const focus=d.n===1?items[0]:items.find(x=>x.id===d.focus.id)
 const shop=d.n===1?namedProducts.AN02:null
 return {...d,items,focus,shop,catalog:true}
})
export const commissionDays=c=>c.catalogVersion?catalogDays:days
