import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {shadow} from '../3d/world.js'
import {clamp,pi} from '../port/game.js'
import {jumpSeconds,jumpHeight,surfaceHeight} from './drive.js'

const v=(...args)=>new T.Vector3(...args)
const follow=(rate,dt)=>1-Math.exp(-rate*dt)

// Solve a two-bone chain in model space. Keep segment lengths intact and
// choose the elbow/knee plane with a pole direction. The source bind axes are identity.
export function reach(a,b,c,target,pole){
 const origin=a.getWorldPosition(v()),direction=target.clone().sub(origin)
 const ab=b.position.length(),bc=c.position.length()
 const d=clamp(direction.length(),Math.abs(ab-bc)+.001,ab+bc-.001)
 direction.normalize()
 const along=(ab*ab-bc*bc+d*d)/(2*d)
 pole.addScaledVector(direction,-pole.dot(direction)).normalize()
 const first=direction.clone().multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,ab*ab-along*along)))
 const second=direction.multiplyScalar(d).sub(first)
 const parent=a.parent.getWorldQuaternion(new T.Quaternion())
 const upper=new T.Quaternion().setFromUnitVectors(b.position.clone().normalize(),first.normalize())
 const lower=new T.Quaternion().setFromUnitVectors(c.position.clone().normalize(),second.normalize())
 a.quaternion.copy(parent.invert().multiply(upper))
 b.quaternion.copy(upper.invert().multiply(lower))
 c.quaternion.copy(lower.invert())
}

function seat(root,cycle){
 const node=n=>root.getObjectByName(n)
 const hips=node('Hips')
 hips.position.set(0,cycle?.95:.908,cycle?-.173:-.107)
 node('Spine').rotation.x=cycle?.22:.152
 node('Chest').rotation.x=.073
 node('Neck').rotation.x=-.157
 for(const [side,k] of [['Left',1],['Right',-1]]){
  const bone=n=>node(side+n)
  reach(bone('UpperLeg'),bone('LowerLeg'),bone('Foot'),
   v(k*.182,.327,.024),v(k*.27,0,1))
  reach(bone('UpperArm'),bone('LowerArm'),bone('Hand'),
   v(k*.294,1.04,.327),v(k*.5,-1,-.44))
  bone('Hand').rotateX(-.5)
 }
 const tracks=[new T.VectorKeyframeTrack('Hips.position',[0],hips.position.toArray())]
 root.traverse(o=>{if(o.isBone)tracks.push(new T.QuaternionKeyframeTrack(o.name+'.quaternion',[0],o.quaternion.toArray()))})
 if(!cycle)return new T.AnimationClip('ride',1,tracks)
 // Sample both cranks once in bike space. Passing cyclists only play the clip.
 const times=Array.from({length:33},(_,i)=>i/32)
 const pedal=tracks.filter(track=>!/(Leg|Foot)/.test(track.name))
 for(const [side,k] of [['Left',1],['Right',-1]]){
  const bones=['UpperLeg','LowerLeg','Foot'].map(n=>node(side+n))
  const values=bones.map(()=>[])
  for(const time of times){
   const t=2*pi*time
   reach(...bones,v(.148*k,.399+.125*k*Math.sin(t),.015+.125*k*Math.cos(t)),v(k*.22,0,1))
   bones.forEach((bone,i)=>values[i].push(...bone.quaternion.toArray()))
  }
  bones.forEach((bone,i)=>pedal.push(new T.QuaternionKeyframeTrack(bone.name+'.quaternion',times,values[i])))
 }
 return new T.AnimationClip('pedal',1,pedal)
}

