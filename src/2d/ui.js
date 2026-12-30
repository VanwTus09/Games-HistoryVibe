import {acts,places,clues,intro,scenes,endings,argumentsByType} from './story.js'
import {match,verdicts,explain,choices,range} from './game.js'

export function icon(id){
  if(!Object.hasOwn(icons,id)) throw Error('Thiếu biểu tượng '+id)
  return icons[id]
}
export const btn=(action,content,cls='',attr='')=>`<button class="${cls}" data-do="${action}" ${attr}>${content}</button>`
const circle=(action,symbol,text)=>btn(action,icon(symbol),'circle',`title="${text}" aria-label="${text}"`)
const primary=(action,title,disabled=false)=>btn(action,`<i></i>${title}${icon('arrow-right')}`,'primary',disabled?'disabled':'')
const nav=(action,symbol,label)=>btn(action,icon(symbol)+label,'nav')
const ornament='<span aria-hidden="true" class="orn"><b></b></span>'
const tiles=['phau','chung','queen','prisoner','gold','general','king','rain','boatman','maid','scribe','dawn']
export function art(id){
  if(id==='court')id='king'
  const index=tiles.indexOf(id)
  if(index<0)throw Error('Cảnh '+id)
  return `<div class="art ${id}" aria-hidden="true"><div style="--sprite:var(--${['people','scenes','extra'][index>>2]});--x:${index%2};--y:${index%4>>1}"></div></div>`
}
const fullButton=()=>circle('full',document.fullscreenElement?'corners-in':'corners-out',document.fullscreenElement?'Thoát toàn màn hình':'Toàn màn hình')
const controls=(prefs,home=false)=>`<div class="tools">
${circle('sound',prefs.sound?'speaker-high':'speaker-slash',prefs.sound?'Tắt âm thanh':'Bật âm thanh')}
${circle('settings','gear-six','Cài đặt')}
${document.fullscreenEnabled&&home?fullButton():''}</div>`

