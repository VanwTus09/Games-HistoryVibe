import {escapeTime,docks,buildings,pins,markets,missions,goods,dist,targets,nearby} from './game.js'
export const get=id=>document.getElementById(id)
export const icon=k=>ASSETS.icons[k]
const btn=(id,label,k)=>`<button data-act="${id}" aria-label="${label}" title="${label}">${icon(k)}</button>`
export const action=(id,label)=>`<button class="ink" data-act="${id}">${label}</button>`
export const names=['Bến Tây','Bến giữa','Bến Đông']
export function setup(){
 document.body.insertAdjacentHTML('beforeend',`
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
export function prompt(i,s,f){
 const title=pins[i].name
 if(i===0)panel('Chuyến hàng cuối ngày',`<p>“Cha em bị bắt vì một hòm hàng lậu. Chủ kho hứa thả ông nếu chị giao hòm thuốc này. Đi bờ hay đi thuyền đều được.”</p>
 <h3>Để nhận hàng, hãy chỉ cho Loan đường thủy qua Hội An.</h3>`,
 action('wrong','Sông Hương')+action('river','Sông Thu Bồn')+action('wrong','Sông Hồng')+'<p id="hint"></p>','Chị Loan · Bến giữa')
 if(i===1)panel('Một cái bẫy',`<p>Vừa đặt hòm xuống, chị nghe tiếng kim loại va nhau. Dưới lớp lá thuốc là một chồng con dấu giả. Trên phiếu giao hàng đã có sẵn tên chị.</p>
 <p>“Thầy ký bên ngõ Đông giữ sổ gốc. Có sổ mới cứu được cha Loan. Cầm lấy kiếm. Lính đang tới!”</p>`,action('accept','Nhận kiếm và 8 quan'),'Người khuân vác · Kho Đông')
 if(i===2)panel('Sổ đen của chủ hiệu',`<p>“Chủ hiệu dùng dấu giả đổ tội cho phu thuyền. Chị muốn cuốn sổ này thì phải trả 32 quan. Không đủ tiền ư? Hai tay lính đang đổi gác đấy.”</p>
 <p>Túi tiền còn <b>${s.cash} quan</b>. Mua lụa, gốm hoặc tiêu ở sạp gốc rồi bán lại ở sạp khác để kiếm thêm.</p>`,action('pay','Trả 32 quan')+action('steal','Giật sổ và chạy')+action('close','Quay lại sau')+'<p id="hint"></p>','Thầy ký · Ngõ Đông')
 if(i===3||i===4)panel(i===3?'Gió đổi chiều':'Giá của im lặng',`<p>${i===3?'Loan nhận ra dấu tay cha mình cạnh những chuyến hàng ông chưa từng chở. Giao sổ cho phu thuyền, họ sẽ cùng đến cửa quan.':'Chủ hiệu chất tiền lên bàn. “Đưa ta cuốn sổ. Ta đốt nó ngay. Còn lão phu thuyền ấy, ai sẽ tin lời lão?”'}</p>`,action('finish',i===3?'Minh oan · 20 quan':'Bán sổ · 80 quan')+action('close','Suy nghĩ thêm'),title+' · Chọn kết cục')
}
export const endings={justice:['Bến sông sạch án','Phu thuyền mang sổ đến cửa quan. Cha Loan được trả tự do. Trước lúc rời bến, ông buộc một dải lụa đỏ lên mũi thuyền của chị.'],profit:['Tro trên mặt nước','Cuốn sổ cháy thành tro. Sáng hôm sau, chị thấy Loan đi dọc bến hỏi từng chủ thuyền. Túi tiền bỗng nặng hơn cả hòm hàng.']}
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
 get('order').querySelector('small').textContent=race?'ĐƯỜNG ĐUA THU BỒN':'THƯƠNG CẢNG  ·  XVII'
 get('cash').textContent=s.cash+' quan'
 get('goal').textContent=race?'Vòng '+(race.index+1)+'/6 · '+Math.ceil(race.left)+'s':f.heat?(f.escape?'Ẩn mình · '+Math.ceil(escapeTime(f)-f.escape)+'s':'Đánh trả hoặc cắt đuôi'):missions[s.stage]
 get('heat').textContent=f.heat?'✦'.repeat(f.heat):''
 get('energy').style.width=f.stamina+'%';get('health').style.width=f.health+'%'
 get('blood').style.opacity=f.hurt*1.7
 const w=innerWidth,h=innerHeight
 const n=nearby(p,s),o=pins[n],use=get('use')
 use.hidden=!o||!!race
 if(o&&use.dataset.last!==n+':'+p.boat){
  use.dataset.last=n+':'+p.boat
  use.innerHTML=`<kbd>E</kbd>${p.boat?'Cập '+names[n-8]:o.name}`
 }
 get('district').textContent=p.boat?'Thu Bồn':p.z>8?names[docks.findIndex(k=>Math.abs(k-p.x)<3)]:p.x< -31?'Phố Tây':p.x>31?'Ngõ Đông':p.z< -12?'Chợ trong':'Bến buôn'
 chart(get('dial'),p,s,f,yaw,false,race)
 const jobs=targets(s)
 const items=[...pins,...f.guards]
 items.forEach((m,i)=>{
  let label=get('pin'+i)
  if(!label){
   label=document.createElement('div');label.id='pin'+i;label.className='pin'
   get('markers').append(label)
  }
  const d=dist(m,p),foe=i>=pins.length,job=jobs.includes(i)
  label.hidden=race?true:foe?(!f.heat||!m.hp||d>13):i===n||m.dock&&!p.boat&&d<5||(!job&&(i<5||d>14||p.boat&&!m.dock))
  if(label.hidden)return
  point.set(m.x,foe?2.6:m.dock?1.12:2.64,m.z).project(camera)
  const out=point.z>1||Math.abs(point.x)>.91||Math.abs(point.y)>.85
  if(!job&&out){label.hidden=true;return}
  let x=w*(1+point.x)/2,y=h*(1-point.y)/2
  if(out){x=Math.sin(Math.atan2(p.x-m.x,p.z-m.z)-yaw)>0?52:w-52;y=h*.5}
  label.style.left=clamp(x,53,w-53)+'px';label.style.top=clamp(y,100,h*.72)+'px'
  const title=foe?(m.state==='windup'?(m.timer<.3?'Đỡ ngay':'Sắp đâm'):'Lính · '+m.hp):m.dock?'Thuyền':m.name
  const code=title+(job?Math.ceil(d):'')
  if(label.dataset.last!==code){
   label.dataset.last=code
   label.className='pin '+(job?'job':foe?'foe':'')
   label.innerHTML=(foe?'':icon(m.icon||'bag'))+`<b>${title}${job?' · '+Math.ceil(d)+'m':''}</b>`
  }
 })
}
function clamp(n,a,b){return Math.min(b,Math.max(a,n))}
