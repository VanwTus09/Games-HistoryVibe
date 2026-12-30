import {art,btn,icon} from './ui.js'

// A short, optional epilogue. One statement per round, with feedback
// immediately after the player's choice. 1 = in the sources, 0 = dramatized.
export const cards=[
  ['prisoner','Quốc Chẩn vừa là chú ruột vừa là cha vợ của vua Minh Tông.',1,'Ông là em Trần Anh Tông và là cha của hoàng hậu.'],
  ['general','Sổ gác ở cửa nam được đem ra đối chiếu với lời khai của Phẫu.',0,'Việc kiểm tra giờ mở cửa là tình tiết điều tra của trò chơi.'],
  ['gold','Văn Hiến hầu đã dùng một trăm lạng vàng mua chuộc Trần Phẫu.',1,'Số vàng và tên người nhận đều được chép trong Đại Việt sử ký toàn thư.'],
  ['boatman','Nhờ nửa thẻ cá chép của lái đò, nhà vua biết ai đã giao vàng.',0,'Chuyến đò và hai nửa thẻ tre là vật chứng hư cấu.'],
  ['chung','Trần Khắc Chung từng dạy hoàng tử Vượng.',1,'Sử chép mối liên hệ này khi kể việc Minh Tông hỏi ý Khắc Chung.'],
  ['queen','Hoàng hậu thấm nước vào áo cho người cha bị giam uống.',1,'Chi tiết này có trong ghi chép về những giờ cuối của Quốc Chẩn.'],
  ['king','Ngay tại buổi chầu, Minh Tông đã buộc Phẫu nhận tội vu cáo.',0,'Sự việc chỉ sáng tỏ về sau, khi Quốc Chẩn đã mất.'],
  ['scribe','Dấu hoa mơ trên vàng là dấu riêng của nhà Văn Hiến hầu.',0,'Mẫu dấu là chi tiết sáng tác giúp người chơi lần theo tiền hối lộ.']
]
export function quiz({index,score,answer}){
  if(index===cards.length)return `<h2>${score} / ${cards.length} câu đúng</h2>
    <p>${score===cards.length?'Bạn đã nhận ra từng chi tiết hư cấu.':'Bạn có thể xem lại phần Sử chép trước khi thử lần nữa.'}</p>
    ${art('dawn')}<div class="group">${btn('history','Sử chép','small')+btn('quiz','Thử lại','small active')}</div>`
  const [img,question,fact,context]=cards[index]
  const replied=answer!==null
  return `<h2>Thử tài sử quan</h2><p>Câu ${index+1} / ${cards.length} · Đúng ${score}</p>
    <div class="quizart">${art(img)}</div><h3>${question}</h3>
    ${replied?
      `<p aria-live="polite"><b>${answer===fact?'Đúng rồi.':'Chưa đúng.'} ${fact?'Sử có chép.':'Đây là hư cấu.'}</b> ${context}</p>
      ${btn('more', (index===cards.length-1?'Xem kết quả':'Câu tiếp')+icon('arrow-right'),'small active')}`:
      '<div class="group">'+btn('answer:1',icon('book-open')+'Sử chép','small')+btn('answer:0',icon('feather')+'Hư cấu','small')+'</div>'}`
}
