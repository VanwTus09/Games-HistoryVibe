import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {shadow} from '../3d/world.js'
import {surfaceHeight} from './drive.js'
import {reach} from './human.js'

const pi=Math.PI, v=(...args)=>new T.Vector3(...args)
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,side:T.DoubleSide})

// Bake the bamboo, wicker, cords and their contents into one draw per moving part.
function workshop(){
 const parts=[]
 function add(g,c,x,y,z,scale=[1,1,1],rotation=[0,0,0]){
  g.scale(...scale).rotateX(rotation[0]).rotateY(rotation[1]).rotateZ(rotation[2]).translate(x,y,z)
  const colors=[],a=g.attributes.position,color=new T.Color(c)
  for(let i=0;i<a.count;i++){
   const dim=.92+.075*Math.sin(i*4.9)
   colors.push(color.r*dim,color.g*dim,color.b*dim)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  parts.push(g)
 }
 function cord(a,b,r,c){
  const p=v(...a),q=v(...b)
  const g=new T.CylinderGeometry(r,r,p.distanceTo(q),5,1,true)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),q.clone().sub(p).normalize()))
  add(g,c,...p.lerp(q,.5).toArray())
 }
 function hoop(r,y,c,w=.005){
  add(new T.TorusGeometry(r,w,4,32),c,0,y,0,[1,1,1],[pi/2,0,0])
 }
 function finish(){
  const mesh=new T.Mesh(mergeGeometries(parts),mat)
  mesh.castShadow=mesh.receiveShadow=true
  return mesh
 }
 return {add,cord,hoop,finish}
}

function tray(type){
 const {add,cord,hoop,finish}=workshop()
 const reed=0xc69b5c,base=-.965
 add(new T.CylinderGeometry(.285,.183,.198,32),0xa5743b,0,base+.099,0)
 for(let j=0;j<13;j++)hoop(.186+.0081*j,base+j*.016,j%2?reed:0xba8343,.008)
 for(let i=0;i<30;i++){
  const a=i*pi/15,s=Math.sin(a),c=Math.cos(a)
  cord([.187*s,base,.187*c],[.293*s,base+.193,.293*c],.005,0x805329)
  if(i%10===0){
   cord([0,0,0],[.305*s,base+.185,.305*c],.007,0x73512b)
   cord([.305*s,base+.185,.305*c],[.182*s,base,.182*c],.008,0x523221)
  }
 }
 hoop(.291,base+.196,0x714322,.014)
 hoop(.294,base+.205,0xd2ab67,.008)
 hoop(.182,base,0x633d1e,.012)
 for(let i=0;i<19;i++){
  const a=i*2.4,r=.051*Math.sqrt(i),x=Math.sin(a)*r,z=Math.cos(a)*r
  const y=base+.29-r*.39
  if(type===2){
   cord([x*.5,y-.11,z*.5],[x,y+.089,z],.005,0x69813d)
   for(let k=0;k<4;k++){
    const t=k*1.571+a
    add(new T.SphereGeometry(1,6,4),k?0xe9aa22:0xc56017,x+.019*Math.sin(t),y+.091,z+.019*Math.cos(t),[.032,.045,.025],[.84,t,0])
   }
  }else{
   const fruit=[[0xd77818,0xf0a036,0xe2952e],[0x70913d,0x959f46,0x547d37],[0],[0xb34038,0x9d2c2a,0xd6502d]][type]
   add(new T.SphereGeometry(1,10,7),fruit[i%3],x,y,z,[.053,.055,.052])
   cord([x,y+.048,z],[x+.007,y+.066,z],.003,0x553723)
  }
  if(type===2||i%2)add(new T.SphereGeometry(1,6,4),i%3?0x395d26:0x6a8736,x+.03,y+.05,z,[.018,.005,.049],[.72,a,.1])
 }
 return finish()
}

function shoulderPole(){
 const {cord,finish}=workshop()
 for(let i=-9;i<9;i++){
  const p=j=>[0,-.127*(j/9)**2,j*.107]
  cord(p(i),p(i+1),.021,0xcb9d58)
  if(i%3===0)cord(p(i),p(i+.11),.022,0x734522)
 }
 for(const k of [-1,1])cord([0,-.126,k*.962],[0,-.087,k*.978],.015,0x86572c)
 return finish()
}

function palmHat(){
 const {add,hoop,cord,finish}=workshop()
 add(new T.ConeGeometry(.337,.218,48,1,true),0xdcb97d,0,.203,0)
 for(let j=0;j<9;j++)hoop(.336-j*.034,.095+j*.022,j?0xb79660:0x795836,j?.0025:.005)
 for(let i=0;i<16;i++){
  const a=i*pi/8
  cord([0,.309,0],[.335*Math.sin(a),.096,.335*Math.cos(a)],.002,0xb9955b)
 }
 for(const k of [-1,1])cord([k*.226,.102,.021],[0,-.061,.096],.007,0x5a342f)
 return finish()
}

