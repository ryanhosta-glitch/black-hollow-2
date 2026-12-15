import {status} from './questions.mjs'
import {button,field,join} from './ui.mjs'

const challenges=[
 ['coupon','Goldsmith’s coupon','A $230 band is 15% off. How many dollars does the coupon save?',34.5,'USD','Multiply 230 by 15/100.','Coupon recorded in the supplier notebook.'],
 ['materials','Fence merchants','A 236 ft fence can use 50 ft rolls at $89 or 100 ft rolls at $147. Find the cost of the cheaper order.',441,'USD','Round up separately for each roll size, then multiply.','The cheapest materials plan is ready for the meadow.'],
 ['transport','A better van route','Carry 12 kits at 45 lb each. A small van holds 200 lb. The large van holds 270 lb and has six spaces. How many trips will the large van need?',2,'trip','Check the weight and the number of spaces, then divide the kits into loads.','A two-trip route is marked in the dispatch book.'],
 ['inventory','Use what’s on the shelf','There are 16 lb of feed in the store. The delivery needs 42 lb and bags hold 20 lb. How many bags must you buy?',2,'','Subtract the feed on hand first. Round the bag count up.','The existing feed is reserved on the practice shelf.'],
 ['rent','Own it or rent it?','Rent each of 11 pipes for $75 per visit for two visits, or buy the set for $1,350. How many dollars does the cheaper plan save?',300,'USD','Work out both total costs, then subtract.','The purchasing recommendation is ready for the bandstand.'],
 ['water','Conserve water','A 300-gallon supply loses 10% each day it runs. A repair cuts that one-day loss in half. How many gallons does the repair save on that day?',15,'gal','Find 10% of 300, then take half.','A conservation plan is posted at the pump.'],
 ['audit','Check the merchant’s arithmetic','A $180 order gets 12.5% off, then 6% tax on the discounted amount. What is the final charge?',166.95,'USD','Apply the discount before calculating tax.','The advanced invoice has the inspector’s seal.']
]
export function challengeFor(id){
 const item=challenges.find(([key])=>key===id)
 if(!item)return null
 const [key,title,prompt,expected,unit,hint,result]=item
 return {id:'quest_'+key,title,prompt,expected,unit,hint,result,signature:JSON.stringify(item)}
}
export const masteredQuests=s=>challenges.map(([id])=>challengeFor(id)).filter(q=>status(s,q)==='Correct')
export function sidequests(s,active){
 const q=challengeFor(active)
 return `<h1>The curiosity cabinet</h1><p>Aunt Holly keeps her what-if problems here. Test a plan for practice, then choose real orders in the investigations.</p>
 ${q?`<article class="math-work-order"><h2>${q.title}</h2><p>${q.prompt}</p><div class="actions">
 ${field(s,q.id,q.unit==='USD'?'Amount in dollars':'Your answer',null,'inputmode="decimal"')}${button('questCheck:'+active,'Test this plan')}</div>
 <p role="status">${status(s,q)==='Correct'?'✓ '+q.result:status(s,q)==='Try again'?q.hint:''}</p></article>`:''}
 <div class="actions">${join(challenges,([id,title])=>button('quest:'+id,(status(s,challengeFor(id))==='Correct'?'✓ ':'')+title))}</div>
 ${button('go:collection','Back to my estate')}`
}
