import {submitted} from './course.mjs'
import {status} from './questions.mjs'

export function missionState(o, s, c) {
 const closed=m=>c.closed==='yes'||c['off'+m.n]==='yes'
 const pending=m=>m&&!closed(m)&&!m.coreDone&&!m.done
 const previous=o.modules[Number(s.last)-1]
 const extended=previous&&!closed(previous)&&!previous.done&&s.routeMode==='extended'&&c.optionalActivities!=='no'
 const m=extended||pending(previous)?previous:o.modules.find(pending)
 const common={done:o.course.count, total:o.modules.length}
 if(!m){
  const report=submitted(s)
  if(o.course.ready)return {...common,title:'All twelve gifts are ready',instruction:report?'Read your saved Christmas report.':'Add up what all twelve gifts cost.',action:report?'go:course':'go:audit'}
  return {...common,title:'Christmas missions',instruction:'Ask your teacher which gift you can work on.',action:'go:course'}
 }
 const title='Day '+m.n+' · '+m.title
 const base={...common,day:m.n,title,action:'lesson:'+m.n,step:1,steps:7}
 if(extended){
  const index=m.qs.findIndex(q=>status(s,q)!=='Correct')
  const action='resume:'+m.n
  if(s['stage'+m.n]==='2'&&index!==-1)return {...base,action:'resume-math:'+m.n,step:3,question:m.qs[index].id,instruction:m.qs[index].prompt}
  const stage=Number(s['stage'+m.n])||0
  const directions=['Read what Aunt Holly needs.','Review prices and package sizes.','Review your checked calculations.','Choose an offer and explain why.','Read the complete bill.','Explain your work and finish the gift.']
  return {...base,action,step:stage+1,instruction:directions[stage]||directions[0]}
 }
 const checked=m.short.filter(q=>status(s,q)==='Correct')
 const complete=[...checked.map(q=>q.id.startsWith('units')?'Deliveries counted':q.id.startsWith('order')?'Supplies worked out':'Bill added up')]
 if(s.firstLight===String(m.n)&&!complete.includes('Deliveries counted'))complete.push('Deliveries counted')
 if(!s.firstLight&&!o.course.count&&!s['pick'+m.n]&&(!s.routeMode||s.routeMode==='present'))return {...base,complete,action:'gift:'+m.n,instruction:'Open the present and count the deliveries.'}
 if(!m.qs.length||!s['pick'+m.n]||m.missingResearch)return {...base,complete,step:2,instruction:m.missingResearch?'Review the prices with your teacher.':'Choose where to buy the supplies.'}
 const work=m.short.find(q=>status(s,q)!=='Correct')
 if(!work)return {...base,complete,step:5,instruction:'Review the itemized order and enter your agent code to pay with the Christmas Card.'}
 const step=work.id.startsWith('units')?3:work.id.startsWith('order')?4:5
 return {...base,complete,step,question:work.id,instruction:work.prompt}
}

export const helpKey=mission=>[mission.action,mission.step,mission.question].join('|')

export function learningHelp(q) {
 const id=q.id
 if(id.startsWith('units')||id==='songCount')return ['Count whole gifts. A bird with its tree is one gift.', 'Mark the first and last delivery. Count the delivery days, then multiply by the gifts per day.', 'Two gifts each day for three days gives 2 × 3 = 6 gifts.']
 if(id.startsWith('bill')||id==='songCost')return ['Use the cost after fees on each line. Include each line once.', 'Add a small group of costs at a time. Line up the decimal points, then add the group totals.', '$4.50 + $2.25 + $1.00 makes a bill of $7.75.']
 if(/how many packages|how many trips|complete kits/i.test(q.prompt))return ['A partial package or vehicle still takes one whole package or trip.', 'Divide the amount needed by how much one package or vehicle holds, then round up if anything is left.', 'A van holds 4 crates. Moving 10 crates takes 3 trips.']
 if(/tax|discount|coupon|saving/i.test(q.prompt))return ['Find the amount the percent applies to before doing the multiplication.', 'Turn the percentage into a decimal and multiply by the amount. Round the money to cents.', '10% of $30 is 0.10 × $30 = $3.']
 if(/gallon|volume/i.test(q.prompt))return ['Start with the space inside the shape in cubic units.', 'Multiply length × width × depth, then convert to the requested unit.', 'A 3 ft × 2 ft × 1 ft box holds 6 cubic feet.']
 return ['Check the units next to the answer box and the amount shown for one package or hour.', 'Decide how many packages, hours or groups you need. Multiply that number by the amount for one group.', 'Four $3 packs cost $12 before any extra fees.']
}

export function studentReview(o,s,c) {
 const current=missionState(o,s,c)
 const items=[...new Map(o.modules.flatMap(m=>[...m.short,...m.qs]).concat(o.course.checks).map(q=>[q.id,q])).values()]
 const missed=items.filter(q=>s[q.id+'first']==='no'||status(s,q)==='Try again')
 const repeated=items.filter(q=>Number(s[q.id+'tries'])>1&&status(s,q)!=='Correct')
 return {current, askedForHelp:s.needsHelp===helpKey(current), missed, repeated}
}
