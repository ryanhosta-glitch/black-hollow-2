import {mkdir,writeFile} from 'node:fs/promises'
import {glb,MAT} from '../casa_admin/forge_glb.mjs'
import {planGinger} from '../north_pole/ginger_forge.mjs'

const target=new URL('../north_pole/commission/assets/gingerlight/',import.meta.url)
const plans=[
 ['hall','peppermint',17,12,13,'gable',8],
 ['shop','sugarplum',13,10,9,'mansard',5],
 ['conservatory','winter',17,9,9,'hip',5],
 ['cottage','winter',12,10,8,'gable',7]
]
await mkdir(target,{recursive:true})
for(const [name,style,width,depth,height,roofType,roofRise] of plans){
 const openings=[
  {id:'door',wall:'bottom',type:'door',pos:.5,width:3,height:5},
  ...[.19,.81].map((pos,i)=>({id:'window'+i,wall:'bottom',type:'window',pos,width:name==='conservatory'?3.4:2.1,height:3})),
  {id:'side',wall:'right',type:'window',pos:.5,width:name==='conservatory'?4:2.6,height:3}
 ]
 const source={name,gameEntry:{roomId:'entry',openingId:'door'},floors:[{rooms:[{
  id:'entry',x:-width/2,y:-depth/2,l:width,w:depth,h:height,roofType,roofRise,openings
 }]}]}
 const {parts,paletteOverrides}=planGinger(source,{style,density:.6})
 // Keep the gingerbread walls, roof and doorway trim at village scale.
 const geometry=parts.filter(part=>{
  if(part.mat===MAT.roof||part.mat===MAT.siding||part.mat===MAT.wood||part.mat===MAT.glass)return true
  if(part.triangles)return part.mat===MAT.trim&&part.triangles.length<=36&&part.triangles.every(t=>t.every(p=>p[1]>.14&&p[2]>=depth*.1))
  return part.c[1]>.1
 })
 const model=glb(geometry,{paletteOverrides})
 await writeFile(new URL(name+'.glb',target),model)
 console.log(name,model.byteLength)
}
