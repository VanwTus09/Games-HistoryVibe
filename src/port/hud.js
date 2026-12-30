import {survivor,waiting,rescueId,escapeTime,docks,buildings,pins,markets,missions,goods,dist,targets,nearby} from './game.js'
export const get=id=>document.getElementById(id)
export const icon=k=>ASSETS.icons[k]
const btn=(id,label,k)=>`<button data-act="${id}" aria-label="${label}" title="${label}">${icon(k)}</button>`
export const action=(id,label)=>`<button class="ink" data-act="${id}">${label}</button>`
export const names=['Bến Tây','Bến giữa','Bến Đông']
export function setup(){
 document.body.insertAdjacentHTML('beforeend',`
  <aside id="scene"><small>HỘI AN　 ·　 THẾ KỶ XVII</small><strong>Dấu son trên bến</strong><span>“Chị Loan! Em còn ở đây mà!”</span><em>Chạm hoặc bấm phím để bỏ qua</em></aside>
  <main id="hud">
   <div id="vitals"><div class="seal">Hội<br>An</div><div><b>Dấu son trên bến</b>
    <div class="track"><i id="health"></i></div><div class="track"><i id="energy"></i></div></div></div>
   <div id="wallet">${icon('coins')}<span id="cash"></span><em id="heat"></em></div>
   <div id="tools">${btn('sound','Âm thanh','speaker-slash')}${btn('map','Bản đồ','map-trifold')}${btn('pause','Tạm dừng','pause')}</div>
   <button id="order" data-act="map"><small>THƯƠNG CẢNG  ·  XVII</small><div id="goal"></div></button>
   <div id="markers"></div>
   <div id="radar"><canvas width="310" height="310" id="dial"></canvas><span id="district"></span></div>
   <div class="guide" id="guide"></div>
   <button id="race" data-act="race" hidden>Đua thuyền · T</button><button id="use" data-act="use" hidden></button>
   <div id="note" role="status"></div><div id="blood"></div>
   <div id="touch"><div id="stick"><i></i></div>${btn('hit','Chém','sword')}${btn('guard','Đỡ','shield-chevron')}${btn('dash','Lướt','person-simple-run')}</div>
  </main><div id="modal" hidden><article></article></div>`)
}
export function panel(title,text,buttons,kicker='Hội An · Thế kỷ XVII'){
 get('modal').hidden=false
 const article=get('modal').firstElementChild
 article.innerHTML=`<div class="row"><small>${kicker}</small>${btn('close','Trở lại','x')}</div><h1>${title}</h1>${text}<footer>${buttons}</footer>`
 article.scrollTop=0
}
export function ledger(i,s,msg){
 const shop=markets[i]
 panel(shop.name,`<p>Túi hàng · ${s.bag.reduce((a,b)=>a+b)} / 6　 ${s.cash} quan</p>
 ${goods.map((g,j)=>`<div class="lot"><b>${g} × ${s.bag[j]}</b>${action('buy'+j,'Mua '+shop.prices[j])}${action('sell'+j,'Bán '+shop.prices[j])}</div>`).join('')}
 <p class="stamp">${msg||'Chở hàng đến sạp khác để bán được giá hơn.'}</p>`,action('close','Rời sạp'),'Phố chợ · Giá tính bằng quan')
}
export function prompt(i,s){
 if(i===0)panel('Đừng cứu chiếc thuyền!',`<p>Loan ghì tay chị. Ngoài sông, một người đang bám lấy tấm ván. Cậu gọi tên Loan.</p>
 <p>“Bảy ở trên đó ư? Họ bảo thuyền trống mà…”</p>
 <p>“Chị đưa hòm này tới kho Đông trước khi họ giải cha em đi. Nếu định vớt Bảy, lấy thuyền ở cuối cầu này. Nước xiết lắm.”</p>
 <h3>Trên hòm khắc mật hiệu. Sông nào chảy qua Hội An?</h3>`,
 action('wrong','Sông Hương')+action('river','Sông Thu Bồn')+action('wrong','Sông Hồng')+'<p id="hint"></p>','Chị Loan · Bến giữa')
 if(i===1)panel('Tên chị đã có trong sổ',`<p>Người giữ kho lật nắp hòm. Một khuôn dấu còn dính sáp đỏ. Bên dưới là tờ khai nhận tội phóng hỏa mang tên chị.</p>
 <p>${s.saved?'Bảy dúi vào tay chị nửa trang sổ ướt. “Em xé được nó trước khi chủ hiệu châm lửa. Nhìn đi. Dấu này của chị Loan.”':'Một dòng chữ nhỏ ở mép giấy. “Giao tiền công khắc dấu cho Loan.” Vậy sao cha cô ấy lại bị bắt?'}</p>
 <p>“Chạy đi! Thầy ký giữ sổ gốc ở ngõ Đông. Cầm kiếm lấy!”</p>
 ${waiting(s)?'<p class="stamp">Nhận kiếm bây giờ sẽ lỡ cơ hội cứu Bảy.</p>':''}`,
 action('accept','Nhận kiếm và 8 quan')+(waiting(s)?action('close','Quay ra cứu Bảy'):''),'Kho Đông · Tiếng chân ngoài cửa')
 if(i===2)panel('Một dấu, hai món nợ',`<p>“Loan khắc trộm dấu của cha để mở kho. Một thuyền gạo cho xóm chài sau lụt. Chủ hiệu lấy khuôn ấy, bán thêm mười một thuyền rồi bắt cha nó gánh cả.”</p>
 <p>${s.saved?'Bảy đặt mảnh giấy ướt lên bàn. Vết rách khớp đúng gáy sổ. Thầy ký tái mặt. “Cậu còn sống? Khoan, đừng gọi lính…”':'“Chị cần sổ để cứu ông ấy? Ba mươi hai quan. Ta quên cả tên chị.”'}</p>
 <p class="stamp">Chị có ${s.cash} quan. Giật sổ sẽ báo động cả phố.</p>`,
 (s.saved?action('testify','Để Bảy đối chất'):'')+action('pay','Trả 32 quan')+action('steal','Giật sổ và chạy')+action('close','Quay lại sau')+'<p id="hint"></p>','Thầy ký · Ngõ Đông')
 if(i===3)panel('Ai sẽ nhận tội?',`<p>Loan đợi bên mạn đò. “Em biết trong hòm có gì. Em cứ tưởng giao được khuôn, họ sẽ tha cha. Cả chuyện lôi chị vào… em xin lỗi.”</p>
 <p>“Cứ nộp sổ. Em nhận tội làm dấu. Tiền phu thuyền góp, chị cầm lấy.”</p>
 ${s.saved?'<p>Bảy lắc đầu. “Trang bị xé có tên từng nhà nhận gạo. Gọi họ ra làm chứng. Nhưng phải dùng cả tiền công của chị để chuộc gạo.”</p>':''}`,
 (s.saved?action('truth','Nhường tiền công · Mời cả xóm làm chứng'):'')+action('finish','Để Loan nhận tội · 20 quan')+action('close','Suy nghĩ thêm'),'Bến Tây · Chọn kết cục')
 if(i===4)panel('Giá của im lặng',`<p>Chủ hiệu trải tám xâu tiền ra bàn. “Cha con nhà ấy đã đẩy chị vào chỗ chết. Chị còn định cứu họ sao?”</p>
 <p>“Để sổ lại. Sáng mai thuyền quan sẽ đưa lão đi. Chị thì tự do.”</p>`,action('finish','Bán sổ · 80 quan')+action('close','Quay về bến Tây'),'Chủ hiệu · Chọn kết cục')
}
export const endings={
 justice:['Chỗ trống trên đò','Cha Loan được tha. Con gái ông nhận tội khắc dấu thay ông. Chiều nào đò cũng rời bến muộn một khắc. Ai nhắc, ông lại nhìn lên bờ. “Đợi con Loan đã.”'],
 profit:['Tro trên mặt nước','Chủ hiệu đốt sổ ngay trước mặt chị. Sáng sau, giữa tiếng xích kéo trên cầu, ông lão nhờ chị nhắn Loan đừng bán con đò. Bên kia bến, người ta đang sơn tên chủ hiệu lên mạn.'],
 truth:['Mười hai dấu tay','Bảy đọc từng cái tên trên mảnh giấy. Mười hai nhà lần lượt điểm chỉ nhận phần gạo. Thầy ký khai ra kẻ đốt thuyền. Loan ở lại trả nợ bằng những chuyến đò không lấy tiền. Sáng đầu tiên, người xuống đò là cha cô.']
}
export function chart(canvas,p,s,f,yaw,wide=false,race){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,k=wide?w/132:w/78
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#7eada7';ctx.fillRect(0,0,w,h)
 ctx.translate(w/2,h/2);ctx.scale(k,k)
 if(!wide)ctx.translate(-p.x,-p.z)
 ctx.fillStyle='#e8d49f';ctx.fillRect(-58,-41,116,50)
 ctx.fillStyle='#b17e50'
 for(const o of buildings)ctx.fillRect(o.x-2.91,o.z-3.82,5.82,7.64)
 ctx.fillStyle='#8d5b37'
 for(const x of docks)ctx.fillRect(x-2,8,4,9)
 const dot=(x,z,r,c)=>{ctx.beginPath();ctx.arc(x,z,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
 for(const [i,o] of pins.entries()){
  const job=targets(s).includes(i)
  if(!job&&i<5)continue
  dot(o.x,o.z,job?2.35:1.78,'#ffedb7')
  dot(o.x,o.z,job?1.84:1.32,job?'#b11819':o.dock?'#1a5356':'#76421f')
  if(wide){
   ctx.textAlign='center';ctx.font='bold 3px serif'
   ctx.lineWidth=.86;ctx.strokeStyle='#f4e2ba';ctx.fillStyle='#3c1d18'
   const label=i<5?o.name:i<8?goods[i-5]+' · '+markets[i-5].prices[i-5]:names[i-8]
   ctx.strokeText(label,o.x,o.z+5.53);ctx.fillText(label,o.x,o.z+5.53)
  }
 }
 if(waiting(s)&&!race){
  const {x,z}=survivor
  dot(x,z,2.55,'#852914');dot(x,z,1.65,'#ffdc54')
  if(wide){ctx.textAlign='center';ctx.font='bold 3px serif';ctx.fillStyle='#46190c';ctx.fillText('Cứu Bảy',x,z+6)}
 }
 for(const g of f.guards)if(g.hp)dot(g.x,g.z,f.heat?1.35:.85,f.heat?'#e32513':'#5c5660')
 if(race){
  const n=race.path[race.index],r=wide?1:Math.min(1,34/dist(p,n))
  dot(p.x+(n.x-p.x)*r,p.z+(n.z-p.z)*r,2.3,'#952412')
  dot(p.x+(n.x-p.x)*r,p.z+(n.z-p.z)*r,1.54,'#ffda44')
 }
 ctx.translate(p.x,p.z);ctx.rotate(-yaw)
 ctx.beginPath();ctx.moveTo(0,-3.6);ctx.lineTo(-2.1,2.35);ctx.lineTo(0,1.32);ctx.lineTo(2.1,2.35);ctx.closePath()
 ctx.fillStyle='#172b2c';ctx.fill();ctx.strokeStyle='#fff4c9';ctx.lineWidth=.59;ctx.stroke()
}
export function renderHUD(s,f,p,t,yaw,camera,point,race){
 const scheme=race?'race':p.boat?'boat':s.stage>=2?'sword':'walk'
 if(get('guide').dataset.scheme!==scheme){
  get('guide').dataset.scheme=scheme
  get('guide').innerHTML={
   walk:'<b>WASD</b> Đi　<b>Shift</b> Chạy　<b>Space</b> Lướt　<b>E</b> Tương tác　<b>M</b> Bản đồ',
   sword:'<b>Trái / J</b> Chém　<b>Phải / K</b> Đỡ　<b>Space</b> Lướt　<b>E</b> Tương tác　<b>M</b> Bản đồ',
   boat:'<b>WASD</b> Lái thuyền　<b>E</b> Cập bến　<b>T</b> Đua thuyền　<b>M</b> Bản đồ',
   race:'<b>W</b> Tiến　<b>Rê chuột</b> Chỉnh hướng　<b>T</b> Dừng đua'
  }[scheme]
 }
 get('note').classList.toggle('racing',!!race)
 get('race').hidden=!p.boat
 get('race').textContent=race?'Dừng đua':'Đua thuyền · T'
 get('order').querySelector('small').textContent=race?'ĐƯỜNG ĐUA THU BỒN':waiting(s)?(p.boat?'ÁP SÁT · CỨU NGƯỜI':'XUỐNG THUYỀN Ở CUỐI CẦU'):'THƯƠNG CẢNG  ·  XVII'
 get('cash').textContent=s.cash+' quan'
 get('goal').textContent=race?'Vòng '+(race.index+1)+'/6 · '+Math.ceil(race.left)+'s':f.heat?(f.escape?'Ẩn mình · '+Math.ceil(escapeTime(f)-f.escape)+'s':'Đánh trả hoặc cắt đuôi'):waiting(s)?'Cứu Bảy · '+Math.ceil(s.left)+'s':missions[s.stage]
 get('heat').textContent=f.heat?'✦'.repeat(f.heat):''
 get('energy').style.width=f.stamina+'%';get('health').style.width=f.health+'%'
 get('blood').style.opacity=f.hurt*1.7
 const w=innerWidth,h=innerHeight
 const n=nearby(p,s),o=n===rescueId?survivor:pins[n],use=get('use')
 use.hidden=!o||!!race
 if(o&&use.dataset.last!==n+':'+p.boat){
  use.dataset.last=n+':'+p.boat
  use.innerHTML=`<kbd>E</kbd>${n===rescueId?'Kéo Bảy lên':p.boat?'Cập '+names[n-8]:o.name}`
 }
 get('district').textContent=p.boat?'Thu Bồn':p.z>8?names[docks.findIndex(k=>Math.abs(k-p.x)<3)]:p.x< -31?'Phố Tây':p.x>31?'Ngõ Đông':p.z< -12?'Chợ trong':'Bến buôn'
 chart(get('dial'),p,s,f,yaw,false,race)
 const jobs=targets(s)
 const items=[...pins,survivor,...f.guards]
 items.forEach((m,i)=>{
  let label=get('pin'+i)
  if(!label){
   label=document.createElement('div');label.id='pin'+i;label.className='pin'
   get('markers').append(label)
  }
  const d=dist(m,p),foe=i>rescueId,job=jobs.includes(i)||i===rescueId&&waiting(s)
  label.hidden=race||i===rescueId&&!job?true:foe?(!f.heat||!m.hp||d>13):i===n||m.dock&&!p.boat&&d<5||(!job&&(i<5||d>14||p.boat&&!m.dock))
  if(label.hidden)return
  point.set(m.x,foe?2.6:m.dock?1.12:2.64,m.z).project(camera)
  const out=point.z>1||Math.abs(point.x)>.91||Math.abs(point.y)>.85
  if(!job&&out){label.hidden=true;return}
  let x=w*(1+point.x)/2,y=h*(1-point.y)/2
  if(out){x=Math.sin(Math.atan2(p.x-m.x,p.z-m.z)-yaw)>0?52:w-52;y=h*(i===rescueId?.66:.5)}
  label.style.left=clamp(x,53,w-53)+'px';label.style.top=clamp(y,100,h*.72)+'px'
  const title=foe?(m.state==='windup'?(m.timer<.3?'Đỡ ngay':'Sắp đâm'):'Lính · '+m.hp):m.dock?'Thuyền':m.name
  const code=title+(job?Math.ceil(d):'')
  if(label.dataset.last!==code){
   label.dataset.last=code
   label.className='pin '+(i===rescueId?'job rescue':job?'job':foe?'foe':'')
   label.innerHTML=(foe?'':icon(m.icon||'bag'))+`<b>${title}${job?' · '+Math.ceil(d)+'m':''}</b>`
  }
 })
}
function clamp(n,a,b){return Math.min(b,Math.max(a,n))}
