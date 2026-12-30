import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

const source=new T.TextureLoader()
const load=(name,normal=false)=>{
 const tex=source.load(ASSETS.surfaces[name+'.jpg'])
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.anisotropy=4
 if(!normal)tex.colorSpace=T.SRGBColorSpace
 return tex
}
function scanned(id,meters,roughness,bump){
 const mat=new T.MeshStandardMaterial({
  map:load(id+'-Diffuse'),normalMap:load(id+'-nor_gl',true),
  roughness,normalScale:new T.Vector2(bump,bump)
 })
 // Build UVs in metres on each face of each instance instead of stretching one scan over a facade.
 mat.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   vec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   vec2 size=abs(normal.y)>.7?sc.xz:abs(normal.x)>.7?sc.zy:sc.xy;
   vec2 coord=(uv-.5)*size;
   vec2 shift=instanceMatrix[3].xz+instanceMatrix[3].y*vec2(.83,.37);
   if(${id.includes('planks')?'true':'false'}&&size.y>size.x)coord=vec2(-coord.y,coord.x);
   vMapUv=(coord+shift)/${meters.toFixed(2)};
   vNormalMapUv=vMapUv;
  `)
 }
 mat.customProgramCacheKey=()=>id
 return mat
}
export function surfaces(){
 return {
  planks:scanned('weathered_brown_planks',3.3,.77,.68),
  asphalt:ASSETS.film?scanned('asphalt_02',5.8,.79,.27):null,
  street:scanned('cobblestone_floor_03',4.2,.79,.78),
  tile:scanned('clay_roof_tiles_02',3.65,.85,.92),
  wall:scanned('yellow_plaster',5,.98,.6)
 }
}
export function weather(scene){
 const sky=new T.Mesh(new T.SphereGeometry(187,48,32),new T.MeshBasicMaterial({
  map:load('qwantani_sunset_puresky'),side:T.BackSide,fog:false,depthWrite:false,color:0xffead3
 }))
 sky.scale.x=-1;sky.rotation.y=1.15
 scene.add(sky)
 const key=new T.DirectionalLight(ASSETS.film?0xffdfb8:0xffdfb9,ASSETS.film?3.83:3.33)
 key.castShadow=true;key.shadow.mapSize.set(2048,2048)
 Object.assign(key.shadow.camera,{left:-31,right:31,top:31,bottom:-31,near:1,far:164})
 key.shadow.normalBias=.021;key.shadow.bias=-.00018;key.shadow.radius=2
 scene.add(key,key.target,new T.HemisphereLight(0xb6cbe2,0xd6b899,2.02))
 const shader=Reflector.ReflectorShader
 const water=new Reflector(new T.PlaneGeometry(171,45),{
  textureWidth:640,textureHeight:360,multisample:0,clipBias:.003,
  shader:{...shader,uniforms:{...shader.uniforms,time:{value:0}},
    vertexShader:shader.vertexShader.replace('void main()', 'varying vec3 pos; void main()').replace('vUv =','pos=(modelMatrix*vec4(position,1.)).xyz; vUv ='),
    fragmentShader:`
     uniform sampler2D tDiffuse;
     uniform float time;
     varying vec4 vUv;
     varying vec3 pos;
     float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
     float noise(vec2 q){
      vec2 i=floor(q),u=fract(q);u=u*u*(3.-2.*u);
      return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
     }
     float ripple(vec2 p){
      float t=time*.48;
      return noise(p*vec2(2.,8.)+vec2(t,-t))*.47+noise(p*vec2(7.,15.)-t)*.2+
         noise(p*vec2(1.,2.)-vec2(t,.0))*.62+noise(p*vec2(9.,32.)-2.*t)*.07;
     }
     void main(){
      vec2 p=pos.xz;
      float h=ripple(p);
      vec2 d=vec2(ripple(p+vec2(.033,0)),ripple(p+vec2(0,.033)))-h;
      vec3 eye=normalize(cameraPosition-pos);
      float angle=clamp(eye.y,.0,1.);
      vec2 uv=vUv.xy/vUv.w;
      vec3 reflection=texture2D(tDiffuse,clamp(uv+d*vec2(.18,.24),.001,.999)).rgb;
      vec3 base=mix(vec3(.014,.065,.069),vec3(.078,.197,.164),clamp(h,0.,1.));
      vec3 c=mix(base,reflection,.21+.63*pow(1.-angle,2.));
      vec3 n=normalize(vec3(d.x*.96,1.,d.y*.98));
      float glint=pow(max(dot(reflect(-eye,n),normalize(vec3(-.72,.52,.43))),0.),100.);
      c+=vec3(2.,1.42,.85)*glint;
      c*=.8+.2*smoothstep(9.,11.,pos.z);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
     }`}
 })
 water.rotation.x=-Math.PI/2;water.position.set(0,-.57,30);scene.add(water)
 const reflect=water.onBeforeRender
 let last=-10,time=0,previousEye
 water.onBeforeRender=function(renderer,...args){
  if(args[1]!==previousEye||time-last>(renderer.shadowMap.enabled?.064:.16)){
   last=time;previousEye=args[1];reflect.call(this,renderer,...args)
  }
 }
 return (p,t)=>{
  time=t
  key.target.position.set(p.x,0,p.z);key.position.set(p.x-46,ASSETS.film?29:47,p.z+32)
  sky.position.set(p.x,0,p.z)
  water.material.uniforms.time.value=t
 }
}
// Build perforated crowns from small, individually lit sprays of leaves.
export function canopy(scene,rnd){
 const leaf=new T.PlaneGeometry(1,1)
 const paint=document.createElement('canvas');paint.width=paint.height=256
 const ctx=paint.getContext('2d')
 for(let j=0;j<112;j++){
  const a=j*2.39,r=104*Math.sqrt(rnd())
  ctx.save();ctx.translate(128+Math.cos(a)*r,128+Math.sin(a)*r)
  ctx.rotate(a+.7*rnd());ctx.beginPath();ctx.moveTo(-18,0)
  ctx.quadraticCurveTo(-6,-16,22,0);ctx.quadraticCurveTo(5,11,-18,0)
  ctx.fillStyle=['#faf6c7','#cfdd9b','#bacb7c','#abc37e','#edf1b3'][j%5];ctx.fill();ctx.restore()
 }
 const material=new T.MeshLambertMaterial({map:new T.CanvasTexture(paint),side:T.DoubleSide,alphaTest:.45})
 const sprays=new T.InstancedMesh(leaf,material,4800)
 const o=new T.Object3D()
 let i=0
 sprays.castShadow=true;sprays.receiveShadow=true;scene.add(sprays)
 return (x,y,z)=>{
  for(let k=0;k<14;k++){
   const a=k*2.4,r=Math.sqrt(rnd())*1.48
   o.position.set(x+r*Math.cos(a),y+rnd()*1.68-.51,z+r*Math.sin(a))
   o.rotation.set(rnd()*3,rnd()*6.28,rnd()*3)
   o.scale.setScalar(1.43+rnd()*.92)
   o.updateMatrix();sprays.setMatrixAt(i,o.matrix)
   sprays.setColorAt(i++,new T.Color([0x83964a,0x617b43,0x305844,0x516633,0xa4a14c][k%5]))
  }
  sprays.count=i
 }
}
