// Only historical prompts come from these records. The adventure is fictional.
export const archives=[
  ['Bảo tàng Lịch sử quốc gia','https://baotanglichsu.vn/VI/Articles/3096/5913/vi-tri-thanh-thang-long-the-ky-xi-xiii.html'],
  ['Bảo tàng Lịch sử quốc gia','https://baotanglichsu.vn/vi/Articles/1002/28186/coc-bach-djang.html'],
  ['Việt sử giai thoại','https://scov.gov.vn/ban-sac-van-hoa/viet-su-giai-thoai/vu-an-tran-quoc-chan.html']
]
export const questions=[
  [
    ['Vị vua nào dời đô từ Hoa Lư ra Thăng Long?','Lý Thái Tổ','Lê Đại Hành','Trần Thái Tông','Ông là vị vua mở đầu triều Lý.','Năm 1010, Lý Thái Tổ dời kinh đô từ Hoa Lư ra Thăng Long.'],
    ['Kinh đô ở đâu trước khi Lý Thái Tổ dời đô năm 1010?','Hoa Lư','Phú Xuân','Cổ Loa','Hãy nhớ tới vùng núi đá vôi ở Ninh Bình.','Hoa Lư là kinh đô trước cuộc dời đô ra Thăng Long.'],
    ['Lý Thái Tổ dời đô ra Thăng Long vào năm nào?','1010','938','1288','Cuộc dời đô diễn ra đầu thế kỷ XI.','Năm 1010 đánh dấu việc dời đô từ Hoa Lư ra Thăng Long.']
  ],[
    ['Ai chỉ huy quân Đại Việt trong trận Bạch Đằng năm 1288?','Trần Hưng Đạo','Ngô Quyền','Lý Thường Kiệt','Vị chỉ huy này mang tước Hưng Đạo Đại Vương.','Trần Hưng Đạo chỉ huy trận thủy chiến Bạch Đằng năm 1288.'],
    ['Trên sông Bạch Đằng năm 1288, quân Trần đặt gì dưới lòng sông để chặn thuyền địch?','Cọc gỗ','Lưới sắt','Tường gạch','Các hiện vật còn lại được làm từ thân cây.','Bãi cọc gỗ là một phần của trận địa phục kích trên sông Bạch Đằng.'],
    ['Quân Trần dựa vào hiện tượng nào để bãi cọc Bạch Đằng khi ẩn, khi lộ?','Thủy triều','Sương mù','Gió mùa','Mực nước ở cửa sông thay đổi trong ngày.','Tướng sĩ nhà Trần đã tính con nước lên xuống khi bố trí trận địa.']
  ],[
    ['Vụ án Trần Quốc Chẩn năm 1328 xảy ra dưới triều vua nào?','Trần Minh Tông','Trần Anh Tông','Trần Nhân Tông','Nhà vua lên ngôi năm 1314, có chữ Minh trong miếu hiệu.','Năm 1328, Trần Minh Tông vẫn chưa quyết định ngôi thái tử.'],
    ['Sau lời vu cáo, Trần Quốc Chẩn bị giam ở đâu?','Chùa Tư Phúc','Chùa Một Cột','Chùa Phổ Minh','Tên ngôi chùa nằm trong tên chương đang chơi.','Theo sử chép, nhà vua cho giam Trần Quốc Chẩn ở chùa Tư Phúc.'],
    ['Ai bị mua chuộc để vu cáo Trần Quốc Chẩn?','Trần Phẫu','Trần Khắc Chung','Lê Duy','Người này là gia thần của Quốc Chẩn. Lê Duy xét lại vụ án.','Văn Hiến hầu đã mua chuộc gia thần Trần Phẫu để vu cáo Quốc Chẩn.']
  ]
]
export function quizFor(seed,id){
  if(!Number.isInteger(id)||id<0||id>=questions.length)return
  const bank=questions[id]
  const [prompt,answer,b,c,hint,note]=bank[Math.floor(seed/3**id)%bank.length]
  const correct=(Math.floor(seed/27)+id)%3
  const options=[b,c]
  options.splice(correct,0,answer)
  return {id,prompt,options,correct,hint,note,archive:archives[id]}
}
