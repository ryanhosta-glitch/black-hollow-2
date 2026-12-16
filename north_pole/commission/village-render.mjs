import * as T from '../../node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {villageGrid as grid,villageWidth as width,villageHeight as height} from './village-map.mjs'
import {design} from './progression.mjs'
import {weatherAt} from './headquarters.mjs'

const wood=0x52354a,gold=0xffce7b,pine=0x23584e,snow=0xe5eff4,ice=0x96b8cc
const paints=[0xa84f60,0x317267,0x46628f,0x886285]
const paths=[0xbf9294,0x9eafc0,0xdbe7f0]
const coats=[0x34665e,0xa74058,0x294967,0xe1a95c]
const assetRoot=new URL('./assets/kenney/',import.meta.url)
const gingerRoot=new URL('./assets/gingerlight/',import.meta.url)
const stone=new T.Color(0xcddce8)

export function createVillage(canvas,plan,s,onFirstFrame){
 const quality={low:[1,24,18],medium:[1.25,30,48],high:[1.65,45,80]}[s.graphics]||[1.25,30,48]
 const renderer=new T.WebGLRenderer({canvas,antialias:s.graphics!=='low',alpha:false,powerPreference:'low-power'})
 renderer.setPixelRatio(Math.min(devicePixelRatio,quality[0]))
 renderer.setClearColor(0xadc2d5)
 const scene=new T.Scene()
 scene.fog=new T.Fog(0xadc2d5,26,58)
 const sun=new T.DirectionalLight(0xffdfb5,2.3);sun.position.set(-9,16,-6)
 scene.add(sun,new T.HemisphereLight(0xe4efff,0x664459,2.1))
 const camera=new T.OrthographicCamera(-8,8,6,-6,.1,100)
 const focus=new T.Vector3(11,0,16),target=new T.Vector3(),offset=new T.Vector3(12,15,14)
 const ray=new T.Raycaster(),pointer=new T.Vector2(),floor=new T.Plane(new T.Vector3(0,1,0),0)
 const geometries={
  box:new T.BoxGeometry(),ball:new T.SphereGeometry(.5,9,6),
  cone:new T.ConeGeometry(.5,1,7),cylinder:new T.CylinderGeometry(.5,.5,1,12),
  ring:new T.TorusGeometry(.42,.065,5,16)
 }
 const triangle=new T.Shape().moveTo(-.5,0).lineTo(.5,0).lineTo(0,1).lineTo(-.5,0)
 geometries.roof=new T.ExtrudeGeometry(triangle,{depth:1,bevelEnabled:false}).translate(0,0,-.5)
 const materials=new Map(),batches=new Map(),staticParts=[],notes=[],models=[],hits=[],gingerFacades=new Map()
 let zoom=1,alive=true,prev=0,first=true,overview=false,fpsFrames=0,fpsSince=0
 function material(color,lit=false){
  const key=color+':'+lit
  if(!materials.has(key))materials.set(key,lit?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}))
  return materials.get(key)
 }
 const anchor=(parent,x=0,y=0,z=0)=>{
  const root=new T.Group();root.position.set(x,y,z);parent?.add(root);return root
 }
 function part(parent,kind,color,x,y,z,w,h,d,rot=0,lit=false){
  const mesh=new T.Mesh(geometries[kind],material(color,lit))
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.y=rot;parent.add(mesh)
  return mesh
 }
 const box=(p,...x)=>part(p,'box',...x)
 const ball=(p,...x)=>part(p,'ball',...x)
 function groundShadow(g,w,d){ball(g,0x9eb0c3,.15,.015,.13,w,.016,d)}
 function tree(g,x,z,scale=1){
  const tree=anchor(g,x,.03,z)
  part(tree,'cylinder',wood,0,.23,0,.18,.46,.18)
  for(let i=0;i<3;i++){
   const w=(1.14-i*.22)*scale
   part(tree,'cone',pine,0,.74+i*.41,0,w,1,w)
   part(tree,'cone',snow,0,.87+i*.41,0,w*.84,.80,w*.84)
  }
  return tree
 }
 function lantern(g,x,z){
  const post=anchor(g,x,0,z)
  box(post,wood,0,.54,0,.08,1.08,.08)
  box(post,0x40374c,0,1.07,0,.23,.07,.22)
  const light=[0xffcb74,0xffa6ae,0xffe9ad][design(s,'lantern')]
  part(post,'ball',light,0,1.2,0,.16,.2,.16,0,true)
  part(post,'cone',wood,0,1.36,0,.3,.16,.3)
 }
 function crate(g,x,z,n){
  for(let i=0;i<n;i++){
   box(g,0xb87551,x+i*.29,.16,z,.25,.29,.24)
   box(g,0xe5ad73,x+i*.29,.17,z+.128,.17,.035,.025)
  }
 }
 function parcel(g,x,z){
  box(g,0xa83f55,x,.14,z,.27,.25,.31)
  box(g,gold,x,.265,z,.05,.015,.29)
  box(g,gold,x,.15,z+.163,.055,.24,.015)
 }
 function facade(g,theme,stage){
  const roof=theme===0?0x66394e:theme===-1?0x254b48:0x3c4f68
  const accents={5:0x75547c,7:0x597f7a,8:0x6f8794,9:0x9d5660,10:0x684b78,11:0x4e7764,12:0x8c6858}
  const house=theme===0?0xa34f63:theme===-1?0x347461:theme===-2?0x7a7186:stage<5?accents[theme]||paints[design(s,'paint')]:paints[design(s,'paint')]
  const tall=theme<=0||theme>=8
  const h=tall?1.48:1.14
  groundShadow(g,2.52,2.15)
  box(g,0x8a7282,0,.11,0,2.03,.2,1.51)
  box(g,house,0,h/2+.2,0,1.88,h,1.38)
  part(g,'roof',roof,0,h+.18,0,2.14,.68,1.66)
  part(g,'roof',snow,0,h+.21,0,2.25,.71,1.69)
  part(g,'roof',roof,0,h+.19,.837,1.91,.58,.015)
  box(g,wood,0,.09,.91,1.02,.14,.33)
  box(g,snow,0,.17,.87,.95,.035,.29)
  box(g,0x22394b,0,.58,.71,.40,.79,.035)
  for(const x of [-.63,.63]){
   const y=tall?1.1:.83
   box(g,wood,x,y,.704,.37,.55,.08)
   part(g,'box',0xffc480,x,y,.751,.27,.44,.04,0,true)
   box(g,wood,x,y,.777,.028,.46,.018)
   box(g,wood,x,y,.777,.3,.035,.018)
   box(g,snow,x,y-.28,.75,.41,.055,.19)
  }
  if(tall){
   part(g,'ball',0xffca7b,0,1.84,.85,.22,.25,.04,0,true)
   box(g,house,.6,1.96,-.37,.36,.7,.26)
   box(g,snow,.6,2.32,-.37,.44,.08,.33)
  }
  if(theme<0){
   box(g,theme===-1?0x336a5c:0x5b4a64,0,1.26,.78,1.52,.15,.39)
   for(let i=0;i<7;i++)box(g,i%2?0xeedcaa:0xb46c69,(i-3)*.21,1.25,1.001,.21,.085,.04)
  }
  if(theme===5||theme===9||theme===10){
   for(const x of [-.86,.86])box(g,theme===5?gold:0xffdfb3,x,h*.54,.797,.097,h,.12)
   box(g,theme===5?gold:0xffdfb3,0,h+.16,.837,1.91,.14,.21)
   if(theme===5)part(g,'ring',gold,0,h+.37,.846,.31,.31,.31,0,true)
   else part(g,'roof',theme===9?0xfbe0ba:0xbd8d98,0,h+.2,.846,1.32,.4,.11)
  }
  if(theme===7)for(const x of [-.54,0,.54])part(g,'box',ice,x,1.16,.795,.42,.61,.04,0,true)
  if(stage>=5){
   const furnishings=anchor(g);furnishings.userData.phase=5
   box(furnishings,0xc18a64,-.61,.28,.83,.40,.24,.19)
   box(furnishings,pine,-.61,.43,.84,.37,.13,.20)
  }
  if(stage>=7){
   const decorations=anchor(g);decorations.userData.phase=7
   const wreath=[pine,0xa04461,0xcb7f53][design(s,'wreath')]
   part(decorations,'ring',wreath,0,.95,.8,.26,.26,.26)
   for(let i=0;i<9;i++)part(decorations,'ball',i%2?gold:0xffa7b0,(i-4)*.21,h+.13-.1*Math.sin(i/8*Math.PI),.85,.065,.065,.065,0,true)
   parcel(decorations,.6,.9)
  }
 }
 function gingerFacade(group,theme,stage,{small=false}={}){
  const key=[0,9,10].includes(theme)?'hall':theme===7?'conservatory':[-1,-2,5].includes(theme)?'shop':'cottage'
  const holder=anchor(group,0,0,small?-.45:0)
  holder.userData.dynamic=true
  holder.scale.setScalar(small?([5,7,9,10].includes(theme)?.78:.57):1)
  facade(holder,theme,stage)
  if(!gingerFacades.has(key))gingerFacades.set(key,[])
  gingerFacades.get(key).push(holder)
 }
 function habitat(g,n,stage){
  groundShadow(g,2.6,2.3)
  if(n===7){
   part(g,'cylinder',0x688b9e,0,.045,0,2.24,.09,1.8)
   if(stage>=4){
    const water=part(g,'cylinder',0x4f8fac,0,.108,0,2.01,.08,1.56)
    for(let n=0;n<3;n++){
     const ring=part(g,'ring',0xbde5ed,0,.157,0,.38+n*.3,.38+n*.3,.38+n*.3,0,true)
     ring.rotation.x=-Math.PI/2;ring.userData.dynamic=true
     notes.push(t=>{ring.scale.setScalar((.37+n*.38)*(.95+.07*Math.sin(t/440+n)))})
    }
    notes.push(t=>{water.material.color.setHex(0x588ea8).lerp(stone,(Math.sin(t/900)+1)*.035)})
   }
  }else{
   box(g,0x8baaad,0,.07,0,2.14,.12,1.7)
   for(const sign of [-1,1]){
    for(const x of [-1,-.5,0,.5,1])box(g,wood,x,.24,sign*.8,.10,.44,.09)
    for(const z of [-.37,.37])box(g,wood,sign, .24,z,.10,.44,.09)
    box(g,0xaa8076,0,.30,sign*.8,2.0,.08,.07)
    box(g,0xaa8076,sign,.30,0,.07,.08,1.6)
   }
   const barn=anchor(g,-.43,0,-.25);barn.scale.setScalar(.48)
   facade(barn,n,stage)
  }
  if(stage>=6)for(let i=0;i<3;i++){
   const bird=anchor(g,.45-i*.42,.17,.29);bird.userData.phase=6;bird.userData.dynamic=true
   const plumage=n===1?0xcf8368:n===3?0xb65c48:0xfff4e1
   ball(bird,plumage,0,.1,0,.34,.24,.41)
   ball(bird,plumage,.09,n===7?.32:.23,.15,.17,.18,.17)
   box(bird,0xe3a453,.12,n===7?.3:.19,.235,.09,.04,.11)
   if(n===7)part(bird,'cylinder',plumage,.08,.21,.13,.067,.25,.07)
   notes.push(t=>{bird.position.x=.51-i*.48+.13*Math.sin(t/510+i);bird.position.z=.32+.15*Math.cos(t/750+i);bird.rotation.y=Math.sin(t/900+i)})
  }
 }
 const ground=anchor(null)
 box(ground,ice,11,-.55,10,23.9,1,22)
 box(ground,snow,11,-.05,10,23.2,.1,21)
 const pathColor=paths[design(s,'path')]
 for(const z of [1,6,11,15,19])box(ground,pathColor,11,.003,z,22,.015,.64)
 for(const x of [2,7,12,17,22])box(ground,pathColor,x,.006,10,.78,.023,20)
 for(const z of [1,6,11,15,19])for(let i=0;i<42;i++){
  const x=.23+i*.52
  const tint=i%3===0?0xd4b5b5:i%3===1?0xd5c6cc:pathColor
  box(ground,tint,x,.019,z+(i%2?.14:-.13),.50,.014,.25)
 }
 for(let i=0;i<34;i++){
  const x=(i*37%223)/10,z=(i*17%193)/10
  if(plan.blocked.has(grid.at(Math.round(x),Math.round(z))))continue
  ball(ground,0xd9e7f0,x,.015,z,.46,.038,.26)
 }
 for(const x of [3,8,13,18])for(const z of [6.74,11.74,16.74])lantern(ground,x,z)
 staticParts.push(ground)
 const fallbackTrees=anchor(scene)
 for(const [x,z] of plan.treeTiles)tree(fallbackTrees,x,z,.91)
 const fallbackLantern=anchor(scene);lantern(fallbackLantern,12.57,19)
 const fallbackPresent=anchor(scene);parcel(fallbackPresent,11.6,18.9)
 function batch(root,key){
  root.updateMatrixWorld(true)
  root.traverse(mesh=>{
   if(!mesh.isMesh)return
   const id=key+':'+mesh.geometry.id+':'+mesh.material.id
   if(!batches.has(id))batches.set(id,{geometry:mesh.geometry,mat:mesh.material,matrices:[]})
   batches.get(id).matrices.push(mesh.matrixWorld.clone())
  })
 }
 for(const p of plan.locations){
  const group=anchor(null,p.x+(p.shift?.23:-.13),.023,p.z)
  const n=Number(p.id.slice(4))
  const plot=p.id.startsWith('plot')
  const stage=p.stage
  if(plot&&stage<4){
   ball(group,0xccdae7,0,.014,0,2.65,.05,2.34)
   for(const x of [-1,1])for(const z of [-.79,.79])box(group,wood,x,.104,z,.052,.18,.054)
   box(group,0xd9b281,-.93,.23,.80,.27,.17,.08)
   box(group,snow,-.93,.342,.8,.29,.041,.09)
   if(stage>=1){
    for(const side of [-1,1]){
     box(group,0x428d97,0,.036,1.1*side,2.4,.035,.05)
     box(group,0x428d97,1.2*side,.038,0,.05,.035,2.24)
    }
   }
   if(stage>=2)crate(group,-.85,.62,3)
   if(stage>=3){box(group,0xc28a69,-.72,.4,-.53,.09,.8,.09);box(group,0xc28a69,.72,.7,-.53,.09,1.4,.09);box(group,0xc28a69,0,.83,-.53,1.5,.10,.10)}
   // The township's price office is present before the student's project is built.
   gingerFacade(group,n,0,{small:true})
  }else if(plot&&[1,2,3,4,6,7].includes(n))habitat(group,n,stage)
  else if(p.id==='lantern'){
   tree(group,0,0,1.4);crate(group,-.45,.44,3);parcel(group,.41,.51)
  }else{
   gingerFacade(group,plot?n:p.id==='shop'?-1:p.id==='bank'?-2:0,stage)
   if(plot&&n>=8){
    for(let j=0;j<3;j++){
     const performer=person(coats[j],.36)
     performer.body.userData.phase=6;performer.body.userData.dynamic=true;group.add(performer.body);performer.body.position.set((j-1)*.53,.02,.99)
     notes.push(t=>{performer.body.rotation.y=.16*Math.sin(t/450+j);performer.body.position.y=.025+.025*Math.sin(t/230+j)})
    }
   }
  }
  if(stage>=4&&n!==7&&(!plot||![1,2,3,4,6].includes(n))){
   const smoke=ball(group,0xc6c3d4,.61,2.52,-.38,.24,.26,.23)
   smoke.userData.dynamic=true
   notes.push(t=>{const drift=(t/1600)%1;smoke.position.y=2.48+drift*.42;smoke.position.x=.64+drift*.24})
  }
  // Batch finished walls and decorations as well as empty lots. Keep the moving parts
  // in a carrier with the same origin so their animation stays in local coordinates.
  if(plan.focusId===p.id&&stage===7){
   scene.add(group)
   let started=0
   const pieces=[]
   group.traverse(o=>{if(o.userData.phase)pieces.push(o)})
   notes.push(t=>{
    if(!started)started=t
    const seconds=(t-started)/1000
    group.scale.y=Math.min(1,.72+seconds*.71)
    for(const piece of pieces)piece.visible=seconds>=(piece.userData.phase-4)*.42
   })
  }else{
   const moving=group.children.filter(obj=>obj.userData.dynamic)
   if(moving.length){
    const carrier=anchor(scene,group.position.x,group.position.y,group.position.z)
    carrier.add(...moving)
   }
   staticParts.push(group)
  }
  const hit=new T.Mesh(geometries.box,material(0xffffff))
  hit.position.set(p.x,.87,p.z);hit.scale.set(2.35,1.75,2.24);hit.userData.loc=p
  hit.updateMatrixWorld();hits.push(hit)
 }
 staticParts.forEach((g,i)=>batch(g,'region'+Math.floor(i/3)))
 for(const {geometry,mat,matrices} of batches.values()){
  const mesh=new T.InstancedMesh(geometry,mat,matrices.length)
  matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));mesh.computeBoundingSphere();scene.add(mesh)
 }
 const loader=new GLTFLoader()
 for(const [name,holders] of gingerFacades)loader.load(new URL(name+'.glb',gingerRoot).href,gltf=>{
  if(!alive){disposeModel(gltf.scene);return}
  const bounds=new T.Box3().setFromObject(gltf.scene)
  const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3())
  const scale=Math.min(2.03/size.x,1.55/size.z,2.48/size.y)
  gltf.scene.scale.setScalar(scale)
  gltf.scene.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale)
  for(const mesh of allMeshes(gltf.scene)){
   if(s.paint&&mesh.material.name==='baked gingerbread')mesh.material.color.lerp(new T.Color(paints[design(s,'paint')]),.55)
   models.push(mesh)
  }
  for(const holder of holders){holder.clear();holder.add(gltf.scene.clone(true))}
  const loaded=(canvas.dataset.gingerlight||'').split(' ').filter(Boolean)
  canvas.dataset.gingerlight=[...loaded,name].sort().join(' ')
  prev=0
  onFirstFrame?.()
 },undefined,()=>{})
 function asset(name,places,fallback){
  loader.load(new URL(name,assetRoot).href,gltf=>{
   if(!alive){disposeModel(gltf.scene);return}
   const piece=gltf.scene
   piece.updateMatrixWorld(true)
   for(const source of allMeshes(piece)){
    const inst=new T.InstancedMesh(source.geometry,source.material,places.length)
    const tmp=new T.Object3D()
    places.forEach(([x,z,scale],i)=>{
     tmp.position.set(x,.025,z);tmp.scale.setScalar(scale);tmp.updateMatrix()
     inst.setMatrixAt(i,tmp.matrix.clone().multiply(source.matrixWorld))
    })
    scene.add(inst);models.push(inst)
   }
   disposeModel(fallback,false)
   fallback.removeFromParent()
   canvas.dataset.localAssets=String((Number(canvas.dataset.localAssets)||0)+1)
  },undefined,()=>{})
 }
 asset('tree-snow-a.glb',plan.treeTiles.map(([x,z])=>[x,z,1.65]),fallbackTrees)
 asset('lantern.glb',[[12.55,19,1.3]],fallbackLantern)
 asset('present-a-cube.glb',[[11.6,18.9,.73]],fallbackPresent)
 const marker=part(scene,'ring',gold,0,.056,0,.7,.7,.7,0,true)
 marker.rotation.x=-Math.PI/2;marker.visible=false
 const player=person(coats[design(s,'attire')],.74)
 scene.add(player.body)
 function person(color,scale){
  const body=anchor(null);body.scale.setScalar(scale)
  groundShadow(body,.6,.58)
  ball(body,color,0,.47,0,.43,.51,.31)
  ball(body,0xd28b6d,0,.83,.035,.39,.37,.38)
  for(const side of [-1,1])part(body,'cone',0xb46c61,side*.14,1.03,.025,.14,.27,.14)
  box(body,0xffcc79,0,.61,.08,.38,.09,.28)
  box(body,0xffcc79,.12,.48,.15,.08,.23,.06)
  for(const side of [-1,1])ball(body,0x3c3343,side*.065,.86,.197,.041,.046,.04)
  ball(body,0xf6cf99,0,.78,.19,.18,.09,.09)
  const legs=[-.105,.105].map(x=>{
   const pivot=anchor(body,x,.33,0)
   box(pivot,wood,0,-.115,0,.12,.24,.17)
   return pivot
  })
  return {body,legs}
 }
 const flakeCount=quality[2]
 const flakeData=new Float32Array(flakeCount*3)
 const flakeGeometry=new T.BufferGeometry()
 flakeGeometry.setAttribute('position',new T.BufferAttribute(flakeData,3))
 const flakeMaterial=new T.PointsMaterial({color:0xffffff,size:.037,transparent:true,opacity:.84})
 const flakes=new T.Points(flakeGeometry,flakeMaterial);flakes.frustumCulled=false;scene.add(flakes)
 function resize(){
  const w=canvas.clientWidth||640,h=canvas.clientHeight||360,ratio=w/h
  renderer.setSize(w,h,false)
  const radius=(overview?15:6.7)/zoom
  camera.left=-radius*ratio;camera.right=radius*ratio;camera.top=radius;camera.bottom=-radius
  camera.updateProjectionMatrix()
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize()
 function frame(now,x,z,heading,walking,still){
  if(!alive)return
  if(prev&&now-prev<1000/quality[1]-.5)return
  const dt=prev?now-prev:16
  prev=now
  const t=still?0:now
  player.body.position.set(x,.035,z)
  player.body.rotation.y=heading
  player.legs.forEach((leg,i)=>{leg.rotation.x=walking&&!still?Math.sin(t/75+i*Math.PI)*.68:0})
  if(overview)target.set(11,0,10)
  else target.set(Math.max(2,Math.min(width-3,x)),0,Math.max(2,Math.min(height-3,z)))
  focus.lerp(target,first||still?1:1-Math.exp(-dt/110))
  camera.position.copy(focus).add(offset);camera.lookAt(focus)
  if(!still)notes.forEach(update=>update(t))
  const weather=weatherAt()
  flakes.visible=!still&&weather!=='Clear skies'
  flakeGeometry.setDrawRange(0,weather==='Flurries'?flakeCount:Math.ceil(flakeCount/2))
  if(!still){
   for(let i=0;i<flakeCount;i++){
    flakeData[i*3]=(i*7.317+t*.0004)%23
    flakeData[i*3+1]=6-(i*1.77+t*.0008)%6
    flakeData[i*3+2]=(i*3.61)%21
   }
   flakeGeometry.attributes.position.needsUpdate=true
  }
  renderer.render(scene,camera)
  fpsFrames++
  if(first){first=false;fpsSince=now;onFirstFrame?.()}
  if(now-fpsSince>=2000){
   canvas.dataset.fps=String(Math.round(fpsFrames*1000/(now-fpsSince)))
   canvas.dataset.drawCalls=String(renderer.info.render.calls)
   canvas.dataset.triangles=String(renderer.info.render.triangles)
   fpsFrames=0;fpsSince=now
  }
  return true
 }
 function pick(event){
  const rect=canvas.getBoundingClientRect()
  pointer.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2)
  ray.setFromCamera(pointer,camera)
  const location=ray.intersectObjects(hits,false)[0]?.object.userData.loc
  if(location)return {location}
  const point=ray.ray.intersectPlane(floor,new T.Vector3())
  return {tile:point?grid.at(Math.round(point.x),Math.round(point.z)):null}
 }
 return {
  frame,pick,
  photo(){
   renderer.render(scene,camera)
   const link=document.createElement('a')
   link.download='North-Pole-Village.png';link.href=canvas.toDataURL('image/png');link.click()
  },
  select(loc){marker.visible=!!loc;if(loc)marker.position.set(grid.x(loc.entry),.056,grid.z(loc.entry))},
  zoom(direction){zoom=Math.min(1.75,Math.max(.63,zoom+(direction*.16)));resize()},
  overview(){overview=!overview;resize();return overview},
  dispose(){
   alive=false;observer.disconnect()
   const gs=new Set(Object.values(geometries)),ms=new Set(materials.values()),ts=new Set()
   gs.add(flakeGeometry);ms.add(flakeMaterial)
   for(const obj of models){gs.add(obj.geometry);ms.add(obj.material);if(obj.material.map)ts.add(obj.material.map)}
   ts.forEach(v=>v.dispose());gs.forEach(v=>v.dispose());ms.forEach(v=>v.dispose())
   renderer.dispose();renderer.forceContextLoss()
  }
 }
}
function allMeshes(root){const result=[];root.traverse(o=>{if(o.isMesh)result.push(o)});return result}
function disposeModel(root,resources=true){
 if(resources)for(const o of allMeshes(root)){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}
 root.clear()
}
