import * as T from 'three'
import {shadow,glow,halo} from './world.js'
import {height} from './logic.js'
export function actor(scene,root,guard=false){
  const prefix=guard?'Watch':'Envoy'
  const get=part=>root.getObjectByName(prefix+part)
  const arms=['L','R'].map(key=>['Arm','Elbow','Hip','Knee'].map(k=>get(k+key)))
  const scarf=[]
    if(!guard){
    for(const k of [-1,1]){
      const geom=new T.PlaneGeometry(.112,1.13,2,10)
      const mesh=new T.Mesh(geom,new T.MeshStandardMaterial({color:0xdb1010,emissive:0x540502,side:T.DoubleSide}))
      mesh.castShadow=true;root.add(mesh)
      scarf.push([geom,k])
    }
  }
  let cone
  if(guard){
    cone=new T.Mesh(new T.CircleGeometry(5.3,32,Math.PI/2-.61,1.22),
      new T.MeshBasicMaterial({color:0xff9126,map:halo,transparent:true,opacity:.7,depthWrite:false,blending:T.AdditiveBlending}))
    cone.rotation.x=-Math.PI/2;cone.position.y=.052;root.add(cone)
    const arc=new T.Mesh(new T.RingGeometry(5.23,5.27,36,1,Math.PI/2-.61,1.22),new T.MeshBasicMaterial({color:0xffbc62,transparent:true,opacity:.45,depthWrite:false}))
    arc.rotation.x=-Math.PI/2;arc.position.y=.052;root.add(arc)
  }
  const sh=shadow(scene,1.68)
  let phase=0,weight=0
  return (p,speed,dt,t,dash=0)=>{
    const h=height(p.x,p.z)
    sh.position.set(p.x,h+.055,p.z)
    phase+=dt*(4.36+speed*1.85)
    weight+=((speed>.2?1:0)-weight)*(1-Math.exp(-dt*16))
    const sway=Math.sin(phase)*weight
    root.position.set(p.x,h+.034*Math.abs(sway)+.012*Math.sin(t*3)-dash*.17,p.z)
    root.rotation.order='YXZ';root.rotation.y=p.yaw
    root.rotation.z=.025*sway
    root.rotation.x=-.03*speed-dash*.22
    const stride=guard ? .47:Math.min(.72,.3+speed*.063)
    arms.forEach(([arm,elbow,hip,knee],j)=>{
      const k=j===0?-1:1,cycle=phase+j*Math.PI
      hip.rotation.x=Math.sin(cycle)*stride*weight+.12*weight
      knee.rotation.x=-.03-weight*(.14+.72*Math.max(0,-Math.cos(cycle)))
      arm.rotation.x=-Math.sin(cycle)*(guard&&j===1 ? .06:.47)*weight
      arm.rotation.z=.095*k
      elbow.rotation.x=guard&&j===1?1.57:.19+.5*weight
    })
    for(const [g,k] of scarf){
      const attr=g.attributes.position
      for(let i=0;i<attr.count;i++){
        const v=(i/3|0)*.1
        attr.setXYZ(i,(i%3-1)*.059+.079*k+v*(.25*k+.12*Math.sin(v*4+t*5.7)),1.43-v*(.94-weight*.29)+.073*v*Math.sin(t*6+v*7+k),.15+.29*v**.35+.723*weight*v+.06*v*Math.sin(v*6-t*6))
      }
      attr.needsUpdate=true;g.computeVertexNormals()
    }
  }
}
export function createRelic(scene,r,i){
  const base=new T.Group(),col=new T.Color(r.color)
  base.position.set(r.x,height(r.x,r.z)+1.37,r.z)
  const metal=new T.MeshStandardMaterial({color:0xffc36a,roughness:.27,metalness:.35,emissive:0x63310a})
  const band=new T.MeshBasicMaterial({color:col})
  const plinth=new T.Mesh(new T.CylinderGeometry(.36,.47,.48,8),new T.MeshStandardMaterial({color:0x48454b}))
  plinth.position.set(r.x,height(r.x,r.z)+.23,r.z);plinth.castShadow=true
  if(i===0)scene.add(plinth)
  const body=new T.Mesh(new T.BoxGeometry(.36,.252,.36),metal)
  base.add(body)
  const top=new T.Mesh(new T.TorusGeometry(.146,.039,8,22),metal)
  top.position.y=.245;base.add(top)
  const stripe=new T.Mesh(new T.BoxGeometry(.369,.042,.369),band);base.add(stripe)
  for(const n of [0,1]){
    const ring=new T.Mesh(new T.TorusGeometry(.54+n*.131,.012,6,48),band)
    ring.rotation.x=n*.48;ring.rotation.y=n*1.57;base.add(ring)
  }
  glow(base,0,0,0,2.9,r.color,.77)
  const p=new T.PointLight(r.color,3,4);base.add(p)
  scene.add(base)
  return (t,owned)=>{
    base.visible=!owned
    plinth.visible=!owned
    base.position.y=height(r.x,r.z)+1.37+.144*Math.sin(t*2+i)
    base.rotation.y=t*1.14+i*2
  }
}

