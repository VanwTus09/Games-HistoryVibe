# Sử Việt · Án oan năm 1328

**Bản 1.0.0** · Một vụ án độc lập gồm bốn hồi, chơi một người bằng tiếng Việt.

Mở [Su-Viet.html](Su-Viet.html) bằng Chrome hoặc Edge. Tệp chứa game, tranh, chữ, biểu tượng và nhạc. Có thể chép riêng tệp này sang máy khác và chơi khi ngắt mạng. Không cần máy chủ, khóa, tài khoản hoặc n8n. Nếu trình quản lý tệp trên điện thoại chỉ hiện bản xem trước, mở bằng trình duyệt hỗ trợ chạy JavaScript trong tệp cục bộ. Khả năng mở tệp HTML cục bộ tùy hệ điều hành.

![Màn đầu](evidence/01-su-viet.jpg)

## Một lượt chơi

1. Chọn **Bắt đầu**. Trong vai Trần Minh Tông, nghe lời tố của Trần Phẫu và hỏi ý Trần Khắc Chung. Mục tiêu là kiểm chứng lời tố và bảo vệ người bị giam trước khi ban chiếu.
2. Chọn ba trong năm nơi trên bản đồ. Có thể quay lại chọn nơi khác trước khi quyết định. Mỗi nơi chỉ xét một lần. **Ghép ấn** là câu đố tùy chọn, giúp tìm thêm một lá đơn và tăng triều uy nếu chưa đạt trần.
3. Mở **Hồ sơ** để xem lại lời khai và hệ quả của các quyết định. Sinh lực là sức khỏe của Quốc Chẩn. Khi chỉ số này chạm 0, ông qua đời. Muốn giải oan công khai lúc ông còn sống, phải bác được lời tố và có tối thiểu 2 điểm triều uy.
4. Chọn hai manh mối rồi chọn một câu hỏi đối chất. Có nút gợi ý. Xem lại phán quyết trước khi xác nhận đóng ấn.
5. Đọc **Đối chiếu sử**, chơi tám câu **Thử tài sử quan**, hoặc quay lại bản đồ. Mục **Kết cục** lưu lần đầu bạn mở từng kết cục trong số bảy kết cục.

Bấm hoặc chạm để chọn. Các phím số chọn phương án hoặc manh mối. Enter kích hoạt nút được chọn, M bật tắt âm thanh, F chuyển toàn màn hình nếu trình duyệt cho phép. Esc đóng hộp thoại hoặc mở cài đặt trong lượt chơi. Nhạc bắt đầu sau tương tác đầu tiên. Cài đặt có chữ lớn, giảm chuyển động, âm lượng và đọc thoại nếu máy có giọng tiếng Việt cục bộ. Đây là tính năng hỗ trợ đọc, chưa có lồng tiếng theo nhân vật. Game tôn trọng chế độ giảm chuyển động của hệ điều hành.

## Dữ liệu và phục hồi

- Game lưu lượt hiện tại và các kết cục trong `localStorage`, khóa `su-viet.1328.v1`. Cài đặt ở khóa có đuôi `.options`. Việc chọn manh mối chưa xác nhận, mảnh ấn xoay dở và câu đố sử quan không ghi vào tệp lưu.
- Trước khi đổi trình duyệt, chuyển tệp game, thay bản hoặc xóa dữ liệu, vào **Cài đặt → Tải bản lưu**. Dùng **Mở bản lưu** để chọn tệp JSON rồi xác nhận thay thế. Quyền lưu trữ cho địa chỉ `file:` tùy trình duyệt. Khi bị chặn, tải tệp lưu trước khi đóng trang.
- Hợp đồng tệp lưu là `{version:1, path:string[] | null, archive:string[][]}`. Game phát lại các thao tác theo thứ tự và từ chối lệnh không hợp lệ, tệp lớn hơn 50.000 byte, kết cục lặp hoặc chưa hoàn thành. Tệp không có thông tin tài khoản. Nếu bản lưu lỗi, mở lại bản đã tải gần nhất hoặc bắt đầu lượt mới. Không có đồng bộ qua máy chủ.
- Khi bản HTML bị hỏng, dùng lại bản gốc hoặc dựng lại từ nguồn. Muốn phục hồi đúng bản này, giữ nguyên tệp khóa phụ thuộc và thư mục `assets`.

## Dựng và kiểm tra

