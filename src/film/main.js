import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {town} from '../port/town.js'
import {clamp,dist,pi,buildings} from '../port/game.js'
import {prepareHuman,pedestrian} from './human.js'
import {followCamera} from './camera.js'
import {vehicle} from './rider.js'
import {vendors,carrierIds} from './hawker.js'
import {steam} from './market.js'
import {district} from './street.js'
import {start,drive,jump,pedestrianPath,angle,near,mount,roads,across,stops} from './drive.js'

const by=id=>document.getElementById(id)
const online=!!document.querySelector('link[rel=alternate]')
const store='su-viet.film.1'
const icons={
 album:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4 3 2 4-5 5 6"/>',
 pause:'<path stroke-width="3" d="M8 5v14M16 5v14"/>',
 camera:'<path d="M3 7h4l2-3h6l2 3h4v13H3Z"/><circle cx="12" cy="13" r="4"/>',
 map:'<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/>'
}
const icon=id=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[id]}</svg>`
async function boot(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.065,230)
 const mobile=matchMedia('(pointer:coarse)').matches
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 const canvas=renderer.domElement
 document.body.append(canvas)
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.13
 let light=mobile
 function resize(){
  renderer.shadowMap.enabled=!light
  renderer.setPixelRatio(Math.min(devicePixelRatio,light?1:1.6,Math.sqrt(1900000/innerWidth/innerHeight)))
  renderer.setSize(innerWidth,innerHeight)
  camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?72:56;camera.updateProjectionMatrix()
 }
 resize();addEventListener('resize',resize)
 const raw=Uint8Array.from(atob(ASSETS.shops),c=>c.charCodeAt(0))
 const glb=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const loader=new GLTFLoader()
 const actor=data=>loader.parseAsync(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer,'')
 const [buildingsGLB,personGLB,vendorGLB]=await Promise.all([loader.parseAsync(glb,''),actor(ASSETS.hero),actor(ASSETS.vendor)])
 const model=buildingsGLB.scene,asset=prepareHuman(personGLB)
 const follow=followCamera(camera)
 await Promise.all([document.fonts.load('700 60px "Be Vietnam Pro"','Hội An Cà Phê'),document.fonts.load('700 80px Lora','Phố Hội')])
 const world=town(scene,model,district(scene)),player=vehicle(scene,asset)
 const traffic=Array.from({length:4},(_,i)=>vehicle(scene,asset,i+1))
 const vapour=steam(scene)
 const seller=vendors(scene,vendorGLB)
 const walkers=Array.from({length:14},(_,i)=>carrierIds.includes(i)?seller(i):pedestrian(scene,asset,i))
 const merchants=[[-19,-2.72,.1],[-14.07,-2.62,.19],[23.05,-2.53,-.27],[18.14,-2.71,.26],[-.48,-22.19,-.2]].map(([x,z,yaw],i)=>{
  const pose=seller(i,false)
  return t=>pose({x,z,yaw},t+i)
 })
 const hud=document.createElement('main')
 hud.innerHTML=`<section id="job"><small id="counter"></small><strong id="goal"></strong><div id="progress"><i></i><i></i><i></i></div></section>
 <header><button data-action="album" title="Cuộn phim" aria-label="Cuộn phim">${icon('album')}</button><button data-action="map" title="Bản đồ" aria-label="Bản đồ">${icon('map')}</button><button data-action="pause" title="Tạm dừng" aria-label="Tạm dừng">${icon('pause')}</button></header>
 <button id="compass" data-action="map"><canvas id="mini" width="370" height="212"></canvas><span id="street"></span></button>
 <div id="meter"><b id="speed"></b><small id="unit"></small></div>
 <div id="aim">${icon('camera')}<b id="meters"></b></div>
 <div id="prompt"></div><div id="keys"></div>
 <div id="phone"><div id="stick"><i></i></div><button data-action="ride" id="mount"></button><button id="shutter" aria-label="Chụp ảnh" data-action="shoot">${icon('camera')}</button><button data-action="jump" id="jump" hidden>Nhảy</button><button data-action="brake" id="brake">Phanh</button></div>
 <div id="flash"></div>`
 document.body.append(hud)
 const modal=document.createElement('dialog');document.body.append(modal)
 let album=[]
 try{
  const data=JSON.parse(localStorage.getItem(store))
  if(Array.isArray(data)&&data.length<=3&&data.every(v=>typeof v==='string'&&/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(v)))album=data
 }catch{}
 const mountedStart=new URLSearchParams(location.search).get('ride')==='1'
 let p=start(mountedStart),time=0,yaw=p.yaw+(mountedStart?.439:.38),pitch=.151,orbit=0,notice=0,mode='',last=performance.now(),mouse,stick,drag,gas=0,turn=0,brake=null
 let saved=true
 const keys=new Set(),pointer=new T.Vector3()
 function msg(text,seconds=2.9){
  notice=seconds;by('prompt').textContent=text
 }
 function clear(){
  keys.clear();gas=turn=0;stick=mouse=drag=brake=null
  by('stick').firstChild.style.transform=''
 }
 function close(){
  mode='';modal.close();clear();last=performance.now()
 }
 const btn=(id,text)=>`<button data-action="${id}">${text}</button>`
 function panel(m){
  clear();mode=m
  let title='Cuộn phim cuối',content='',footer=''
  if(m==='pause'){
   content=`<p>Hội An, tháng 4 năm 2000. Sáng mai con rời phố. Máy ảnh của ba còn ba kiểu phim. Hãy giữ lại những nơi nhà mình từng qua.</p>
   <p>Đi tới dấu máy ảnh, phanh rồi chụp. Tự do khám phá sau khi chụp đủ ba tấm.</p><p class="help">W / S ga và lùi · A / D rẽ · E lên xuống xe · Space phanh khi lái, nhảy khi đi bộ · Shift chạy · X chạy nước rút · Cuộn chuột để thu phóng · F chụp · M bản đồ · C nhìn thẳng · R về bến · Rê chuột hoặc vuốt để nhìn.</p>
   <p class="help">Câu chuyện và sơ đồ phố là hư cấu, lấy cảm hứng từ Hội An quanh năm 2000.</p>`
   footer=btn('album','Xem phim')+btn('return','Về bến')+btn('quality',light?'Bật bóng đổ':'Chế độ nhẹ')+`<a href="${online?'../hoi-an/':'./Hoi-An.html'}">Hội An thế kỷ XVII</a>`
  }else if(m==='map'){
   title='Đường phố Hội'
   content=`<canvas id="map" width="900" height="427"></canvas><p>${stops[album.length]?'Điểm chụp tiếp theo · '+stops[album.length].name:'Đã chụp đủ ba tấm. Tự do khám phá phố Hội.'}</p><p class="help">Bắc ở trên · Vàng là điểm cần tới · Trắng là vị trí của bạn · Đỏ là xe đã đỗ</p>`
  }else if(m==='reset'){
   title='Thay cuộn phim?';content='<p>Ba tấm ảnh của lượt này sẽ bị xóa khỏi máy. Tải ảnh muốn giữ trước khi thay phim.</p>'
   footer=btn('confirm','Thay phim')
  }else{
   title=album.length===3?'Gửi ba, từ phố Hội':'Cuộn phim của ba'
   content=album.length?album.map((img,i)=>`<figure><img src="${img}" alt="${stops[i].name}"><figcaption>${stops[i].line} <a href="${img}" download="Hoi-An-2000-${i+1}.jpg">Tải ảnh ↓</a></figcaption></figure>`).join(''):'<p>Phim còn ba kiểu. Đi tới biểu tượng máy ảnh màu vàng, dừng xe và chụp tấm đầu tiên.</p>'
   if(!saved)content+='<p>Máy không lưu được ảnh. Hãy tải ảnh trước khi rời trang.</p>'
   if(album.length)footer=btn('reset','Thay phim')
  }
  modal.innerHTML=`<small>HỘI AN　/　2000</small><h1>${title}</h1>${content}<footer>${btn('close','Tiếp tục')}${footer}</footer>`
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
  if(m==='map')chart(by('map'),true)
 }
 modal.oncancel=e=>{e.preventDefault();close()}
 function chart(el,large){
  const g=el.getContext('2d'),w=el.width,h=el.height
  g.resetTransform();g.fillStyle='#263e41';g.fillRect(0,0,w,h)
  const scale=large?w/125:w/66
  g.translate(w/2,h/2);g.scale(scale,scale);g.translate(large?0:-p.x,large?14:-p.z)
  g.fillStyle='#343634';g.fillRect(-59,-42,118,51)
  g.fillStyle='#a7a596'
  for(const z of roads)g.fillRect(-56,z-2.19,112,4.38)
  for(const x of across)g.fillRect(x-2.15,-37,4.3,42)
  g.fillStyle='#57554c'
  for(const m of buildings)g.fillRect(m.x-2.88,m.z-3.78,5.76,7.56)
  for(const x of [-42,0,42])g.fillRect(x-1.9,8,3.8,8)
  function dot(q,c,r){
   g.beginPath();g.arc(q.x,q.z,r,0,2*pi);g.fillStyle=c;g.fill()
  }
  if(p.park)dot(p.park,'#f37456',1.34)
  stops.forEach((s,i)=>{
   if(i!==album.length&&!large)return
   const d=Math.max(1,Math.abs(s.x-p.x)/30,Math.abs(s.z-p.z)/16)
   const mark=large?s:{x:p.x+(s.x-p.x)/d,z:p.z+(s.z-p.z)/d}
   dot(mark,'#29251f',2.18);dot(mark,i===album.length?'#ffbc4e':i<album.length?'#67c8ad':'#8f8774',1.63)
   if(large){
    g.font='bold 2.5px sans-serif';g.textAlign='center';g.lineWidth=.89;g.strokeStyle='#24221e'
    const label=(i+1)+' · '+s.name
    g.strokeText(label,s.x,s.z-3.1);g.fillStyle='#fff6dd';g.fillText(label,s.x,s.z-3.1)
   }
  })
  g.translate(p.x,p.z);g.rotate(-p.yaw)
  g.beginPath();g.moveTo(0,-2.1);g.lineTo(1.35,1.54);g.lineTo(0,1);g.lineTo(-1.35,1.54);g.closePath()
  g.fillStyle='#fff';g.strokeStyle='#111';g.lineWidth=.56;g.stroke();g.fill()
 }
 function save(){
  try{localStorage.setItem(store,JSON.stringify(album));saved=true}catch{saved=false}
 }
 function shoot(){
  const spot=stops[album.length]
  if(!spot)return panel('album')
  if(!near(p,spot))return msg('Hãy tới gần '+spot.name+' để chụp.')
  if(p.jump||Math.abs(p.v)>1)return msg('Dừng xe trước khi chụp.')
  const [x,y,z,u,v,w]=spot.view
  const lens=new T.PerspectiveCamera(56,1.6,.07,220)
  lens.position.set(x,y,z);lens.lookAt(u,v,w)
  const photo=document.createElement('canvas');photo.width=960;photo.height=600
  player.hide()
  renderer.setSize(960,600,false);renderer.render(scene,lens)
  const ctx=photo.getContext('2d')
  ctx.filter='sepia(24%) contrast(108%) saturate(80%)'
  ctx.drawImage(canvas,0,0,960,600);ctx.filter='none'
  ctx.fillStyle='#ffd39a';ctx.shadowBlur=7;ctx.shadowColor='#361706'
  ctx.font='bold 23px monospace';ctx.fillText("27  4  ’00",763,562)
  album.push(photo.toDataURL('image/jpeg',.83));save()
  player.show(p);resize();renderer.render(scene,camera)
  by('flash').animate([{opacity:1},{opacity:0}],{duration:470})
  msg(spot.line,4.5)
  if(album.length===3)panel('album')
 }
 function act(k){
  if(k==='close')return close()
  if(k==='pause'||k==='map'||k==='album'||k==='reset')return mode===k?close():panel(k)
  if(k==='quality'){light=!light;resize();return close()}
  if(k==='confirm'){album=[];save();close();return msg('Đã lắp cuộn phim mới.')}
  if(k==='return'){p=start(mountedStart);pitch=.151;yaw=p.yaw+.38;orbit=0;return close()}
  if(mode)return
  if(k==='jump')jump(p)
  if(k==='ride'){
   if(p.jump)return
   if(!mount(p))msg(p.riding?'Hãy dừng xe ở nơi thoáng.':'Tới gần xe ở chấm đỏ trên bản đồ.')
   else{yaw=p.yaw;orbit=0;msg(p.riding?'Đã lên xe':'Đã đỗ xe',1.3)}
  }
  if(k==='shoot')shoot()
  if(k==='center'){yaw=p.yaw;orbit=0;pitch=.151}
 }
 document.addEventListener('click',e=>{
  const el=e.target.closest('[data-action]')
  if(el){el.blur();act(el.dataset.action)}
 })
 const bindings={KeyE:'ride',KeyM:'map',KeyF:'shoot',KeyC:'center',KeyR:'return',KeyP:'album'}
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(e.code==='Escape'&&!mode){e.preventDefault();panel('pause');return}
  if(e.repeat)return
  if(mode){if(bindings[e.code]===mode)close();return}
  if(e.code==='Space'){e.preventDefault();jump(p)}
  keys.add(e.code);act(bindings[e.code])
 })
 addEventListener('keyup',e=>keys.delete(e.code))
 addEventListener('blur',()=>{if(!mode&&time>1)panel('pause')})
 function look(x,y){yaw-=x*.005;pitch=clamp(pitch+y*.003,-.17,.77);orbit=1.67}
 document.onpointerdown=e=>{
  if(mode)return
  if(e.target.closest('#stick')){stick=e.pointerId;by('stick').setPointerCapture(stick)}
  if(e.target.closest('#brake')){brake=e.pointerId;by('brake').setPointerCapture(brake)}
  if(e.target===canvas&&e.pointerType!=='mouse'){drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)}
 }
 document.onpointermove=e=>{
  if(mode)return
  if(stick===e.pointerId){
   const r=by('stick').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,l=Math.max(35,Math.hypot(x,y))
   gas=-y/l;turn=x/l
   by('stick').firstChild.style.transform=`translate(${turn*33}px,${-gas*33}px)`
  }else if(drag?.id===e.pointerId){look(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY}
  else if(e.pointerType==='mouse'&&e.target===canvas){
   if(mouse)look(e.clientX-mouse.x,e.clientY-mouse.y)
   mouse={x:e.clientX,y:e.clientY}
  }else mouse=null
 }
 document.onpointerup=document.onpointercancel=e=>{
  if(stick===e.pointerId){stick=null;gas=turn=0;by('stick').firstChild.style.transform=''}
  if(brake===e.pointerId)brake=null
  if(drag?.id===e.pointerId)drag=null
 }
 function label(id,value){
  const el=by(id)
  if(el.textContent!==value)el.textContent=value
 }
 let nextMap=0
 function display(){
  const q=stops[album.length],speed=Math.abs(p.v),inside=near(p,q)
  label('counter','HỘI AN   /   2000　 •　 '+album.length+' / 3')
  label('goal',q?(inside?'Dừng lại và chụp ảnh':'Chụp '+q.name.toLowerCase()):'Tự do khám phá')
  Array.from(by('progress').children).forEach((el,i)=>el.classList.toggle('done',i<album.length))
  if(by('aim').hidden!==(!q||!!inside))by('aim').hidden=!q||!!inside
  if(q&&!inside){
   pointer.set(q.x,2.08,q.z).project(camera)
   const out=pointer.z>1||Math.abs(pointer.x)>.87||Math.abs(pointer.y)>.82
   const a=angle(Math.atan2(p.x-q.x,p.z-q.z)-yaw)
   by('aim').style.left=(out?(a>0?9:91):50+45*pointer.x)+'%'
   by('aim').style.top=(out?50:clamp(50-50*pointer.y,25,66))+'%'
   label('meters',Math.ceil(dist(p,q))+' m')
  }
  if(notice<=0)label('prompt',inside?(speed>1?'Phanh để chụp':mobile?'Chạm máy ảnh để chụp':'F   Chụp ảnh'):'')
  label('street',p.z>0?'Bến sông':p.z< -28?'Phố trong':'Ngõ thợ may')
  label('speed',p.riding?String(Math.round(speed*3.6)).padStart(2,'0'):'')
  label('unit',p.riding?'KM/H':'ĐI BỘ')
  label('keys',p.riding?'W S   Ga / Lùi　　 A D   Rẽ　　 Space   Phanh　　 E   Xuống xe　　 F   Chụp':'WASD   Đi　　 Shift   Chạy　　 X   Nước rút　　 Space   Nhảy　　 E   Lên xe　　 F   Chụp')
  label('mount',p.riding?'Xuống':'Lên xe')
  if(by('jump').hidden!==p.riding)by('jump').hidden=p.riding
  label('brake',p.riding?'Phanh':'Chạy')
  by('shutter').classList.toggle('ready',!!inside)
  if(time>=nextMap){chart(by('mini'),false);nextMap=time+.05}
 }
 const held=(a,b)=>+(keys.has(a)||keys.has(b))
 function frame(now){
  const dt=clamp((now-last)/1000,0,.08);last=now
  if(mode){requestAnimationFrame(frame);return}
  time+=dt;notice-=dt;orbit-=dt
  const a=gas+held('KeyW','ArrowUp')-held('KeyS','ArrowDown')
  const b=turn+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')
  const run=held('ShiftLeft','ShiftRight')||brake!==null
  const sprint=keys.has('KeyX')||brake!==null&&Math.hypot(gas,turn)>.92
  drive(p,clamp(a,-1,1),clamp(b,-1,1),p.riding?keys.has('Space')||brake!==null:run,yaw,dt,sprint)
  if(p.riding&&orbit<0&&(Math.abs(p.v)>.05||b))yaw+=angle(p.yaw-yaw)*(1-Math.exp(-dt*6))
  world(p,time,null,0)
  player(p,dt)
  traffic.forEach((fn,i)=>{
   const side=i%2?1:-1
   fn({x:side*((time*3.54+i*28.32+37)%110-55),z:(i<2?2.47:-18)+side*(i%2?1.78:1.19),yaw:-side*pi/2,riding:true,v:3.54,lean:0,roll:time*3.54})
  })
  vapour(time)
  merchants.forEach(update=>update(time))
  walkers.forEach((fn,i)=>fn(pedestrianPath(i,time),time,p))
  follow(p,yaw,pitch,dt)
  renderer.render(scene,camera)
  display()
  requestAnimationFrame(frame)
 }
 if(location.hash==='#test')window.observe=()=>structuredClone({player:p,rig:player.inspect(),crowd:walkers.map(w=>w.inspect()),yaw,mode,time,photos:album.length,camera:camera.position.toArray()})
 by('load').remove();document.body.dataset.loaded='yes'
 frame(performance.now())
}
boot().catch(e=>{
 console.error(e)
 by('load').innerHTML='Không mở được cảnh 3D. Hãy kiểm tra WebGL 2. <a href="'+(online?'../an-oan/':'./Su-Viet.html')+'">Chơi truyện 2D</a>'
})
