// Stylised river approach to Thăng Long. North is -Z, dimensions in metres.
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
const pi=Math.PI, color=c=>new T.Color(c)

function horizon(scene,rand){
  const dome=new T.Mesh(new T.SphereGeometry(455,48,20),new T.ShaderMaterial({
    depthWrite:false,side:T.BackSide,
    vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 v;
    float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+31.32);return fract((q.x+q.y)*q.z);}
    float noise(vec2 p){
      vec2 f=fract(p);f=f*f*(3.-2.*f);vec2 a=floor(p);
      return mix(mix(hash(a),hash(a+vec2(1.,0.)),f.x),mix(hash(a+vec2(0.,1.)),hash(a+1.),f.x),f.y);
    }
    void main(){
      vec3 ray=normalize(v);
      float d=length(ray-normalize(vec3(-.275,.142,-1.)));
      float h=max(ray.y,0.);
      vec3 c=mix(vec3(1.,.43,.195),vec3(.62,.195,.185),smoothstep(.08,.34,h));
      c=mix(c,vec3(.088,.085,.193),smoothstep(.22,.52,h));
      vec2 p=ray.xy*vec2(3.1,21.3);
      float f=noise(p)*.5+noise(p*2.2)*.31+noise(p*5.8)*.13+noise(p*12.6)*.06;
      float band=smoothstep(.49,.69,f)*smoothstep(.024,.11,h);
      c=mix(c,vec3(.28,.095,.135),band*.63);
      c+=vec3(.94,.29,.075)*exp(-3.9*d)+vec3(.75,.55,.18)*exp(-10.*d);
      c+=vec3(1.,.47,.17)*smoothstep(.42,.57,f)*(1.-smoothstep(.57,.62,f))*.43;
      c+=vec3(1.7,1.45,1.13)*(1.-smoothstep(.062,.063,d))*(1.-band*.54);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  }))
  dome.renderOrder=-5
  scene.add(dome)
  for(let k=0;k<4;k++){
    const pos=[],idx=[],cols=[]
    let noise=0
    const base=color(['#f9ae75','#d98062','#994e54','#62394c'][k])
    const floor=color('#ffb776')
    for(let i=0;i<=384;i++){
      const x=(i-192)*1.85
      noise=noise*.81+rand(-1.9,1.9)
      const h=(4-k)*8+12+Math.sin(x*.037+k)*7+9*Math.sin(x*.069+k*1.2)+Math.sin(x*.25+1)*2+noise
      const z=-245+38*k+Math.cos(x*.081)*4
      pos.push(x,-6,z+6,x,h,z)
      cols.push(floor.r,floor.g,floor.b,base.r,base.g,base.b)
      const n=i*2
      if(i)idx.push(n-2,n-1,n,n,n-1,n+1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
    g.setIndex(idx)
    scene.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide})))
  }
  return dome
}

