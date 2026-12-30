import * as T from 'three'

const mat=(color,emissive=0)=>new T.MeshStandardMaterial({color,emissive,metalness:.36,roughness:.27})
const light=color=>new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
function mesh(parent,geometry,material,x=0,y=0,z=0){
  const o=new T.Mesh(geometry,material)
  parent.add(o);o.position.set(x,y,z)
  return o
}

export function weapon(root,elbow){
  const hilt=new T.Group()
  elbow.add(hilt)
  hilt.position.set(0,-.336,0)
  const gold=mat(0xfbc452,0x6c2b0d)
  const jade=mat(0x1a3939,0x061516)
  const shaft=(r,h,y,m=gold)=>mesh(hilt,new T.CylinderGeometry(r,r,h,10),m,0,y,0)
  shaft(.037,.38,0,jade)
  for(let i=-3;i<=3;i++)shaft(.039,.012,i*.043)
  shaft(.062,.075,-.19)
  shaft(.158,.047,.175).scale.z=.52
  for(const k of [-1,1]){
    mesh(hilt,new T.BoxGeometry(.18,.042,.049),gold,.115*k,.207).rotation.z=k*.42
    mesh(hilt,new T.SphereGeometry(.035,8,5),jade,.18*k,.243)
  }
  const blade=new T.BufferGeometry()
  blade.setAttribute('position',new T.Float32BufferAttribute([
    -.053,.2,0,0,.2,.023,.053,.2,0,0,.2,-.023,
    -.033,1.30,0,0,1.30,.014,.033,1.30,0,0,1.30,-.014,0,1.53,0
  ],3))
  const ids=[]
  for(let j=0;j<4;j++){
    const k=(j+1)%4
    ids.push(j,k,j+4,k,k+4,j+4,j+4,k+4,8)
  }
  blade.setIndex(ids);blade.computeVertexNormals()
  const steel=mat(0xcbf8ff,0x487b88)
  steel.flatShading=true;steel.side=T.DoubleSide
  mesh(hilt,blade,steel)
  mesh(hilt,new T.BoxGeometry(.014,1.14,.051),light(0x76edff),0,.77)
  const shimmer=mesh(hilt,new T.BoxGeometry(.081,1.17,.069),light(0x6adfff),0,.78)
  const trail=mesh(root,new T.RingGeometry(1.19,1.84,36,1,0,2.32),light(0x9fddff),0,1.09,-.16)
  const rim=mesh(root,new T.RingGeometry(1.86,1.895,36,1,0,2.24),light(0xffedab),0,1.11,-.16)
  const ward=mesh(root,new T.RingGeometry(.67,.715,36),light(0x95eaff),0,1.01,-.77)
  return (f,armed,arm)=>{
    hilt.visible=!!armed
    ward.visible=!!armed&&f.guarding
    ward.material.opacity=f.parry?.84:.24
    trail.visible=rim.visible=!!f.swing
    if(!armed)return
    const phase=1-f.swing/.43,reverse=f.combo===2?-1:1
    shimmer.material.opacity=.13+.31*Math.sin(phase*Math.PI)
    arm.rotation.order='YXZ'
    arm.rotation.y=0
    if(f.swing>0){
      const u=T.MathUtils.smoothstep(phase,0,.83)
      arm.rotation.x=1.13+.4*Math.sin(u*Math.PI)
      arm.rotation.y=(u*2.15-1.34)*reverse
      arm.rotation.z=.12
      elbow.rotation.x=.20
      hilt.rotation.set(Math.PI-.12,0,0)
      for(const m of [trail,rim]){
        m.rotation.order='YXZ'
        m.rotation.set(-Math.PI/2+.20*reverse,(u*2.15-1.05)*reverse-.41,0)
        m.material.opacity=Math.sin(phase*Math.PI)**2*(m===trail?.35:.9)
        m.material.color.set(f.combo===3?0xffc455:m===trail?0x73ebff:0xfff5e4)
      }
    }else{
      arm.rotation.x=f.guarding?.92:.41
      arm.rotation.z=f.guarding?-.24:.36
      elbow.rotation.x=f.guarding?.9:.6
      hilt.rotation.set(f.guarding?-1.58:-.72,.08,f.guarding?.72:-1.26)
    }
  }
}

export function dangerRing(root){
  const ring=mesh(root,new T.RingGeometry(.95,1,48),light(0xff3910),0,.064,0)
  const edge=mesh(root,new T.RingGeometry(.52,.58,32),light(0xffde69),0,.068,0)
  const field=mesh(root,new T.CircleGeometry(2.44,24,Math.PI/2-.98,1.96),light(0xfc2812),0,.05,0)
  for(const o of [ring,edge,field])o.rotation.x=-Math.PI/2
  return g=>{
    ring.visible=edge.visible=field.visible=g.state==='windup'
    if(!ring.visible)return
    const k=g.timer/g.windup
    ring.scale.setScalar(.55+1.1*k)
    field.material.opacity=.15+.26*(1-k)
  }
}

export function sparks(scene){
  const count=96,buf=new T.BufferGeometry()
  const pos=new T.BufferAttribute(new Float32Array(count*3),3)
  const colors=new T.BufferAttribute(new Float32Array(count*3),3)
  buf.setAttribute('position',pos);buf.setAttribute('color',colors)
  const dust=new T.Points(buf,new T.PointsMaterial({vertexColors:true,size:.074,depthWrite:false,transparent:true,blending:T.AdditiveBlending}))
  dust.frustumCulled=false
  scene.add(dust)
  return effects=>{
    let i=0
    for(const e of effects){
      const t=e.age
      const c=new T.Color(e.type==='parry'||e.type==='block'?0x58dfff:e.type==='strike'?0xffbc3e:0xff5533).multiplyScalar(2.2*(1-t/.4))
      for(let j=0;j<24&&i<count;j++){
        const a=j*2.39,r=t*(1+j%5)
        pos.setXYZ(i,e.x+r*Math.cos(a),e.y+t*(j%8)-8*t*t,e.z+r*Math.sin(a))
        colors.setXYZ(i++,c.r,c.g,c.b)
      }
    }
    buf.setDrawRange(0,i);pos.needsUpdate=colors.needsUpdate=true
  }
}
