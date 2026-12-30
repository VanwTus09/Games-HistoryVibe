import * as T from 'three'
import {pillars,height} from './logic.js'

// All lamps and leaves share geometry. Transparent light sprites use a single atlas.
export function ambience(scene,halo,initialLow){
  const point=(x,y,z)=>new T.Vector3(x,y,z)
  const object=new T.Object3D()
  let seed=183
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const instances=(geometry,material,poses)=>{
    const group=new T.InstancedMesh(geometry,material,poses.length)
    for(const [i,[x,y,z,w,h,d,c,angle=0]] of poses.entries()){
      object.position.set(x,y,z);object.scale.set(w,h,d);object.rotation.set(0,angle,0)
      object.updateMatrix();group.setMatrixAt(i,object.matrix)
      if(c)group.setColorAt(i,new T.Color(c))
    }
    scene.add(group)
    return group
  }
  const dark=new T.MeshBasicMaterial({color:0x28100c,map:halo,transparent:true,depthWrite:false,opacity:.87})
  const plane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
  instances(plane,dark,pillars.map(([x,z,r])=>[x,height(x,z)+.019,z,5*r,1,4.7*r]))
  const lamps=[],parts=[],glints=[],cables=[]
  const lamp=(x,y,z,s)=>{
    lamps.push([x,y,z,.277*s,.352*s,.277*s,'#ff5223'])
    for(const k of [-1,1]){
      parts.push([x,y+k*.306*s,z,.181*s,.076*s,.181*s,'#8b4d15'])
      parts.push([x,y+k*.215*s,z,.24*s,.027*s,.24*s,'#f4a243'])
    }
    parts.push([x,y-.446*s,z,.028*s,.22*s,.028*s,'#ba1f0a'])
    glints.push(x,y,z)
  }
  for(const side of [-1,1]){
    const x=side*2.69
    for(const z of [7.52,18.48]){
      parts.push([x,3.1,z,.058,3.34,.058,'#6b331c'])
      parts.push([x,4.77,z,.104,.19,.104,'#d78a42'])
    }
    let last
    for(let i=0;i<=40;i++){
      const u=i/40,z=7.52+u*10.96,y=4.67-3.16*u*(1-u)
      if(last)cables.push(...last,x,y,z)
      last=[x,y,z]
      if(i%8===0){
        cables.push(x,y,z,x,y-.24,z)
        lamp(x,y-.52,z,.89)
      }
    }
    for(const x of [3.05,5.96,8.5])lamp(x*side,4.12,-8.58,1.04)
    for(let j=0;j<21;j++){
      const x=side*(3.35+rand()*9.12),z=8.5+rand()*8.72
      parts.push([x,-.157,z,.151,.068,.151,'#772a1a'])
      parts.push([x,-.076,z,.084,.137,.084,'#ffb74d'])
      glints.push(x,.04,z)
    }
  }
  const body=instances(new T.SphereGeometry(1,14,11),new T.MeshStandardMaterial({
    roughness:.47,emissive:0xff2a03,emissiveIntensity:.65,flatShading:true
  }),lamps)
  instances(new T.CylinderGeometry(1,1,1,10),new T.MeshStandardMaterial({roughness:.61}),parts)
  const lines=new T.BufferGeometry()
  lines.setAttribute('position',new T.Float32BufferAttribute(cables,3))
  scene.add(new T.LineSegments(lines,new T.LineBasicMaterial({color:0x512417})))
  const sparks=new T.BufferGeometry()
  sparks.setAttribute('position',new T.Float32BufferAttribute(glints,3))
  const lights=new T.Points(sparks,new T.PointsMaterial({
    map:halo,size:2.34,color:0xff9516,transparent:true,opacity:.83,blending:T.AdditiveBlending,depthWrite:false
  }))
  scene.add(lights)
  // Wind-scattered fragments in the garden and along the canal.
  const leaves=Array.from({length:initialLow?92:216},()=>[rand()*40-20,rand()*10,rand()*39-14,.056+rand()*.066,rand()*6.28])
  const foliage=instances(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({flatShading:true}),
    leaves.map(([x,y,z,s],i)=>[x,y,z,s,.16*s,.59*s,['#d9480f','#ffba40','#e87628'][i%3]]))
  foliage.frustumCulled=false
  const points=new T.BufferGeometry(),count=initialLow?320:1030
  const drops=Array.from({length:count},()=>[rand()*35-17.5,rand()*15,rand()*35-17.5])
  const coords=new T.BufferAttribute(new Float32Array(count*6),3)
  points.setAttribute('position',coords)
  const rain=new T.LineSegments(points,new T.LineBasicMaterial({color:0xc4e5f6,transparent:true,opacity:.34,depthWrite:false}))
  rain.frustumCulled=false;scene.add(rain)
  const torch=new T.PointLight(0xffab49,0,4.6,1.65)
  const gleam=new T.PointLight(0x60deff,0,5.7,1.84)
  const lightning=new T.DirectionalLight(0xb2d8ff,0)
  lightning.position.copy(point(20,28,14))
  scene.add(torch,gleam,lightning)
  let storm=0
  return (t,dt,player,f,night)=>{
    storm+=((f.wave===2||night?1:0)-storm)*(1-Math.exp(-dt*2))
    lights.material.opacity=.81+.12*Math.sin(t*2.7)
    body.material.emissiveIntensity=.58+.12*Math.cos(t*3.8)+.39*storm
    leaves.forEach(([x,y,z,s,a],i)=>{
      const drift=t*(1.16+.19*Math.sin(a))
      object.position.set((x+20+drift)%40-20,10-((y+t*.93)%10),z+1.08*Math.sin(t+a))
      object.rotation.set(a+t*2,t*1.05,i+1.23*t)
      object.scale.set(s,s*.185,s*.6);object.updateMatrix()
      foliage.setMatrixAt(i,object.matrix)
    })
    foliage.instanceMatrix.needsUpdate=true
    rain.visible=storm>.04
    if(rain.visible){
      rain.material.opacity=storm*.39
      drops.forEach(([dx,dy,dz],i)=>{
        const y=14-(dy+t*13)%15,x=player.x+dx-y*.18,z=player.z+dz
        const ceiling=z< -8&&Math.abs(x)<10?9:z< -3&&Math.abs(x)>10?5:0
        const h=y<ceiling?-5:y
        coords.setXYZ(2*i,x,h,z);coords.setXYZ(2*i+1,x-.063,h+.36,z+.04)
      })
      coords.needsUpdate=true
    }
    const y=height(player.x,player.z)+1.23
    torch.position.set(player.x,y+.4,player.z+.86)
    torch.intensity=night?2.62:1.35
    gleam.position.set(player.x-1.1*Math.sin(player.yaw),y,player.z-1.1*Math.cos(player.yaw))
    gleam.intensity=f.swing?11*Math.sin(f.swing/.43*Math.PI):f.parry>0?8:f.guarding?3:0
    lightning.intensity=f.flash>.2?Math.max(0,Math.sin(f.flash*16))*f.flash*2.24:0
    return storm
  }
}
