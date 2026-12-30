import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {actor} from '../3d/actors.js'
import {shadow} from '../3d/world.js'
import {sparks} from '../3d/blade.js'
import {town} from './town.js'
import {beginRace,checkRace,battle,player,tick,clamp,slash,guard,move,board,nearby,blank,restore,goods,trade,deliver,people,markets,solid,alarm,dist,pi} from './game.js'
import {get,icon,action,panel,ledger,prompt,endings,chart,setup,renderHUD} from './hud.js'

const link=document.querySelector('link[rel=alternate]')?.href
if(link&&new URLSearchParams(location.search).has('intro'))location.replace(link+location.search+location.hash)
else boot().catch(e=>{
 console.error(e)
 get('load').innerHTML='Cần WebGL 2 để mở bến. '+(link?'<a href="./an-oan/">Chơi truyện 2D</a>':'')
})
const createNPC=(scene,shade,hat=true)=>{
 const root=new T.Group(),legs=[],sh=shadow(scene,1.22)
 function shape(c,y,r,h,r2=r,parent=root){
  const m=new T.Mesh(new T.CylinderGeometry(r,r2,h,9),new T.MeshStandardMaterial({color:c,flatShading:true}))
  m.position.y=y;m.castShadow=true;parent.add(m);return m
 }
 for(const k of [-1,1]){
  const pivot=new T.Group();pivot.position.set(.12*k,.75,0);root.add(pivot);legs.push(pivot)
  shape(0x272030,-.36,.089,.71,.08,pivot)
  const arm=shape(shade,1.06,.102,.53,.121);arm.position.x=.276*k;arm.rotation.z=k*.15
  shape(0xb5764e,.79,.076,.13).position.x=.31*k
 }
 shape(shade,.76,.19,.58,.32);shape(shade,1.18,.255,.45,.19)
 shape(0xd99547,.99,.23,.09)
 for(const k of [-1,1]){
  const eye=shape(0x301f1b,1.543,.017,.035);eye.position.set(.062*k,1.54,-.138)
  const shoe=shape(0x302321,-.687,.086,.07,.087,legs[k>0?1:0]);shoe.scale.z=1.47
 }
 shape(0x2d2124,.9,.236,.052)
 shape(0x512528,.62,.274,.045)
 const sash=shape(0xffc070,1.18,.018,.38);sash.position.z=-.216;sash.rotation.z=-.55
 shape(0xe7ba80,1.35,.231,.039)
 shape(0x462722,1.486,.091,.018).position.z=-.056
 shape(0x492820,1.44,.08,.32).position.z=.132
 shape(0xc68759,1.52,.155,.29,.136);shape(0x36221c,1.65,.185,.15)
 if(hat){shape(0xe6ad52,1.82,.03,.28,.485);shape(0x8e3d1e,1.685,.484,.028)}
 else shape(0x392631,1.77,.089,.15)
 scene.add(root)
 return (x,z,a,t,moving)=>{
  root.position.set(x,.01+Math.abs(Math.sin(t*5))*(moving?.041:.005),z)
  sh.position.set(x,.023,z);root.rotation.y=a
  legs.forEach((l,i)=>l.rotation.x=moving?Math.sin(t*5+pi*i)*.42:0)
 }
}
async function boot(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.07,220)
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 const canvas=renderer.domElement
 document.body.append(canvas)
 renderer.shadowMap.type=T.PCFShadowMap
 let low=matchMedia('(pointer:coarse)').matches
 function resize(){
  renderer.shadowMap.enabled=!low
  renderer.setPixelRatio(Math.min(devicePixelRatio,low?.88:1.45,Math.sqrt((low?780000:2000000)/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight
  camera.fov=camera.aspect<1?68:54;camera.updateProjectionMatrix()
 }
 resize();addEventListener('resize',resize)
 const data=Uint8Array.from(atob(ASSETS.file),c=>c.charCodeAt(0))
 const raw=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const model=(await new GLTFLoader().parseAsync(raw,'')).scene
 const world=town(scene),hero=model.getObjectByName('Envoy'),base=model.getObjectByName('Watch')
 function avatar(root,foe=false){
  scene.add(root)
  const material=new T.MeshStandardMaterial({vertexColors:true,flatShading:true})
  root.traverse(m=>{if(m.isMesh){m.material=material;m.castShadow=m.receiveShadow=true}})
  return actor(scene,root,foe,()=>0)
 }
 const animate=avatar(hero),guards=Array.from({length:5},()=>avatar(base.clone(),true)),hitFX=sparks(scene)
 const vendors=people.concat(markets).map((_,i)=>createNPC(scene,[0x198880,0x335087,0x9c5631,0x7a3590,0x863226,0xc66427,0x28726b,0x936535][i],i%2===0))
 const walkers=Array.from({length:17},(_,i)=>createNPC(scene,[0xc8592f,0x38636c,0x485284,0x92253b,0xd49231,0x509177][i%6],i%3!==0))
 const point=new T.Vector3(),music=new Audio(ASSETS.music)
 music.loop=true;music.volume=.25
 const aimGate=()=>{
  const m=race.path[race.index]
  yaw=Math.atan2(p.x-m.x,p.z-m.z);p.yaw=yaw;hover=null
 }
 const storage='su-viet.hoian.1'
 let s=blank(),f=battle(),p=player()
 try{s=restore(localStorage.getItem(storage))}catch{}
 let race=null,yaw=0,pitch=.183,range=4.9,t=0,mode='play',current=-1,dash=0,cd=0,dx=0,dz=0,speed=0,hover,drag,stick,stx=0,stz=0,toast=0,locked=false,blockId
 const keys=new Set()
 setup()
 function note(text,seconds=3.7){
  get('note').textContent=text;toast=seconds;get('note').hidden=false
 }
 function save(){
  try{localStorage.setItem(storage,JSON.stringify(s))}catch{note('Bộ nhớ bị chặn. Lượt này chỉ lưu tạm.')}
 }
 function release(){
  keys.clear();guard(f,p,false);drag=stick=hover=blockId=null;stx=stz=0
  get('stick').firstChild.style.transform=''
 }
 function show(m){
  release();mode=m
  document.body.dataset.mode=m
  get('modal').hidden=m==='play'
  if(m!=='play'&&document.pointerLockElement)document.exitPointerLock()
 }
 function pause(){
  show('pause')
  panel('Dấu son trên bến',`<p>Đi thuyền, tìm lời giải cho vụ án dấu giả hoặc tự do buôn bán. Câu chuyện và địa hình là hư cấu, lấy cảm hứng từ thương cảng Hội An thế kỷ XVII.</p>
  <p class="help">WASD đi hoặc lái thuyền · Shift chạy · Space lướt · Rê chuột nhìn quanh · L khóa chuột · C nhìn theo nhân vật · E tương tác · J hoặc chuột trái chém · K hoặc chuột phải đỡ · M bản đồ.</p>
  <p class="help">Lên và xuống thuyền ở cuối cầu gỗ. Nhấn T trên sông để đua qua 6 vòng vàng. Lướt né hoặc canh chữ “Đỡ ngay” để phản đòn. Chạy khuất tầm mắt lính để cắt đuôi. Ngã xuống vẫn giữ tiến độ và hàng hóa.</p>`,
  action('close','Tiếp tục')+action('map','Bản đồ')+action('quality','Đồ họa · '+(low?'Nhẹ':'Cao'))+action('full','Toàn màn hình')+action('reset','Chơi lại')+(link?'<a href="./tu-phuc/">Đêm Tư Phúc</a><a href="./an-oan/">Án oan 1328</a>':''),'Sử Việt · Hội An')
 }
 function map(){
  show('map')
  const hint=['Gặp chị Loan ở đầu cầu gỗ giữa bến.','Mang hòm sang kho Đông. Có thể đi bộ hoặc lái thuyền tới bến Đông.','Tìm thầy ký ở ngõ Đông, giữa hai dãy nhà. Trả 32 quan hoặc giật sổ.','Cắt đuôi lính rồi đưa sổ cho phu thuyền bến Tây hoặc bán lại cho chủ hiệu phía Bắc.','Hàng hóa vẫn được trao đổi sau khi hết truyện.'][s.stage]
  panel('Thương cảng Hội An',`<canvas id="atlas" width="800" height="502"></canvas><p>${hint}</p><p class="help">Đỏ · nhiệm vụ　 Xanh · bến thuyền　 Nâu · sạp hàng　 Bắc ở trên</p><p class="help">${goods.map((g,j)=>g+' × '+s.bag[j]).join('　')}　·　${s.deals} món đã bán</p>`,action('close','Quay lại'),'Địa đồ · '+s.cash+' quan')
  chart(get('atlas'),p,s,f,yaw,true,race)
 }
 function use(){
  if(mode!=='play')return
  current=nearby(p,s)
  if(current<0){note('Mở địa đồ để tìm người, sạp hàng và bến đò.',2);return}
  if(current>=8){
   if(race){note("Dừng đua trước khi cập bến.");return}
   board(p,s);dash=0;guard(f,p,false);release();yaw=0
   note(p.boat?'Lái bằng phím di chuyển. Áp sát đầu cầu gỗ để cập bến.':'Đã cập bến');return
  }
  if(f.heat){note('Cắt đuôi lính trước. Lách qua ngõ hoặc đi thuyền.');return}
  if(current>=5){show('shop');ledger(current-5,s);return}
  show('story');prompt(current,s,f)
 }
 function act(a){
  if(a==='close'){show('play');return}
  if(a==='race'&&p.boat&&mode==='play'){
   race=race?null:beginRace(p)
   if(race)aimGate();else{yaw=0;p.yaw=0}
   note(race?'Qua 6 vòng vàng · Thưởng 24 quan':'Đã dừng đua',2.2)
   return
  }
  if(a==='use')return use()
  if(a==='map')return mode==='map'?show('play'):map()
  if(a==='pause')return pause()
  if(a==='sound'){
   if(music.paused)music.play().catch(()=>note('Không bật được nhạc.'))
   else music.pause()
   document.querySelector('[data-act=sound]').innerHTML=icon(music.paused?'speaker-slash':'speaker-high');return
  }
  if(a==='quality'){low=!low;resize();pause();return}
  if(a==='full'){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())?.catch(()=>{});return}
  if(a==='reset'){panel('Quay lại đầu bến?','<p>Tiến độ, hàng và tiền của chương Hội An sẽ bị xóa. Hai chương cũ vẫn được giữ.</p>',action('restart','Chơi lại')+action('pause','Giữ tiến độ'));return}
  if(a==='restart'){race=null;s=blank();p=player();f=battle();yaw=dash=cd=toast=0;pitch=.183;save();show('play');return}
  if(mode==='shop'){
   const j=Number(a.at(-1)),sell=a.startsWith('sell')
   const ok=trade(s,current-5,j,sell)
   if(ok)save()
   ledger(current-5,s,ok?(sell?'Đã bán ':'Đã mua ')+goods[j].toLowerCase():sell?'Không có hàng này.':'Thiếu tiền hoặc túi đã đầy.');return
  }
  if(mode!=='story')return
  if(!deliver(s,current,a)){
   get('hint').textContent=current===0?'Chưa đúng. Sông này chảy qua đất Quảng.':'Chưa đủ tiền. Thử bán hàng hoặc chọn cách khác.';return
  }
  save();show('play')
  if(s.stage===1)note('Đã nhận hòm thuốc · Kho Đông ở bên phải bến.',5)
  if(s.stage===2){
   const g=f.guards[1];Object.assign(g,{x:36,z:4,hp:3,state:'walk',timer:0})
   alarm(f);note('Bị phục kích! Chém bằng J hoặc chuột trái. Giữ K hoặc chuột phải để đỡ.',6)
  }
  if(s.stage===3){
   if(!s.paid)alarm(f,3)
   note((s.paid?'Đã mua sổ. ':'Cắt đuôi lính! ')+'Giao sổ ở bến Tây hoặc bán cho chủ hiệu phía Bắc.',6)
  }
  if(s.stage===4){
   const [title,body]=endings[s.ending]
   show('end');panel(title,`<p>${body}</p><p>${s.cash} quan · ${s.deals} món đã bán · ${s.paid?'Mua sổ':'Giật sổ'}</p>`,action('close','Tự do buôn bán')+action('reset','Chơi lại'),'Hạ màn · Hội An')
  }
 }
 function direction(){
  const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
  const x=axis('KeyD','KeyA')+stx,z=axis('KeyS','KeyW')+stz,l=Math.hypot(x,z)
  return {x:(x*Math.cos(yaw)+z*Math.sin(yaw))/Math.max(1,l),z:(z*Math.cos(yaw)-x*Math.sin(yaw))/Math.max(1,l),l:Math.min(1,l)}
 }
 function attack(){
  if(mode!=='play'||p.boat||dash)return
  if(s.stage<2){note('Chưa có kiếm. Hãy giao hòm ở kho Đông.',2);return}
  slash(f,p)
 }
 function dodge(){
  if(cd||p.boat||mode!=='play'||f.stamina<18)return
  const v=direction()
  guard(f,p,false);f.stamina-=18;dash=.29;cd=1
  dx=v.l?v.x:-Math.sin(p.yaw);dz=v.l?v.z:-Math.cos(p.yaw)
 }
 function block(on){if(!on||mode==='play'&&s.stage>=2&&!dash)guard(f,p,on)}
 addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
  const k=e.code
  if(k==='Escape')return mode==='play'?pause():show('play')
  if(k==='KeyM'&&['play','map'].includes(mode))return act('map')
  if(mode!=='play'){
   if(/^Digit[1-3]$/.test(k))document.querySelectorAll('article footer .ink')[+k.at(-1)-1]?.click()
   return
  }
  keys.add(k)
  if(k==='KeyT')act('race')
  if(k==='KeyE')use()
  if(k==='Space'){e.preventDefault();dodge()}
  if(k==='KeyJ')attack()
  if(k==='KeyK')block(true)
  if(k==='KeyC'){yaw=p.yaw;pitch=.214}
  if(k==='KeyL'){
   if(locked)document.exitPointerLock()
   else canvas.requestPointerLock?.()?.catch(()=>note('Trình duyệt không cho khóa con trỏ.'))
  }
 })
 addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyK')block(false)})
 document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===canvas;hover=null;block(false)})
 document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]')
  if(el&&!['hit','guard','dash'].includes(el.dataset.act)){el.blur();act(el.dataset.act)}
 })
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onwheel=e=>range=clamp(range+.003*e.deltaY,2.9,7.6)
 canvas.onpointerleave=()=>hover=null
 document.onpointerdown=e=>{
  if(mode!=='play')return
  const cmd=e.target.closest('button')?.dataset.act
  if(cmd==='hit')return attack()
  if(cmd==='dash')return dodge()
  if(cmd==='guard'){blockId=e.pointerId;block(true);return}
  if(e.target===get('stick')){stick=e.pointerId;e.target.setPointerCapture(stick);return}
  if(e.target!==canvas)return
  if(e.pointerType==='mouse'){if(e.button===0)attack();if(e.button===2)block(true);return}
  canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY}
 }
 function look(x,y){yaw-=x*.0054;pitch=clamp(pitch+y*.0038,-.09,.85)}
 document.onpointermove=e=>{
  if(mode!=='play')return
  if(stick===e.pointerId){
   const r=get('stick').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
   const l=Math.max(33,Math.hypot(x,y))
   stx=x/l;stz=y/l;get('stick').firstChild.style.transform=`translate(${stx*32}px,${stz*32}px)`;return
  }
  if(drag?.id===e.pointerId){look(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY}
  if(e.pointerType==='mouse'&&e.target===canvas&&!e.altKey){
   if(locked)look(e.movementX,e.movementY)
   else if(hover)look(e.clientX-hover.x,e.clientY-hover.y)
   hover={x:e.clientX,y:e.clientY}
  }else hover=null
 }
 document.onpointercancel=document.onpointerup=e=>{
  if(e.button===2||e.pointerId===blockId){block(false);blockId=null}
  if(e.pointerId===stick){stick=null;stx=stz=0;get('stick').firstChild.style.transform=''}
  if(drag?.id===e.pointerId)drag=null
 }
 addEventListener('blur',()=>{if(t>1&&mode==='play')pause()})
 let last=performance.now(),hud=0
 function frame(now){
  const dt=Math.min(.08,(now-last)*.001);last=now
  if(mode!=='play'){requestAnimationFrame(frame);return}
  t+=dt;cd=Math.max(0,cd-dt);dash=Math.max(0,dash-dt)
  toast-=dt;get('note').hidden=toast<=0
  const v=direction()
  speed=dash?12:v.l*(p.boat?10:keys.has('ShiftLeft')||stick!=null?6.8:4.4)*(f.guarding?.46:1)
  if(speed>.02){
   if(!f.swing&&!dash){
    const a=Math.atan2(-v.x,-v.z)-p.yaw
    p.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-dt*(p.boat?6:16)))
   }
   move(p,(dash?dx:v.x)*speed*dt,(dash?dz:v.z)*speed*dt)
  }
  tick(f,p,t,dt,!!dash)
  if(!f.health){p=player();f=battle();yaw=dash=0;pitch=.183;note('Được cứu về bến. Hàng, tiền và tiến độ vẫn còn.')}
  document.body.classList.toggle('armed',s.stage>=2&&!p.boat)
  if(race){
   const result=checkRace(p,s,race,dt)
   if(result==='gate'){
    const m=race.path[race.index],a=Math.atan2(p.x-m.x,p.z-m.z)-yaw
    yaw+=.7*Math.atan2(Math.sin(a),Math.cos(a))
   }
   if(result==='lost'||result==='won'){
    race=null;yaw=0;save();note(result==='won'?'Về đích · Thưởng 24 quan':'Quá giờ · Nhấn T để đua lại')
   }
  }
  world(p,t,race,speed)
  animate(p,p.boat?0:speed,dt,t,Math.sin(dash*pi/.29),f,s.stage>=2&&!p.boat)
  guards.forEach((fn,i)=>fn(f.guards[i],f.guards[i].speed,dt,t))
  hitFX(f.effects)
  vendors.forEach((fn,i)=>{
   const m=people[i]||markets[i-5]
   fn(m.x,m.z-(i>=5?1.32:0),pi,t,false)
  })
  walkers.forEach((fn,i)=>{
   const u=t*.094+i*2.1,x=48*Math.cos(u*.42),z=[2.2,5.76,-16,-19.2,-35][i%5]
   fn(x,z+.54*Math.sin(u),Math.sin(u*.42)>0?pi/2:-pi/2,t+i,true)
  })
  const tilt=p.boat?.34:pitch,focus=p.boat?1.26:1.54
  const a=Math.sin(yaw),b=Math.cos(yaw)
  let arm=(p.boat?8:range)*Math.cos(tilt)
  for(let d=.14;d<arm;d+=.16){
   const x=p.x+a*d,z=p.z+b*d
   if(z<=8.65&&solid(x,z,.13)||Math.abs(z-9)<.23&&[0,42,-42].some(k=>Math.abs(Math.abs(x-k)-2.47)<.24)){arm=Math.max(.52,d-.16);break}
  }
  camera.position.set(p.x+arm*a,focus+arm*Math.tan(tilt),p.z+arm*b)
  camera.rotation.set(-tilt-.014,yaw,0,'YXZ');camera.updateMatrixWorld()
  hero.visible=arm>1
  if((hud-=dt)<=0){renderHUD(s,f,p,t,yaw,camera,point,race);hud=.032}
  renderer.render(scene,camera)
  requestAnimationFrame(frame)
 }
 if(location.hash==='#test')window.observe=()=>structuredClone({player:p,s,fight:f,mode,yaw,t,race})
 document.body.dataset.loaded='yes';get('load').remove()
 frame(last)
}
