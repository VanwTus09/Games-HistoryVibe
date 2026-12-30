import * as T from 'three'

// Use the Blender UVs, shared scan textures and baked vertex tints. No external requests.
function finish(scan,gain){
 const m=new T.MeshStandardMaterial({
  vertexColors:true,roughness:.9,side:T.DoubleSide,
  ...(scan?{map:scan.map,normalMap:scan.normalMap,normalScale:scan.normalScale}:{})
 })
 m.color.setScalar(gain)
 return m
}
function plaster(scan){
 const m=finish(scan,1.54)
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 local;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   local=position;
   vMapUv+=instanceMatrix[3].xz*vec2(.107,.231);
   vNormalMapUv=vMapUv;
  `)
  shader.fragmentShader='varying vec3 local;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float grain=texture2D(map,vMapUv*.58).r;
   float wear=grain*.65+texture2D(map,vMapUv*2.65).r*.35;
   float foot=1.-smoothstep(.21,2.17,local.y);
   float erosion=1.-smoothstep(.08,.134,wear-foot*.155);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.177,.131)*(.74+grain),erosion*.87);
   diffuseColor.rgb*=1.-foot*.39;
  `)
 }
 return m
}

export function shops(scene,models,scans,sites){
 const materials={
  Wall:plaster(scans.wall),Wood:finish(scans.planks,3.14),Stone:finish(scans.street,1.51),
  Trim:finish(null,1.04),Tile:finish(scans.tile,1.66)
 }
 const dummy=new T.Object3D()
 models.traverse(o=>{
  if(!o.isMesh)return
  const [type,key]=o.name.split('_')
  const row=sites.filter(m=>type===m.type)
  const batch=new T.InstancedMesh(o.geometry,materials[key],row.length)
  batch.name=o.name
  batch.castShadow=batch.receiveShadow=true
  row.forEach(({x,z,h,tint,reverse},i)=>{
   dummy.position.set(x,0,z)
   dummy.rotation.y=reverse?Math.PI:row[i].rotation||0
   dummy.scale.set(1,h,1)
   dummy.updateMatrix()
   batch.setMatrixAt(i,dummy.matrix)
   batch.setColorAt(i,new T.Color(key==='Wall'?tint:0xffffff))
  })
  scene.add(batch)
 })
}
