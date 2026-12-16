import {esc} from './ui.mjs'

// The song, the classroom stand-in, and the first action belong together.
const verses=[
 ['Pip is a chukar. That’s a kind of partridge! He lives mostly on the ground, so his pen goes beside the pear tree.', 'Help me pick a tree and boards for Pip’s pen.'],
 ['Turtle doves are birds. No shells here! We’ll use two domestic doves, birds people raise in their care.', 'Pick bedding to line their home.'],
 ['Why French hens? Marans and Faverolles are chicken breeds from France. A hen is an adult female chicken.', 'Choose a coop, a house for our three hens.'],
 ['Calling birds sing or call. An old version says “colly birds,” meaning blackbirds. Imagine four pet canaries for our show.', 'Pick bedding for their home.'],
 ['Five gooold rings! A band is a ring. Karats tell how much of the metal is gold. A 14-karat band is 14 parts gold out of 24.', 'Choose one style for all five rings.'],
 ['“A-laying” means laying eggs. We need six adult female geese and a safe place for their nests.', 'Choose their feed. That’s what we call animal food.'],
 ['Seven swans need a place to swim. Our pretend pond uses a liner, a waterproof sheet that keeps the water in.', 'Find one sheet big enough for the bottom, sides and edges.'],
 ['The “maids” in the song milk cows. We’ll pay eight dairy workers for their time and rent the cows.', 'Choose a vehicle to carry the supplies.'],
 ['Nine dancers make a troupe, a group that performs together. We pay them to rehearse, or practice, too.', 'Pick a ride for the whole troupe.'],
 ['A lord was a nobleman. For our show, ten professional performers play the lords and leap across the stage.', 'Choose a vehicle to carry their gear.'],
 ['Pipers are musicians who play pipes. Ours play bagpipes. They’ll come back for a second show!', 'Decide whether to rent the pipes or buy them.'],
 ['Twelve drummers, one very nervous owl! We pay the musicians and budget for their drums and hearing protection.', 'Choose how to get the drums, then pick drumsticks.']
]
const jobs={
 bags:'Help me get enough soil for the pear tree.',
 pear:'Now use your bag count to price the soil.',
 item:'Help me price this item for one delivery. Use the price tag below.',
 work:'One more puzzle before we send the order. Use the clues below.',
 calendar:'The song repeats! Count this gift every time it comes back.',
 stock:'Check the shelf first. Only buy what we still need.',
 subtotal:'Group the prices on my list and add each group.',
 invoice:'Check my bill for one delivery. Include the tax.',
 season:'Now combine all deliveries. Count reusable gear only once.',
 short:'Help me finish the bill for every delivery of this gift.',
 explain:'Tell me why we need one item or how you found its cost. Then send the order!',
 final:'All twelve presents are open! Add each column to find the cost of the whole song.'
}
export function guide(m,step,custom='',heading='h1'){
 const [fact,action]=verses[m.n-1]
 const intro=step==='choose'||step==='bags'
 return `<section class="owlGuide" aria-label="Mr. Ledger’s instructions">
 <div class="owlFace" aria-hidden="true" style="background-position:${(m.n-1)%4*100/3}% ${Math.floor((m.n-1)/4)*50}%"></div>
 <div><div class="eyebrow">Mr. Ledger · Day ${m.n}</div><${heading}>${esc(m.title)}</${heading}>
 ${intro?'<p>'+fact+'</p>':''}
 <strong>${esc(custom||jobs[step]||action)}</strong></div></section>`
}
