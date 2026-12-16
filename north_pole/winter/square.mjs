// Batch the winter village by shape so repeated roofs, windows and trees share draw calls.
import * as T from '../../node_modules/three/build/three.module.js'
const x=i=>i%11-5,z=i=>Math.floor(i/11)-5
const snow=0xfffaff,pine=0x136455,gold=0xffbd40,wood=0x864535,berry=0xb62342,ink=0x293651
export function square(canvas,sites,goal,a,s){
 const renderer=new T.WebGLRenderer({canvas,antialias:false})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-6.55,6.55,5.55,-5.55,.1,90)
 camera.position.set(2,21,14);camera.lookAt(0,0,0);camera.updateMatrixWorld()
 const light=new T.DirectionalLight(0xffefd1,2.1)
 light.position.set(-5,9,4)
 const sky=new T.HemisphereLight(0xfffaff,0xc3c8fc,1.65)
 scene.add(light,sky)
 const shapes=[new T.BoxGeometry(),new T.ConeGeometry(.5,1,7),new T.SphereGeometry(.5,9,6),new T.CylinderGeometry(.5,.5,1,12),new T.TorusGeometry(.35,.07,6,16)]
 const mat=new T.MeshLambertMaterial(),lit=new T.MeshBasicMaterial()
 const layer=parent=>{const g=new T.Group();parent.add(g);return g}
 const fixed=layer(scene),market=layer(scene),trail=layer(scene),pads=layer(scene)
 function part(g,color,u,y,v,w,h,d,type=0,bright=false){
  const m=new T.Mesh(shapes[type],bright?lit:mat)
  m.userData.color=color;m.position.set(u,y,v);m.scale.set(w,h,d);g.add(m);return m
 }
 function batch(g){
  g.updateMatrixWorld(true)
  const groups=new Map(),inverse=g.matrixWorld.clone().invert()
  g.traverse(m=>{
   if(!m.isMesh)return
   const k=shapes.indexOf(m.geometry)*2+(m.material===lit?1:0)
   if(!groups.has(k))groups.set(k,[])
   groups.get(k).push(m)
  })
  g.clear()
  for(const [key,meshes] of groups){
   const set=new T.InstancedMesh(shapes[key>>1],key%2?lit:mat,meshes.length)
   meshes.forEach((m,i)=>{set.setMatrixAt(i,inverse.clone().multiply(m.matrixWorld));set.setColorAt(i,new T.Color(m.userData.color))})
   g.add(set)
  }
 }
 function reset(g){g.traverse(m=>{if(m.isInstancedMesh)m.dispose()});g.clear()}
 function fir(g,u,v,h){
  part(g,wood,u,.18,v,.11,.36,.11)
  for(let j=0;j<3;j++){
   const w=(.75-.15*j)*h,y=(.43+j*.23)*h
   part(g,pine,u,y,v,w,.57*h,w,1)
   part(g,snow,u,y+.09*h,v,w*.89,.49*h,w*.89,1)
  }
 }
 part(fixed,0x7597bd,0,-.28,0,12.6,.4,12.6)
 part(fixed,0xdceaff,0,-.1,0,12.5,.18,12.5)
 for(let i=0;i<121;i++){
  const u=x(i),v=z(i)
  if(u%2&&v%2){
   part(fixed,0xf0f8ff,u,0,v,1.14,.02,1.14)
   // Snowbanks and winter shrubs edge each lot without blocking the paths.
   for(const side of [-1,1]){
    part(fixed,pine,u+side*.44,.09,v-.43,.31,.23,.31,2)
    part(fixed,snow,u+side*.44,.17,v-.43,.29,.15,.29,2)
    part(fixed,berry,u+side*.39,.18,v-.32,.08,.08,.08,2)
   }
  }else{
   const stone=[0x94a2bd,0xb0b7ce,0x9eaac2,0xb3bcd0]
   for(let j=0;j<4;j++)part(fixed,stone[(i*7+j*3)%4],u+(j%2-.5)*.5,0,v+(Math.floor(j/2)-.5)*.5,.482,.014,.48)
   if(!(u%2||v%2))part(fixed,0xd8b272,u,.011,v,.21,.012,.21).rotation.y=.785
  }
 }
 for(const u of [-5.55,5.55]){
  for(let v=-4;v<=5;v+=2){
   part(fixed,ink,u,.56,v,.08,1.12,.08)
   part(fixed,gold,u,1.2,v,.29,.38,.29,0,true)
   part(fixed,pine,u,1.47,v,.47,.25,.47,1)
   part(fixed,berry,u,.85,v,.41,.14,.13)
  }
 }
 for(let i=-6;i<=6;i++){
  fir(fixed,i,-5.9,1+(i+6)%3*.22)
  if(i%2)for(const side of [-6,6])fir(fixed,side,i,.88)
 }
 for(let j=-5;j<=5;j++){
  if(Math.abs(j)<2)continue
  part(fixed,wood,j,.15,5.78,1,.09,.1)
  part(fixed,pine,j,.37,5.78,1,.14,.15)
  part(fixed,wood,j,.26,5.78,.12,.52,.12)
  for(let k=0;k<4;k++)part(fixed,[gold,berry,0x6dffbb][k%3],j-.38+k*.25,.43,5.85,.091,.091,.09,2,true)
 }
 sites.forEach((tile,i)=>{
  const u=x(tile),v=z(tile),c=[berry,pine,0x46508b,0x97345e,0x17808d][i%5],h=i===0?1:.63
  part(fixed,c,u,h/2,v,.94,h,.82)
  part(fixed,wood,u,.27,v+.43,.29,.53,.055)
  for(const side of [-1,1]){
   part(fixed,0xffda75,u+.31*side,.38,v+.43,.17,.27,.055,0,true)
   part(fixed,wood,u+.31*side,.38,v+.47,.02,.27,.02)
   for(const [off,col] of [[0,ink],[.055,snow]])part(fixed,col,u+side*.25,h+.17+off,v,.69,.09,1.02).rotation.z=-side*.63
  }
  part(fixed,wood,u+.28,h+.31,v-.24,.15,.59,.16)
  for(let j=0;j<7;j++)part(fixed,[gold,berry,0x58facc][j%3],u+(j-3)*.15,h-.02,v+.48,.077,.077,.077,2,true)
 })
 batch(fixed)
 const actor=(color,scale=1)=>{
  const g=layer(scene)
  part(g,ink,0,.1,0,.22,.2,.16)
  part(g,color,0,.32,0,.33,.32,.25)
  part(g,0xffc790,0,.62,0,.32,.32,.3)
  part(g,ink,0,.61,.156,.16,.04,.02)
  part(g,color,0,.81,0,.37,.16,.35)
  part(g,snow,0,.94,0,.12,.12,.12,2)
  part(g,gold,0,.475,0,.4,.08,.33)
  g.scale.setScalar(scale);batch(g);return g
 }
 const agent=actor([berry,pine,0x254bab,0xae397e][Number(s.coat)||0]||berry)
 const owl=layer(scene)
 part(owl,wood,0,0,0,.31,.39,.28,2)
 for(const side of [-1,1])part(owl,gold,side*.075,.06,.12,.12,.12,.08,2)
 part(owl,ink,0,.24,0,.26,.17,.24,3);batch(owl)
 const weather=a.next||a.history.at(-1)
 const visitors=Array.from({length:Math.min(8,1+Math.floor((a.history.at(-1)?.guests||0)/80))},(_,i)=>actor([pine,ink,berry][i%3],.64))
 const flakes=new T.BufferGeometry(),points=new Float32Array(3*(weather.icon==='❄'?340:weather.icon==='☂'?170:0))
 for(let i=0;i<points.length;i++)points[i]=(Math.random()-.5)*13
 flakes.setAttribute('position',new T.BufferAttribute(points,3))
 const dust=new T.Points(flakes,new T.PointsMaterial({color:weather.icon==='☂'?0x74afff:snow,size:.055}))
 scene.add(dust)
 let moving=[],show=-1,until=0,time=0,width=0,low=false,slow=0,last=0,previous=''
 function build(objects){
  reset(market);reset(pads);moving=[]
  for(const {tile,r,i} of objects){
   const u=x(tile),v=z(tile),g=layer(market)
   g.position.set(u,.02,v);g.rotation.y=r*Math.PI/2
   part(g,i===6?0x409fd5:i>=7&&i<=11?wood:0x91c897,0,.05,0,.91,.1,.91,i===6?3:0)
   part(g,gold,0,.12,.4,.29,.06,.1)
   if(i===0||i===12)fir(g,-.18,0,.87)
   if([1,2,3,5].includes(i)){
    part(g,berry,0,.33,-.23,.75,.44,.35)
    part(g,snow,0,.62,-.23,.81,.18,.46)
    part(g,ink,0,.32,-.04,.23,.34,.05)
   }
   if(i===2)for(let j=0;j<3;j++)part(g,snow,-.29+j*.09,.18,.31,.088,.14,.09,2)
   if(i===0)for(let j=0;j<4;j++)part(g,gold,-.37+j*.13,.53+.07*(j%2),.19,.12,.16,.12,2)
   if(s.market?.[i]==='B'){
    for(const side of [-1,1])part(g,wood,.4*side,.52,-.35,.05,.94,.05)
    part(g,berry,0,1,-.23,1,.11,.45)
    for(let j=0;j<6;j++)part(g,gold,-.4+.16*j,.94,0,.07,.07,.07,2,true)
   }
   if(i===4)part(g,gold,0,.54,0,1,1,1,4,true)
   if(i===13){part(g,ink,0,.55,0,.09,1,.09);part(g,gold,0,1,0,.4,.4,.4,2,true)}
   if(i===14){part(g,snow,0,.4,0,.6,.6,.6,2);part(g,snow,0,.82,0,.4,.4,.4,2);part(g,ink,0,1,0,.42,.22,.42,3)}
   if(i===15){part(g,wood,0,.33,0,.78,.15,.35);part(g,wood,0,.5,-.18,.78,.35,.08)}
   if(i>=12||i===4)continue
   let puppet
   if(i<7){
    puppet=layer(scene)
    const color=[wood,snow,berry,gold,0,snow,snow][i]
    part(puppet,color,0,.24,0,.38,.3,.32,2)
    part(puppet,color,.13,.41,0,.23,.24,.25,2)
    part(puppet,ink,.16,.43,.11,.05,.05,.05,2)
    part(puppet,gold,.27,.38,0,.15,.06,.09)
    batch(puppet)
   }else{
    puppet=actor([berry,pine,ink][i%3],.76)
    if(i===11){part(g,berry,0,.36,.24,.48,.26,.48,3);part(g,snow,0,.51,.24,.5,.04,.5,3)}
    if(i===10)part(g,gold,.23,.61,.15,.07,.62,.08).rotation.z=-.4
    if(i===7)part(g,snow,-.28,.29,.21,.27,.36,.27,3)
   }
   market.add(puppet);moving.push({puppet,u,v,i,r})
  }
  batch(fixedMarker(objects))
  function fixedMarker(objects){
   const decor=layer(market)
   for(const g of [...market.children])if(g!==decor&&!moving.some(item=>item.puppet===g))decor.add(g)
   for(let tile=0;tile<121;tile+=2){
    if(x(tile)%2&&z(tile)%2&&!sites.includes(tile)&&!objects.some(o=>o.tile===tile)&&tile>=22)
     part(pads,0x008968,x(tile),.03,z(tile),.74,.04,.74,0,true)
   }
   batch(pads)
   return decor
  }
  previous=''
 }
 function mark(path){
  reset(trail)
  for(const tile of path)part(trail,gold,x(tile),.04,z(tile),.28,.04,.28,3,true)
  batch(trail);previous=''
 }
 const ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0)
 function pick(e){
  const b=canvas.getBoundingClientRect()
  ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera)
  const p=ray.ray.intersectPlane(ground,new T.Vector3())
  if(p&&Math.max(Math.abs(p.x),Math.abs(p.z))<5.5)return Math.round(p.z+5)*11+Math.round(p.x+5)
 }
 function zoom(tile){
  const u=tile==null?0:x(tile),v=tile==null?0:z(tile)
  camera.position.set(2+u,21,14+v)
  camera.zoom=tile==null?1:3.6
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  document.getElementById('signs').hidden=tile!=null
  previous=''
 }
 function draw(here,next,f,t,motion){
  time=t
  if(t-last>55&&last&&++slow>8&&!low){low=true;width=0}
  last=t
  if(width!==canvas.clientWidth){
   width=canvas.clientWidth
   renderer.setPixelRatio(low?.8:Math.min(devicePixelRatio,1.3))
   renderer.setSize(width,canvas.clientHeight,false)
  }
  const key=[here,next,f,t,width,motion].join()
  if(previous===key)return
  previous=key
  for(const b of document.querySelectorAll('#signs button:not([style])')){
   const i=+b.dataset.tile,p=new T.Vector3(x(i),sites.includes(i)?1.18:1.04,z(i)).project(camera)
   b.style.left=(1+p.x)*50+'%';b.style.top=(1-p.y)*50+'%'
  }
  const phase=t/1000,evening=(1-Math.cos(phase*.09+1.4))*.5
  scene.background=new T.Color(0x739bc4).lerp(new T.Color(0x303363),evening)
  sky.intensity=1.65-evening*.65;light.intensity=2.15-evening*1.45
  agent.position.set(x(here)+(x(next??here)-x(here))*f,.03+.09*Math.sin(Math.PI*f),z(here)+(z(next??here)-z(here))*f)
  owl.position.copy(agent.position);owl.position.x+=.39;owl.position.y+=1.12+.1*Math.sin(phase*3)
  visitors.forEach((g,i)=>g.position.set(4.8*Math.sin(phase*.32+i),.04,[-4,-2,0,2,4][i%5]))
  for(const {puppet:g,u,v,i,r} of moving){
   const beat=phase*(i===show&&t<until?9:2)+i
   g.position.set(u+.19*Math.sin(beat),.12+(i===9?.52:i===3?.25:.055)*Math.abs(Math.sin(beat)),v+(i===6?.25*Math.cos(beat):.17))
   g.rotation.y=r*Math.PI/2+(i===8?beat:i===6?-beat:.3*Math.sin(beat))
  }
  dust.position.y=-(phase*(weather.icon==='☂'?4:1)%5)
  dust.position.x=.25*Math.sin(phase*1.5)
  renderer.render(scene,camera)
 }
 return {zoom,build,mark,pick,draw,highlight(v){pads.visible=v;previous=''},perform(i){show=i;until=time+4800},
 photo(){renderer.render(scene,camera);const link=document.createElement('a');link.download='Holly-Village.png';link.href=canvas.toDataURL();link.click()},
 dispose(){reset(scene);shapes.forEach(g=>g.dispose());flakes.dispose();dust.material.dispose();mat.dispose();lit.dispose();renderer.dispose();renderer.forceContextLoss()}}
}
