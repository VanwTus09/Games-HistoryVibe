import {places,endings,clues,links} from './story.js'
import {comparison,verdicts,explain,startTiles,solved} from './game.js'
import {icon,btn,art} from './ui.js'
import {quiz} from './quiz.js'
const title=(name,desc)=>`<h2>${name}</h2><p>${desc}</p>`
const info=(label,text)=>`<h3>${label}</h3><p>${text}</p>`
const group=buttons=>'<div class="group">'+buttons.join('')+'</div>'
const tab=(id,name,active)=>btn(id,name,active?'small active':'small')
const close=btn('close',icon('x'),'circle close','aria-label="Đóng"')
const sources=`<div class="sources"><h3>Nguồn đối chiếu</h3>
<a target="_blank" rel="noopener noreferrer" href="https://lib.dangnho.com/sach/dai-viet-su-ky-toan-thu/chuong/ban-ky-toan-thu-6-nha-tran-1294-1329">Đại Việt sử ký toàn thư · Bản kỷ VI, năm Mậu Thìn</a>
<a target="_blank" rel="noopener noreferrer" href="https://scov.gov.vn/ban-sac-van-hoa/viet-su-giai-thoai/vu-an-tran-quoc-chan.html">Việt sử giai thoại · Vụ án Trần Quốc Chẩn</a>
<p>Tranh minh họa, bố cục thành, lời thoại, vật chứng và diễn biến từng lượt do trò chơi dựng lại. Sử liệu được tóm lược, không trích nguyên văn.</p></div>`
const history=`${info('Tháng ba năm Mậu Thìn, 1328','Giữa lúc còn tranh luận về người kế vị, Văn Hiến hầu muốn lập hoàng tử Vượng. Ông mua chuộc Trần Phẫu bằng một trăm lạng vàng để vu cho Quốc Chẩn tội mưu phản.')}
${info('Quyết định của nhà vua','Minh Tông tin lời tố, giam Quốc Chẩn ở chùa Tư Phúc rồi hỏi ý Khắc Chung, người từng dạy Vượng. Sau lời can của ông, vua ra lệnh cắt đồ ăn thức uống. Hoàng hậu thấm nước vào áo cho cha. Quốc Chẩn qua đời.')}
${info('Khi vụ án vỡ lở','Mãi sau đó, chuyện mua chuộc mới bị phát giác. Trần Phẫu bị kết án chết. Văn Hiến hầu được tha chết, mất địa vị và bị xóa tên khỏi sổ hoàng tộc.')}${sources}`
const persons=[
 ['king','Trần Minh Tông','Vua Đại Việt. Việc chưa lập người kế vị chia rẽ triều đình. Bạn cầm quyền quyết định thay ông.'],
 ['prisoner','Trần Quốc Chẩn','Quốc phụ Thượng tể, chú của vua và cha hoàng hậu. Ông chủ trương chờ hoàng hậu sinh con trai.'],
 ['queen','Hoàng hậu','Con gái Quốc Chẩn. Lời xin cứu cha của bà đặt nhà vua vào thế khó giữa tình thân và phép nước.'],
 ['phau','Trần Phẫu','Gia thần của Quốc Chẩn. Chính hắn đứng ra tố chủ mình âm mưu làm phản.'],
 ['chung','Trần Khắc Chung','Thiếu bảo từng dạy hoàng tử Vượng. Vua hỏi ý ông sau khi giam Quốc Chẩn.'],
 ['gold','Văn Hiến hầu','Người trong tôn thất muốn đưa hoàng tử Vượng lên ngôi thái tử.']
]
function library(page){
  return title('Sử liệu','Đại Việt dưới triều Trần · Khai Thái năm thứ năm')+
  group([tab('library','Nhân vật',page==='library'),tab('history','Sử chép',page==='history')])+
  (page==='history'?history:persons.map(([id,name,desc])=>`<div class="person">${art(id)}<div>${info(name,desc)}</div></div>`).join(''))
}
function journal(s,page){
  return title('Hồ sơ vụ án','Ghi chép trong lượt chơi này')+group([tab('journal','Manh mối · '+s.items.length,page==='journal'),tab('log','Quyết định',page==='log')])+
    (page==='log'?s.journal.map(x=>info(x.title,x.choice+'. '+x.text)).join('')||'<p>Chưa có quyết định nào.</p>':
    s.items.map(id=>info(icon(clues[id][2])+clues[id][0],clues[id][1])).join('')||'<p>Tiếp nhận mật tấu để tìm manh mối đầu tiên.</p>')+
    group([btn('library','Tra nhân vật','small'),btn('guide','Cách chơi','small')])
}
function hint(s){
  const pair=Object.values(links).flat().find(ids=>ids.every(id=>s.items.includes(id)))
  return title('Lời nhắc của thư lại',pair?'Hãy bắt đầu với “'+clues[pair[0]][0]+'”. Có chi tiết nào khác cùng nhắc đến địa điểm, con người hoặc vật ấy?':'Hồ sơ hiện tại thiếu mắt xích để bác lời tố. Bạn vẫn có thể cứu Quốc Chẩn bằng một quyết định thận trọng.')+
  info('Thẻ tre và dấu vàng','Đối chiếu hai nửa thẻ cá chép, hoặc tìm dấu hoa mơ ở hai nơi.')+
  info('Giờ giấc và quân lệnh','So lời tố với nơi Quốc Chẩn có mặt hoặc với giờ mở cửa. Cũng có thể lần theo nhiệm vụ của toán lính.')+
  info('Lợi ích riêng','Người tiến cử Vượng có quan hệ gì với hoàng tử? Làm rõ việc này giúp triều đình nhìn lại lời khuyên, nhưng chưa đủ bác tội.')
}
const guide=title('Cách chơi','Bạn là vua Trần Minh Tông. Hãy xét lời tố, giữ Quốc Chẩn sống và tìm kẻ đứng sau trước khi xuống chiếu.')+
  info(icon('stamp')+'Ghép ấn','Từ bản đồ, ghép lại dấu son trên tờ đơn rách để tìm thêm manh mối và tăng 1 điểm triều uy. Việc này không tốn lượt điều tra.')+
  info(icon('map-trifold')+'Điều tra','Chọn 3 trong 5 nơi trên bản đồ. Mỗi nơi có hai cách dò xét. Bạn có thể đổi nơi trước khi quyết định. Không có đồng hồ đếm ngược.')+
  info(icon('heart')+'Sinh lực của Quốc Chẩn','Sinh lực về 0 thì ông qua đời. Bạn chỉ còn cơ hội minh oan sau khi mất. Những con số dưới lựa chọn báo mức tăng hoặc giảm, giới hạn từ 0 đến 5.')+
  info(icon('crown')+'Triều uy','Muốn công khai giải oan, bạn cần ít nhất 2 điểm triều uy và phải bác được lời tố. Bảo vệ người thân có thể khiến quan lại nghi ngờ.')+
  info(icon('scales')+'Đối chất','Mở Hồ sơ để đọc lại. Ghép hai manh mối liên quan, rồi chọn một câu hỏi có thể kiểm chứng. Kết cục phụ thuộc cả chứng cứ lẫn phán quyết.')+
  info(icon('floppy-disk')+'Chơi tiếp','Game tự lưu trên trình duyệt nếu được phép. Trong Cài đặt, bạn có thể tải bản lưu và mở lại trên máy khác. Phím số chọn phương án, Esc đóng cửa sổ, M bật hoặc tắt âm thanh, F đổi toàn màn hình.')