export function prepareHuman(gltf){
 const root=gltf.scene,mesh=root.getObjectByName('Body')
 const ao=Uint8Array.from(atob(ASSETS.bodyAO),c=>c.charCodeAt(0))
 if(!mesh?.isSkinnedMesh||ao.length!==mesh.geometry.attributes.position.count)throw Error('Mismatched character assets')
 mesh.geometry.setAttribute('cavity',new T.BufferAttribute(ao,1,true))
 const mat=mesh.material
 mat.aoMap=mat.roughnessMap
 mat.roughness=1;mat.metalness=0;mat.normalScale.setScalar(1.12)
 mat.map.anisotropy=4
 // Blue jeans and cotton stay matte. Use the skin mask only on exposed skin,
 // retaining texture detail and specular variation across the face and arms.
 const shade=(material,dye)=>{
  material.onBeforeCompile=shader=>{
   shader.uniforms.dyeColor={value:new T.Color(dye)}
   shader.vertexShader='attribute float cavity; varying float bakedAO; varying float heightRest;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    bakedAO=cavity; heightRest=position.y;
   `)
   shader.fragmentShader='uniform vec3 dyeColor; varying float bakedAO; varying float heightRest;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    float skin=smoothstep(.015,.115,diffuseColor.r-diffuseColor.g)*smoothstep(.63,.72,heightRest);
    float cotton=smoothstep(.009,.045,diffuseColor.g-max(diffuseColor.r,diffuseColor.b));
    // Dye over the cotton texture, keeping seam highlights.
    vec3 dye=dyeColor*pow(max(.01,diffuseColor.g/.173),1.65);
    diffuseColor.rgb=mix(diffuseColor.rgb,dye,cotton);
    float grain=fract(52.982*fract(dot(floor(vMapUv*4096.),vec2(.06711,.00583))));
    diffuseColor.rgb*=1.+(grain-.5)*(.05+.14*cotton)*(1.-smoothstep(.3,1.4,fwidth(vMapUv.x)*4096.));
    roughnessFactor=clamp(roughnessFactor-.19*skin,.49,.93);
    diffuseColor.rgb*=mix(vec3(.88,.88,.9),vec3(.79,.68,.58),skin)*mix(.53,1.,bakedAO);
    // Each eye covers only a few texels. Restore the wet highlight at close
    // range, keeping the original UVs and eyelid creases in the albedo.
    vec2 texel=vMapUv*2048.;
    vec2 eye=texel.y<800.?(texel-vec2(1630.8,142.1)).yx:(vec2(1744.1,1444.2)-texel).yx;
    float detail=1.-smoothstep(1.35,2.9,length(vViewPosition));
    if(detail>0. && abs(eye.x)<12. && abs(eye.y)<8.){
     float shape=eye.y+.024*eye.x*eye.x;
     float wet=(1.-smoothstep(.76,1.12,length(vec2(eye.x*.104,shape*.29))))*detail;
     float iris=1.-smoothstep(3.36,4.48,length(eye));
     vec3 tint=mix(vec3(.41,.35,.30),diffuseColor.rgb*.38+vec3(.023,.012,.006),iris);
     tint*=1.-.55*(1.-smoothstep(1.5,2.1,length(eye)));
     tint+=.72*(1.-smoothstep(.26,.98,length(eye-vec2(-1.18,1.23))));
     diffuseColor.rgb=mix(diffuseColor.rgb,tint,wet);
     diffuseColor.rgb*=1.-.61*detail*(1.-smoothstep(.3,1.58,abs(shape-3.28)))*(1.-smoothstep(5.,10.,abs(eye.x)));
     roughnessFactor=mix(roughnessFactor,.29,wet);
    }
   `).replace('#include <aomap_fragment>',`
    #include <aomap_fragment>
    // A soft window of sky and warm bounce from the sunlit storefronts.
    // Evaluate against the mapped normal so fabric relief survives in shadow.
    vec3 n=inverseTransformDirection(normal,viewMatrix);
    float sky=max(0.,dot(n,normalize(vec3(-.37,.61,-.81))));
    float wall=max(0.,dot(n,normalize(vec3(.4,.38,.91))));
    vec3 fill=vec3(.47,.59,.78)*sky*sky+vec3(.59,.42,.28)*wall*wall;
    reflectedLight.indirectDiffuse=(reflectedLight.indirectDiffuse*.69+diffuseColor.rgb*fill)*bakedAO;
    float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    reflectedLight.indirectSpecular+=rim*bakedAO*(.008+.068*sky+.031*wall)*vec3(.93,.88,.75);

   `)
  }
 }
 shade(mat,0x3a4f57)
 const clothes=[0x884d3d,0x957b52,0x42414b,0x9a8476,0x53694b,0x563849].map(c=>{
  const fabric=mat.clone()
  shade(fabric,c)
  return fabric
 })
 mesh.castShadow=mesh.receiveShadow=true
 mesh.frustumCulled=false
 const clips=Object.fromEntries(gltf.animations.map(c=>[c.name,c]))
 // Tuck the elbows in on the retargeted downswing. Correct each key once so
 // the mixer can interpolate through starts and stops without accumulating drift.
 for(const clip of [clips.walk,clips.jog,clips.sprint]){
  const tuck=clip===clips.walk?.083:.252
  for(const track of clip.tracks){
   if(!track.name.endsWith('UpperArm.quaternion'))continue
   const rot=new T.Quaternion().setFromAxisAngle(v(0,0,1),track.name.startsWith('Left')?-tuck:tuck)
   const q=new T.Quaternion()
   for(let i=0;i<track.values.length;i+=4)q.fromArray(track.values,i).premultiply(rot).toArray(track.values,i)
  }
 }
 clips.ride=seat(clone(root),false)
 clips.pedal=seat(clone(root),true)
 return {root,clips,clothes}
}

