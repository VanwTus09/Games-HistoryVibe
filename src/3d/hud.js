import * as T from 'three'
import {height,clamp,dist} from './logic.js'
import {active} from './combat.js'

export function quizMarkup(q,relic,misses){
  const [source,url]=q.archive
  return `<div class="quiz">
    <div class="quizHead"><span style="color:${relic.color}">${ASSETS.icons[relic.symbol]}</span>
    <small>Ấn ${relic.label} · ${relic.spot}</small>
    <button data-act="resume" aria-label="Đóng câu hỏi">${ASSETS.icons.x}</button></div>
    <h1>${q.prompt}</h1>
    <div class="choices">${q.options.map((option,i)=>`<button data-act="answer${i}" ${misses.has(i)?'disabled':''}><kbd>${i+1}</kbd>${option}</button>`).join('')}</div>
    <p role="status">${misses.size?'Chưa đúng. '+q.hint:'Trả lời đúng để nhận ấn. Có thể dùng phím 1, 2, 3.'}</p>
    <a href="${url}" target="_blank" rel="noopener noreferrer">Tư liệu · ${source}</a>
  </div>`
}

export function combatHUD(root,camera){
  const find=s=>root.querySelector(s)
  const icon=k=>ASSETS.icons[k]
  root.insertAdjacentHTML('beforeend',`<div id="danger"></div>
    <div id="vitals">
      <span>${icon('sword')}</span><div><b>Kiếm hộ thân</b><div class="meter"><i></i></div><div class="meter balance"><i></i></div></div>
    </div>
    <div id="pursuit"><span></span><b></b></div>
    <div id="foes"></div><div id="clash" role="status"></div>`)
  const labels=Array.from({length:6},()=>{
    const o=document.createElement('div')
    o.className='foe'
    o.innerHTML='<span></span><i></i>'
    find('#foes').append(o)
    return o
  })
  const point=new T.Vector3()
  const attack=find('[data-act=attack]'),guard=find('[data-act=guard]')
  const help=find('.help'),initial=help.innerHTML
  const armedHelp='<span><kbd>Chuột trái / J</kbd> Chém</span><span><kbd>Chuột phải / K</kbd> Đỡ</span><span><kbd>Space</kbd> Lướt</span><span><kbd>E</kbd> Tương tác</span>'
  const pursuit=find('#pursuit'),vitals=find('#vitals'),clash=find('#clash')
  const health=find('.meter i'),balance=find('.balance i')
  let armed=false,lastHeat=-1,ttl=0
  function cue(label,seconds=1.4){
    clash.textContent=label;ttl=seconds
  }
  function update(s,f,p,dt,mode){
    const playing=mode==='play'
    if(armed!==!!s.mask){
      armed=!!s.mask
      help.innerHTML=armed?armedHelp:initial
    }
    attack.hidden=guard.hidden=!armed
    root.classList.toggle('armed',armed)
    root.classList.toggle('fighting',playing&&!!(f.wave||f.heat))
    guard.classList.toggle('pressed',f.guarding)
    attack.classList.toggle('pressed',f.swing>0)
    vitals.hidden=!armed||!playing
    health.style.transform='scaleX('+f.health/100+')'
    balance.style.transform='scaleX('+f.guard/100+')'
    vitals.querySelector('b').textContent=f.guarding?'Thế thủ':f.window>0?'Liên kích × '+f.combo:'Kiếm hộ thân'
    pursuit.hidden=!playing||!f.heat
    if(lastHeat!==f.heat){
      lastHeat=f.heat
      pursuit.firstChild.textContent=['','Bị truy đuổi','Báo động','Vây bắt'][f.heat]
      pursuit.lastChild.innerHTML=[1,2,3].map(n=>`<i class="${n<=f.heat?'hot':''}">${icon('sword')}</i>`).join('')
    }
    find('#danger').style.opacity=playing?f.damage*1.7+(f.health<30?.16:0):0
    ttl=Math.max(0,ttl-dt)
    if(f.guards.some(g=>g.state==='windup'))ttl=0
    clash.hidden=!ttl||!playing
    f.guards.forEach((g,i)=>{
      const label=labels[i]
      label.hidden=!playing||!active(g)
      if(label.hidden)return
      point.set(g.x,height(g.x,g.z)+2.36,g.z).project(camera)
      const off=point.z>1||Math.abs(point.x)>.9||Math.abs(point.y)>1
      const right=(g.x-p.x)*camera.matrixWorld.elements[0]+(g.z-p.z)*camera.matrixWorld.elements[2]>0
      const x=off?(right?innerWidth-58:58):clamp(innerWidth*(1+point.x)/2,58,innerWidth-58)
      const y=off?innerHeight*.52:clamp(innerHeight*(1-point.y)/2,76,innerHeight*.8)
      label.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-100%)'
      const name=g.leader?'Đội trưởng':i>=4?'Phục binh':'Lính tuần'
      const warning=g.timer<=.29?'Đỡ ngay!':'Sắp đâm'
      label.firstChild.textContent=off?name+' · '+Math.ceil(dist(g,p))+' m':g.state==='windup'?warning:g.state==='stagger'?'Choáng':name
      label.classList.toggle('windup',g.state==='windup')
      label.lastChild.style.transform='scaleX('+g.hp/g.max+')'
    })
  }
  return {cue,update}
}