function settings(p,voice){
  const toggle=(key,label)=>btn('toggle:'+key,label+'<b>'+(p[key]?'Bật':'Tắt')+'</b>','setting','aria-pressed="'+p[key]+'"')
  return title('Cài đặt','Sử Việt · Án oan năm 1328 · 1.0.0')+
  toggle('sound','Âm thanh')+`<label class="setting">Âm lượng<input aria-label="Âm lượng" type="range" min="0" max="100" value="${p.volume}"></label>`+
  toggle('motion','Chuyển động')+toggle('large','Chữ lớn')+
  (voice?toggle('read','Đọc lời thoại bằng giọng trên máy'):'<p class="hint">Máy chưa có giọng đọc tiếng Việt cục bộ. Lời thoại hiển thị bằng chữ.</p>')+
  group([btn('export',icon('download-simple')+'Tải bản lưu','small'),btn('import',icon('upload-simple')+'Mở bản lưu','small')])+
  (document.fullscreenEnabled?btn('full',icon('corners-out')+(document.fullscreenElement?'Thoát toàn màn hình':'Toàn màn hình'),'small'):'')+
  info('Thực hiện','Tranh và nhạc nền được tạo riêng bằng AI. Chữ Lora và Be Vietnam Pro. Biểu tượng Phosphor. Tệp trò chơi chứa giấy phép đi kèm.')
}
function confirm(label,desc,action){
  return title(label,desc)+group([btn('close','Quay lại','small'),btn(action,icon('stamp')+'Xác nhận','small active')])
}
export function sealBoard(turns) {
  const correct=solved(turns)
  const count=startTiles.filter((v,i)=>(v+turns[i])%4===0).length
  return title('Dấu son vỡ','Chạm từng mảnh để xoay theo chiều kim đồng hồ. Ghép ấn để đọc lá đơn mà không mất lượt dò xét.')+
  '<div class="tiles '+(correct?'solved':'')+'">'+startTiles.map((v,i)=>btn('rotate:'+i,'<span style="background-position:'+i%3*50+'% '+Math.floor(i/3)*50+'%;transform:rotate('+(v+turns[i])*90+'deg)"></span>','tile','aria-label="Mảnh '+(i+1)+', xoay 90 độ" '+(correct?'disabled':''))).join('')+'</div>'+
  '<div class="progress" aria-live="polite">'+(correct?'Ấn đã nguyên vẹn':count+' / 9 mảnh đúng chiều')+'</div>'+
  group(correct?[btn('recover','Đọc lá đơn '+icon('arrow-right'),'small active')]:[btn('sample',icon('magnifying-glass')+'Xem mẫu','small'),btn('close','Để sau','small')])
}
export function panel(name,{s,archive,prefs,voice,turns,round}) {
  const [page,key]=name.split(':')
  let body=''
  switch(page) {
    case 'quiz':body=quiz(round);break
    case 'seal':body=sealBoard(turns);break
    case 'sample':body=title('Dấu ấn nguyên vẹn','Đầu rồng bên phải, bông sen ở phía dưới bên trái.')+'<div class="tiles sample"></div>'+group([btn('seal',icon('arrow-left')+'Ghép tiếp','small')]);break
    case 'guide':body=guide;break
    case 'settings':body=settings(prefs,voice);break
    case 'hint':body=hint(s);break
    case 'journal':case 'log':body=journal(s,page);break
    case 'library':case 'history':body=library(page)+(archive.length?btn('quiz',icon('feather')+'Thử tài sử quan','small active'):'');break
    case 'restart':body=confirm('Bắt đầu lại?','Lượt đang chơi sẽ được thay thế. Những kết cục đã khám phá vẫn được giữ.','start');break
    case 'restore':body=confirm('Khôi phục bản lưu?','Lượt chơi và bộ kết cục hiện tại sẽ được thay bằng dữ liệu trong tệp.','restored');break
    case 'confirm':body=confirm('Đóng ấn ban chiếu?',verdicts[key]+'. Chiếu đã ban sẽ khép lại lượt chơi này.','step:'+key);break
    case 'collection':
      body=title('Kết cục',archive.length+' trong 7 kết cục đã mở')+
      Object.entries(endings).map(([id,[title,img]],i)=>archive.some(x=>x.end===id)?
      btn('ending:'+id,art(img)+'<span>0'+(i+1)+' · '+title+'</span>'+icon('caret-right'),'ending'):
      `<div class="ending locked">${icon('lock')}0${i+1} · Chưa khám phá</div>`).join('');break
    case 'ending':{
      const item=archive.find(x=>x.end===key),[name,img,text]=endings[key]
      body=title(name,'Kết cục giả định')+art(img)+'<p>'+text+'</p>'+info('Bước ngoặt',explain(item))+
      info('Những nơi đã đến',item.visited.map(id=>places[id][0]).join(' · '))+
      group([btn('collection','Các kết cục','small'),btn('compare:'+key,'Đối chiếu sử','small active')]);break
    }
    case 'compare': {
      const item=key?archive.find(x=>x.end===key):s
      body=title('Đối chiếu sử','Lượt chơi · '+endings[item.end][0])+info('Lựa chọn của bạn',comparison(item))+history+group([btn('collection','Các kết cục','small'),btn('quiz',icon('feather')+'Thử tài sử quan','small active')]);break
    }
    default:throw Error(name)
  }
  return close+'<div class="paper">'+body+'</div>'
}