Từ thư mục này, dùng Node.js 22.23.2 và npm 10.9.8 hoặc bản tương thích. Lần cài đầu cần mạng nếu npm chưa có gói trong bộ nhớ đệm. Trên PowerShell có thể gọi `npm.cmd`.

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd test
npm.cmd run check
```

- `tools/build.mjs` đọc `src` và `assets`, đóng gói JS bằng esbuild và ghi đè `Su-Viet.html`. Không có dịch vụ ngoài khi chạy. Liên kết sách chỉ mở ra ngoài khi người chơi chọn đọc nguồn.
- `src/story.js` chứa cảnh, manh mối, quan hệ giữa các bằng chứng và kết cục. `src/game.js` xử lý chuyển trạng thái, chỉ số và lưu trữ. `src/ui.js`, `src/panels.js`, `src/quiz.js`, `src/main.js` và `src/game.css` xử lý giao diện và tương tác.
- `npm test` chạy 10 kiểm thử logic, gồm bảy đường đi chuẩn trong [paths.json](tests/paths.json), phủ các nhánh điều tra, xét án, biên và bản lưu lỗi. Bộ duyệt tổ hợp thử ghép ấn trước khi dò xét hoặc bỏ qua, tính mỗi cặp manh mối một lần theo thứ tự thu thập. Số tổ hợp không phải số kịch bản viết tay.
- `npm run check` dựng lại, chạy kiểm thử logic, rồi dùng Playwright Core với Chrome cài trên máy. Lệnh kiểm tra tệp cục bộ khi ngoại tuyến, ghi ảnh và kết quả vào `evidence`. Để thử Edge từ PowerShell, chạy `$env:CHANNEL='msedge'`, `$env:CAPTURE='0'` và `node tests/browser.mjs` trong một cửa sổ mới. Mỗi lần kiểm tra mở hồ sơ trình duyệt tạm riêng.
- Bằng chứng kèm theo gồm [Chrome](evidence/check.json), [Edge](evidence/edge.json), [bản đồ](evidence/04-thang-long.jpg), [ghép ấn](evidence/06-ghep-an.jpg), [màn hình dọc](evidence/07-hoang-hau.jpg) và [ghép chứng cứ](evidence/08-doi-chat.jpg). So mã SHA-256 của tệp HTML bằng `Get-FileHash .\Su-Viet.html`. Kiểm thử cảm ứng dùng trình duyệt máy tính mô phỏng, chưa thử thiết bị thật, Safari hoặc giọng đọc trên từng hệ điều hành.

## Sử liệu và sáng tác

Bối cảnh tranh ngôi kế vị, vụ vu cáo, số vàng, người bị giam và diễn biến về sau được tóm lược từ [Đại Việt sử ký toàn thư, Bản kỷ quyển VI, năm Mậu Thìn 1328](https://lib.dangnho.com/sach/dai-viet-su-ky-toan-thu/chuong/ban-ky-toan-thu-6-nha-tran-1294-1329) và [Việt sử giai thoại, Vụ án Trần Quốc Chẩn](https://scov.gov.vn/ban-sac-van-hoa/viet-su-giai-thoai/vu-an-tran-quoc-chan.html). Có đối chiếu phiếu nguồn nội bộ của video `quoc-chan-1328`.

Các câu thoại, diễn tiến điều tra, giờ mở cổng, thẻ giao hàng, dấu hoa mơ, câu đố, bản đồ và kết cục có tính hư cấu. Tranh chỉ minh họa, không dùng làm căn cứ về chân dung, y phục hay địa hình lịch sử. Phần **Sử chép** và **Đối chiếu sử** phân biệt diễn biến được ghi lại với lượt chơi.

Tranh tạo bằng công cụ ImageGen tích hợp, chuyển định dạng sang WebP để chạy offline. [Bộ mô tả tranh](art-direction.json) ứng với [thư mục tài nguyên](assets), trong đó `atlas` ứng với `people.webp`. Bản thu nền không lời do Sound tạo riêng, dùng tiếng đàn gảy, sáo trúc và bè dây trầm. Bản game dùng MP3 80 giây có chuyển âm đầu và cuối. Tín hiệu thao tác dùng Web Audio. Chữ Lora, Be Vietnam Pro và bộ biểu tượng Phosphor có giấy phép kèm trong mã nguồn HTML.
