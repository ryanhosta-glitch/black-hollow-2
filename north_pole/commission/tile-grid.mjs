// Tile IDs are row-major. An occupied destination routes to an adjacent entrance.
export function tileGrid(width,height){
 const tiles=Array.from({length:width*height},(_,i)=>i)
 const x=i=>i%width
 const z=i=>Math.floor(i/width)
 const at=(column,row)=>column>=0&&column<width&&row>=0&&row<height?row*width+column:null
 const neighbors=i=>[at(x(i),z(i)-1),at(x(i)+1,z(i)),at(x(i),z(i)+1),at(x(i)-1,z(i))].filter(j=>j!==null)
 const near=(a,b)=>Math.abs(x(a)-x(b))+Math.abs(z(a)-z(b))===1
 function route(start,target,blocked){
  if(!tiles.includes(start)||!tiles.includes(target)||blocked.has(start))return null
  const previous=new Map([[start,null]]),pending=[start]
  for(let cursor=0;cursor<pending.length;cursor++){
   const here=pending[cursor]
   if(here===target||blocked.has(target)&&near(here,target)){
    const path=[]
    for(let p=here;p!==start;p=previous.get(p))path.push(p)
    return path.reverse()
   }
   for(const next of neighbors(here)){
    if(blocked.has(next)||previous.has(next))continue
    previous.set(next,here);pending.push(next)
   }
  }
  return null
 }
 return {tiles,x,z,at,near,route}
}
