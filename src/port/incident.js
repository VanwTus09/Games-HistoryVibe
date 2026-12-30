import * as T from 'three'
import {glow} from '../3d/world.js'
import {createNPC} from './people.js'
import {survivor,waiting} from './game.js'

export function incident(scene,wreck){
 const fire=new T.Group(),person=createNPC(scene,0x558591,false)
 scene.add(fire)
 for(const k of [-1,1])wreck.getObjectByName('paddle'+k).visible=false
 const light=new T.PointLight(0xff7222,12,11,1.7)
 fire.add(light);light.position.y=1.15
 glow(fire,0,.65,0,7,0xff731e,.62)
 const flame=new T.ShaderMaterial({
  depthWrite:false,transparent:true,side:T.DoubleSide,
  uniforms:{time:{value:0}},
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec2 v;uniform float time;
   float hash(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
   }
   float noise(vec2 p){
    vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
    return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
   }
   void main(){
    vec2 p=vec2(v.x*8.+v.y*v.y*2.,v.y*3.-time*2.3);
    float w=noise(p)*.52+noise(p*2.1)*.27+noise(p*4.13)*.15+noise(p*8.7)*.06;
    float f=w-v.y*.7-pow(abs(v.x*2.-1.),3.)*.77;
    vec3 c=mix(vec3(.95,.18,.01),vec3(1.,.94,.48),smoothstep(.12,.48,f));
    gl_FragColor=vec4(c,smoothstep(.035,.23,f)*smoothstep(.0,.1,v.y)*(1.-smoothstep(.67,1.,v.y)));
   }`
 })
 const sheet=new T.PlaneGeometry(4,3.6)
 for(let i=0;i<3;i++){
  const o=new T.Mesh(sheet,flame);o.rotation.y=i*.94
  o.position.set((i-1)*1.29,1.69,i*.41-.36);fire.add(o)
 }
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128
 const ctx=canvas.getContext('2d')
 for(let i=0;i<130;i++){
  const r=38*Math.sqrt(i/130),x=64+r*Math.cos(i*2.4),y=64+r*Math.sin(i*2.4)
  const tint=ctx.createRadialGradient(x,y,0,x,y,26)
  tint.addColorStop(0,'#ffffff42');tint.addColorStop(1,'#ffffff00')
  ctx.fillStyle=tint;ctx.fillRect(0,0,128,128)
 }
 const texture=new T.CanvasTexture(canvas)
 const smoke=Array.from({length:24},()=>{
  const o=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false,color:0x312a29}))
  fire.add(o);return o
 })
 const bits=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(80*3),3)
 bits.setAttribute('position',pos)
 fire.add(new T.Points(bits,new T.PointsMaterial({size:.033,color:0xffb042})))
 const board=new T.Mesh(new T.BoxGeometry(1.45,.14,.48),new T.MeshStandardMaterial({color:0x855436}))
 scene.add(board)
 return (p,s,t,race)=>{
  const afloat=!race&&(!s.stage||waiting(s))
  board.visible=afloat
  if(afloat){
   board.position.set(survivor.x,-.525+.057*Math.sin(t*3),survivor.z-.34)
   board.rotation.z=.082*Math.sin(t*3)
   person(survivor.x,survivor.z,.21,t,false,board.position.y-1.13,'wave')
  }else if(s.stage===1&&s.saved&&p.boat&&!race){
   person(p.x+1.36*Math.sin(p.yaw),p.z+1.36*Math.cos(p.yaw),p.yaw,t,false,-.48,'sit')
  }else if(s.saved&&s.stage===2)person(35.38,-17.6,3.1,t,false)
  else if(s.saved&&s.stage>=3&&s.ending!=='profit')person(-40.6,4.15,3.4,t,false)
  else person(0,0,0,t,false,0,'hide')
  wreck.visible=fire.visible=!race&&s.stage<2
  if(!fire.visible)return
  wreck.position.set(19,-.73+.07*Math.cos(t*2),29.8)
  wreck.rotation.set(.13,1.28,.29);wreck.scale.setScalar(1.43)
  fire.position.set(19,-.33,29.8)
  light.intensity=19+Math.sin(t*17)*3+Math.sin(t*13)*3
  flame.uniforms.time.value=t
  smoke.forEach((o,i)=>{
   const a=(t*.17+i*.618)%1
   o.position.set(1.35*Math.sin(i*17+a*2)+6*a*a,1.4+12*a,Math.cos(i*1.7)+a)
   o.scale.setScalar(2+6*a);o.material.opacity=.47*(1-a)
   o.material.rotation=a+i
  })
  for(let i=0;i<pos.count;i++){
   const a=(t*.64+i*.618)%1
   pos.setXYZ(i,Math.sin(i*23+a*2)*2+a*1.8,.4+a*3.8,Math.cos(i*14-a))
  }
  pos.needsUpdate=true
 }
}
