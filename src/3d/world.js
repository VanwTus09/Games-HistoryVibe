import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {trees} from './logic.js'
import {ambience} from './ambience.js'

// Seeded decorative geometry. The navigable bounds stay fixed across visits.
let seed=1328
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const between=(a,b)=>a+(b-a)*rnd()
const pick=a=>a[Math.floor(rnd()*a.length)]
const TAU=Math.PI*2
const color=h=>new T.Color(h)
const vec=(x,y,z)=>new T.Vector3(x,y,z)
export function softLight(stops){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const c=canvas.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64)
  for(const [f,r] of stops)g.addColorStop(f,r)
  c.fillStyle=g;c.fillRect(0,0,128,128)
  const t=new T.CanvasTexture(canvas)
  t.colorSpace=T.SRGBColorSpace
  return t
}
export const halo=softLight([[0,'#fff'],[.12,'#fff9'],[.38,'#fffae442'],[1,'#fff0']])
export function glow(root,x,y,z,size,hue,opacity=.6) {
  const o=new T.Sprite(new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,color:hue,transparent:true,depthWrite:false,opacity}))
  o.scale.set(size,size,1);o.position.set(x,y,z);root.add(o);return o
}
export function shadow(scene,w=1){
  const o=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:halo,color:0x100810,depthWrite:false,transparent:true,opacity:.88}))
  o.rotation.x=-Math.PI/2;o.scale.set(w*1.45,w,1);scene.add(o)
  return o
}
function sky(scene){
  const geo=new T.SphereGeometry(156,50,28)
  const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{night:{value:0}},
    vertexShader:`varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`varying vec3 dir; uniform float night;
    float n(vec2 p){return fract(sin(dot(p,vec2(41.39,57.27)))*43758.54);}
    float cloud(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(n(i),n(i+vec2(1,0)),f.x),mix(n(i+vec2(0,1)),n(i+vec2(1)),f.x),f.y);
    }
    void main(){
      vec3 d=normalize(dir);
      float s=length(d-normalize(vec3(-.28,.273,-1.)));
      float h=max(0.,d.y);
      vec2 p=d.xz/(h+.12)*vec2(1.25,4.);
      float mist=cloud(p)*.46+cloud(p*2.4)*.25+cloud(p*5.)*.16+cloud(p*11.)*.09+cloud(p*30.)*.04;
      vec3 col=mix(vec3(1.,.42,.21),vec3(.39,.23,.33),smoothstep(.025,.38,h));
      col=mix(col,vec3(.036,.099,.22),smoothstep(.25,.66,h));
      col+=vec3(1.,.44,.135)*pow(max(0.,1.-s*.98),4.)*1.6;
      col=mix(col,vec3(1.,.59,.35),smoothstep(.5,.79,mist)*.59);
      col+=vec3(1.,.74,.32)*(1.-smoothstep(.066,.068,s))*2.;
      vec3 evening=mix(vec3(.15,.165,.29),vec3(.009,.026,.087),smoothstep(0.,.45,h));
      evening+=mist*mist*vec3(.034,.072,.108);
      float moon=length(d-normalize(vec3(.34,.41,1.)));
      evening+=vec3(.72,.87,1.)*(.12*exp(-9.*moon)+1.-smoothstep(.048,.049,moon));
      gl_FragColor=vec4(mix(col,evening,night),1.);
      #include <colorspace_fragment>
    }`})
  const sk=new T.Mesh(geo,mat);sk.renderOrder=-3;scene.add(sk)
  // A succession of irregular karst ridges receding into evening haze.
  for(let j=0;j<4;j++){
    const points=[],col=[]
    const base=36+19*j
    const start=between(0,8)
    function at(i,k){
      const a=i*TAU/380
      let h=5+j*3.35+(1.6+j*1.9)*(Math.sin(a*10+start)+.75*Math.sin(a*17+start*1.6)+.29*Math.sin(48*a))
      h=Math.max(2.7,h)*(1-.38*Math.exp(-((a-.365)**2)*90))
      const r=base+k*7+sin(a*17)*2
      return [-Math.sin(a)*r,-6+k*(h+6),-Math.cos(a)*r]
    }
    function sin(a){return Math.sin(a)}
    for(let i=0;i<380;i++){
      for(let k=0;k<3;k++){
        const a=at(i,k/3),b=at(i+1,k/3),c=at(i+1,(k+1)/3),d=at(i,(k+1)/3)
        points.push(...a,...b,...c,...a,...c,...d)
        const c1=color(['#2d424b','#515468','#8e6a74','#c38272'][j]).multiplyScalar(between(.88,1.06))
        for(let n=0;n<6;n++)col.push(c1.r,c1.g,c1.b)
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setAttribute('color',new T.Float32BufferAttribute(col,3))
    scene.add(new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false})))
  }
  return sk
}
function paving(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#3a4140';ctx.fillRect(0,0,1024,1024)
  for(let i=0;i<12;i++)for(let j=-1;j<8;j++){
    const w=128,h=1024/12,x=j*w+(i%2)*64,y=i*h
    const c=between(104,149)
    ctx.fillStyle='rgb('+c+','+(c+1)+','+(c-1)+')'
    ctx.beginPath();ctx.roundRect(x+1,y+1,w-2,h-2,between(2,7));ctx.fill()
    ctx.strokeStyle='#fff6';ctx.lineWidth=1.3
    ctx.beginPath();ctx.moveTo(x+4,y+h-6);ctx.lineTo(x+3,y+2);ctx.lineTo(x+w-5,y+2);ctx.stroke()
    for(let n=0;n<16;n++){
      ctx.fillStyle=rnd()<.6?'#18130c12':'#ffffed0b';ctx.beginPath()
      ctx.ellipse(x+rnd()*w,y+rnd()*h,between(2,24),between(1,7),rnd()*.5,0,TAU);ctx.fill()
    }
  }
  const img=ctx.getImageData(0,0,1024,1024)
  for(let i=0;i<img.data.length;i+=4){
    const a=between(-9,9)
    img.data[i]+=a;img.data[i+1]+=a;img.data[i+2]+=a
  }
  ctx.putImageData(img,0,0)
  const tex=new T.CanvasTexture(canvas)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace
  return tex
}
function garden(scene){
  const dummy=new T.Object3D()
  const groups={}
  const rock=new T.DodecahedronGeometry(1,0), leaf=new T.IcosahedronGeometry(1,0),cube=new T.BoxGeometry()
  const branch=new T.CylinderGeometry(.66,1,1,7),grass=new T.ConeGeometry(1,1,4)
  const surface=new T.MeshStandardMaterial({roughness:.86,flatShading:true})
  function add(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,orient){
    dummy.position.set(x,y,z)
    dummy.scale.set(w,h,d)
    if(orient)dummy.quaternion.copy(orient)
    else dummy.rotation.set(rx,ry,rz)
    dummy.updateMatrix()
    if(!groups[geo.id])groups[geo.id]={geo,list:[]}
    groups[geo.id].list.push([dummy.matrix.clone(),color(c)])
  }
  function wood(p,q,r){
    const v=q.clone().sub(p)
    const rot=new T.Quaternion().setFromUnitVectors(vec(0,1,0),v.clone().normalize())
    const m=q.clone().lerp(p,.5)
    add(branch,'#472b2a',m.x,m.y,m.z,r,v.length()+.05,r,0,0,0,rot)
  }
  const crowns=[['#123d36','#344b2d','#486334','#7a8334','#758840'],['#641939','#a32c32','#c53729','#eb5431','#f67837'],['#162e36','#24423a','#285445','#4f5e3d','#584425']]
  function tree(x,z,s,style,detail){
    const base=vec(x,0,z),bend=vec(x+.18*s,1.95*s,z-.33*s),fork=vec(x-.25*s,3.21*s,z)
    wood(base,bend,s*.37);wood(bend,fork,.28*s)
    const palette=crowns[style]
    let m=detail?9:5
    for(let j=0;j<m;j++){
      const a=j*2.39+x,l=s*(1-j/(m+2)),rad=l*2.5
      const axis=vec(Math.cos(a),0,Math.sin(a))
      const joint=vec(x,2.5*s+j/m*2.17*s,z).addScaledVector(axis,.77*rad)
      const tip=joint.clone().addScaledVector(axis,.34*rad);tip.y+=s*.75
      wood(j===0?bend:fork,joint,l*.135+.044);wood(joint,tip,.1*l)
      for(let k=0;k<(detail?7:3);k++){
        const factor=k===0?1.65:between(.64,1.3)
        const pt=tip.clone().add(vec(between(-1,1)*s,between(-.11,.68)*s,between(-1,1)*s))
        add(rock,palette[Math.floor(between(0,4))],pt.x,pt.y,pt.z,s*factor,s*factor*.58,s*factor*.92,.1,a,between(-.14,.14))
        if(detail)for(let n=0;n<8;n++) {
          const size=s*between(.21,.61)
          add(leaf,palette[Math.floor(between(1,5))],pt.x+between(-1,1)*s,pt.y+between(-.5,.76)*s,pt.z+between(-1,1)*s,size,size*.46,size*.74,.13,a+n,.24)
        }
      }
    }
    if(detail){
      for(let i=0;i<10;i++){
        let a=between(0,TAU),r=s*between(.28,1.14)
        add(rock,pick(['#474a48','#314238','#6a644d']),x+Math.sin(a)*r,.24,z+Math.cos(a)*r,s*.67,between(.34,.74),s*.51,.24,a)
      }
    }
  }
  for(const treeData of trees)tree(...treeData,true)
  for(let i=0;i<58;i++) {
    const a=i*TAU/58,r=between(29,39)
    tree(r*Math.sin(a),r*Math.cos(a),between(1.08,1.88),i%8?2:1,false)
  }
  function floor(z,d) {
    const tex=paving()
    tex.repeat.set(42/9,d/9)
    const o=new T.Mesh(new T.BoxGeometry(42,.45,d),new T.MeshStandardMaterial({map:tex,roughness:.6,bumpMap:tex,bumpScale:.24}))
    o.receiveShadow=true
    o.position.set(0,-.24,z);scene.add(o)
  }
  floor(-5.65,26.75);floor(22.67,8.83)
  for(const z of [7.67,18.37]){
    for(let i=-21;i<=21;i++){
      add(cube,'#63635a',i,-.123,z,.986,.41,.49)
      if(Math.abs(i)<3||Math.abs(Math.abs(i)-15)<2)continue
      for(let j=0;j<4;j++){
        add(rock,pick(['#315550','#647369','#3a5450']),i+between(-.5,.5),-.16,z+(z<12?.36:-.36),.67,between(.24,.53),.45,.08,rnd(),.16)
      }
      for(let n=0;n<18;n++)add(grass,pick(['#938740','#808941','#6c711e']),i+between(-.5,.5),.15,z+between(-.52,.52),.05,between(.29,.85),.043,.33,n,between(-.41,.42))
    }
  }
  for(const s of [-1,1]){
    for(let n=0;n<19;n++){
      add(cube,'#b3a47c',s*3.24,.008,-5.45+n*.7,.21,.036,.65)
      add(cube,'#53565b',s*3.48,0,-5.45+n*.7,.21,.043,.63)
    }
    for(let j=0;j<80;j++){
      const x=s*between(3,19.4),z=between(8.35,17.56)
      if(Math.abs(Math.abs(x)-15)<2.3)continue
      add(branch,pick(['#255546','#487a51','#5a7535']),x,-.223,z,.23,.014,.25,0,j)
      if(j%5===0)for(let p=0;p<7;p++){
        const a=p*TAU/7
        add(leaf,p%2?'#e4647d':'#ffbdad',x+Math.cos(a)*.061,-.14,z+Math.sin(a)*.061,.054,.114,.04,.54,a,.45)
      }
    }
    for(let i=0;i<45;i++){
      const x=between(4,18.4)*s,z=between(-6.8,7.1)
      if(Math.abs(x)>10&&z< -2.2)continue
      for(let j=0;j<10;j++)add(leaf,pick(['#a53a16','#d3862d','#e95a18']),x+between(-.9,.9),.006,z+between(-.9,.9),between(.038,.102),.007,.035,.08,j,.1)
    }
  }
  for(const {geo,list} of Object.values(groups)){
    const mesh=new T.InstancedMesh(geo,surface,list.length)
    list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
    mesh.castShadow=mesh.receiveShadow=true
    scene.add(mesh)
  }
}

export function buildWorld(scene,models,low){
  scene.fog=new T.FogExp2(0xf6b597,.017)
  scene.background=color(0xf4a879)
  const dome=sky(scene)
  const sun=new T.DirectionalLight(0xffd49e,2.58)
  sun.position.set(-18,26,-16)
  sun.castShadow=true
  sun.shadow.mapSize.setScalar(low?1024:2048)
  Object.assign(sun.shadow.camera,{left:-31,right:31,bottom:-31,top:31,near:.25,far:87})
  sun.shadow.normalBias=.025;sun.shadow.bias=-.00032
  const hemi=new T.HemisphereLight(0xfff2ea,0xd6978f,1.17)
  scene.add(sun,hemi)
  const fill=new T.DirectionalLight(0xffceb8,.62)
  fill.position.set(4,9,15);scene.add(fill)
  const common=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72})
  const lights=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  models.traverse(o=>{
    if(!o.isMesh)return
    if(o.material.name==='Fire')o.material=lights
    else{o.material=common;o.receiveShadow=o.castShadow=true}
  })
  scene.add(models)
  garden(scene)
  const shader=Reflector.ReflectorShader
  const lake=new Reflector(new T.PlaneGeometry(41,10.58),{
    textureWidth:640,textureHeight:384,multisample:0,clipBias:.003,
    shader:{...shader,uniforms:{...shader.uniforms,phase:{value:0}},
      fragmentShader:'uniform float phase;\n'+shader.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
        vec2 uv=vUv.xy/vUv.w;
        float v=sin(uv.y*1460.+phase*2.+sin(uv.x*85.+phase))*0.0025+sin(uv.x*230.+uv.y*792.+phase)*.0015;
        vec4 base=texture2D(tDiffuse,uv+vec2(v,v*1.85));`).replace('blendOverlay( base.rgb, color )','mix(vec3(.006,.125,.133),base.rgb*vec3(.71,.97,.96),.61)')}}
  )
  lake.position.set(0,-.25,13)
  lake.rotation.x=-Math.PI/2;scene.add(lake)
  const pond=new T.Mesh(new T.PlaneGeometry(41,10.59),new T.MeshStandardMaterial({color:0x19535b,roughness:.29}))
  pond.position.copy(lake.position);pond.rotation.x=-Math.PI/2;scene.add(pond)
  function quality(isLow){lake.visible=!isLow;pond.visible=isLow}
  quality(low)
  const spots=[]
  for(const s of [-1,1]){
    for(const x of [2.34,5.15])spots.push(glow(scene,s*x,3.33,23.9,2.75,0xff7226))
    for(const [x,y,z] of [[2.59,2,18.88],[2.59,2,7.12],[4.91,1.45,6.55],[4.91,1.45,1.4],[4.91,1.45,-4],[6.63,1.45,20.26],[1.93,4.29,-8.1],[4.59,4.29,-8.1],[7.29,4.29,-8.1],[11.88,2.58,-3.54],[16.12,2.58,-3.54]]){
      spots.push(glow(scene,s*x,y,z,2.68,0xff6d1b,.5))
    }
    for(const [x,y,z] of [[2.4,1.9,18.84],[3.02,2.7,-7.83],[13.2,2,-4.1]]){
      const lamp=new T.PointLight(0xff6718,8,6.8,1.75);lamp.position.set(s*x,y,z);scene.add(lamp)
    }
  }
  const inside=new T.PointLight(0xffb654,16,9)
  inside.position.set(0,3.6,-12.4);scene.add(inside)
  const pollen=new Float32Array(720*3)
  for(let i=0;i<pollen.length;i+=3){pollen[i]=between(-19,19);pollen[i+1]=between(.2,7.4);pollen[i+2]=between(-15,27)}
  const pg=new T.BufferGeometry()
  pg.setAttribute('position',new T.BufferAttribute(pollen,3))
  const stars=new T.Points(pg,new T.PointsMaterial({color:0xffdf83,size:.104,map:halo,opacity:.77,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
  scene.add(stars)
  const cloth=[]
  for(const side of [-1,1])
    for(const [x,z] of [[3.82,7.42],[5.42,-5.49],[9,19.9],[16.8,-1.22]]){
      const wood=new T.Mesh(new T.CylinderGeometry(.033,.065,4.82,8),new T.MeshStandardMaterial({color:0x542d19}))
      wood.position.set(side*x,2.41,z);scene.add(wood)
      const c=new T.Mesh(new T.ConeGeometry(.113,.4,8),new T.MeshStandardMaterial({color:0xffab29}))
      c.position.set(side*x,4.98,z);scene.add(c)
      const flag=new T.PlaneGeometry(1.95,.92,14,4)
      flag.translate(.98,4.2,0)
      const mesh=new T.Mesh(flag,new T.MeshStandardMaterial({color:0xca190a,side:T.DoubleSide,emissive:0x320300}))
      mesh.position.set(side*x,0,z);mesh.rotation.y=-.18
      scene.add(mesh);cloth.push(flag)
    }
  const gateLight=new T.PointLight(0xff9948,16,8)
  gateLight.position.set(0,3.2,22.8)
  scene.add(gateLight)
  const gold=color(0xffd49e),silver=color(0x96b8ff),mist=color(0xf6b597),slate=color(0x485880)
  const ridges=scene.children.filter(n=>n.isMesh && n.material.fog===false && n.material.color)
  let twilight=0
  const atmosphere=ambience(scene,halo,low)
  return {quality, tick(t,cam,returning,dt,fight,player){
    const storm=atmosphere(t,dt,player,fight,returning)
    twilight+=((returning?1:storm*.77)-twilight)*(1-Math.exp(-1.18*dt))
    scene.fog.density=.017+.009*storm
    sun.color.copy(gold).lerp(silver,twilight)
    sun.intensity=2.58-1.08*twilight
    hemi.intensity=1.17-.52*twilight
    fill.intensity=.62-.32*twilight
    scene.fog.color.copy(mist).lerp(slate,twilight)
    dome.material.uniforms.night.value=twilight
    for(const r of ridges)r.material.color.setRGB(1-.86*twilight,1-.70*twilight,1-.27*twilight)
    dome.position.copy(cam.position)
    stars.position.set(Math.sin(t*.54)*.7,Math.sin(t*.46)*.42,Math.cos(t*.49))
    lake.material.uniforms.phase.value=t
    spots.forEach((o,i)=>o.material.opacity=.56+.083*Math.sin(i+t*3.2))
    cloth.forEach((g,i)=>{
      const p=g.attributes.position
      for(let n=0;n<p.count;n++){
        const x=p.getX(n)
        p.setZ(n,x*(Math.sin(x*4-t*4.5+i)*.15+Math.sin(t*2+i)*.09))
        p.setY(n,4.66-(n/15|0)*.23-x*.115+x*.07*Math.cos(x*3-t*4+i))
      }
      p.needsUpdate=true;g.computeVertexNormals()
    })
  }}
}
