import {tileGrid} from './tile-grid.mjs'

export const roomGrid=tileGrid(9,9)
export const roomDoor=roomGrid.at(4,8)
const counter=roomGrid.at(4,2)
const exhibitTile=roomGrid.at(1,4)

const gifts=[
 ['Pear Tree Potting House','Mara, the gardener','A tree, a warm pen and enough feed for every delivery. I can show you what we stock.','Pear nursery','Pear trees need room for their roots. The potting bench holds the soil, stakes and ties used in this order.','orchard',0x416f63],
 ['Dovecote Loft','Milo, the dove keeper','Welcome to the loft. Ask me about the perches, water bowls and seed.','Aviary perches','Try counting the different perches. Birds can rest at different heights.','doves',0x688194],
 ['Henhouse Packing Room','Nell, the hen keeper','See the nesting boxes and feed tubs, then check the prices for the French hens.','Egg sorting bench','The egg basket shows the size of one tray. The feed sacks are sold by weight.','hens',0xa65751],
 ['Songbird Pavilion','Robin, the bird keeper','Take a look at a sample cage, then compare the perches and feed we can order.','Flight cage','The cage model helps you picture the length, width and height of the space.','songbirds',0x765c8c],
 ['The Goldsmith’s Shop','Eliza, the goldsmith','Look closely at the sample rings. At my counter you can compare the gold and the price.','Ring display and scale','The small stamps show how much of the ring is gold. The balance compares weight.','gold',0x57385e],
 ['Goose Meadow Tack Room','Will, the groundskeeper','Bring me your meadow plan. We sell fencing in whole rolls.','Fence and gate model','The gate takes up part of one side of the fence. The rolls on the shelf show how fencing is sold.','geese',0x786d47],
 ['Swan Conservatory','Clara, the conservatory keeper','The model pond shows the shape we need to fill. I keep the water and liner prices here.','Pond model','Length, width and depth tell you how much water the pond can hold.','pond',0x4b7868,'conservatory'],
 ['Holly Dairy','Elsie, the dairy manager','Compare equipment and paid time before deciding what the dairy should rent or buy.','Milk station','Cans are measured by capacity. The hire schedule keeps paid time separate from equipment.','dairy',0x50758a],
 ['Christmas Dance Hall','Rose, the dance director','Welcome, from the stage! I can show you the costume prices and how we pay for rehearsal and show time.','Dance floor','The cards by the dance floor distinguish rehearsal hours from paid show hours.','dance',0x8b414e,'hall'],
 ['Spring-Floor Theatre','Arthur, the stage carpenter','Here’s our floor sample. At the counter we can work out what the stage and performers will cost.','Sprung stage sample','Look for the square tiles. Count how many cover the full stage before ordering packs.','theatre',0x533764,'hall'],
 ['Pipers’ Music Room','Mae, the bandleader','Try the rehearsal room, then compare renting and buying the pipe sets at my desk.','Bagpipe bench','The rental is by the instrument and visit. The purchase price covers a whole set.','pipers',0x415c63],
 ['Drummers’ Dispatch House','Hugh, the dispatch clerk','The drums are packed for practice. Use the loading bay to picture how many trips the order needs.','Loading bay','A van can run out of room or reach its weight limit. Both limits matter.','drums',0x65583e]
]
const civic={
 hall:['Grand Christmas Entrance Hall','Aunt Holly','Welcome in. I can help you find your next present.','Christmas tree','The white marble and chandelier came from BlackHollow’s grand hall. The garlands are for Christmas.','lobby',0x7e414d,'hall'],
 records:['Hidden Records Room','Pip, the night clerk','The old route maps are safe here. Rose is looking for the festival programme.','Sealed document drawer','The night courier left a note about the extra delivery. Look for the story in the North Pole Gazette.','records',0x364f53],
 quarters:['Agent Quarters','Aunt Holly','The desk, cupboard and window are yours. The equipment you earn goes here.','Agent’s desk','This is where your department keeps notes between deliveries. Use the locker to see what you own.','quarters',0x654659],
 shop:['Holly House Supply Shop','Mr. Ledger','I keep every gift on its own page. Tell me which day you’re buying, and I’ll open that page for you.','Wrapping station','Look at the wrapping rollers. They turn paper into a sleeve for each parcel. Check your gift order to send your supplies.','shop',0x5e6d4e],
 bank:['Holly House Bank','Ada, the cashier','I can show you your play-money account and the balance for your gift orders.','Bank vault','The bank records gift expenses in play money. Loans and events are optional.','bank',0x365a61]
}

export function interiorPlan(id){
 const n=Number(id)
 const data=civic[id]||(Number.isInteger(n)&&String(n)===String(id)?gifts[n-1]:undefined)
 if(!Array.isArray(data))return null
 const [title,keeper,dialogue,display,detail,theme,color,architecture]=data
 const blocked=new Set([counter,exhibitTile,roomGrid.at(4,1),roomGrid.at(3,2),roomGrid.at(5,2),roomGrid.at(7,3),roomGrid.at(7,4)])
 return {id:String(id),day:n||null,title,keeper,dialogue,display,detail,theme,color,architecture,counter,exhibitTile,blocked}
}
