import {places,money,rank,left,amount,quote,published,offers,incidents} from './life.js'
import {dist} from '../port/game.js'

function row(id,name,desc,lock=''){
 return `<button class="entry" data-action="${id}" ${lock?'disabled':''}><b>${name}</b><span>${desc}</span>${lock?'<em>'+lock+'</em>':''}</button>`
}
const choices=(s,i)=>offers(s,i).map(a=>row('do-'+a.id,a.title,a.hint,a.lock)).join('')
const bond=n=>'Thân tình '+n+'/5'
function purse(s){
 return `<div class="purse"><b>${money(s.cash)}</b>　${rank(s)} · ${s.rep} uy tín　/　${s.done} đơn</div>`
}
export function order(s){
 const j=s.job
 if(!j)return ''
 return places[j.from].goods+' cho '+places[j.to].name+' · '+money(amount(s))+(j.due>s.time?' · '+left(s,j.due)+'s':'')
}
export function contact(s,i){
 const q=places[i],e=s.event?.at===i?s.event:null
 const line=s.rep<0?'Bà con đang bàn tán về con đấy. Làm vài chuyến tử tế cho người ta yên tâm.':
  s.favor[i]>=2?'Người nhà cả, có việc ngon là để phần con. Dạo này chở hàng tính thêm '+money(s.favor[i]*3)+' một chuyến nhé.':q.line
 const actions=choices(s,i)
 return `${purse(s)}<p class="quote">“${line}”</p><small>${q.site}　/　${bond(s.favor[i])}</small>
 ${e?`<p class="incident">${incidents[e.kind].line} · ${left(s,e.end)}s</p>`:''}
 ${s.job?`<p class="help">Đang chở · ${order(s)}</p>`:''}
 <div class="entries">${actions||'<p class="help">Chưa có thêm việc. Mở sổ để xem đường đi.</p>'}</div>`
}
export function journal(s,p,album,local){
 const e=s.event,j=s.job
 const note=!s.stall?'Dì Sáu muốn giữ gánh cao lầu của má. Góp 85.000 đ, đạt 4 uy tín và quen dì để chung vốn.':
  'Dì Sáu đã treo biển quán nhà. Két còn '+money(s.till)+' · Lần chia lãi tới sau '+left(s,s.hour)+'s.'
 const routes=[
  s.stall?'Quán nhà · '+money(s.till):'Góp vốn · Mua quýt giá '+money(quote(s)),
  s.tuned?'Xe đã độ · Chở phụ tùng':'Độ xe · 30.000 đ',
  'Lụa đặt may · Chuyện của má',
  'Chuyển thư · Thu mua hàng lạ',
  'Giỏ quýt · 10.000 đ'
 ]
 return `${purse(s)}
 <p class="quote">${note}</p>
 ${local?'':'<p class="incident">Máy không lưu được sổ. Tiến độ chỉ còn trong lần chơi này.</p>'}
 ${s.heat?`<p class="incident">Tránh tuần tra ${Math.ceil(s.heat)}s · Nếu bị bắt, mất tới 32.000 đ và 1 uy tín.</p>`:''}
 <small>TRÊN XE　/　${s.tuned?'ĐÃ ĐỘ':'XE CỦA BA'}${s.stock?'　·　1 GIỎ QUÝT':''}</small>
 <div class="entries">
 ${s.portraits!==15?row('report',s.reporting?'Tạm dừng săn ảnh':'Săn ảnh hàng rong · '+published(s)+'/4','Đi bộ theo dấu máy ảnh, hướng về người gánh hàng và nhấn F. Báo trả 12.000 đ mỗi ảnh, thưởng đủ bộ 20.000 đ.'):''}
 ${j?row('pin--1',order(s),'Tiếp tục giao tại '+places[j.to].site+(j.from!==3&&j.to!==3?' hoặc bán lại ở bến đò.':'')):''}
 ${e?row('pin--2',incidents[e.kind].name+' · '+left(s,e.end)+'s',places[e.at].site+' · '+incidents[e.kind].line):''}
 </div>
 <small>CHỌN NƠI ĐẾN　/　DỪNG GẦN ĐỂ HỎI VIỆC</small>
 <div class="entries">
 ${places.map((q,i)=>row('pin-'+i,q.name+' · '+q.site+'　'+Math.ceil(dist(p,q))+' m',routes[i]+'　/　'+bond(s.favor[i]))).join('')}
 ${j?'':row('pin--1','Cuộn phim của ba · '+album+'/3','Theo dấu máy ảnh và nhấn F. Mỗi tấm mới được 6.000 đ.')}
 ${choices(s,-1)}
 </div>`
}
