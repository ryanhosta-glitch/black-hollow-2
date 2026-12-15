// Each square is one workstation or a walkable tile. The gate stays clear.
export const gate=38
export const furniture=[
 ['desk','Open assignment',1],['books','Research quotes',4],['abacus','Solve maths',6],
 ['fire','Warm up',0],['tea','Make cocoa',14],['sofa','Read a story',24],
 ['tree','Trim the tree',31],['piano','Play a carol',16],['basket','Care for Pip',32],
 ['lamp','Light the lantern',27,1],['gift','Wrap a present',26,3],['snowman','Build a snowman',39,6]
]
export const tiles=Array.from({length:48},(_,i)=>i)
export const near=(a,b)=>Math.abs(a%8-b%8)+Math.abs((a>>3)-(b>>3))===1
export function route(start,target,occupied){
 const paths=[[start]],seen=new Set([start])
 for(const path of paths){
  const here=path.at(-1)
  if(occupied.has(target)?near(here,target):here===target)return path.slice(1)
  for(const next of tiles){
   if(!seen.has(next)&&near(here,next)&&!occupied.has(next)){
    paths.push([...path,next]);seen.add(next)
   }
  }
 }
 return null
}
export function valid(layout){
 const cells=Object.values(layout),blocked=new Set(cells)
 if(cells.length!==blocked.size||blocked.has(gate)||cells.some(x=>!tiles.includes(x)))return false
 return tiles.every(i=>route(gate,i,blocked)!==null)
}
export function arrange(s,complete){
 const items=furniture.filter(([, , ,required=0])=>complete>=required)
 const layout=Object.fromEntries(items.map(([key,,at])=>[key,Number(s['place_'+key]??at)]))
 if(valid(layout))return layout
 // Keep moves when a newly unlocked object finds its normal spot taken.
 const safe={}
 for(const [key,,at] of items){
  const cell=[layout[key],at,...tiles].find(i=>valid({...safe,[key]:i}))
  safe[key]=cell
 }
 return safe
}
export function clock(s){
 const ticks=Number(s.lifeTime)
 const t=Number.isSafeInteger(ticks)&&ticks>=0&&ticks<1000000?ticks:0
 const hour=8+Math.floor(t%24/2)
 return {t,hour,label:'Shift '+(1+Math.floor(t/24))+' · '+(hour%12||12)+(t%2?':30':':00')+(hour>=12?' pm':' am')}
}
export function routine(s,key){
 const {t}=clock(s)
 s.lifeTime=String(t+1)
 const shift=Math.floor(t/24)
 const first=s['chore_'+key]!==String(shift)
 s['chore_'+key]=String(shift)
 if(first)s.stars=String(Math.min(1000000,(Number(s.stars)||0)+1))
 return first
}

// Wishes use simulation time only. Completing one changes the next suggestion.
export function wishes(s){
 const shift=Math.floor(clock(s).t/24)
 const goals=[['tea','sofa','fire'][shift%3],'basket',['tree','piano'][shift%2]]
 return goals.filter(k=>s['chore_'+k]!==String(shift))
}
