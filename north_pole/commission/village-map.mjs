import {tileGrid} from './tile-grid.mjs'
import {constructionStage,fitForPlot,projects} from './progression.mjs'

export const villageWidth=23
export const villageHeight=21
export const villageGrid=tileGrid(villageWidth,villageHeight)
export const villageGate=villageGrid.at(11,18)
const plot=(id,x,z,label,action,stage=7,shift=0)=>({
 id,x,z,label,action,stage,shift,entry:villageGrid.at(x,z+2)
})
export function villagePlan(o,s){
 const next=o.course.next?.n
 const projectsOnMap=o.modules.map((m,i)=>plot('plot'+m.n,4+5*(i%4),[4,9,13][Math.floor(i/4)],
  projects[i][0],'inside:'+m.n,constructionStage(m,s),fitForPlot(s,m.n)))
 const locations=[
  plot('house',4,17,'Grand Christmas Entrance Hall','inside:hall'),
  plot('shop',9,17,'Supply Shop','inside:shop'),
  plot('bank',14,17,'Holly House Bank','inside:bank'),
  plot('lantern',19,17,'Lantern Square',next?'gift:'+next:'go:collection'),
  ...projectsOnMap
 ]
 const blocked=new Set()
 for(const p of locations)for(let z=p.z-1;z<=p.z+1;z++)for(let x=p.x-1;x<=p.x+1;x++)blocked.add(villageGrid.at(x,z))
 const treeTiles=[[1,2],[21,2],[1,7],[21,7],[1,11],[21,12],[1,16],[21,17],[2,19],[20,19]]
 for(const [x,z] of treeTiles)blocked.add(villageGrid.at(x,z))
 return {locations,blocked,treeTiles}
}
export function spawnTile(value,blocked){
 const tile=Number(value)
 return villageGrid.tiles.includes(tile)&&!blocked.has(tile)&&value!==undefined&&value!==''?tile:villageGate
}
export function beside(tile,location){
 const distance=Math.abs(villageGrid.x(tile)-villageGrid.x(location.entry))+Math.abs(villageGrid.z(tile)-villageGrid.z(location.entry))
 return distance<=1
}