// A subset of the actual shoe vertices follows the skin, even during crossfades.
function soleSamples(geometry){
 const a=geometry.attributes.position,feet=[[],[]]
 for(let i=0;i<a.count;i++)if(a.getY(i)<.04)feet[+(a.getX(i)>0)].push(i)
 return feet.map(indices=>{
  const samples=new Set()
  for(let j=0;j<12;j++){
   const angle=j*pi/6
   let best=-Infinity,id
   for(const i of indices){
    const score=a.getX(i)*Math.sin(angle)+a.getZ(i)*Math.cos(angle)-a.getY(i)*3
    if(score>best){best=score;id=i}
   }
   samples.add(id)
  }
  return [...samples]
 })
}

export function human(parent,asset,cyclist=0){
 const root=clone(asset.root),body=root.getObjectByName('Body')
 const bone=n=>root.getObjectByName(n)
 const ride=cyclist>0?asset.clips.pedal:asset.clips.ride
 const mixer=new T.AnimationMixer(root)
 if(cyclist){
  dress(root,asset,Math.abs(cyclist))
  const action=mixer.clipAction(ride).play()
  action.paused=true
  root.rotation.y=pi;parent.add(root)
  return p=>{
   action.time=p.roll*2.9/(2*pi)%1
   mixer.update(0)
  }
 }
 root.rotation.y=pi;parent.add(root)
 const chest=bone('Chest'),head=bone('Head')
 const {walk,jog,sprint,'idle-subtle':idle,'jump-2':jump}=asset.clips
 const actions=[idle,walk,jog,sprint,jump,ride].map(clip=>{
  const action=mixer.clipAction(clip).play()
  action.paused=true
  action.setEffectiveWeight(0)
  return action
 })
 const contacts=soleSamples(body.geometry).map(indices=>{
  const blob=shadow(parent.parent,.39)
  blob.scale.set(.25,.43,1)
  return {indices,blob,point:v()}
 })
 const temp=v(),weights=[0,0,0,0,0,0]
 let phase=0,clock=0,pace=0,lift=0,wasRiding=false
 const floor=()=>{let lowest=Infinity
  for(const foot of contacts){
   let y=Infinity
   for(const i of foot.indices){
    body.getVertexPosition(i,temp).applyMatrix4(body.matrixWorld)
    if(temp.y<y){y=temp.y;foot.point.copy(temp)}
   }
   lowest=Math.min(lowest,y-surfaceHeight(foot.point.x,foot.point.z))
  }
  return lowest
 }
 const animate=(p,dt)=>{
  const speed=Math.max(0,p.actual||0)
  clock+=dt
  pace+=(speed-pace)*follow(39,dt)
  const airborne=p.jump>0
  const toRun=clamp((pace-1.52)/1.74,0,1),toSprint=clamp((pace-3.26)/2.59,0,1)
  const walking=clamp(pace/.94,0,1)
  const j=airborne?Math.min(1,p.jump/.095,(jumpSeconds-p.jump)/.145):0
  const k=1-j
  weights[0]=(1-walking)*k;weights[1]=(walking-toRun)*k
  weights[2]=(toRun-toSprint)*k;weights[3]=toSprint*k;weights[4]=j
  // Keep the support leg in phase as the blend crosses each gait boundary.
  const stride=1.18+toRun*.95+toSprint*.38
  phase=(phase+dt*speed/stride)%1
  if(pace<.01)phase=0
  actions.forEach((a,i)=>{
   a.weight=p.riding?+(i===5):weights[i]
   a.enabled=a.weight>0
   if(a.enabled)a.time=i===0?clock%idle.duration:i===4?jump.duration*p.jump/jumpSeconds:i===5?0:phase*a.getClip().duration
  })
  mixer.update(0)
  root.position.y=0
  if(p.riding){
   for(const f of contacts)f.blob.visible=false
   chest.rotation.z=p.lean*.21
   chest.rotation.x=.073+.009*Math.sin(clock*2.2)
   head.rotation.y=p.lean*.35+.04*Math.sin(clock*1.29)
   wasRiding=true
   return
  }
  parent.updateMatrixWorld(true)
  const lowest=floor()
  const airborneHeight=jumpHeight(p.jump)
  const hover=Math.max(0,lowest)
  const target=-lowest+Math.min(hover,.122)*toRun*(1-j)+j*hover+airborneHeight
  lift=wasRiding||dt===0?target:Math.max(target-.018,lift+(target-lift)*follow(24,dt))
  wasRiding=false
  root.position.y=lift
  for(const f of contacts){
   const {blob,point}=f,ground=surfaceHeight(point.x,point.z)
   const gap=Math.max(0,point.y+lift-ground)
   blob.position.set(point.x,ground+.006,point.z)
   blob.rotation.z=-p.yaw
   blob.material.opacity=.86*clamp(1-gap/.24,0,1)
   blob.visible=gap<.24
  }
 }
 animate.inspect=()=>({
  bones:body.skeleton.bones.length,
  weights:Object.fromEntries(actions.map(a=>[a.getClip().name,a.getEffectiveWeight()])),
  clearance:contacts.map(({point})=>point.y+lift-surfaceHeight(point.x,point.z))
 })
 animate.hide=()=>contacts.forEach(f=>f.blob.visible=false)
 return animate
}