// Each quarter of a tiled hip roof is a curved grid with a turned-up corner.
function roofShape(steps,trim){
  const positions=[],indices=[],colors=[]
  const rows=trim?[0,.062]:[0,.14,.35,.6,.83,1]
  for(let side=0;side<4;side++){
    const start=positions.length/3
    for(let j=0;j<rows.length;j++){
      for(let i=0;i<=steps;i++){
        const t=2*i/steps-1,v=rows[j],s=side%2===0
        const flare=Math.pow(Math.abs(t),5)
        const x=(1-.64*v)*(s?t:1)
        const z=(1-v)*(s?1:-t)
        const y=.09+Math.pow(v,1.54)*.91+flare*(.32*(1-v)**2+.12*v**5)
        const c=i%2?.85:1
        positions.push(side>=2?-x:x,y,side>=2?-z:z)
        colors.push(c,c,c)
        if(!i||!j)continue
        const n=start+j*(steps+1)+i
        indices.push(n-steps-2,n-steps-1,n,n-steps-2,n,n-1)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setIndex(indices)
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  return g
}

function water(scene,low){
  const shader=Reflector.ReflectorShader
  const river=new Reflector(new T.PlaneGeometry(390,38),{
    textureWidth:low?288:640,textureHeight:low?160:320,multisample:0,clipBias:.002,
    shader:{...shader,uniforms:{...shader.uniforms,phase:{value:0}},
      vertexShader:'varying vec3 coord;\n'+shader.vertexShader.replace(/void main\(\)\s*\{/,'void main() {\n coord=(modelMatrix*vec4(position,1.)).xyz;'),
      fragmentShader:'varying vec3 coord; uniform float phase;\n'+shader.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
        vec2 q=coord.xz;
        float a=sin(q.y*4.3+sin(q.x*.75+phase)+phase*1.6)+sin(q.y*9.-phase*1.7+sin(q.x*.51));
        float b=sin(q.x*.5+q.y*15.7+phase*2.);
        vec2 uv=vUv.xy/vUv.w+vec2(.0008*(a+b),.005*a+.002*b);
        vec4 base=texture2D(tDiffuse,uv);
        float glint=abs(normalize(coord-cameraPosition).x+.26);
        base.rgb+=vec3(2.7,1.32,.4)*exp(-glint*11.)*smoothstep(.68,1.82,a+b*.6);
        base.rgb+=vec3(.07,.034,.016)*max(0.,b+a);`).replace('blendOverlay( base.rgb, color )','mix(vec3(.045,.11,.136),base.rgb*vec3(1.,.83,.69),.80)')}
  })
  river.rotation.x=-pi/2;river.position.set(0,0,66);scene.add(river)
  return river
}

export function createCapital(low){
  let state=1328
  const rand=(a,b)=>a+(b-a)*((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
  const scene=new T.Scene(),pick=list=>list[Math.floor(rand(0,list.length))]
  scene.background=color('#ffb979')
  scene.fog=new T.FogExp2(0xffac74,.0077)
  const sky=horizon(scene,rand)
  const sun=new T.DirectionalLight(0xffc07a,3.15)
  sun.position.set(-54,77,-71)
  sun.target.position.set(0,0,24)
  Object.assign(sun.shadow.camera,{left:-75,right:75,bottom:-72,top:74,near:1,far:240})
  sun.shadow.mapSize.setScalar(low?1024:2048)
  sun.shadow.normalBias=.08;sun.shadow.bias=-.00035;sun.castShadow=true
  const ambient=new T.HemisphereLight(0xffe1e5,0xff956b,1.57)
  scene.add(ambient,sun,sun.target)
  const river=water(scene,low)
  const box=new T.BoxGeometry(),crown=new T.IcosahedronGeometry(1,0)
  const trunk=new T.CylinderGeometry(.85,1,1,7),cone=new T.ConeGeometry(1,1,8)
  const tiled=roofShape(low?12:22,false),lip=roofShape(12,true),plain=roofShape(6,false)
  const lit=new T.MeshLambertMaterial({flatShading:true,side:T.DoubleSide})
  const texture=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})
  const lamps=new T.MeshBasicMaterial()
  const batches=new Map(),obj=new T.Object3D()
  function add(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,mat=lit){
    const key=geo.id+':'+mat.id
    if(!batches.has(key))batches.set(key,{geo,mat,items:[]})
    obj.position.set(x,y,z)
    obj.scale.set(w,h,d)
    obj.rotation.set(rx,ry,rz)
    obj.updateMatrix()
    batches.get(key).items.push([obj.matrix.clone(),color(c)])
  }
  const block=(...a)=>add(box,...a)
  const gold='#eba345',wood='#5c2721',red='#b53923',stone='#886958'
  function roof(x,y,z,w,h,d,c,ornate=true){
    add(ornate?tiled:plain,c,x,y,z,w,h,d,0,0,0,texture)
    block(wood,x,y+.045*h,z,w*1.7,.12*h,d*1.75)
    block(ornate?gold:'#573632',x,y+h,z,w*.78,.092*h,.14*h)
    if(!ornate)return
    add(lip,gold,x,y+.016*h,z,w*1.014,h,d*1.014)
    for(const side of [-1,1]){
      block(gold,x+side*w*.37,y+h*1.105,z,w*.135,h*.103,h*.139,0,0,side*.58)
      add(cone,gold,x+side*w*.43,y+1.22*h,z,h*.069,h*.39,h*.069)
      for(const f of [-1,1]){
        block(gold,x+side*w*.957,y+h*.46,z+d*f*.97,w*.14,h*.074,h*.11,0,0,side*.61)
        add(cone,gold,x+side*w*1.01,y+h*.61,z+d*f*.97,h*.048,h*.28,h*.048)
      }
    }
  }
  const flagPositions=[]
  function pavilion(x,z,w,d,base,levels,roofColor='#c95524'){
    block(stone,x,base+.63,z,w*2.02,1.26,d*2.12)
    block('#dfb280',x,base+1.26,z,w*2.1,.17,d*2.17)
    let y=base+1.3
    for(let j=0;j<levels;j++){
      const W=w*(1-j*.086),D=d*(1-j*.077)
      const height=j?Math.min(w*.46,3.3):Math.min(w*.66,5.4)
      const rise=w*.255+1.11
      block(red,x,y+height*.5,z,W*1.43,height,D*1.36)
      for(let i=-3;i<=3;i++){
        const px=x+i*W*.27
        add(trunk,red,px,y+height*.5,z+D*.85,.146,height,.146)
        add(trunk,gold,px,y+height*.78,z+D*.85,.166,.22,.166)
        if(i===3)continue
        block('#492323',px+W*.135,y+height*.47,z+D*.685,W*.21,height*.74,.09)
        for(let a=0;a<3;a++)add(box,'#ffb044',px+W*(.081+a*.051),y+height*.56,z+D*.706,W*.033,height*.36,.06,0,0,0,lamps)
      }
      for(const k of [-1,1]){
        for(const q of [-.8,0])add(trunk,red,x+k*W*.81,y+height*.5,z+q*D,.146,height,.146)
        add(crown,'#ff5b14',x+k*W*.66,y+height-.66,z+D*.99,.32,.55,.32,0,0,0,lamps)
      }
      block(wood,x,y+height-.125,z,W*1.9,.45,D*1.86)
      block(gold,x,y+height-.37,z,W*1.93,.088,D*1.89)
      roof(x,y+height,z,W*1.18,rise,D*1.21,roofColor)
      y+=height+rise*.76
    }
    return y
  }
  function spire(x,z,w,n){
    const h=pavilion(x,z,w,w*.93,.1,n,'#3e4c4b')
    add(cone,gold,x,h+2,z,.37,5,.37)
    for(let i=0;i<4;i++)add(crown,gold,x,h+.85+i*.6,z,.65-i*.11,.26,.65-i*.11)
  }
  block('#827659',0,-1,-68,390,2.12,230)
  block('#80745c',0,-.7,105,390,1.6,40)
  for(const z of [46.3,85.7]){
    block(stone,0,.32,z,320,.84,1.8)
    block('#ce9a68',0,.75,z,320,.12,1.95)
  }
  const palette=['#bd4829','#9e4735','#c75a32','#4a4851','#48535a','#755046','#39505a']
  function home(x,z,w,d,tall,c,close){
    block(pick(['#c06b46','#d39862','#a34c36','#e0ae77']),x,tall*.5,z,w*1.76,tall,d*1.72)
    if(close){
      for(let i=-1;i<=1;i++){
        block(wood,x+i*w*.56,tall*.42,z+d*.874,w*.31,tall*.72,.15)
        add(box,'#ffae42',x+i*w*.56,tall*.52,z+d*.9,w*.22,tall*.29,.095,0,0,0,lamps)
      }
      for(const k of [-1,1])block(red,x+k*w*.79,tall*.5,z+d*.9,.21,tall,.24)
      if(tall>4)roof(x,tall*.45,z,w*1.035,.87,d*1.05,c,false)
    }
    roof(x,tall,z,w,rand(.95,1.9),d,c,false)
  }
  for(let row=0;row<22;row++){
    const z=40-row*8
    if(row===2||row===3||row===11)continue
    for(let i=-15;i<=15;i++){
      const x=i*9.3+rand(-.7,.7)
      if(Math.abs(x)<9 || (row>2 && row<=12 && Math.abs(x)<45) || (row===0&&Math.abs(x)<20))continue
      home(x,z+rand(-.8,.8),rand(3.3,4.6),rand(2.6,3.7),rand(2.45,5.65),pick(palette),z>0&&Math.abs(x)<70)
    }
  }
  for(const z of [21,-48]){
    block('#775751',0,2.7,z,300,5.4,4.2)
    block('#b07957',0,5.46,z,300,.3,4.55)
    for(let i=-55;i<=55;i++){
      block('#91684f',2.56*i,6,z+1.75,1.72,1.06,.64)
      if(i%4===0){
        block('#86624d',2.56*i,2.8,z+2.16,1.32,5.6,.64)
        if(Math.abs(i)<26)flagPositions.push([i*2.56,z+1.41,6.33])
      }
    }
    for(const x of [-90,-46,0,46,90]){
      block('#85574b',x,3.5,z,19.8,7,8.5)
      for(const k of [-1,0,1]){
        block('#362126',x+k*5.48,1.6,z+4.29,3.45,3.2,.22)
        add(trunk,'#362126',x+k*5.48,3.18,z+4.29,1.82,.22,1.82,pi/2)
      }
      pavilion(x,z,8.7,4.54,6.53,x===0?2:1)
    }
  }
  block('#b78158',0,.165,-9,15,.17,66)
  block('#be986b',0,.22,36,12,.29,21)
  for(let i=0;i<6;i++)block('#b7916d',0,.38+i*.32,-14-i*1.18,14,.6+i*.5,1.3)
  block(stone,0,1,-32,48,2.2,23)
  pavilion(0,-32,17.5,8.8,2.05,2,'#d66620')
  for(const k of [-1,1]){
    pavilion(29*k,-23,9,5.2,.1,2)
    pavilion(22*k,3,9.6,4.45,.1,1,'#99492b')
    pavilion(11.8*k,39,5.25,3.83,.2,1,'#345057')
    for(let i=0;i<6;i++)flagPositions.push([k*8.95,12-4*i,.25])
  }
  spire(-29,7,5.2,5)
  spire(34,10,6.4,6)
  spire(-57,-39,5.4,6)
  spire(63,-62,5.4,5)
  spire(-12,-85,4.92,5)
  // Stone bridge with a shallow camber and balustrades.
  for(let i=0;i<=32;i++){
    const z=46+i*1.25, y=.72+2.65*Math.sin(i*pi/32)
    block('#997263',20,y,z,6,.65,1.32)
    for(const k of [-1,1]){
      block('#cca071',20+k*2.81,y+.75,z,.21,.23,1.36)
      if(i%2===0)block('#c39367',20+k*2.81,y+.78,z,.29,1.27,.3)
      if(i%6===1){
        block('#72504a',20+k*2.3,y*.45,z,1.12,y+.25,1.69)
        add(crown,'#ff9f31',20+k*2.81,y+1.45,z,.28,.31,.28,0,0,0,lamps)
      }
    }
  }
  for(const x of [-39,-17,1,37,53]){
    for(let i=0;i<19;i++){
      block('#79432e',x,.48,47+i*.56,3.6,.19,.53)
      if(i%4===0)for(const k of [-1,1])block(wood,x+1.5*k,.55,47+i*.56,.22,1.7,.23)
    }
  }
  function tree(x,z,s){
    add(trunk,'#51332d',x,1.67*s,z,.22*s,3.57*s,.22*s)
    const greens=pick([['#324b40','#4d6b46','#818645'],['#263f38','#395545','#576742'],['#952d21','#d2391b','#f18b24']])
    for(let i=0;i<5;i++){
      const t=i*2.4,rad=i?1.47*s:0
      add(crown,greens[i?i%2:2],x+Math.cos(t)*rad,(i?3+rand(-.55,.51):4.41)*s,z+Math.sin(t)*rad,1.82*s,1.6*s,1.95*s,.3,t)
    }
  }
  for(let i=0;i<(low?280:490);i++){
    const x=rand(-112,112),z=rand(-104,45)
    if(Math.abs(x)>45||Math.abs(x)>9&&z>26){
      const scale=rand(.65,1.7)
      // Keep the avenue and the two waterfront pavilions clear of tree crowns.
      const edge=Math.abs(x)<19&&z>31
      tree(edge?Math.sign(x)*20:x,z,scale)
    }
  }
  for(const k of [-1,1]){
    for(let i=0;i<14;i++)tree(k*12.04,14-i*3.41,rand(.81,1.33))
    for(let i=0;i<18;i++)tree(k*39.8,12-i*3.41,rand(.93,1.6))
  }
  for(const [x,z,y] of flagPositions){
    add(trunk,wood,x,y+3.49,z,.065,7.1,.065)
    add(cone,gold,x,y+7.3,z,.14,.64,.14)
  }
  for(const {geo,mat,items} of batches.values()){
    const m=new T.InstancedMesh(geo,mat,items.length)
    items.forEach(([matrix,tint],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,tint)})
    m.receiveShadow=mat!==lamps
    m.castShadow=mat!==lamps&&geo!==lip
    scene.add(m)
  }
  const movement=life(scene,flagPositions,rand)
  return {
    scene,
    animate(t,camera){
      sky.position.copy(camera.position)
      river.material.uniforms.phase.value=t
      movement(t)
    },
    dispose(){
      const materials=new Set(),geometries=new Set()
      scene.traverse(o=>{
        if(o.isInstancedMesh)o.dispose()
        if(o.geometry)geometries.add(o.geometry)
        if(o.material)materials.add(o.material)
      })
      sun.shadow.dispose()
      river.dispose()
      for(const g of geometries)g.dispose()
      for(const m of materials)m.dispose()
    }
  }
}

// Independent boat, banner and bird motion. Each sail bows between bamboo battens.
function life(scene,positions,rand){
  const flags=positions.map(([x,z,y])=>{
    const g=new T.PlaneGeometry(3.25,1.43,9,2)
    g.translate(1.625,0,0)
    const flag=new T.Mesh(g,new T.MeshBasicMaterial({color:0xe42b19,side:T.DoubleSide}))
    flag.position.set(x,y+5.98,z)
    scene.add(flag)
    return g.attributes.position
  })
  const boats=[[-23,65,1.09],[-42,59,.58],[1,71,.89],[-8,58,.49],[29,64,.84],[-64,75,1.26],[8,55,.4]].map(([x,z,s],i)=>{
    const group=new T.Group()
    scene.add(group)
    group.scale.setScalar(s)
    group.rotation.y=.15+i*.051
    const dark=new T.MeshLambertMaterial({color:0x442127})
    function part(g,mat,x,y,z){
      const o=new T.Mesh(g,mat)
      o.position.set(x,y,z);group.add(o)
      return o
    }
    part(new T.CylinderGeometry(1,.74,1.27,10),dark,0,.35,0).scale.set(5,1,1.4)
    for(const k of [-1,1])part(new T.BoxGeometry(2,.52,.95),dark,k*4.18,1,0).rotation.z=k*.4
    part(new T.BoxGeometry(3,.92,1.7),new T.MeshLambertMaterial({color:0xae6737}),-1.64,1.34,0)
    part(new T.BoxGeometry(3.55,.31,2.01),dark,-1.64,1.89,0)
    part(new T.CylinderGeometry(.052,.1,9,6),dark,.89,4.5,0)
    const g=new T.PlaneGeometry(4,6.55,8,12),a=g.attributes.position
    for(let j=0;j<a.count;j++){
      const t=(a.getY(j)+3.275)/6.55
      a.setXYZ(j,a.getX(j)*(1.17-t*.42)+.67*t,a.getY(j)+a.getX(j)*.16,.51*Math.cos(a.getX(j)*.72)+.12*(Math.floor(j/9)%2))
    }
    g.computeVertexNormals()
    part(g,new T.MeshLambertMaterial({color:i%2?0xffbc7b:0xe75d28,side:T.DoubleSide}),.24,5.1,0)
    for(let n=0;n<7;n++){
      const bar=part(new T.BoxGeometry(4.68-.27*n,.05,.05),dark,.24+n*.11,1.85+n*1.088,.58)
      bar.rotation.z=Math.atan(.64/(4.68-.27*n))
    }
    return t=>{
      group.position.set(x+t*(i%2?-.61:.46),.08*Math.sin(2*t+x),z)
      group.rotation.x=.039*Math.cos(t*1.6+i)
    }
  })
  const birds=new T.BufferGeometry(),count=19
  const points=new T.BufferAttribute(new Float32Array(count*24*3),3)
  const flock=Array.from({length:count},()=>[rand(-54,-20),rand(28,33),rand(-29,-2),rand(.53,.99)])
  birds.setAttribute('position',points)
  const mesh=new T.Mesh(birds,new T.MeshBasicMaterial({color:0x281724,side:T.DoubleSide}))
  mesh.frustumCulled=false;scene.add(mesh)
  return t=>{
    for(const tick of boats)tick(t)
    flags.forEach((a,i)=>{
      for(let j=0;j<a.count;j++){
        const x=a.getX(j)
        a.setZ(j,x*.18*Math.sin(2*x-5.36*t+i))
        a.setY(j,.715-(j/10|0)*.715-.13*x+.088*x*Math.sin(x*2-4*t+i))
      }
      a.needsUpdate=true
    })
    flock.forEach(([u,y,z,s],i)=>{
      const x=u+t*7.34, h=y+Math.sin(t+i)
      const wing=(.08+.56*Math.sin(t*6.9+i*1.8))*s
      let n=i*24
      const pt=(a,b,c)=>points.setXYZ(n++,x+a*s,h+b,z+c*s)
      pt(.49,.05,0);pt(-.17,.08,.14);pt(-.48,-.03,0)
      pt(.49,.05,0);pt(-.17,.08,-.14);pt(-.48,-.03,0)
      for(let k=0;k<2;k++){
        const sign=k?1:-1, mid=.16+wing*.43
        pt(.24,0,0);pt(-.22,0,0);pt(.16,mid,.54*sign)
        pt(-.22,0,0);pt(.16,mid,.54*sign);pt(-.17,mid,.56*sign)
        pt(.16,mid,.54*sign);pt(-.17,mid,.56*sign);pt(-.43,wing,1.21*sign)
      }
    })
    points.needsUpdate=true
  }
}
