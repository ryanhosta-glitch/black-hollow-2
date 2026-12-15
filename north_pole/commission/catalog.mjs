export const catalogEdition='2026-12-15'
export const priceTypes={
 retail:'Verified retail price',
 benchmark:'Published market benchmark',
 classroom:'Simulated classroom quotation',
 reference:'Unverified reference price'
}
const pnc='https://pnc.mediaroom.com/2026-12-01-PNCs-2026-Christmas-Price-Index-Holiday-Inflation-Cools%2C-but-the-Band-Gets-a-Raise'
const tsc='https://www.tractorsupply.com/tsc/'
const local='Tractor Supply Co.'
const poultry=tsc+'catalog/poultry-feed?beginIndex=-50'
const waterers=tsc+'catalog/poultry-waterers'
const feeders=tsc+'catalog/poultry-feeders'
const home='https://www.homedepot.com/'
const classroom='Holly House classroom'
const market='PNC Christmas Price Index'
const products=[
 ['AN01','Mature chukar partridge','11.12','1','each','Mature, December 2026, 1–99 birds','Kellenberger Game Farm','https://kellenbergergamefarm.com/price-list/','retail'],
 ['AN02','Mature chukar, alternative supplier','10.50','1','each','Mature, 1–99 birds','BRM Gamebirds','https://www.brmgamebirds.com/chukar-partridge/','retail'],
 ['AN03','Turtle dove or approved domestic alternative','375','1','each','Traditional index value divided by 2',market,pnc,'benchmark'],
 ['AN04','French breed laying hen','120','1','each','Traditional index value divided by 3',market,pnc,'benchmark'],
 ['AN05','Domestic calling bird','149.99','1','each','Traditional index value divided by 4',market,pnc,'benchmark'],
 ['AN06','Mature female goose','155','1','each','Traditional index value divided by 6',market,pnc,'benchmark'],
 ['AN07','Swan, classroom model','1912.50','1','each','Traditional index value divided by 7. Use for the simulation only.',market,pnc,'benchmark'],
 ['AN08','Dairy cow rental with professional handling','175','1','day','One cow-day; classroom model includes handling',classroom,'','classroom'],
 ['TR01','Living pear tree','129.95','1','each','5–6 ft','Fast Growing Trees','https://www.fast-growing-trees.com/','reference'],
 ['TR02','Larger living pear tree','249.95','1','each','7–8 ft','Stark Bro’s','https://www.starkbros.com/','reference'],
 ['TR03','Planting soil','8.98','2','ft³','2 cubic feet per bag','The Home Depot',home,'reference'],
 ['TR04','Organic mulch','4.98','2','ft³','2 cubic feet per bag','The Home Depot',home,'reference'],
 ['TR05','Tree stake','7.98','1','each','One stake','The Home Depot',home,'reference'],
 ['TR06','Tree tie','3.98','1','each','One tree tie','The Home Depot',home,'reference'],
 ['TR07','Tree delivery','49.95','1','each','One tree delivered','Fast Growing Trees','https://www.fast-growing-trees.com/','reference'],
 ['FD01','Purina game bird maintenance feed','28.99','50','lb','50 lb bag',local,tsc+'product/purina-game-bird-maintenance-50-lb','retail'],
 ['FD02','Producer’s Pride layer chicken feed','17.69','50','lb','50 lb bag, Grassland, TN store quote',local,tsc+'product/producers-pride-16-layer-pellets-poultry-feed-50-lb-2340147','retail'],
 ['FD03','Nutrena NatureWise all-flock feed','24.99','40','lb','40 lb bag',local,poultry,'retail'],
 ['FD04','DuMOR pelleted duck feed','25.99','50','lb','50 lb bag; classroom waterfowl reference',local,tsc+'catalog/poultry-feed-treats?beginIndex=96&isRfk=N','retail'],
 ['FD05','Dove seed mixture','24.99','20','lb','20 lb bag',classroom,'','classroom'],
 ['FD06','Domestic songbird seed','19.99','10','lb','10 lb bag',classroom,'','classroom'],
 ['FD07','Oyster shell supplement','8.99','5','lb','5 lb bag',classroom,'','classroom'],
 ['BD01','Fine premium pine shavings','7.79','5.5','ft³','5.5 cubic feet per bag',local,tsc+'product/tractor-supply-co-fine-premium-pine-shavings-covers-55-cu-ft-1011129','retail'],
 ['BD02','Extra fine pine shavings','7.79','3','ft³','3 cubic feet per bag',local,tsc+'brand/pets/shavings','retail'],
 ['BD03','Straw bedding','12.99','1','bale','One bale',classroom,'','classroom'],
 ['EQ01','Small bird feeder','3.99','1','each','1 quart, ImPECKables dual-use jar',local,feeders,'retail'],
 ['EQ02','Small bird waterer','3.99','1','each','1 quart, ImPECKables dual-use jar',local,waterers,'retail'],
 ['EQ03','Farm-Tuff poultry feeder','16.99','1','each','8 lb capacity',local,feeders,'retail'],
 ['EQ04','Farm-Tuff poultry drinker','16.99','1','each','1 gallon capacity',local,tsc+'product/farm-tuff-chicken-drinker-with-adjustable-legs-1935699','retail'],
 ['EQ05','Farm-Tuff large poultry waterer','40.99','1','each','5 gallons; observed sale price',local,waterers+'?beginIndex=-48','retail'],
 ['EQ06','Flock Party duck drinker','13.49','1','each','5 quarts',local,waterers,'retail']
]
export const namedProducts=Object.fromEntries(products.map(([id,name,price,pack,unit,dimensions,vendor,url,pricing])=>[id,{
 id,name,price,pack,unit,dimensions,vendor,url,pricing,date:catalogEdition
}]))
export const productPriceKey=id=>'product_'+id+'_price'

export function classroomProduct(id,name,price,pack,unit,dimensions=''){
 return {id,name,price,pack,unit,dimensions,vendor:classroom,url:'',pricing:'classroom',date:catalogEdition}
}
export function pricedProduct(product,c){
 const override=c[productPriceKey(product.id)]
 if(!override)return product
 return {...product,price:override,pricing:'classroom',vendor:classroom,url:'',
  dimensions:[product.dimensions,'Teacher-set price for catalog '+c.catalogVersion].filter(Boolean).join(' · '),
  date:c.catalogDate||catalogEdition}
}
