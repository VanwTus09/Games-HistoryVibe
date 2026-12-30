// All dialogue, the three watches and the playable evidence are dramatized.
export const places = {
  archives: ['Thư khố', 'Xét tờ trình', 'scroll', 49, 20],
  manor: ['Phủ Quốc Chẩn', 'Khám tư trang', 'house-line', 20, 45],
  temple: ['Chùa Tư Phúc', 'Gặp Quốc Chẩn', 'flower-lotus', 78, 37],
  gate: ['Cửa thành', 'Hỏi lính canh', 'castle-turret', 36, 72],
  pier: ['Bến sông', 'Truy lô hàng', 'boat', 76, 72]
}
export const clues = {
  claim: ['Đêm trăng khuyết', 'Trần Phẫu khai rằng chính mắt mình thấy Quốc Chẩn mở cửa nam đón quân vào thành lúc canh ba.', 'moon-stars'],
  report: ['Thư cầu cứu', 'Dưới dấu ấn là đơn xin quân cứu nạn của dân bến sông. Dòng phê ghi đã điều một toán lính ra cửa nam trước canh hai.', 'stamp'],
  tutor: ['Người thầy cũ', 'Khắc Chung từng dạy hoàng tử Vượng. Nay ông khuyên vua xử nặng người muốn hoãn lập thái tử.', 'student'],
  list: ['Tờ trình lập thái tử', 'Văn Hiến hầu muốn lập Vượng. Trong danh sách những người đứng tên cùng ông có Khắc Chung.', 'scroll'],
  edit: ['Vết mực đè', 'Trên tờ trình của Văn Hiến hầu, có người vừa chép đè tên người tiến cử hoàng tử Vượng.', 'feather'],
  knot: ['Dây buộc đỏ', 'Trong buồng Trần Phẫu có một nửa thẻ tre khắc hình cá chép, còn vương sợi dây đỏ buộc hàng.', 'tag'],
  debt: ['Món nợ đã trả', 'Một ngày trước khi dâng thư, Phẫu trả hết nợ bằng vàng. Người cho vay giữ lại một mẩu có dấu hoa mơ.', 'coins'],
  prayer: ['Sổ tụng kinh', 'Trụ trì ghi Quốc Chẩn có mặt ở chùa từ canh hai đến canh tư đêm ấy. Mười hai tăng nhân cùng làm chứng.', 'flower-lotus'],
  command: ['Quân lệnh', 'Quốc Chẩn xác nhận có một đội lính ra cửa nam. Lệnh của ông là đi cứu thuyền gặp nạn.', 'flag'],
  bolt: ['Then cửa nguyên niêm', 'Lính canh xác nhận cửa nam bị niêm từ canh hai đến sáng. Không ai có thể qua đó vào canh ba.', 'lock-key'],
  ship: ['Lính cứu đò', 'Viên đội trưởng mang về mảnh ván thuyền. Lính của ông ra bến cứu người từ trước khi đóng cửa thành.', 'lifebuoy'],
  tally: ['Thẻ giao vàng', 'Nhà đò giữ nửa thẻ cá chép của một chuyến hàng trăm lạng vàng. Người thuê là quản gia của Văn Hiến hầu.', 'boat'],
  plum: ['Dấu hoa mơ', 'Thợ đúc ở bến chỉ đóng dấu hoa mơ lên vàng nhà Văn Hiến hầu. Hôm qua có người lĩnh đúng một trăm lạng.', 'flower'],
  guard: ['Thẻ mật của Phẫu', 'Phẫu nhận mình cầm một nửa thẻ tre hình cá chép từ một lái đò, nhưng nói bên trong gói hàng chỉ có trà.', 'tag'],
  ferry: ['Lời người chèo đò', 'Chủ đò nhận ra Phẫu. Ông ta trả cước chở rương bằng miếng vàng đóng dấu hoa mơ.', 'boat']
}
export const acts = ['Mật tấu', 'Dò xét', 'Đối chất', 'Phán quyết']
export const intro = {
  image:'king', title:'Đêm trước buổi chầu', location:'Thăng Long · Tháng ba, năm Mậu Thìn',
  text:'Bạn là vua Trần Minh Tông. Mười lăm năm trên ngôi, bạn vẫn chưa định người kế vị. Quốc phụ Trần Quốc Chẩn, chú ruột cũng là cha vợ bạn, muốn đợi hoàng hậu sinh con trai.',
  quote:'Đêm nay, một gia thần của Quốc Chẩn quỳ ngoài điện. Hắn xin lấy đầu mình bảo đảm cho một lời tố giác.',
  speaker:'Nội thị'
}
// [decision, immediate consequence, authority, life, evidence]
export const scenes = {
  phau:{
    image:'phau', title:'Lời tố phản nghịch', location:'Chính điện', speaker:'Trần Phẫu',
    quote:'Canh ba đêm qua, thần tận mắt thấy Quốc phụ mở cửa nam đón quân vào thành. Xin bệ hạ ra tay trước khi trời sáng!',
    text:'Lời tố không có người thứ hai làm chứng. Ngoài sân, quân cấm vệ đã đốt đuốc chờ lệnh.',
    options:[
      ['Giam Quốc Chẩn, siết chặt canh phòng', 'Cấm vệ đưa Quốc Chẩn tới chùa Tư Phúc. Ông lên cơn sốt sau một đêm bị giam trong gian lạnh.', 1,-1,'claim'],
      ['Hỏi kỹ Phẫu rồi cho người hộ tống Quốc Chẩn', 'Phẫu đánh rơi một thẻ tre. Quốc Chẩn được đưa đến chùa Tư Phúc cùng ngự y. Các quan trách vua thiên vị người nhà.',-1,0,'guard']
    ]
  },
  chung:{
    image:'chung', title:'Bắt hổ, thả hổ', location:'Nội điện', speaker:'Trần Khắc Chung',
    quote:'Tâu bệ hạ, bắt hổ thì dễ, thả hổ thì khó.',
    text:'Thiếu bảo Trần Khắc Chung khuyên bạn quyết đoán. Ông đưa mắt nhìn về phía các quan đang xin lập hoàng tử Vượng.',
    options:[
      ['Hỏi về quan hệ của ông với Vượng', 'Khắc Chung nhận mình từng dạy Vượng. Một số quan bất bình vì bạn chất vấn lão thần ngay trước điện.',-1,0,'tutor'],
      ['Trao việc giữ cửa thành cho cấm vệ', 'Quân sĩ về một mối. Một viên lính xin khai riêng chuyện người chèo đò nhận vàng của Phẫu.',1,0,'ferry']
    ]
  },
  archives:{
    image:'scribe', title:'Một nét mực còn ướt', location:'Thư khố', speaker:'Viên thư lại',
    quote:'Tờ trình xin lập thái tử vừa bị sửa. Nếu cho thần mở hòm lưu, có lẽ còn bản sao. Nhưng hòm đã mang niêm của tôn thất.',
    text:'Cùng một cái tên được viết bằng hai màu mực. Dấu son trên nắp hòm vẫn nguyên vẹn.',
    options:[
      ['Phá niêm, so hai bản trình', 'Hai người cùng tiến cử Vượng. Một trong hai vừa khuyên bạn trị tội Quốc Chẩn. Tôn thất đòi giải thích về chiếc hòm.',-1,0,'list'],
      ['Giữ nguyên niêm, cho sao vết sửa', 'Các quan yên lòng. Bản dập giúp đọc được tên Vượng, còn ai đứng sau thì chưa rõ.',1,0,'edit']
    ]
  },
  manor:{
    image:'maid', title:'Chiếc rương rỗng', location:'Phủ Quốc Chẩn', speaker:'Người hầu trong phủ',
    quote:'Phẫu nghèo đến nỗi phải cầm áo mùa đông. Vậy mà sáng qua, chủ nợ đến tận cửa trả áo cho hắn.',
    text:'Dưới đáy rương có sợi dây đỏ. Ngoài hành lang, chủ nợ đang tìm cách lẫn vào đám gia nhân.',
    options:[
      ['Tháo lớp lót rương, tìm vật giấu bên dưới', 'Một mảnh thẻ rơi xuống nền. Trên mặt thẻ là nửa thân cá. Nhà đò dùng loại này để nhận hàng.',0,0,'knot'],
      ['Đuổi theo chủ nợ, thu vật trả nợ', 'Chủ nợ giao ra mẩu vàng có dấu hoa mơ. Tin quan quân truy tiền lan khắp chợ, người nhà các quan kéo đến phản đối.',-1,0,'debt']
    ]
  },
  gate:{
    image:'general', title:'Canh ba ở cửa nam', location:'Cửa thành', speaker:'Đội trưởng cấm vệ',
    quote:'Chúng thần có ra ngoài thành. Nhưng xin bệ hạ hỏi dân bến sông xem tối qua lũ về lúc nào.',
    text:'Sổ gác ghi giờ đóng cổng. Một người lính còn để chiếc áo sũng nước bên bếp than.',
    options:[
      ['Dựng lại giờ đóng cửa, xét dấu niêm', 'Dấu niêm đêm qua được bóc trước mặt bạn. Các đội gác cùng xác nhận không ai mở cổng.',0,0,'bolt'],
      ['Gọi cả đội về làm chứng việc cứu đò', 'Người dân nhận ra ân nhân. Binh sĩ cảm kích vì bạn cho họ cơ hội rửa tiếng làm phản.',1,0,'ship']
    ]
  },
  temple:{
    image:'prisoner', title:'Sau chấn song', location:'Chùa Tư Phúc', speaker:'Trần Quốc Chẩn',
    quote:'Thần quả có sai lính ra cửa nam. Nhưng lúc ấy thần đang quỳ trước Phật. Xin bệ hạ xét xem quân ấy đi đâu.',
    text:'Ông vịn cột đứng dậy. Bên án hương là quyển sổ của trụ trì và một ống lệnh đã mở.',
    options:[
      ['Cho ông nghỉ, hỏi trụ trì giờ tụng kinh', 'Trụ trì chỉ tên Quốc Chẩn trong sổ. Ngự y tranh thủ cho ông uống một bát thuốc.',0,1,'prayer'],
      ['Lấy lời khai về quân lệnh ngay trong đêm', 'Ống lệnh ghi việc cứu thuyền. Các quan nể bạn không vì tình thân mà ngừng hỏi. Quốc Chẩn mệt lả.',1,-1,'command']
    ]
  },
  pier:{
    image:'boatman',title:'Chuyến hàng không tên',location:'Bến sông',speaker:'Lão lái đò',
    quote:'Người nhà Văn Hiến hầu thuê đò, dặn đừng ghi tên. Thứ nặng đến thế sao lại bảo chỉ là mấy gói trà?',
    text:'Một mảnh tre cắt đôi đung đưa bên mạn thuyền. Phía sau, lò đúc vàng đang hạ cửa.',
    options:[
      ['Đổi lời bảo hộ lấy nửa thẻ giao hàng', 'Lão trao thẻ cá chép và khai đúng số vàng. Lời hứa miễn tội cho nhà đò khiến các quan can gián.',-1,0,'tally'],
      ['Đến lò đúc, hỏi dấu riêng của từng phủ', 'Người thợ già ấn khuôn hoa mơ lên sáp. Chỉ một nhà trong kinh được dùng dấu ấy.',0,0,'plum']
    ]
  },
  queen:{
    image:'queen',title:'Vạt áo ướt',location:'Hành lang chùa Tư Phúc',speaker:'Hoàng hậu',
    quote:'Thiếp đã nhúng vạt áo vào nước. Nếu lính gác không cho mang bát vào, xin cho thiếp được tới bên cha.',
    text:'Trong lúc bạn đi điều tra, lính canh đã ngăn người mang cơm nước vào chùa. Sức khỏe Quốc Chẩn đang xấu đi.',
    options:[
      ['Cho hoàng hậu và ngự y vào chăm sóc', 'Bát nước run lên trong tay Quốc Chẩn. Bên ngoài, một nhóm quan dâng sớ trách vua trọng tình riêng.',-1,2],
      ['Giao trụ trì đưa nước, giữ cửa như cũ', 'Quốc Chẩn nhận được nước. Cơn sốt vẫn chưa dứt, nhưng cấm vệ không còn nghi ngại lệnh vua.',1,0],
      ['Cấm tiếp tế đến khi xét xong án', 'Lính gác khép cửa. Vạt áo thấm nước là thứ duy nhất hoàng hậu kịp đưa vào.',2,-2]
    ]
  }
}
export const argumentsByType = {
  gold: {
    name:'Đường đi của vàng',image:'gold',speaker:'Trần Phẫu',
    quote:'Một người nghèo nhận chút tiền công thì có gì lạ? Ai dám bảo tiền ấy để mua lời khai?',
    text:'Hai vật chứng nối gia thần của Quốc Chẩn với tài sản của Văn Hiến hầu. Phẫu vẫn chối. Bạn chỉ kịp hỏi một câu trước khi các quan nghị án.',
    questions:['Nếu vô can, tại sao nhà ngươi lại nghèo?', 'Ai giao hàng và dặn ngươi phải khai gì?', 'Có phải Quốc Chẩn muốn trì hoãn lập thái tử?'],
    correct:1,success:'Khi viên lại đọc tên người giao hàng, Phẫu quỳ sụp. Hắn nhận trăm lạng vàng của Văn Hiến hầu để bịa chuyện mưu phản.'
  },
  time:{
    name:'Sai một canh giờ', image:'phau',speaker:'Trần Phẫu',
    quote:'Đêm đã khuya. Có lẽ tiểu nhân nhớ nhầm một khắc. Nhưng người mở cổng chắc chắn là Quốc phụ!',
    text:'Phẫu nhìn quanh tìm người đỡ lời. Hãy buộc hắn đối diện với điều không thể có trong lời khai.',
    questions:['Quốc phụ mặc áo màu gì?', 'Ngươi có quen hoàng tử Vượng không?', 'Làm sao ông ấy mở cổng lúc ấy? Ai làm chứng?'],
    correct:2,success:'Phẫu đổi giờ ba lần rồi nhận đã không thấy Quốc Chẩn mở cổng. Lời tố mất chỗ dựa duy nhất.'
  },
  rescue:{
    name:'Một toán quân cứu nạn',image:'general',speaker:'Đội trưởng cấm vệ',
    quote:'Chúng thần chỉ theo lệnh. Dưới sông còn bao người kêu cứu. Xin cho họ vào điện!',
    text:'Hai manh mối cùng nhắc đến một vụ cứu đò. Cần một lời chứng độc lập để xác định toán lính đã làm gì.',
    questions:['Ai trên thuyền nhận ra người đã cứu mình?', 'Vì sao Quốc Chẩn không tự ra bến?', 'Ai trong các ngươi giỏi võ nhất?'],
    correct:0,success:'Một đứa trẻ chạy tới ôm chân đội trưởng. Những người sống sót lần lượt nhận mặt toán quân bị tố làm phản.'
  },
  faction:{
    name:'Lợi ích của người can gián',image:'chung',speaker:'Trần Khắc Chung',
    quote:'Thần từng dạy hoàng tử, cả triều đều biết. Lẽ nào vì thế mà thần không được lo cho xã tắc?',
    text:'Mối quan hệ này có thể làm lệch lời khuyên, nhưng chưa chứng minh được Phẫu bịa chuyện.',
    questions:['Ông muốn ta nhường ngôi ngay sao?', 'Nếu Quốc Chẩn bị loại, ai sẽ được lập?', 'Lần cuối ông đến bến sông là bao giờ?'],
    correct:1,success:'Khắc Chung xin rút khỏi phiên nghị án. Các quan đồng ý tách việc lập thái tử khỏi việc xét lời tố.'
  },
  weak:{
    name:'Hai đầu mối rời',image:'court',speaker:'Quan nghị án',
    quote:'Tâu bệ hạ, giữa hai chuyện này còn thiếu một mắt xích. Xin chớ lấy điều phỏng đoán làm sự thật.',
    text:'Tiếng trống chầu vang lên. Bạn còn một cơ hội giữ lòng tin của quần thần.',
    questions:['Khẳng định hai việc chắc chắn liên quan', 'Ghi rõ chỗ còn ngờ trong biên bản'],
    correct:1,success:'Người chép án để trống dòng kết tội. Các quan nể sự thận trọng của bạn, nhưng lời tố vẫn chưa được bác bỏ.'
  }
}
export const links = {
  gold:[['knot','tally'],['guard','tally'],['debt','plum'],['ferry','plum']],
  time:[['claim','prayer'],['claim','bolt']],
  rescue:[['command','ship'],['report','ship'],['report','command']],
  faction:[['tutor','list']]
}
export const endings = {
  dawn:['Bình minh giải oan','dawn','Bạn cho đọc lời thú tội trước sân rồng. Trăm lạng vàng đặt cạnh bản mật tấu. Văn Hiến hầu bị giao cho đình thần xét tội. Khi Quốc Chẩn bước qua cửa chùa, người đầu tiên ra đón ông là con gái.','Tìm ra người mua lời khai, giữ Quốc Chẩn sống và đủ uy để công khai sự thật.'],
  clear:['Một người trở về','prisoner','Triều đình rút cáo buộc. Quốc Chẩn từ quan, xin về quê dưỡng bệnh. Người đã giật dây phía sau vẫn có mặt trong buổi chầu sáng hôm sau.','Bác được lời tố trước triều đình mà chưa vạch mặt được chủ mưu.'],
  exile:['Chuyến đò lúc nửa đêm','boatman','Một chiếc đò không đèn rời bến. Trên thuyền, Quốc Chẩn mặc áo vải. Từ nay hoàng hậu chỉ còn được gặp cha qua những lá thư không ghi tên người gửi.','Chọn con đường kín đáo khi người bị giam còn sống.'],
  divided:['Chiếu rơi trước điện','court','Lệnh phóng thích vừa ban, những tờ sớ phản đối đã phủ kín thềm. Quốc Chẩn được về phủ nhưng lính vẫn canh cổng. Không ai chịu khép hồ sơ vụ án.','Ban chiếu khi lời tố còn đứng vững hoặc khi triều uy quá thấp.'],
  late:['Minh oan muộn','rain','Bạn đọc bản cải chính cho một sân chùa vắng. Người được gọi tên đã qua đời trước khi sứ giả đến. Trên bậc đá còn một chiếc bát đầy nước mưa.','Tìm ra sự thật khi sinh lực Quốc Chẩn đã cạn.'],
  silence:['Vạt áo cuối cùng','queen','Cửa chùa khép lại. Quốc Chẩn mất trong cảnh giam cầm. Hoàng hậu giữ lại vạt áo thấm nước. Người chép sử ghi tên bạn bên cạnh một bản án không thể thu hồi.','Để Quốc Chẩn chết trong vòng lao lý khi chưa giải được án, hoặc giữ án đến cùng.'],
  wait:['Trang sử bỏ ngỏ','scribe','Một hội đồng mới nhận án. Quốc Chẩn được chữa bệnh trong chùa. Tháng này qua tháng khác, hai phe vẫn tranh cãi và dòng phán quyết trên tờ án còn để trắng.','Giữ người bị giam sống tới khi giao án cho một hội đồng mới.']
}
