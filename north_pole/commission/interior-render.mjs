import * as T from '../../node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {roomGrid as grid} from './interior-plan.mjs'

const geometryRoot=new URL('../../casa_admin/houses/ferres-estate/geometry/',import.meta.url)
const architecture={
 hall:{file:'special_main_hall.glb',parts:['cylinder:ivory','torus:gold','sphere:glow'],scale:[.50,.43,.34]},
 conservatory:{file:'special_floor13_conservatory.glb',parts:['cylinder:iron','sphere:leaf','sphere:green'],scale:[.33,.36,.23]}
}
const pine=0x285c4e,red=0xa94355,gold=0xe5af65,cream=0xffddab,walnut=0x583641,oak=0xb37e56,ice=0xa7d7dd
const coords=tile=>[(grid.x(tile)-4)*1.25,(grid.z(tile)-4)*1.25]

export function createInterior(canvas,plan,s,invalidate){
 const renderer=new T.WebGLRenderer({canvas,antialias:s.graphics!=='low',powerPreference:'low-power'})
 renderer.setPixelRatio(Math.min(devicePixelRatio,({low:1,medium:1.25,high:1.5})[s.graphics]||1.25))
 renderer.setClearColor(0x344d62)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-7,7,5,-5,.1,70)
 const sun=new T.DirectionalLight(0xffe4bd,2.3);sun.position.set(3,10,7)
 scene.add(sun,new T.HemisphereLight(0xffead4,0x695a7a,1.7))
 const geos={box:new T.BoxGeometry(),round:new T.CylinderGeometry(.5,.5,1,12),ball:new T.SphereGeometry(.5,9,6),cone:new T.ConeGeometry(.5,1,9),loop:new T.TorusGeometry(.39,.085,6,16)}
 const materials=new Map(),assets=[],hits=[]
 let disposed=false
 function object(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
 function part(p,shape,color,x,y,z,w,h,d,light=false){
  const key=color+':'+light
  if(!materials.has(key))materials.set(key,light?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}))
  const mesh=new T.Mesh(geos[shape],materials.get(key));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);p.add(mesh);return mesh
 }
 const box=(g,...args)=>part(g,'box',...args)
 const round=(g,...args)=>part(g,'round',...args)
 const ball=(g,...args)=>part(g,'ball',...args)
 const loop=(g,...args)=>part(g,'loop',...args)
 const cone=(g,...args)=>part(g,'cone',...args)
 const table=(g,w=2)=>{box(g,walnut,0,.55,0,w,1,.95);box(g,oak,0,1.08,0,w+.16,.12,1.12)}
 function parcel(g,x,z,c){box(g,c,x,.25,z,.54,.5,.52);box(g,gold,x,.51,z,.09,.03,.52);box(g,gold,x,.515,z,.52,.038,.09)}
 function evergreen(g,x,z,scale=1){
  const t=object(g,x,0,z);t.scale.setScalar(scale)
  round(t,oak,0,.2,0,.25,.4,.25)
  for(let i=0;i<3;i++)cone(t,pine,0,.72+i*.43,0,1.3-i*.22,1.05,1.3-i*.22)
  for(let i=0;i<8;i++)ball(t,i%2?gold:red,Math.sin(i*2)*.46,.65+i*.14,Math.cos(i*2)*.46,.14,.14,.14,true)
  box(t,gold,0,2.05,0,.26,.26,.07,true).rotation.z=Math.PI/4
 }
 function lantern(g,x,y,z){
  box(g,walnut,x,y-.15,z,.26,.07,.27);ball(g,0xffc572,x,y,z,.21,.28,.22,true);cone(g,walnut,x,y+.22,z,.3,.13,.3)
 }
 function actor(g,x,z,coat){
  const a=object(g,x,0,z)
  cone(a,coat,0,.63,0,.64,.9,.56);round(a,cream,0,1.02,0,.45,.12,.44)
  ball(a,0xc38662,0,1.28,0,.49,.52,.49);box(a,walnut,0,1.31,.222,.21,.05,.018)
  cone(a,coat,0,1.6,0,.5,.38,.49);ball(a,cream,0,1.81,0,.15,.15,.15)
  return a
 }
 box(scene,walnut,0,-.24,0,11.55,.45,11.6)
 const marble=['lobby','gold','pond','bank'].includes(plan.theme)
 const tiles=marble?[0xe5c7a7,0xb8998c]:[0xb6774e,0xc68c5f,0xb98258]
 for(const [index,color] of tiles.entries()){
  const transforms=grid.tiles.filter(tile=>(grid.x(tile)+grid.z(tile))%tiles.length===index)
  const material=new T.MeshLambertMaterial({color});materials.set('floor:'+index,material)
  const surface=new T.InstancedMesh(geos.box,material,transforms.length)
  const matrix=new T.Matrix4().makeScale(1.249,.035,1.249)
  transforms.forEach((tile,i)=>{const [x,z]=coords(tile);surface.setMatrixAt(i,matrix.setPosition(x,.013,z))})
  surface.computeBoundingSphere();scene.add(surface)
 }
 box(scene,plan.color,0,1.66,-5.68,11.48,3.3,.28)
 box(scene,walnut,0,.44,-5.49,11.45,.88,.09)
 box(scene,gold,0,3.26,-5.49,11.6,.09,.17)
 for(const side of [-1,1]){
  box(scene,plan.color,side*5.7,.65,-2.35,.21,1.3,6.55)
  box(scene,walnut,side*5.7,1.3,-2.35,.25,.09,6.58)
 }
 for(const x of [-3.8,0,3.8]){
  box(scene,walnut,x,2,-5.48,1.57,2.1,.1)
  box(scene,plan.theme==='pond'?ice:0xf7c488,x,2,-5.41,1.4,1.92,.045,true)
  box(scene,walnut,x,2,-5.36,.06,1.93,.055);box(scene,walnut,x,2,-5.36,1.41,.06,.055)
  lantern(scene,x+1.13,1.85,-5.26)
 }
 for(let i=0;i<27;i++){
  const x=(i-13)*.405,y=3.12-.28*Math.abs(Math.sin(i*Math.PI/9))
  ball(scene,pine,x,y,-5.25,.55,.28,.22);ball(scene,i%2?gold:red,x,y-.068,-5.09,.11,.11,.11,true)
 }
 if(plan.theme==='dance'||plan.theme==='theatre'){
  for(let i=0;i<10;i++)box(scene,i%2?0xb57e53:0xc99861,(i-4.5)*.41,.048,1.55,.397,.018,4.55)
  for(const x of [-2.09,2.09])box(scene,gold,x,.059,1.55,.047,.01,4.6)
 }else{
  box(scene,red,0,.041,1.84,1.75,.02,6.86)
  for(const x of [-.82,.82])box(scene,gold,x,.055,1.84,.047,.01,6.84)
 }
 const front=object(scene,0,0,-2.5);front.userData.tile=plan.counter;hits.push(front)
 table(front,3.36)
 box(front,plan.color,0,.51,.49,3.1,.75,.055)
 for(let i=-1;i<=1;i++)box(front,gold,i*.91,.52,.528,.78,.022,.018)
 box(front,cream,-.54,1.16,.09,.46,.037,.33);lantern(front,1.2,1.38,0)
 actor(scene,0,-3.45,plan.color)
 evergreen(scene,4.81,-4.65,.93);parcel(scene,4.41,-4.32,red);parcel(scene,5.02,-4.16,pine)
 const [ex,ez]=coords(plan.exhibitTile),show=object(scene,ex,0,ez);show.userData.tile=plan.exhibitTile;hits.push(show)
 const second=object(scene,3.75,0,-.62)
 const jars=(g,colors)=>colors.forEach((c,i)=>{round(g,c,(i-1)*.48,.32,.06,.38,.56,.38);round(g,cream,(i-1)*.48,.62,.06,.26,.075,.26)})
 const cage=g=>{
  box(g,oak,0,.19,0,1.79,.3,.9)
  for(let i=-4;i<=4;i++)box(g,gold,i*.2,.91,.42,.032,1.22,.035)
  for(const x of [-.88,.88])box(g,walnut,x,.91,0,.08,1.23,.91)
  box(g,gold,0,1.51,0,1.78,.07,.88);box(g,oak,0,.79,0,1.47,.09,.11)
 }
 const drum=(g,x,z,c,scale=1)=>{const d=object(g,x,0,z);d.scale.setScalar(scale);round(d,c,0,.53,0,.88,.89,.88);round(d,cream,0,.99,0,.91,.07,.91);round(d,gold,0,.13,0,.92,.075,.92)}
 switch(plan.theme){
 case 'lobby':evergreen(show,0,0,1.14);parcel(show,.52,.34,red);table(second);lantern(second,.36,1.37,0);break
 case 'orchard':table(show);for(const x of [-.48,.48]){round(show,0xad6846,x,1.24,0,.49,.35,.49);round(show,oak,x,1.64,0,.08,.75,.08);ball(show,pine,x,2.06,0,.62,.78,.54)}jars(second,[walnut,oak,pine]);break
 case 'doves':case 'songbirds':cage(show);cage(second);if(plan.filed){ball(show,cream,-.28,1.02,0,.36,.28,.31);ball(show,cream,-.13,1.17,.03,.19,.23,.22)}break
 case 'hens':for(let i=-1;i<=1;i++){box(show,oak,i*.56,.57,0,.52,1.1,.75);box(show,walnut,i*.56,.66,.382,.36,.44,.026);ball(show,cream,i*.56,.51,.48,.18,.24,.20)}jars(second,[cream,oak,red]);break
 case 'gold':table(show);box(show,plan.color,0,1.18,0,1.71,.11,.79);for(let i=-1;i<=1;i++){loop(show,gold,i*.48,1.47,0,.49,.49,.38);ball(show,[ice,red,cream][i+1],i*.48,1.67,.015,.14,.14,.13,true)}table(second);round(second,gold,0,1.39,0,.09,.64,.09);box(second,gold,0,1.63,0,1.09,.045,.045);for(const x of [-.49,.49])round(second,gold,x,1.34,0,.32,.09,.31);break
 case 'geese':for(let i=-3;i<=3;i++)box(show,oak,i*.25,.52,0,.08,.99,.1);for(const y of [.35,.72])box(show,oak,0,y,0,1.65,.075,.10);for(let i=0;i<3;i++)round(second,i%2?pine:gold,(i-1)*.49,.53,0,.43,1,.43);break
 case 'pond':round(show,cream,0,.23,0,1.88,.43,1.39);round(show,0x6bbac3,0,.46,0,1.69,.035,1.23);loop(show,ice,0,.51,0,1.38,1.16,.18).rotation.x=Math.PI/2;round(second,0xaa6b48,0,.31,0,.93,.61,.91);evergreen(second,0,.03,.59);break
 case 'dairy':jars(show,[ice,cream,0xd7e3e8]);table(second);for(let i=-1;i<=1;i++)round(second,cream,i*.43,1.32,0,.28,.37,.28);break
 case 'dance':case 'theatre':{
  box(show,red,0,.19,0,1.95,.36,1.45);for(let i=-2;i<=2;i++)box(show,oak,i*.35,.39,0,.34,.05,1.35)
  for(const x of [-.77,.77]){box(show,walnut,x,1.24,-.62,.08,1.8,.09);box(show,plan.color,x,1.32,-.56,.32,1.7,.17)}
  table(second);for(let i=-1;i<=1;i++){box(second,cream,i*.41,1.2,0,.31,.17,.29);box(second,red,i*.41,1.295,0,.06,.027,.3)}
  if(plan.filed){actor(show,-.37,.04,red).scale.setScalar(.69);actor(show,.4,-.04,pine).scale.setScalar(.69)}
  break
 }
 case 'pipers':table(show);for(let i=-1;i<=1;i++){ball(show,red,i*.52,1.25,0,.46,.27,.43);for(let k=0;k<3;k++)round(show,walnut,i*.52-.12+k*.11,1.54,-.11,.053,.52+k*.09,.053)}table(second);box(second,cream,0,1.17,.08,.69,.034,.45);break
 case 'drums':drum(show,-.46,0,red);drum(show,.49,.18,pine,.78);box(second,oak,0,.38,0,1.56,.76,.91);box(second,cream,0,.6,.465,.64,.24,.021);break
 case 'bank':box(show,0x4c636b,0,.93,0,1.66,1.86,.73);loop(show,gold,0,1.05,.39,.65,.65,.48);table(second);jars(second,[gold,0xcfbcaa,gold]);break
 case 'records':
  table(show);box(show,cream,0,1.17,.1,1.15,.045,.61);box(show,red,.37,1.205,.21,.15,.028,.14)
  box(second,walnut,0,1,0,1.35,2,.65)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(second,i%2?oak:0x95694f,(j-1)*.44,.31+i*.45,.35,.39,.38,.075)
  break
 case 'quarters':
  table(show);box(show,cream,0,1.16,.1,.7,.04,.4)
  box(second,walnut,0,.35,0,1.36,.68,1.85);box(second,cream,0,.72,0,1.25,.11,1.72)
  box(second,plan.color,0,.8,.28,1.19,.12,1.07);box(second,cream,0,.83,-.52,1,.23,.41)
  if(plan.equipment?.includes('lantern'))lantern(show,.6,1.36,0)
  if(plan.equipment?.includes('compass'))round(show,gold,-.4,1.18,0,.35,.08,.35)
  if(plan.equipment?.includes('press'))round(show,red,0,1.28,-.24,.19,.3,.19)
  break
 default:table(show);parcel(show,-.55,.08,red);parcel(show,.57,-.11,pine);table(second);break
 }
 const agent=actor(scene,0,0,[0x34665e,red,0x294967,0xd39348][Number(s.coat)]||pine)
 const rollers=plan.theme==='shop'?[-.28,.26].map(z=>{
  const roller=object(second,0,1.35,z)
  round(roller,cream,0,0,0,.29,1.15,.29).rotation.z=Math.PI/2
  box(roller,red,0,.145,0,1.12,.026,.055)
  return roller
 }):[]
 function disposeAsset(object){
  object.traverse(node=>{if(!node.isMesh)return;node.geometry.dispose();node.material.dispose()})
 }
 const reference=architecture[plan.architecture]
 if(reference)new GLTFLoader().load(new URL(reference.file,geometryRoot).href,gltf=>{
  if(disposed){disposeAsset(gltf.scene);return}
  const structure=gltf.scene
  let visibleParts=0
  structure.traverse(node=>{
   if(!node.isMesh)return
   const name=node.userData.name||node.name
   node.visible=reference.parts.includes(name)
   if(!node.visible)return
   if(!node.isInstancedMesh||plan.architecture!=='conservatory'){visibleParts++;return}
   const matrix=new T.Matrix4(),position=new T.Vector3()
   let copied=0
   for(let i=0;i<node.count;i++){
    node.getMatrixAt(i,matrix);position.setFromMatrixPosition(matrix)
    if(position.z<-10&&position.y<9)node.setMatrixAt(copied++,matrix)
   }
   node.count=copied;node.instanceMatrix.needsUpdate=true;node.computeBoundingSphere()
   if(copied)visibleParts++
  })
  structure.scale.set(...reference.scale)
  if(plan.architecture==='conservatory')structure.position.z=-2.75
  scene.add(structure);assets.push(structure)
  if(visibleParts)canvas.dataset.architecture=plan.architecture
  invalidate()
 },undefined,()=>{})
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const half=Math.max(7.05,6.55*w/h)
  camera.left=-half;camera.right=half;camera.top=half*h/w;camera.bottom=-camera.top
  camera.position.set(6.1,11.5,13);camera.lookAt(0,.52,-.44);camera.updateProjectionMatrix();camera.updateMatrixWorld()
  renderer.setSize(w,h,false);invalidate()
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize()
 const ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),0),position=new T.Vector3()
 return {
  animated:rollers.length>0,
  draw(here,next,fraction,time=0){
   const [x,z]=coords(here),[nx,nz]=coords(next??here)
   agent.position.set(x+(nx-x)*fraction,0,z+(nz-z)*fraction)
   if(next!=null)agent.rotation.y=Math.atan2(nx-x,nz-z)
   rollers.forEach(roller=>{roller.rotation.x=time*.0018})
   canvas.dataset.tile=String(here);renderer.render(scene,camera)
  },
  pick(event){
   const r=canvas.getBoundingClientRect()
   ray.setFromCamera({x:(event.clientX-r.left)*2/r.width-1,y:1-(event.clientY-r.top)*2/r.height},camera)
   let node=ray.intersectObjects(hits,true)[0]?.object
   while(node){if(node.userData.tile!==undefined)return node.userData.tile;node=node.parent}
   if(!ray.ray.intersectPlane(floor,position))return null
   return grid.at(Math.round(position.x/1.25+4),Math.round(position.z/1.25+4))
  },
  dispose(){disposed=true;observer.disconnect();for(const asset of assets)disposeAsset(asset);for(const geo of Object.values(geos))geo.dispose();for(const material of materials.values())material.dispose();renderer.dispose()}
 }
}
