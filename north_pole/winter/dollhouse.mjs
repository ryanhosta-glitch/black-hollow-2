import * as T from '../../node_modules/three/build/three.module.js'
import {gate} from './life.mjs'

const pine=0x176353,red=0xad2742,honey=0xf6b653,oak=0x87462e,dark=0x40253a,cream=0xffedc2,snow=0xf6fbff
const coords=i=>[i%8*2-7,(i>>3)*2-5]
export function createWorld(canvas,layout,s,groups,happy){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-11,11,8,-8,.1,100)
 const palette=new Map(),geos=new Map()
 const group=(p,x=0,y=0,z=0)=>{
  const g=new T.Group();g.position.set(x,y,z);p.add(g);return g
 }
 function shape(p,type,c,x,y,z,w,h,d,lit=false){
  const k=String(c)+lit
  if(!palette.has(k))palette.set(k,lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.87,flatShading:true}))
  if(!geos.has(type))geos.set(type,type==='box'?new T.BoxGeometry():type==='ball'?new T.SphereGeometry(.5,10,8):type==='cone'?new T.ConeGeometry(.5,1,12):new T.CylinderGeometry(.5,.5,1,16))
  const m=new T.Mesh(geos.get(type),palette.get(k))
  m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m
 }
 const box=(p,...a)=>shape(p,'box',...a),ball=(p,...a)=>shape(p,'ball',...a),cone=(p,...a)=>shape(p,'cone',...a),round=(p,...a)=>shape(p,'cylinder',...a)
 const shadow=(p,w=1.55,d=1.2)=>round(p,0x60424b,0,.018,0,w,.016,d)
 const sun=new T.DirectionalLight(0xffe4b8,2.1)
 sun.position.set(5,12,7)
 scene.add(sun,new T.HemisphereLight(0xfffaff,0xc9a790,1.7))
 function tree(g,decorated){
  round(g,oak,0,.35,0,.23,.7,.23)
  for(let j=0;j<3;j++){
   const w=1.8-.36*j
   cone(g,j===1?0x1d745d:pine,0,1+j*.57,0,w,1.6,w)
   if(!decorated)cone(g,snow,0,1.2+j*.57,0,w*.79,1.28,w*.79)
   else for(let k=0;k<7;k++){
    let a=k*.9+j
    ball(g,[0xffca58,0xff675d,cream][k%3],Math.cos(a)*w*.42,.49+j*.57,Math.sin(a)*w*.42,.15,.15,.15,true)
   }
  }
  if(decorated)box(g,honey,0,2.97,0,.4,.4,.15,true).rotation.z=.785
 }
 // Plinth, snow bank, veranda and parquet.
 box(scene,0x294255,0,-.55,0,17.2,.8,13.2)
 box(scene,snow,0,-.19,0,17.1,.36,13.1)
 for(let x=0;x<8;x++)for(let z=0;z<4;z++)
  box(scene,[0xc58559,0xbb724b,0xd0905d][(x+z)%3],2*x-7,-.02,2*z-5,1.985,.04,1.985)
 for(let x of [-4.5,3.8]){
  box(scene,red,x,.012,-1.65,5.3,.016,3.7)
  box(scene,honey,x,.022,-1.65,4.96,.012,3.36)
  box(scene,0x8d263b,x,.029,-1.65,4.8,.01,3.2)
  box(scene,honey,x,.036,-1.65,1.4,.01,1.4).rotation.y=.785
 }
 box(scene,pine,0,1.84,-6.1,16.35,3.7,.25)
 box(scene,oak,0,.5,-5.94,16,1,.14)
 for(let y of [.1,1,3.6])box(scene,honey,0,y,-5.87,16.3,.09,.12)
 for(let x of [-8,8]){
  box(scene,pine,x,1,-2,.25,2,8)
  box(scene,oak,x,2,-2,.35,.16,8.1)
  box(scene,honey,x,1.86,-2,.32,.06,8)
 }
 for(let x of [-5,-1,3,6.7]){
  box(scene,oak,x,2.06,-5.87,1.9,2.44,.2)
  box(scene,0xffce65,x,2.06,-5.74,1.57,2.11,.08,true)
  box(scene,dark,x,2.06,-5.68,.07,2.15,.09)
  box(scene,dark,x,2.06,-5.68,1.63,.07,.09)
 }
 for(let j=0;j<=48;j++){
  const y=3.65-.43*Math.abs(Math.sin(j*Math.PI/12))
  ball(scene,0x124434,j/3-8,y,-5.65,.52,.46,.44)
  ball(scene,[honey,cream,0xf65e53][j%3],j/3-8,y-.09,-5.42,.14,.14,.14,true)
 }
 for(const [x,z] of [[-9,-4],[9,-5],[-9,2],[9,3],[-8,6],[8,6]]){
  const g=group(scene,x,-.12,z);tree(g,false);g.scale.setScalar(z<0?1.55:1.1)
 }
 for(let j=0;j<6;j++)round(scene,0xb3cbdc,5,.006,2.4+j*.68,1.6,.018,.59)
 const garland=group(scene)
 for(let j=0;j<=32;j++){
  const x=-8+j*.5
  if(x>4&&x<6)continue
  ball(garland,j%2?0xffdd6a:0xff7858,x,.16+.1*Math.cos(x*2),2,.2,.2,.2,true)
 }
 garland.visible=happy
 const places={},lights=[]
 function present(g,x,y,z,w,c){
  box(g,c,x,y,z,w,w,w);box(g,honey,x,y,z,w*.16,w*1.04,w*1.04)
  box(g,honey,x,y+w*.506,z,w,.04,w*.16)
 }
 function lamp(g,y){
  ball(g,0xffd977,0,y,0,.55,.72,.55,true)
  cone(g,red,0,y+.46,0,.9,.44,.9)
 }
 for(const [key,i] of Object.entries(layout)){
  const [x,z]=coords(i),g=group(scene,x,.05,z)
  g.userData.tile=i;places[key]=g;shadow(g)
  if(key==='desk'||key==='abacus'||key==='tea'){
   box(g,oak,0,.85,0,1.8,.2,1.28)
   for(let a of [-.72,.72])for(let b of [-.48,.48])box(g,dark,a,.42,b,.16,.84,.16)
   if(key==='desk'){
    box(g,cream,0,.99,.22,.96,.08,.65)
    for(let j=0;j<4;j++)box(g,oak,-.12,1.04,.04+j*.1,.47,.01,.024)
    lamp(group(g,.57,1,-.38),.42)
   }else if(key==='tea'){
    for(let j=0;j<3;j++)round(g,[red,pine,cream][j],j*.53-.53,1.17,.1,.39,.45,.39)
    round(g,oak,0,1.4,.1,.32,.03,.32)
   }else{
    for(let a of [-.72,.72])box(g,oak,a,1.5,0,.12,1.2,.15)
    for(let j=0;j<4;j++){
     box(g,dark,0,1.12+j*.28,0,1.45,.05,.05)
     for(let b=0;b<4;b++)ball(g,j%2?red:honey,b*.22-.54+j*.14,1.12+j*.28,0,.22,.22,.22)
    }
   }
  }else if(key==='books'){
   box(g,oak,0,1.35,-.38,1.84,2.68,.55)
   for(let j=0;j<4;j++){
    box(g,dark,0,.14+.64*j,0,1.86,.1,.64)
    for(let k=0;k<8;k++)box(g,[red,pine,cream,0x40879b,honey][(j+k)%5],k*.21-.74,.44+j*.64,0,.18,.49-(k%3)*.05,.45)
   }
  }else if(key==='fire'){
   box(g,0x974236,0,1,-.3,1.9,2,.96)
   box(g,cream,0,2,-.3,2,.17,1.16)
   box(g,dark,0,.76,.22,1.37,1.26,.14)
   for(let j=-2;j<=2;j++)lights.push(cone(g,j%2?honey:0xff692e,j*.21,.53,.42,.42,1-Math.abs(j)*.2,.36,true))
  }else if(key==='sofa'){
   box(g,red,0,.41,0,1.85,.68,1.4);box(g,red,0,1,-.58,1.85,.9,.42)
   for(let a of [-.75,.75])box(g,0x8f2541,a,.77,0,.37,.53,1.38)
   box(g,cream,.26,1,-.22,.65,.57,.32).rotation.z=.22
  }else if(key==='tree')tree(g,true)
  else if(key==='piano'){
   box(g,dark,0,.94,-.24,1.85,1.8,.76)
   box(g,oak,0,1,.35,1.85,.23,.76)
   for(let j=0;j<12;j++){
    box(g,cream,j*.14-.78,1.15,.4,.127,.11,.62)
    if(j%3)box(g,dark,j*.14-.85,1.24,.28,.08,.1,.33)
   }
  }else if(key==='basket'){
   round(g,oak,0,.25,0,1.56,.5,1.15)
   ball(g,red,0,.47,0,1.43,.28,1.03)
  }else if(key==='lamp'){round(g,dark,0,1,0,.13,2,.13);lamp(g,2)}
  else if(key==='gift'){present(g,-.25,.53,0,1,red);present(g,.54,.35,.19,.68,pine)}
  else if(key==='snowman'){
   ball(g,snow,0,.67,0,1.37,1.46,1.37);ball(g,snow,0,1.58,0,1,1,1)
   round(g,red,0,1.21,0,1.04,.2,1.04);round(g,dark,0,2.13,0,.84,.57,.84)
   for(let a of [-.18,.18])ball(g,dark,a,1.7,.46,.09,.09,.09)
   cone(g,0xf48e26,0,1.54,.61,.21,.47,.21).rotation.x=1.57
  }
 }
 // Every completed verse adds a miniature to the snow-side display.
 const visitors=[]
 for(const order of groups){
  const n=order.n,x=-6.6+(n-1)*1.14
  const g=group(scene,x,.01,6.14);visitors.push(g)
  if(s.market?.[n-1]==='B'){
   const stand=group(scene,x,0,6.14)
   for(const side of [-.48,.48])box(stand,oak,side,.9,-.28,.07,1.8,.07)
   for(let j=-2;j<=2;j++)box(stand,j%2?cream:red,j*.21,1.82,0,.21,.15,.94)
  }
  round(g,pine,0,.1,0,1.04,.19,.85)
  if(n===5){
   for(let k=-1;k<=1;k++)round(g,honey,k*.23,.42,0,.31,.48,.31)
  }else if(n<8){
   const c=[0,oak,cream,0xf5a254,dark,0,snow,snow][n]
   ball(g,c,0,.49,0,.73,.57,.57)
   ball(g,c,.23,.78,0,.42,.43,.43)
   cone(g,honey,.32,.76,.23,.21,.32,.19).rotation.x=1.6
   ball(g,dark,.26,.85,.18,.064,.064,.064)
  }else{
   cone(g,n%2?red:pine,0,.65,0,.72,.95,.59)
   ball(g,cream,0,1.16,0,.46,.47,.46);cone(g,red,0,1.49,0,.55,.38,.55)
  }
 }
 // A lightweight snowfield uses one draw call.
 const flakes=new T.BufferGeometry()
 const points=[]
 for(let i=0;i<360;i++){
  const x=Math.sin(i*756.3)*17,z=Math.cos(i*39.73)*15
  if(Math.abs(x)>8||Math.abs(z)>6)points.push(x,Math.sin(31*i)*9,z)
 }
 flakes.setAttribute('position',new T.Float32BufferAttribute(points,3))
 const snowfield=new T.Points(flakes,new T.PointsMaterial({color:0xfff8e4,size:.085}))
 scene.add(snowfield)
 const agent=group(scene),coat=[red,pine,0x654ab2,0x19638c][Number(s.coat)]||red
 shadow(agent,.88,.56)
 const legs=[-.14,.14].map(x=>box(agent,dark,x,.32,0,.21,.53,.25))
 cone(agent,coat,0,1,0,.98,1.41,.78)
 for(let a of [-.37,.37])ball(agent,coat,a,.91,0,.23,.64,.29)
 round(agent,honey,0,1.24,0,.68,.15,.67)
 ball(agent,0xd99569,0,1.62,0,.84,.84,.82)
 for(let a of [-.15,.15])ball(agent,dark,a,1.64,.39,.077,.105,.07)
 round(agent,cream,0,1.92,0,.91,.17,.89);cone(agent,coat,0,2.25,0,.9,.62,.86)
 ball(agent,cream,0,2.56,0,.24,.24,.24)
 const cat=group(scene)
 ball(cat,0xde803b,0,.28,0,.5,.49,.78);ball(cat,0xee9642,0,.59,.29,.59,.55,.52)
 for(let a of [-.17,.17]){
  cone(cat,0xb56831,a,.89,.29,.23,.36,.23)
  ball(cat,dark,a*.69,.61,.53,.07,.09,.07)
 }
 const tail=ball(cat,oak,0,.48,-.4,.14,.85,.15)
 const sparkles=group(scene)
 for(let j=0;j<8;j++)box(sparkles,honey,Math.cos(j*.785),.4*(j%2),Math.sin(j*.785),.14,.14,.14,true).rotation.z=.785
 sparkles.visible=false
 let burst=0
 const ring=round(scene,0xf9bf50,0,.048,0,1.83,.015,1.8)
 ring.visible=false
 const ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0)
 let angle=.36,zoom=1
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const span=Math.max(20*Math.cos(angle)+15*Math.abs(Math.sin(angle)),17.5*w/h)/zoom
  camera.left=-span/2;camera.right=span/2;camera.top=span*h/w/2;camera.bottom=-camera.top
  camera.position.set(20*Math.sin(angle),19,20*Math.cos(angle));camera.lookAt(0,.7,0)
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  renderer.setSize(w,h,false)
 }
 function pick(e,build){
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},camera)
  if(!build){
   let obj=ray.intersectObjects(Object.values(places),true)[0]?.object
   while(obj){if(obj.userData.tile!=null)return obj.userData.tile;obj=obj.parent}
  }
  const v=ray.ray.intersectPlane(ground,new T.Vector3())
  return v&&Math.abs(v.x)<8&&Math.abs(v.z)<6?Math.floor((v.x+8)/2)+8*Math.floor((v.z+6)/2):null
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize()
 const grid=new T.GridHelper(16,8,0xf6c955,0xf6c955)
 grid.position.y=.074;grid.visible=false;scene.add(grid)
 return {
  pick,
  celebrate(key,lit){
   garland.visible=lit
   const [x,z]=coords(layout[key])
   sparkles.position.set(x,1.65,z);burst=1
  },
  view(turn,factor){angle=Math.max(-.8,Math.min(.8,angle+turn));zoom=Math.max(.8,Math.min(1.4,zoom*factor));resize()},
  mark(i){ring.visible=i!=null;if(i!=null)[ring.position.x,ring.position.z]=coords(i)},
  build(v){grid.visible=v},
  draw(now,from,to,f,hour){
   snowfield.position.y=4-(now*.00065)%8
   sparkles.visible=burst>0
   if(burst>0){
    sparkles.position.y+=.05;sparkles.rotation.y+=.12;sparkles.scale.setScalar(burst);burst-=.04
   }
   const [x,z]=coords(from??gate),[u,v]=coords(to??from)
   agent.position.set(x+(u-x)*f,.06+Math.sin(f*Math.PI)*.09,z+(v-z)*f)
   agent.rotation.y=to!=null?Math.atan2(u-x,v-z):.24
   legs.forEach((leg,j)=>leg.rotation.x=(j?1:-1)*Math.sin(f*Math.PI*2)*.65)
   const [cx,cz]=coords(layout.basket)
   cat.position.set(cx+.34*Math.sin(now*.001),.47,cz+.06);tail.rotation.z=.47*Math.sin(now*.005)
   lights.forEach((l,j)=>l.scale.y=.85+.15*Math.sin(now*.009+j))
   visitors.forEach((g,j)=>g.rotation.y=Math.sin(now*.002+j)*.45)
   scene.background=new T.Color(hour>=17?0x162643:0x41667b)
   sun.intensity=hour>=17?.7:2
   renderer.render(scene,camera)
  },
  dispose(final=false){observer.disconnect();flakes.dispose();snowfield.material.dispose();for(const res of [...palette.values(),...geos.values(),grid.geometry,grid.material])res.dispose();renderer.dispose();if(final)renderer.forceContextLoss()}
 }
}