export function home(s,count,prefs){
  const resume=s&&!s.end
  const other=document.querySelector('link[rel=alternate]')
  return `<div class="home">
    <div class="hero"></div><div class="haze"></div><div class="embers"></div>
    <header><div class="brand"><div class="drum"></div><div>Đại Việt<small>Triều Trần</small></div></div>${controls(prefs,true)}</header>
    <section class="menu">
      <div class="titleLogo"><h1><img src="${media.logo}" alt="Sử Việt"></h1><span class="seal" aria-hidden="true">越<br>史</span></div>
      <div class="subtitle">${ornament}<h2>Án oan năm 1328</h2>${ornament}</div>
      <div class="menuActions">
      ${primary(resume?'continue':'start',resume?'Tiếp tục':s?'Chơi lại':'Bắt đầu')}
      ${resume?nav('restart','arrow-clockwise','Chơi từ đầu'):''}
      ${nav('library','book-open','Sử liệu') }
      ${nav('collection','scroll','Kết cục <span class="count">'+count+' / 7</span>')}
      </div>
    </section>
    <footer>${nav('guide','question','Cách chơi')}${other?`<a href="${other.href}" class="where">${icon('map-pin')}Đêm Tư Phúc · 3D</a>`:`<span class="where">${icon('map-pin')}Thăng Long <b></b> Mùa xuân 1328</span>`}</footer>
  </div>`
}
const romans=['I','II','III','IV']
function stats(s){
  return btn('guide',`<span>${icon('crown')}<em>Triều uy</em>${s.power}/5</span><span class="${s.life<=1?'low':''}">${icon('heart')}<em>Sinh lực</em>${s.life}/5</span>`,'stats','aria-label="Triều uy '+s.power+' trên 5, sinh lực Quốc Chẩn '+s.life+' trên 5. Xem luật chơi"')
}
function header(s,prefs){
  return `<header class="bar">
    ${circle('home','house-line','Về trang chính')}
    <div class="act">Hồi ${romans[s.act]}<strong>${acts[s.act]}</strong></div>
    ${stats(s)}
    ${btn('journal',icon('notebook')+'<em>Hồ sơ</em><b>'+s.items.length+'</b>','journal','aria-label="Hồ sơ vụ án"')}
    ${controls(prefs)}
    </header>`
}
const eyebrow=(title)=>`<div class="kicker">${title}</div>`
function scene(img,body){
  const weather=['rain','queen','boatman','maid'].includes(img)?'<div class="rainfall" aria-hidden="true"></div>':''
  return `<section class="scene"><div class="picture">${art(img)}${weather}</div><article class="words">${body}</article></section>`
}
function line(d){
  return `<blockquote>“${d.quote}”<cite>${d.speaker}</cite></blockquote>`
}
function meter(a,b){
  return [[a,'crown','Triều uy'],[b,'heart','Sinh lực']].map(([n,i,label])=>n?`<span class="delta ${n<0?'loss':''}">${icon(i)}${label} ${n>0?'+':''}${n}</span>`:'').join('')
}
function option(action,n,title,detail=''){
  return btn(action,`<b>${n+1}</b><span>${title}${detail?'<small>'+detail+'</small>':''}</span>${icon('caret-right')}`,'option')
}
function clue(id){
  const [title,desc,symbol]=clues[id]
  return `<div class="clue">${icon(symbol)}<div><strong>${title}</strong><p>${desc}</p></div></div>`
}
const advance=label=>primary('step:next',label)
function dialogue(s,d) {
  const isIntro=s.page==='intro'
  return scene(d.image,`${eyebrow(d.location)}<h1>${d.title}</h1>
    <p>${d.text}</p>${line(d)}
    ${isIntro?'<p class="hint">Hãy kiểm chứng lời tố trước khi xuống chiếu. Lời thoại và tình tiết điều tra được hư cấu từ một vụ án có thật.</p>'+advance('Truyền vào'):
      '<div class="options">'+d.options.map(([label,,a,b],i)=>option('step:'+i,i,label,meter(range(s.power+a)-s.power,range(s.life+b)-s.life))).join('')+'</div>'}
    ${places[s.page]?nav('back','arrow-left','Chọn nơi khác'):''}`)
}
function response(s){
  const entry=s.journal.at(-1)
  const img=s.next==='verdict'?argumentsByType[match(s.pair)].image:scenes[entry.scene]?.image || 'scribe'
  const title={map:'Đến bản đồ',pair:'Ghép manh mối',queen:'Gặp hoàng hậu',verdict:'Nghị án',chung:'Hỏi Khắc Chung'}[s.next]
  return scene(img,`${eyebrow('Sau quyết định')}<h1 class="smaller">${entry.choice}</h1>
  <div class="changes">${meter(entry.power,entry.life)}</div>
  <p>${entry.text}</p>
  ${entry.clue?'<div class="found">'+eyebrow('Manh mối mới')+clue(entry.clue)+'</div>':''}
  ${s.items.length===2&&s.next==='chung'?'<p class="hint">Lời tố ban đầu cũng đã được ghi vào hồ sơ.</p>':''}
  ${!s.life?'<p class="danger">Quốc Chẩn đã qua đời. Bạn vẫn có thể xét lại danh dự cho ông.</p>':''}
  ${advance(title)}`)
}
function city(s) {
  return `<section class="city">
    <div class="cityhead"><h1>Thăng Long</h1><p>Chọn một nơi để dò xét. Mỗi nơi tốn một lượt.</p></div>
    <div class="citymap">
      ${Object.entries(places).map(([id,[name,verb,sym,x,y]])=>{
        const done=s.visited.includes(id)
        return btn('step:'+id,`<span>${icon(done?'check':sym)}</span><div>${name}<small>${done?'Đã xét':verb}</small></div>`,'pin',`style="left:${x}%;top:${y}%" ${done?'disabled':''}`)
      }).join('')}
    </div>
    <div class="mapfoot">
      <div class="time">${icon('hourglass-medium')}Còn ${3-s.visited.length} lượt ${[0,1,2].map(i=>'<b class="'+(i<3-s.visited.length?'lit':'')+'"></b>').join('')}</div>
      ${s.items.includes('report')?'':btn('seal',icon('stamp')+'Ghép ấn','sealButton')}
    </div>
  </section>`
}
function deduction(s,pair){
  return `<section class="deduce">${eyebrow('Phòng nghị án')}<h1>Ghép manh mối</h1>
    <p>Chọn hai chi tiết có thể kiểm chứng hoặc bác bỏ nhau. Bạn chỉ được đối chất một lần.</p>
    <div class="evidence">${s.items.map((id,i)=>btn('pick:'+id,clue(id)+'<b>'+(pair.includes(id)?icon('check'):i+1)+'</b>','evidenceItem','aria-pressed="'+pair.includes(id)+'"')).join('')}</div>
    <div class="join">${nav('hint','question','Gợi ý')}<strong>${pair.length} / 2</strong>${primary('combine','Đối chất',pair.length!==2)}</div>
  </section>`
}
function question(s){
  const q=argumentsByType[match(s.pair)]
  return scene(q.image,eyebrow('Trước bá quan')+'<h1>'+q.name+'</h1><p>'+q.text+'</p>'+line(q)+'<div class="options">'+q.questions.map((text,i)=>option('step:'+i,i,text)).join('')+'</div>')
}
function verdict(s){
  const proved=['time','rescue','gold'].includes(s.proof)
  return scene('king',`${eyebrow('Chính điện')}<h1>Đặt bút xuống chiếu</h1>
    <p>${s.life?'Quốc Chẩn còn sống. Ngoài sân, hai hàng quan đã quỳ xuống. Tất cả chờ một lời của bạn.':'Quốc Chẩn đã mất. Hoàng hậu xin bạn cho hậu thế biết cha mình có thực sự làm phản.'}</p>
    <p class="hint">${proved?'Đã bác được lời tố.':'Chưa bác được lời tố.'} ${s.life?'Muốn giải oan trước triều, bạn cần bác được lời tố và có ít nhất 2 điểm triều uy.':''}</p>
    <div class="options">${choices(s).map((id,i)=>option('confirm:'+id,i,verdicts[id])).join('')}</div>`)
}
export function final(s,archive=false){
  const [name,img,desc]=endings[s.end]
  return scene(img,`${eyebrow('Kết cục '+(Object.keys(endings).indexOf(s.end)+1)+' / 7 · Giả định')}<h1>${name}</h1>
    <p>${desc}</p><p class="hint">${explain(s)}</p>
    ${primary('compare','Đối chiếu sử')}
    <div class="replay">${archive?nav('collection','arrow-left','Mọi kết cục'):nav('rewind','clock-counter-clockwise','Chọn lại từ bản đồ')+nav('start','arrow-clockwise','Chơi lại')}</div>`)
}
export function play(s,prefs,pair) {
  let body
  switch(s.page){
    case 'map': body=city(s);break
    case 'pair': body=deduction(s,pair);break
    case 'question': body=question(s);break
    case 'verdict': body=verdict(s);break
    case 'end': body=final(s);break
    case 'response': body=response(s);break
    default: body=dialogue(s,s.page==='intro'?intro:scenes[s.page])
  }
  return `<div class="play">${header(s,prefs)}${body}</div>`
}
