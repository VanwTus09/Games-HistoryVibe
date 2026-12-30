import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {shadow} from '../3d/world.js'

const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide})
const skin=0xae7150,hair=0x271f1c
// Build a single mesh per animated limb. The profiles are in metres, bottom to top.
export function createNPC(scene,shade,hat=true){
 const root=new T.Group(),legs=[],arms=[],sh=shadow(scene,1.12)
 const dye=new T.Color(shade).lerp(new T.Color(0x524236),.25).multiplyScalar(.74)
 const parts=[]
 function add(geo,c,x,y,z,w,h,d,angle=0){
  geo.scale(w,h,d);geo.rotateZ(angle);geo.translate(x,y,z)
  const a=geo.attributes.position,col=[],rgb=new T.Color(c)
  for(let i=0;i<a.count;i++)col.push(rgb.r,rgb.g,rgb.b)
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  parts.push(geo.toNonIndexed())
 }
 const oval=(...args)=>add(new T.SphereGeometry(1,12,8),...args)
 function profile(c,rings,d=1,folds=0){
  const g=new T.LatheGeometry(rings.map(([r,y])=>new T.Vector2(r,y)),24)
  const a=g.attributes.position
  if(folds)for(let i=0;i<a.count;i++){
   const u=Math.atan2(a.getX(i),a.getZ(i))
   a.setZ(i,a.getZ(i)*(1+folds*Math.cos(u*10+a.getY(i))))
  }
  g.computeVertexNormals()
  add(g,c,0,0,0,1,1,d)
 }
 function joint(x=0,y=0){
  const mesh=new T.Mesh(mergeGeometries(parts),cloth)
  parts.length=0;mesh.position.set(x,y,0)
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
  return mesh
 }
 for(const k of [-1,1]){
  profile(0x302c32,[[.061,-.73],[.096,-.7],[.102,-.42],[.089,-.35],[.115,-.21],[.09,0]],1.11,.08)
  oval(0x39281f,0,-.762,-.041,.083,.055,.148)
  legs.push(joint(k*.111,.81))
  profile(dye,[[.086,-.53],[.098,-.51],[.079,-.32],[.092,-.28],[.077,-.22],[.096,-.059],[.073,.006],[.01,.045]],1.1,.07)
  oval(skin,0,-.583,-.012,.046,.095,.054)
  const arm=joint(k*.214,1.325);arm.rotation.z=k*.112;arms.push(arm)
 }
 profile(dye,[[.279,.39],[.281,.418],[.208,.82],[.183,.99],[.212,1.23],[.242,1.326],[.19,1.37],[.101,1.413]],.72,.073)
 profile(0x482b26,[[.204,.906],[.198,.97],[.195,.988]],.76)
 profile(0xb69464,[[.196,.968],[.196,.981]],.77)
 oval(0xc7a773,.047,1.262,-.137,.009,.127,.009,-.51)
 oval(skin,0,1.416,0,.073,.122,.072)
 profile(skin,[[.024,1.453],[.072,1.473],[.112,1.545],[.12,1.602],[.113,1.658],[.05,1.71]],1.09)
 oval(skin,0,1.548,-.134,.018,.034,.021)
 oval(0x783e31,0,1.509,-.112,.033,.005,.009)
 for(const k of [-1,1]){
  oval(skin,k*.112,1.551,0,.017,.036,.023)
  oval(hair,k*.05,1.575,-.117,.021,.006,.006)
  oval(hair,k*.05,1.596,-.116,.031,.006,.006,k*.065)
 }
 oval(hair,0,1.649,.019,.13,.1,.141)
 oval(hair,0,1.575,.092,.122,.123,.081)
 oval(hair,0,1.639,.178,.069,.079,.078)
 if(hat){
  profile(0xbd965a,[[.396,1.657],[.4,1.67],[.21,1.798],[.022,1.907],[0,1.909]])
  profile(0x674630,[[.398,1.656],[.403,1.667]])
  for(const k of [-1,1])oval(0x47302a,.128*k,1.555,-.032,.008,.154,.009,-.42*k)
 }
 joint();scene.add(root)
 return (x,z,a,t,moving,y=.01,pose='')=>{
  root.visible=pose!=='hide';sh.visible=!pose
  if(!root.visible)return
  root.position.set(x,y+Math.abs(Math.sin(t*5))*(moving?.029:.005),z)
  sh.position.set(x,.023,z);root.rotation.y=a
  legs.forEach((l,i)=>{
   const stride=moving?Math.sin(t*5+Math.PI*i)*.35:0
   l.rotation.x=pose==='sit'?1.22:stride
   arms[i].rotation.x=pose==='wave'?(i?2.64+Math.sin(t*6)*.41:1.22):pose==='sit'?.85:.13-stride*.76
  })
 }
}
