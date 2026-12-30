import * as T from 'three'
import {relics,gate,end,exit,bridges,deadline,obstacles,clamp,dist,move,height,targets,near,take,unlock,fresh,restore,newSeed} from './logic.js'
import {quizFor} from './history.js'
import {encounter,slash,setGuard,advance,ambush} from './combat.js'
import {combatHUD,quizMarkup} from './hud.js'
import {mechanism} from './mechanism.js'
const icon=k=>ASSETS.icons[k]
const key='su-viet.tuphuc.2'
const get=id=>document.getElementById(id)
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
const button=(k,name,id)=>`<button data-act="${id}" title="${name}" aria-label="${name}">${icon(k)}</button>`
const format=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0')
const ico=(r,cls='')=>`<span class="sigil ${cls}" style="--tint:${r.color||'#ffd078'}">${icon(r.symbol)}</span>`
export function play({scene,camera,hero,canvas,low,quality,replay}){
  const root=document.createElement('div')
  root.id='hud'
  document.body.append(root)
  root.innerHTML=`
  <div class="vignette"></div>
  <div class="title"><i role="img" aria-label="Sử Việt" style="mask-image:url(${ASSETS.logo})"></i><span>Đêm Tư Phúc</span></div>
  <div class="quest"><div id="objective"></div><div id="seals"></div></div>
  <div id="compass"><div id="bearing"></div><b></b></div>
  <div class="tools">${button('scroll','Hồ sơ · Tab','log')}${button('speaker-high','Âm thanh · M','sound')}${button('pause','Tạm dừng · Esc','pause')}</div>
  <div id="markers"></div>
  <div class="alert" hidden>${icon('eye')} Lính gác đang nhìn <div><i></i></div></div>
  <div id="message" role="status"></div>
  <div class="help"><span><kbd>W A S D</kbd> Di chuyển</span><span><kbd>Rê chuột</kbd> Nhìn quanh</span><span><kbd>Shift</kbd> Chạy</span><span><kbd>Space</kbd> Lướt</span><span><kbd>E</kbd> Tương tác</span></div>
  <div class="touch"><div id="stick"><b></b></div>${button('person-simple-run','Lướt','dodge')}${button('sword','Chém','attack')}${button('shield-chevron','Đỡ đòn','guard')}</div>
  <div id="stamina"></div>
  <button id="interact" data-act="use"></button>
  <div id="challenge" hidden></div>
  <div id="panel" hidden></div>`
  const el=id=>root.querySelector(id)
  const machine=mechanism(scene)
  const player={x:0,z:20.5,yaw:0},battle=combatHUD(root,camera)
  let s=fresh(newSeed()),fight=encounter(),quiz=null
  let hover=null,blockFinger=null
  const misses=new Set()
  try{const raw=localStorage.getItem(key);if(raw)s=restore(raw)}catch{}
  let yaw=0,pitch=.136,range=4.44,distance=4,viewHeight=0,mode='play',clock=0
  let speed=0,warn=0,dash=0,cool=0,dx=0,dz=0,door=+s.open,hit=0,active=0,lockT=0,timer=0
  let touched=false,started=false,markerList=[],fullHint=0,userVolume=true,remaining=deadline
  const keys=new Set()
  const bg=new Audio(ASSETS.music)
  bg.loop=true;bg.volume=.31
  let audio,stepSound=0
  function audioOn(){
    if(!userVolume)return
    if(bg.paused)bg.play().catch(()=>{})
    if(!audio&&window.AudioContext)audio=new AudioContext()
    if(audio?.state==='suspended')audio.resume().catch(()=>{})
  }
  function tap(strength=1,hz=180,duration=.22){
    if(!audio||!userVolume)return
    const o=audio.createOscillator(),g=audio.createGain(),a=audio.currentTime
    o.type='triangle'
    o.frequency.setValueAtTime(hz,a);o.frequency.exponentialRampToValueAtTime(Math.max(37,hz*.26),a+duration*.77)
    g.gain.setValueAtTime(.12*strength,a);g.gain.exponentialRampToValueAtTime(.0001,a+duration)
    o.connect(g).connect(audio.destination);o.start();o.stop(a+duration+.01)
  }
  function save(){
    try{localStorage.setItem(key,JSON.stringify(s))}catch{message('Trình duyệt chặn tự lưu. Bạn vẫn có thể chơi hết lượt này.')}
  }
  function message(title,body='',secs=4.5){
    get('message').innerHTML=`<strong>${title}</strong>${body?'<span>'+body+'</span>':''}`
    timer=secs
  }
  const stick={x:0,z:0,id:null},drag={id:null,x:0,y:0}
  function release(){
    keys.clear()
    setGuard(fight,false);hover=null;blockFinger=null
    stick.x=stick.z=0;stick.id=drag.id=null
    el('#stick b').style.transform=''
  }
  function respawn(initial=false){
    fight=encounter(clock)
    player.x=0
    player.z=s.open?-7.3:(s.mask?6.87:20.5)
    if(s.returning)player.z=-10.81
    viewHeight=height(player.x,player.z)
    distance=4;player.yaw=yaw=s.returning?Math.PI:0;pitch=initial ? .136 : .28
    remaining=deadline;started=false
    warn=speed=dash=cool=hit=lockT=0
    door=+s.open
    release()
  }
  respawn(!s.mask)
  function mission(){
    const count=relics.filter((_,i)=>s.mask&(1<<i)).length
    const goal=s.done?'Tự do khám phá':fight.wave===2?'Hạ đội trưởng và hộ vệ':fight.wave?'Đẩy lui phục binh':s.returning?'Thoát qua cổng Nam':s.open?'Đến gặp Quốc Chẩn':count===3?(s.wave===2?'Mở khóa chính điện':'Đến trước chính điện'):'Tìm ba ấn đồng'
    get('objective').innerHTML=goal+(count<3&&!fight.wave?' <small>'+count+'/3</small>':'')
    get('seals').innerHTML=relics.map((r,i)=>ico(r,s.mask&(1<<i)?'owned':'')).join('')
    if(s.returning&&!s.done)get('seals').innerHTML='<b id="remaining"></b>'
    markerList=(s.returning?[exit,...bridges]:targets(s)).map(r=>{
      const obj=document.createElement('div')
      obj.className='marker'
      obj.innerHTML=ico(r)+'<small></small>'
      return {r,obj}
    })
    get('markers').replaceChildren(...markerList.map(m=>m.obj))
    document.body.dataset.progress=s.mask
    document.body.dataset.door=s.open?'open':'closed'
  }
  mission()
  function modal(page){
    release()
    if(page!=='play'&&document.pointerLockElement===canvas)document.exitPointerLock()
    mode=page;document.body.dataset.mode=page
    const panel=get('panel')
    panel.hidden=page==='play'||page==='lock'
    get('challenge').hidden=page!=='lock'
    if(panel.hidden)return
    const action=(name,id,cls='')=>`<button class="textbtn ${cls}" data-act="${id}">${name}</button>`
    const back=action('Tiếp tục','resume','red')
    const history=`<p>Trong sử chép, Trần Quốc Chẩn bị vu cáo mưu phản, bị giam ở chùa Tư Phúc rồi qua đời. Việc Văn Hiến hầu mua chuộc Trần Phẫu chỉ vỡ lở về sau.</p><a href="https://scov.gov.vn/ban-sac-van-hoa/viet-su-giai-thoai/vu-an-tran-quoc-chan.html" target="_blank" rel="noopener noreferrer">Đọc tư liệu về vụ án</a>`
    let content=''
    if(page==='pause')content=`<small>Đại Việt · Năm 1328</small><h1>Đêm Tư Phúc</h1>
      <p>Bạn là sứ giả của hoàng hậu. Tìm ba ấn đồng, lẻn qua lính tuần và đưa chứng cứ đến cho Quốc Chẩn. Khi nhận thư, hãy vượt một trong hai cầu đá để ra cổng Nam trong 45 giây.</p>
      <p class="note">Trả lời câu hỏi ở mỗi ấn. Nhận kiếm sau ấn đầu. Đỡ ngay lúc vòng đỏ sắp khép để phản đòn, hoặc chém ba nhát liên tiếp. Thanh đỏ là sinh lực, thanh vàng là thể lực. Chạy xa để cắt đuôi lính tuần.</p>
      <p class="note">${touched?'Cần trái để đi, vuốt để nhìn. Chạm kiếm để chém, giữ khiên để đỡ, chạm nút chạy để lướt.':'WASD để đi, Shift chạy, Space lướt. Rê chuột để nhìn, L khóa hoặc thả chuột, C đặt lại góc nhìn. Chuột trái hoặc J chém, giữ chuột phải hoặc K để đỡ. E tương tác, F toàn màn hình.'}</p>
      <div class="row">${back}${action('Hồ sơ','log')}${action('Đồ họa · '+(low?'Nhẹ':'Cao'),'quality')}${document.fullscreenEnabled?action('Toàn màn hình','full'):''}${action('Chơi lại','confirm')}</div>`
    if(page==='log')content=`<small>Chùa Tư Phúc · ${format(s.time)}</small><h1>Mật lệnh</h1><p>Tìm ba ấn theo dấu trên màn hình, dùng chúng mở cửa chính điện và gặp Trần Quốc Chẩn. Mật mã đọc từ trái sang phải theo thứ tự dưới đây.</p>
      ${relics.map((r,i)=>`<div class="record">${ico(r,'owned')}<div><b>${r.label} · ${r.spot}</b><p>${s.mask&(1<<i)?r.note:'Chưa lấy được ấn.'}</p></div></div>`).join('')}
      <p class="note">Đây là tình huống giả định lấy cảm hứng từ vụ án năm 1328. Sứ giả, cảnh chùa, ấn và vật chứng được sáng tác cho game.</p>
      <div class="row">${back}${action('Cách chơi','pause')}</div>`
    if(page==='confirm')content=`<h1>Chơi lại từ đầu?</h1><p>Bạn sẽ mất tiến độ của nhiệm vụ này.</p><div class="row">${back}${action('Chơi lại','reset')}</div>`
    if(page==='quiz')content=quizMarkup(quiz,relics[quiz.id],misses)
    if(page==='won')content=`<small>Nhiệm vụ hoàn thành · Kết cục giả định</small><h1>Kịp trước canh tàn</h1><p>Bạn vượt qua cổng Nam, mang theo lá thư xin đối chất của Quốc Chẩn. Triều đình sẽ nhận được lời kêu oan trước buổi chầu.</p><p class="summary">3 ấn đồng　·　${format(s.time)}　·　Bị bắt ${s.caught} lần</p>${history}<div class="row">${action('Chơi lại','reset','red')}${action('Tự do khám phá','roam')}</div>`
    if(page==='pause'||page==='won'){
      content+=`<div class="row">${action('Xem lại mở đầu','film')}</div>`
    }
    const other=document.querySelector('link[rel=alternate]')
    if(other&&(page==='pause'||page==='won')){
      content+=`<a class="edition" href="${other.href}">Chơi bản 2D · Án oan năm 1328</a>　<a class="edition" href="../">Hội An · Dấu son trên bến</a>`
    }
    if(page==='won')content+='<p class="note">Đã đẩy lui '+s.defeated+' đối thủ.</p>'
    panel.innerHTML='<article>'+content+'</article>'
    panel.scrollTop=0
    el(page==='quiz'?'.choices button:not(:disabled)':'#panel button')?.focus({preventScroll:true})
  }
  const challenge=get('challenge')
  function lockUI(){
    challenge.innerHTML=`<div><h2>Ấn khóa tam môn</h2><p>Xoay ba mặt ấn theo mẫu</p><div class="code">${relics.map(r=>ico(r,'owned')).join('')}</div></div>
      <div class="lockKeys"><div>${button('caret-left','Ấn bên trái','prev')}<button class="textbtn" data-act="rotate">Xoay ấn ${active+1}</button>${button('caret-right','Ấn bên phải','next')}</div><button class="textbtn red" data-act="use">Mở cửa</button>
      <small>${touched?'Chạm mũi tên để đổi ấn':'A / D chọn ấn　 ·　 Space xoay　 ·　 E mở cửa'}</small></div>${button('x','Trở lại sân','resume')}`
  }
  function answer(choice){
    if(mode!=='quiz'||!quiz||misses.has(choice))return
    const result=take(s,player,choice)
    if(result==='wrong'){
      misses.add(choice);tap(.8,97);modal('quiz')
      return
    }
    if(result!==quiz.id)return
    const note=quiz.note
    quiz=null;modal('play');tap(1.2,460)
    fight.health=Math.min(fight.health+30,100)
    fight.quiet=2
    message('Đúng · Đã nhận ấn '+relics[result].label,note,5)
    ambush(fight,player,s)
    save();mission()
    if(s.mask===7)fullHint=5
  }
  function use(){
    if(mode==='lock'){
      if(!unlock(s)){message('Ấn chưa khớp','So từng mặt với dấu ở phía trên.',2);tap(.9,96);return}
      modal('play');mission();save()
      pitch=.19;yaw=0;player.yaw=0
      tap(2,118,.79);message('Cửa điện đã mở','Đến bên bàn và trao chứng cứ cho Quốc Chẩn.')
      return
    }
    if(mode!=='play'||hit>0)return
    if(fight.wave){battle.cue('Đẩy lui phục binh trước',1.3);return}
    const result=take(s,player)
    if(result==='quiz'){
      quiz=quizFor(s.seed,relics.indexOf(near(s,player)))
      misses.clear();timer=0;modal('quiz');return
    }
    if(result==='ambush'){ambush(fight,player,s);mission();return}
    if(result===undefined){
      if(dist(gate,player)<2.45&&!s.open)message('Cửa còn niêm phong','Tìm đủ ba ấn đồng trước khi trở lại.')
      else if(s.done)modal('won')
      else {message('Tới gần điểm đánh dấu để tương tác','Nhấn Tab hoặc mở Hồ sơ để xem nhiệm vụ.',2.3);fullHint=3}
      return
    }
    tap(1,365)
    if(result==='lock'){
      timer=0;active=0;modal('lock');lockUI();return
    }
    save();mission()
    if(result==='letter'){
      yaw=player.yaw=Math.PI;pitch=.255
      remaining=deadline;started=false;release()
      message('Mang thư về triều','Cầu đỏ đã bị chặn. Qua một trong hai cầu đá, tới cổng Nam trong 45 giây.',6)
      return
    }
    if(result==='end'){modal('won');return}
  }
  function attack(){
    if(mode!=='play'||hit>0||dash)return
    if(slash(fight,player,s))started=true
  }
  function block(on){
    if(on&&(!s.mask||mode!=='play'||hit>0||dash))return
    setGuard(fight,on)
  }
  function dodge(){
    if(cool||mode!=='play'||hit>0)return
    block(false)
    const v=direction()
    const a=v.len?Math.atan2(-v.x,-v.z):player.yaw
    dx=-Math.sin(a);dz=-Math.cos(a);dash=.31;cool=2.4
    tap(.8,90,.27)
  }
  function action(act){
    if(/^answer[012]$/.test(act))return answer(Number(act.at(-1)))
    switch(act){
      case 'attack':attack();break
      case 'guard':break
      case 'film':replay();break
      case 'prev':case 'next':
        active=(active+(act==='next'?1:2))%3;lockUI();break
      case 'rotate':
        s.locks[active]=(s.locks[active]+1)%3;timer=0;save();tap(1.4,123);break
      case 'quality':low=!low;quality(low);modal('pause');break
      case 'reset':s=fresh(newSeed());respawn(true);save();mission();modal('play');timer=0;break
      case 'roam':case 'resume':timer=0;modal('play');break
      case 'use':use();break
      case 'dodge':dodge();break
      case 'sound':
        userVolume=!userVolume
        if(userVolume)audioOn();else bg.pause()
        el('[data-act=sound]').innerHTML=icon(userVolume?'speaker-high':'speaker-slash')
        break
      case 'full':if(document.fullscreenEnabled)(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{});break
      default:modal(act)
    }
  }
  // A second thumb held on a joystick does not reliably synthesize a click.
  // Fire these touch actions on contact, keeping keyboard activation on click.
  let lastTouch=-Infinity
  root.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch'||mode!=='play')return
    const cmd=e.target.closest('button')?.dataset.act
    if(!['dodge','use','attack','guard'].includes(cmd))return
    lastTouch=performance.now()
    e.preventDefault()
    audioOn()
    if(cmd==='guard'){
      e.target.closest('button').setPointerCapture(e.pointerId)
      blockFinger=e.pointerId;block(true)
    }else action(cmd)
  })
  root.addEventListener('click',e=>{
    const cmd=e.target.closest('button')?.dataset.act
    if(['dodge','use','attack','guard'].includes(cmd)&&e.detail&&performance.now()-lastTouch<600)return
    if(cmd){audioOn();action(cmd)}
  })
  addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return
    if((mode==='play'||mode==='lock'||mode==='log')&&['Tab','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()
    if(e.repeat)return
    audioOn()
    const k=e.code
    if(k==='KeyM')return action('sound')
    if(k==='KeyF')return action('full')
    if(k==='Escape'&&mode!=='won')return action(mode==='play'?'pause':'resume')
    if(mode==='quiz'){
      if(/^(Digit|Numpad)[123]$/.test(k)){e.preventDefault();answer(Number(k.at(-1))-1)}
      return
    }
    if(k==='Tab'&&(mode==='play'||mode==='log'))return action(mode==='log'?'resume':'log')
    if(mode==='lock'){
      const cmd={KeyA:'prev',KeyD:'next',ArrowLeft:'prev',ArrowRight:'next',Space:'rotate',ArrowUp:'rotate',KeyE:'use',Enter:'use'}[k]
      if(cmd){e.preventDefault();action(cmd)}
      return
    }
    if(mode!=='play')return
    keys.add(k)
    if(k==='KeyE')use()
    if(k==='KeyJ')attack()
    if(k==='KeyK')block(true)
    if(k==='KeyL'){
      if(document.pointerLockElement===canvas)document.exitPointerLock()
      else if(canvas.requestPointerLock){
        try{canvas.requestPointerLock()?.catch(()=>message('Vẫn có thể rê chuột để nhìn quanh'))}catch{}
      }
    }
    if(k==='Space')dodge()
    if(k==='KeyC'){yaw=player.yaw;pitch=.28;range=4.44}
  })
  addEventListener('keyup',e=>{
    keys.delete(e.code)
    if(e.code==='KeyK')block(false)
  })
  addEventListener('blur',()=>{release();if(started&&mode==='play')modal('pause')})
  document.addEventListener('visibilitychange',()=>{if(document.hidden){bg.pause();save()}})
  function touch(){
    touched=true;root.classList.add('mobile')
  }
  if(matchMedia('(pointer:coarse)').matches)touch()
  canvas.addEventListener('pointerdown',e=>{
    if(mode!=='play'||document.body.dataset.intro)return
    audioOn()
    if(e.pointerType==='mouse'){
      if(e.button===0)attack()
      if(e.button===2)block(true)
      return
    }
    if(e.pointerType==='touch')touch()
    canvas.setPointerCapture(e.pointerId)
    drag.id=e.pointerId;drag.x=e.clientX;drag.y=e.clientY
  })
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  canvas.addEventListener('pointerleave',()=>{hover=null})
  document.addEventListener('pointerlockchange',()=>{hover=null;block(false)})
  // Free look follows motion over the canvas. Ignore overlay controls and re-entry jumps.
  canvas.addEventListener('mousemove',e=>{
    if(e.sourceCapabilities?.firesTouchEvents)return
    if(mode!=='play'||document.body.dataset.intro||e.altKey){hover=null;return}
    const locked=document.pointerLockElement===canvas
    if(locked||hover){
      const mx=locked?e.movementX:e.clientX-hover.x
      const my=locked?e.movementY:e.clientY-hover.y
      yaw-=mx*.0058
      pitch=clamp(pitch+my*.0037,-.15,.795)
    }
    hover={x:e.clientX,y:e.clientY}
  })
  canvas.addEventListener('wheel',e=>{if(mode==='play')range=clamp(range+e.deltaY*.004,2.34,6.75)})
  const joystick=get('stick')
  function steer(e){
    const rect=joystick.getBoundingClientRect(),x=e.clientX-rect.x-rect.width/2,z=e.clientY-rect.y-rect.height/2
    const f=Math.max(36,Math.hypot(x,z))
    stick.x=x/f;stick.z=z/f
    el('#stick b').style.transform='translate('+stick.x*35+'px,'+stick.z*35+'px)'
  }
  joystick.addEventListener('pointerdown',e=>{
    stick.id=e.pointerId;joystick.setPointerCapture(e.pointerId);audioOn();steer(e)
  })
  addEventListener('pointermove',e=>{
    if(e.pointerId===stick.id)steer(e)
    if(e.pointerId===drag.id){
      yaw-=(e.clientX-drag.x)*.006
      pitch=clamp(pitch+(e.clientY-drag.y)*.004,-.15,.795)
      drag.x=e.clientX;drag.y=e.clientY
    }
  })
  function up(e){
    if(e.pointerId===blockFinger){block(false);blockFinger=null}
    if(e.pointerId===drag.id)drag.id=null
    if(e.pointerId===stick.id){stick.id=null;stick.x=stick.z=0;el('#stick b').style.transform=''}
  }
  addEventListener('pointerup',up)
  addEventListener('mouseup',e=>{if(e.button===2)block(false)})
  addEventListener('pointercancel',up)
  function down(a,b){return Number(keys.has(a)||keys.has(b))}
  function direction(){
    const x=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+stick.x
    const z=down('KeyS','ArrowDown')-down('KeyW','ArrowUp')+stick.z
    const a=Math.cos(yaw),b=Math.sin(yaw),len=Math.hypot(x,z)
    return {x:(x*a+z*b)/Math.max(1,len),z:(z*a-x*b)/Math.max(1,len),len:Math.min(1,len)}
  }

  const compass=get('bearing')
  const headings=['B','T','N','Đ']
  for(let i=-18;i<=18;i++){
    const tick=document.createElement('i')
    tick.style.left='calc(50% + '+i*32+'px)'
    if(i%6===0)tick.textContent=headings[((i/6)+8)%4]
    compass.append(tick)
  }
  const targetPos=new T.Vector3()
  const lockDir=new T.Quaternion()
  const proj=new T.Vector3()
  let combatView=0
  function frame(dt){
    yaw=angle(yaw)
    // Lift the camera over the hat and look past the right shoulder in close combat.
    // Trace the offset ray too, so walls still pull the camera forward.
    const nearFight=fight.wave&&fight.guards.slice(4).some(g=>g.state!=='off'&&dist(player,g)<5)
    const desired=nearFight?1:(fight.heat ? .5 : 0)
    combatView+=(desired-combatView)*(1-Math.exp(-dt*5))
    const offset=.24*combatView*Math.min(camera.aspect,1)
    const tilt=Math.min(.83,pitch+.265*combatView)
    const a=Math.sin(yaw+offset),b=Math.cos(yaw+offset)
    viewHeight+=(height(player.x,player.z)-viewHeight)*(1-Math.exp(-16*dt))
    let want=range*Math.cos(tilt)
    for(const [x,z,r] of obstacles){
      const vx=x-player.x,vz=z-player.z,d=vx*a+vz*b
      const width=r>1?r*.53:Math.min(r*.72,.39)
      if(d>.1&&d<want+.5&&Math.abs(vx*b-vz*a)<width)want=Math.min(want,Math.max(.15,d-width))
    }
    // Keep the camera on the player's side of walls and large columns.
    for(let d=.15;d<want;d+=.095){
      const x=player.x+a*d,z=player.z+b*d,y=viewHeight+1.72+Math.tan(tilt)*d
      if(Math.abs(x)>20.1||z>25.46||z< -16.16||
        (z< -10.08&&(!s.open||Math.abs(x)>1.24)&&player.z>=-10.08)||
        (z< -8.51&&Math.abs(Math.abs(x)-1.93)<.37&&z> -9.29)||
        (z< -7.42&&Math.abs(x)<10&&y>4.44)||
        (z< -2.68&&Math.abs(x)>10&&y>3.11)||
        (z>7.11&&z<7.79||z>18.21&&z<18.94)&&Math.abs(Math.abs(x)-2.59)<.275){
          want=d;break
      }
    }
    distance=Math.min(want,distance+dt*8)
    const shoulder=clamp((-9.1-player.z)*.36,0,.88)*Math.max(0,b)
    camera.position.set(player.x+distance*a+shoulder,viewHeight+1.7+Math.tan(tilt)*distance,player.z+distance*b)
    camera.rotation.order='YXZ';camera.rotation.set(-tilt-.009,yaw+offset*.44,0)
    if(distance<2.02)camera.rotation.x-=.14*(2.02-distance)
    lockT+=((mode==='lock'?1:0)-lockT)*(1-Math.exp(-dt*8))
    if(lockT>.002){
      targetPos.set(0,2.98,-9.38+Math.max(3.25,3.07/camera.aspect))
      camera.position.lerp(targetPos,lockT)
      camera.quaternion.slerp(lockDir,lockT)
    }
    hero.visible=lockT<.24&&distance>.98
    camera.updateMatrixWorld()
  }
  let lastAction
  const interact=get('interact')
  function hud(dt){
    const target=fight.wave?undefined:near(s,player)
    if(target!==lastAction){
      lastAction=target
      if(target)interact.innerHTML='<kbd>E</kbd>'+(target===gate?'Mở khóa':target===end?'Trao chứng cứ':target===exit?'Rời chùa':'Lấy ấn '+target.label)
    }
    interact.hidden=!target||s.done||mode!=='play'||hit>0
    const w=innerWidth,h=innerHeight
    for(const {r,obj} of markerList){
      obj.hidden=!!fight.wave||s.done||mode!=='play'||target===r||(bridges.includes(r)&&player.z>8)
      if(obj.hidden)continue
      const d=dist(player,r)
      proj.set(r.x,height(r.x,r.z)+(r===gate?2.95:2.44),r.z).project(camera)
      const rel=angle(Math.atan2(player.x-r.x,player.z-r.z)-yaw)
      const out=proj.z>1||Math.abs(proj.x)>.90||Math.abs(proj.y)>.81
      let sx=(proj.x+1)*w*.5,sy=(1-proj.y)*h*.5
      if(out){
        sx=rel>0?37:w-37
        sy=h*.5+Math.min(.18*h,48)*(-Math.cos(rel))
      }
      obj.classList.toggle('edge',out)
      obj.style.transform='translate('+Math.round(clamp(sx,38,w-38))+'px,'+Math.round(clamp(sy,h<500?97:132,h*.72))+'px) translate(-50%,-50%)'
      obj.lastElementChild.textContent=(fullHint>0||s.returning?r.label+' · ':'')+Math.ceil(d)+' m'
    }
    const north=angle(yaw)
    compass.style.transform='translateX('+(-north*192/(Math.PI/2))+'px)'
    el('.alert').hidden=warn<=0||mode!=='play'
    el('.alert i').style.width=warn*100+'%'
    get('stamina').style.transform='scaleX('+(1-cool/2.4)+')'
    get('stamina').hidden=cool===0
    timer=Math.max(0,timer-dt)
    get('message').hidden=timer<=0||!interact.hidden||!['play','lock'].includes(mode)
    if(s.returning&&!s.done)get('remaining').textContent=format(Math.ceil(remaining))+' · '+(player.z<8?'Qua cầu đá':'Tới cổng Nam')
    root.classList.toggle('caught',hit>0)
    battle.update(s,fight,player,mode==='play'?dt:0,mode)
  }
  function combatEvents(){
    for(const event of fight.events){
      switch(event){
        case 'ambush':
          mission();pitch=Math.max(.22,pitch)
          battle.cue('Phục binh!  ·  Đã nhận kiếm',3.3)
          message('Kiếm hộ thân',touched?'Chạm kiếm để chém. Giữ khiên để đỡ.':'Chuột trái hoặc J để chém. Giữ chuột phải hoặc K để đỡ.',5)
          tap(3,83,.62);break
        case 'captain':
          mission();battle.cue('Đội trưởng đã chặn đường!',2.8)
          message('Phá vòng vây','Đỡ ngay trước khi giáo chạm để phản đòn. Nhát chém thứ ba phá thế thủ.',4.4)
          tap(3,75,.8);break
        case 'spotted':battle.cue('Lính tuần phát hiện!',1.6);tap(1.4,258,.46);break
        case 'slash':tap(.6,310,.17);break
        case 'block':tap(1.6,941,.24);battle.cue('Đã đỡ',.52);break
        case 'parry':tap(1.8,1290,.36);battle.cue('Phản đòn!',.93);break
        case 'strike':tap(1.1,486,.12);tap(1.5,112,.2);break
        case 'hurt':tap(2,116,.38);break
        case 'down':save();break
        case 'clear':
          mission();save();tap(1,550,.6)
          battle.cue('Đã phá vòng vây',1.8)
          message(s.wave===1?'Tìm hai ấn còn lại':'Đường vào điện đã thông',s.wave===1?'Tránh lính tuần hoặc đánh trả. Nhặt ấn để hồi sức.':'Tiến lên bậc thềm và mở khóa chính điện.',4)
          break
      }
    }
    fight.events.length=0
  }
  function update(dt){
    const paused=mode!=='play'
    if(!paused){
      clock+=dt
      if(started&&!s.done)s.time+=dt
      fullHint=Math.max(0,fullHint-dt)
      door=Math.min(+s.open,door+dt*1.17)
      yaw+=dt*1.88*(down('KeyQ')-down('KeyR'))
      const v=direction()
      if(hit){
        hit=Math.max(0,hit-dt)
        speed=0
        if(!hit){respawn();mission()}
      }else{
        speed=down('ShiftLeft','ShiftRight')?5.9:stick.id!==null?4.9:3.75
        speed*=v.len*(fight.guarding?.43:fight.swing?.6:1)
        dash=Math.max(0,dash-dt);cool=Math.max(0,cool-dt)
        if(speed>.06||dash>0){
          if(!started){started=true;pitch=Math.max(.224,pitch)}
          const x=dash?dx*11.8:v.x*speed,z=dash?dz*11.8:v.z*speed
          const target=Math.atan2(-x,-z)
          if(!fight.swing)player.yaw=angle(player.yaw+angle(target-player.yaw)*(1-Math.exp(-dt*19)))
          move(player,x*dt,z*dt,s.open&&door>.7,s.returning&&!s.done)
          stepSound-=dt
          if(stepSound<=0){tap(.34,player.z<18&&player.z>8?198:119,.095);stepSound=speed>4.5?.23:.32}
        }
        advance(fight,s,player,clock,dt,started,!!dash)
        combatEvents()
        warn=fight.alert
        if(s.returning&&started&&!s.done)remaining=Math.max(0,remaining-dt)
        if((warn>=1&&!s.mask)||!fight.health||!remaining){
          hit=1.05;if(remaining)s.caught++;tap(1.8,101,.7);save()
          message(!remaining?'Trễ giờ đưa thư':!fight.health?'Bạn đã kiệt sức':'Bị phát hiện',s.returning?'Thử lại chặng đưa thư từ chính điện.':'Đã lui về điểm an toàn. Các ấn đã lấy vẫn được giữ.',3.3)
        }
      }
    }
    frame(dt)
    machine(s,mode==='lock',active,dt,door)
    hud(dt)
    return {player,speed,clock,guards:fight.guards,fight,mask:s.mask,door,dash:Math.sin(dash*Math.PI/.31),paused,returning:s.returning&&!s.done}
  }
  if(s.done)modal('won')
  else modal('play')
  // Expose read-only snapshots solely for local reproducible browser checks.
  if(location.hash==='#test')window.observe=()=>({player:{...player},yaw,pitch,s:structuredClone(s),mode,warn,clock,distance,hit,door,fight:structuredClone(fight)})
  return {update,audioOn,hasProgress:()=>!!(s.mask||s.time||s.caught)}
}