export const carrierIds=[1,5,7,13]
export function vendors(scene,gltf){
 const stock=[0,1,2,3].map(tray),hat=palmHat(),bamboo=shoulderPole()
 const source=gltf.scene.getObjectByName('Body')
 const fabrics=[0x733f50,0x2c6368,0x974038,0x404960,0x75452e].map(tint=>{
  const m=source.material.clone()
  m.roughness=1;m.metalness=0;m.map.anisotropy=4
  m.onBeforeCompile=shader=>{
   shader.uniforms.dye={value:new T.Color(tint)}
   shader.vertexShader='varying vec3 rest;\n'+shader.vertexShader.replace('#include <begin_vertex>','\n#include <begin_vertex>\n rest=position;')
   shader.fragmentShader='uniform vec3 dye; varying vec3 rest;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    float green=smoothstep(.009,.065,diffuseColor.g-diffuseColor.r);
    float sleeve=smoothstep(.218,.284,abs(rest.x))*(1.-smoothstep(.61,.63,abs(rest.x)));
    vec3 cotton=dye*(.47+diffuseColor.g*1.04);
    float check=step(.88,fract(rest.y*58.))+step(.9,fract(rest.x*58.));
    cotton+=vec3(.062,.055,.04)*check*(1.-smoothstep(1.5,5.,length(vViewPosition)));
    vec3 skin=diffuseColor.rgb*vec3(.74,.6,.5);
    diffuseColor.rgb=mix(skin,cotton,max(sleeve,green));
    if(rest.y<.173)diffuseColor.rgb*=.098;
    if(rest.y>1.44)diffuseColor.rgb*=.69;
   `)
  }
  return m
 })
 return (index,carrying=true)=>{
  const root=clone(gltf.scene),bone=name=>root.getObjectByName(name)
  const mesh=bone('Body')
  mesh.material=fabrics[index%fabrics.length]
  mesh.castShadow=mesh.receiveShadow=true
  mesh.boundingSphere=new T.Sphere(v(0,.9,0),1.19)
  const cap=hat.clone()
  cap.rotation.x=-.027
  cap.position.set(0,.072,-.019)
  bone('Head').add(cap)
  const mixer=new T.AnimationMixer(root)
  const action=mixer.clipAction(gltf.animations.find(a=>a.name===(carrying?'walk':'idle-subtle'))).play()
  action.paused=true
  scene.add(root)
  const shade=shadow(scene,.93)
  const shoulder=bone('LeftUpperArm'),elbow=bone('LeftLowerArm'),wrist=bone('LeftHand')
  const pole=carrying?bamboo.clone():null,baskets=[]
  if(carrying){
   root.add(pole)
   for(const k of [-1,1]){
    const type=carrierIds.indexOf(index)
    const basket=stock[(type+(k===1?2:1))%4].clone()
    root.add(basket)
    baskets.push({k,basket,shade:shadow(scene,.69)})
   }
  }
  const pivot=v(),target=v(),world=v()
  const head=bone('Head'),axis=v(0,1,0),look=new T.Quaternion()
  const neutral=head.quaternion.clone()
  const update=({x,z,yaw,distance},time)=>{
   const floor=surfaceHeight(x,z)
   root.position.set(x,floor+.014,z)
   root.rotation.y=yaw
   shade.position.set(x,floor+.007,z)
   const phase=carrying?distance/1.18:time/action.getClip().duration
   action.time=(phase%1)*action.getClip().duration
   if(!carrying)head.quaternion.copy(neutral)
   mixer.update(0)
   if(!carrying){
    // Reach over the counter and glance up between customers.
    const lift=.5+.5*Math.sin(time*1.93)
    head.quaternion.multiply(look.setFromAxisAngle(axis,.24*Math.sin(time*.83)))
    target.set(.218+.085*Math.cos(time*1.93),1.034+.127*lift,.28+.057*lift)
    root.localToWorld(target)
    reach(shoulder,elbow,wrist,target,v(.53,-1,-.15).applyQuaternion(root.quaternion))
    wrist.quaternion.multiply(root.quaternion)
    wrist.rotateY(-1.34)
    return
   }
   const t=phase*pi*2
   // Anchor the bow to the animated shoulder. Let the baskets hang in gravity.
   root.worldToLocal(shoulder.getWorldPosition(pivot))
   pole.position.copy(pivot).add(v(-.062,.057,.012))
   pole.rotation.x=.039*Math.sin(t-.63)
   pole.rotation.y=.056*Math.sin(t+.3)
   target.set(.035,-.043,.31).applyQuaternion(pole.quaternion).add(pole.position)
   root.localToWorld(target)
   reach(shoulder,elbow,wrist,target,v(.43,-1,.16).applyQuaternion(root.quaternion))
   wrist.quaternion.multiply(root.quaternion)
   wrist.rotateZ(1.71)
   for(const {k,basket,shade} of baskets){
    basket.position.set(0,-.11,k*.923).applyQuaternion(pole.quaternion).add(pole.position)
    basket.rotation.x=.068*Math.sin(2*t-.95+k*.4)
    basket.rotation.z=.082*Math.cos(t-.83+k*.17)
    world.set(0,-.965,0)
    basket.localToWorld(world)
    shade.position.set(world.x,surfaceHeight(world.x,world.z)+.006,world.z)
   }
  }
  update.inspect=()=>{
   const d=root.getWorldDirection(v())
   return {x:root.position.x,z:root.position.z,dx:d.x,dz:d.z,baskets:baskets.map(({basket})=>basket.rotation.z)}
  }
  return update
 }
}