const straw=new T.MeshStandardMaterial({color:0xb99153,side:T.DoubleSide,roughness:.96})
const brim=new T.ConeGeometry(.35,.214,40,1,true)
function dress(root,asset,index){
 const mesh=root.getObjectByName('Body')
 mesh.material=asset.clothes[index%asset.clothes.length]
 // A fixed bound covers every pose without reskinning the entire mesh on CPU.
 mesh.boundingSphere=new T.Sphere(v(0,.96,0),1.26)
 mesh.frustumCulled=true
 if(index%3!==1){
  const hat=new T.Mesh(brim,straw)
  hat.position.set(0,.271,-.016)
  hat.rotation.x=-.047
  hat.castShadow=true
  root.getObjectByName('Head').add(hat)
 }
}

export function pedestrian(scene,asset,index){
 const root=clone(asset.root),mixer=new T.AnimationMixer(root)
 const action=mixer.clipAction(asset.clips.walk).play()
 action.paused=true
 const blob=shadow(scene,.87)
 const size=.89+(index*7%13)*.01
 dress(root,asset,index)
 root.scale.set(size*(.94+.05*(index%4)),size,size)
 scene.add(root)
 let last=-1
 const move=({x,z,yaw,distance:travel},time,player)=>{
  const distance=Math.hypot(x-player.x,z-player.z)
  if(time-last<(distance>28?1/12:distance>14?1/24:0))return
  last=time
  const y=surfaceHeight(x,z)
  root.position.set(x,y+.01,z)
  root.rotation.y=yaw
  blob.position.set(x,y+.005,z)
  action.time=(travel/(1.18*size)%1)*asset.clips.walk.duration
  mixer.update(0)
 }
 move.inspect=()=>{
  const d=root.getWorldDirection(v())
  return {x:root.position.x,z:root.position.z,dx:d.x,dz:d.z}
 }
 return move
}
