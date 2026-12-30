import {fresh,step,replay,encode,readSave,solved,startTiles} from './game.js'
import {home,play} from './ui.js'
import {panel} from './panels.js'
import {cards} from './quiz.js'
let round

const game=document.querySelector('#game'),layer=document.querySelector('#layer'),notice=document.querySelector('#notice')
for(const key of ['cover','people','scenes','map','brush','extra','imperial']) document.documentElement.style.setProperty('--'+key,'url("'+media[key]+'")')
const resetTiles=()=>startTiles.map(()=>0)
let turns=resetTiles()
const SAVE='su-viet.1328.v1', PREFS=SAVE+'.options'
const prefs={sound:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,large:false,volume:55,read:false}
let current=null,archive=[],playing=false,pair=[],pending=null,noticeTimer,opened=null
const speech=window.speechSynthesis
const voice=()=>speech?.getVoices().find(v=>v.localService&&/^vi(-|_|$)/i.test(v.lang))
const music=new Audio(media.trieu)
music.loop=true
function notify(msg){
  notice.textContent=msg
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>notice.textContent='',4500)
}
try{
  const saved=localStorage.getItem(SAVE)
  if(saved) ({current,archive}=readSave(saved))
  const opts=JSON.parse(localStorage.getItem(PREFS)||'{}')
  for (const [k,v] of Object.entries(prefs)) if(typeof opts[k]===typeof v) prefs[k]=opts[k]
  prefs.volume=Math.max(0,Math.min(100,prefs.volume))
} catch {notify('Không đọc được bản lưu. Bạn vẫn có thể chơi và tải bản lưu thủ công.')}
function save(){
  try {localStorage.setItem(SAVE,encode(current,archive))}
  catch {notify('Máy không cho tự lưu. Hãy tải bản lưu trong Cài đặt.')}
}
function read(){
  speech?.cancel()
  const quote=game.querySelector('blockquote')
  if(!layer.open && prefs.read&&prefs.sound&&voice()&&quote){
    const utterance=new SpeechSynthesisUtterance(quote.firstChild.textContent)
    utterance.lang='vi-VN'
    utterance.voice=voice()
    utterance.rate=0.92
    utterance.volume=prefs.volume/100
    speech.speak(utterance)
  }
}
function audioState(){
  music.volume=prefs.volume/100*(prefs.read ? .32 : .68)
  if(!prefs.sound||document.hidden){music.pause();speech?.cancel()}
  else if(music.paused)music.play().catch(e=>{if(e.name!=='AbortError')notify('Trình duyệt chưa cho phát nhạc. Chạm để thử lại.')})
}
function config(){
  document.documentElement.classList.toggle('noMotion',!prefs.motion)
  document.documentElement.classList.toggle('large',prefs.large)
  music.volume=prefs.volume/100*(prefs.read ? .32 : .68)
  try{localStorage.setItem(PREFS,JSON.stringify(prefs))}catch{}
}
let context
function knock(seal){
  if (!prefs.sound||!window.AudioContext)return
  try{
    context??=new AudioContext()
    const t=context.currentTime,osc=context.createOscillator(),gain=context.createGain()
    osc.frequency.setValueAtTime(seal?155:780,t)
    osc.frequency.exponentialRampToValueAtTime(seal?43:300,t+.05)
    gain.gain.setValueAtTime((seal ? .55 : .09)*prefs.volume/100,t)
    gain.gain.exponentialRampToValueAtTime(.0001,t+(seal ? .35 : .085))
    osc.connect(gain).connect(context.destination);osc.start();osc.stop(t+.36)
  }catch{}
}
function render({scroll=true,speak=true}={}){
  game.innerHTML=playing?play(current,prefs,pair):home(current,archive.length,prefs)
  const rain=game.querySelector('.rainfall')
  if(rain&&prefs.motion)for(let i=0;i<90;i++){
    const el=document.createElement('i')
    el.style.cssText=`left:${Math.random()*120}%;animation-delay:-${Math.random()}s;animation-duration:${.62+Math.random()*.5}s`
    rain.append(el)
  }
  const motes=game.querySelector('.embers')
  if(motes&&prefs.motion)for(let i=0;i<42;i++){
    const el=document.createElement('i')
    el.style.cssText=`left:${Math.random()*100}%;bottom:${Math.random()*65}%;animation-delay:-${Math.random()*14}s;animation-duration:${7+Math.random()*9}s`
    motes.append(el)
  }
  game.dataset.page=playing?current.page:'home'
  if(scroll){
    window.scrollTo(0,0)
    const heading=game.querySelector('h1')
    if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
  }
  if(speak)read()
}
const refresh=()=>render({scroll:false,speak:false})
function show(name,stay=false) {
  speech?.cancel()
  opened=name
  const top=stay?layer.scrollTop:0
  layer.innerHTML=panel(name,{s:current,archive,prefs,voice:voice(),turns,round})
  layer.setAttribute('aria-label',layer.querySelector('h2').textContent)
  if(!layer.open)layer.showModal()
  layer.scrollTop=top
  layer.querySelector('.close').focus({preventScroll:true})
}
function close(){
  opened=null
  layer.close()
}
function enter(s){
  current=s
  if(s.end&&!archive.some(x=>x.end===s.end))archive.push(s)
  playing=true
  pair=[]
  save()
  render()
}
function choose(id){
  if(pair.includes(id))pair=pair.filter(x=>x!==id)
  else if(pair.length<2)pair.push(id)
  else return notify('Bỏ chọn một manh mối trước khi thay thế.')
  const y=window.scrollY
  refresh()
  game.querySelector('[data-do="pick:'+id+'"]').focus({preventScroll:true})
  window.scrollTo(0,y)
}
function download(){
  const url=URL.createObjectURL(new Blob([encode(current,archive)],{type:'application/json'}))
  const a=document.createElement('a')
  a.download='su-viet-1328.json';a.href=url;a.click()
  setTimeout(()=>URL.revokeObjectURL(url),10000)
}
function upload(){
  const field=document.createElement('input')
  field.type='file';field.accept='.json'
  field.onchange=async()=>{
    try{
      const file=field.files[0]
      if(!file||file.size>50000) throw Error()
      pending=readSave(await file.text())
      show('restore')
    }catch{
      pending=null
      close()
      notify('Tệp lưu không hợp lệ. Lượt chơi hiện tại vẫn được giữ.')
    }
  }
  field.click()
}
function run(command){
  const [action,id]=command.split(':')
  if(action==='sound'||action==='toggle'){
    const name=action==='sound'?'sound':id
    prefs[name]=!prefs[name];config();audioState()
    refresh()
    if(opened)show(opened,true)
    return
  }
  audioState()
  knock(action==='step'&&current?.page==='verdict')
  switch(action){
    case 'quiz':round={index:0,score:0,answer:null};show('quiz');break
    case 'answer':
      if(round.answer!==null)break
      round.answer=Number(id)
      if(cards[round.index][2]===round.answer)round.score++
      show('quiz');break
    case 'more':round.answer=null;round.index++;show('quiz');break
    case 'start':close();turns=resetTiles();enter(fresh());break
    case 'continue':playing=true;render();break
    case 'home':playing=false;render();break
    case 'step':close();enter(step(current,id));break
    case 'pick':choose(id);break
    case 'combine':enter(step(current,pair.join('+')));break
    case 'rewind':turns=resetTiles();enter(replay(current.path.slice(0,5)));break
    case 'rotate':{
      turns[id]++
      if(solved(turns)){
        show('seal',true)
        layer.querySelector('[data-do="recover"]').focus()
      }else{
        const tile=layer.querySelectorAll('.tile')[id]
        tile.firstElementChild.style.transform='rotate('+(startTiles[id]+turns[id])*90+'deg)'
        layer.querySelector('.progress').textContent=startTiles.filter((v,i)=>(v+turns[i])%4===0).length+' / 9 mảnh đúng chiều'
      }
      break
    }
    case 'recover':close();enter(step(current,'seal:'+turns.map(x=>x%4).join('')));break
    case 'back':enter(replay(current.path.slice(0,-1)));break
    case 'close':close();break
    case 'export':download();break
    case 'import':upload();break
    case 'restored':{
      close();current=pending.current;archive=pending.archive;pending=null;turns=resetTiles()
      playing=!!current;pair=[];save();render();break
    }
    case 'full':
      (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>notify('Trình duyệt chưa cho phép toàn màn hình.'));break
    default:show(command)
  }
}
document.addEventListener('click',e=>{
  if(e.target===layer){
    const r=layer.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
    return
  }
  const button=e.target.closest('button[data-do]')
  if(button&&!button.disabled)run(button.dataset.do)
})
layer.addEventListener('cancel',()=>opened=null)
layer.addEventListener('input',e=>{
  prefs.volume=e.target.valueAsNumber
  config();audioState()
})
document.addEventListener('fullscreenchange',()=>{
  refresh()
  if(opened)show(opened,true)
})
document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.repeat||e.target.matches('input')||layer.open)return
  if(e.key.toLowerCase()==='m')run('sound')
  if(e.key.toLowerCase()==='f'&&document.fullscreenEnabled)run('full')
  if(e.key==='Escape'&&playing)show('settings')
  if(/^[1-9]$/.test(e.key))game.querySelectorAll('.option,.evidenceItem')[Number(e.key)-1]?.click()
  if(e.key==='Enter'&&!e.target.closest('button,a'))game.querySelector('.primary:not(:disabled)')?.click()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden||playing)audioState()})
config()
render()
