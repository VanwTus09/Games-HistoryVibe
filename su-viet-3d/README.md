# Sử Việt 3D · Đêm Tư Phúc

**Phiên bản 2.0.0** · một màn phiêu lưu lén lút góc nhìn thứ ba, chơi đơn bằng tiếng Việt.

Mở [Su-Viet-3D.html](Su-Viet-3D.html) bằng Chrome hoặc Edge trên máy có WebGL 2 và tăng tốc đồ họa. Nếu nhận bản ZIP, giải nén trước. Trình duyệt phải hỗ trợ `DecompressionStream('gzip')`. Tệp HTML chứa cả mô hình, phông chữ, nhạc và mã. Có thể chép riêng tệp này sang máy khác và mở trực tiếp khi mất mạng. Chỉ liên kết đọc thêm ở màn kết cần Internet.

![Sân chùa nhìn từ đầu cầu](evidence/01-bridge.jpg)

[Xem 13 giây chơi thử](evidence/Gameplay.mp4) · 1280 × 720, 24 hình/giây, không tiếng. Để quay lại, cài FFmpeg có bộ mã hóa libx264 trong PATH và chạy `node tools/demo.mjs` sau khi cài gói npm và Chrome. Kịch bản gửi phím cho nhân vật, đặt bước thời gian cố định và chụp 312 khung hình trong trình duyệt.

## Nhiệm vụ

Bạn vào vai sứ giả của hoàng hậu. Qua cầu đỏ, tìm đủ ba ấn đồng, tránh quầng sáng trước mặt lính gác, xoay khóa trên cửa điện và tìm Trần Quốc Chẩn. Lúc trở ra, cầu đỏ bị chặn. Hãy mang thư vượt một trong hai cầu đá và tương tác với cổng Nam. Đồng hồ 45 giây bắt đầu khi bạn di chuyển sau khi nhận thư. Bị phát hiện sẽ đưa bạn về điểm an toàn, giữ lại các ấn đã lấy. Hết giờ thì chơi lại từ chặng đưa thư.

Sau khi hoàn thành, chọn **Tự do khám phá** để đi quanh sân chùa hoặc **Chơi lại** để tính lại thời gian và số lần bị bắt.

Trò chơi lấy cảm hứng từ [vụ án Trần Quốc Chẩn](https://scov.gov.vn/ban-sac-van-hoa/viet-su-giai-thoai/vu-an-tran-quoc-chan.html). Sứ giả, vật chứng, cơ quan khóa, kiến trúc và kết cục trong game đều là hư cấu. Xem phần đối chiếu ở màn kết. Màn 3D được phát triển độc lập với các nhánh truyện trong `../su-viet/`.

## Điều khiển

| Tác vụ | Bàn phím và chuột |
| --- | --- |
| Đi theo hướng camera | WASD hoặc phím mũi tên |
| Chạy nhanh, lướt tránh lính | Giữ Shift, nhấn Space để lướt |
| Xoay, đổi khoảng cách | Giữ và kéo chuột hoặc dùng Q và R, cuộn để thu phóng |
| Đặt lại góc nhìn theo nhân vật | C |
| Lấy ấn, mở khóa, trao chứng cứ, rời chùa | E khi đến gần |
| Trong màn khóa | A và D chuyển trục, Space xoay, E thử mở, Esc rời ổ khóa |
| Xem hồ sơ, tạm dừng | Tab, Esc |
| Bật tắt âm thanh, toàn màn hình | M, F |

Trên cảm ứng, nên xoay ngang. Dùng cần trái để đi, vuốt vùng trống để xoay camera, chạm hình người chạy để lướt. Khi tiếp cận đúng mục tiêu, nút tương tác xuất hiện. Ổ khóa có nút mũi tên và nút xoay riêng.

## Tự lưu và khôi phục

- Trình duyệt ghi tiến độ vào `localStorage` với khóa `su-viet.tuphuc.2`. Dữ liệu gồm `mask` từ 0 đến 7 cho ba ấn, ba số `locks` từ 0 đến 2, các cờ `open`, `returning`, `done`, thời gian chơi `time` tính bằng giây và số lần bị bắt `caught`. Không có tài khoản hay đồng bộ từ xa.
- Tải lại để trở về mốc gần nhất. Game không lưu chính xác tọa độ và hướng camera. Đổi đường dẫn tệp, trình duyệt hoặc hồ sơ có thể tạo lượt lưu mới. Nếu bộ nhớ bị chặn, game vẫn chơi được trong phiên hiện tại. Dữ liệu sai cấu trúc sẽ được thay bằng trạng thái ban đầu khi đọc.
- **Esc → Chơi lại → Chơi lại** để xóa tiến độ của riêng màn 3D. Nếu hình giật, vào **Esc → Đồ họa** và chuyển sang **Nhẹ**. Nếu không vào được cảnh, kiểm tra tăng tốc đồ họa và WebGL 2 rồi mở lại trình duyệt. Nhạc bắt đầu sau thao tác đầu tiên.

## Mô hình và mã nguồn

- [TuPhuc.blend](assets/TuPhuc.blend) chứa nhân vật có các khớp tách riêng, giáo, cổng, cầu, điện, tháp, cây, sàn và camera dựng cảnh. Nhấn F12 trong Blender để xem bản dựng Workbench. Xem [ảnh render](evidence/Blender-0001.png).
- [TuPhuc.glb](assets/TuPhuc.glb) là mô hình dùng trong trò chơi. `tools/forge.py` dựng hình bằng Python trong Blender, xuất GLB trước khi thêm phần trang trí dành cho bản xem trước của Blender.
- `src/main.js` nạp mô hình, `src/world.js` dựng cảnh, nước, cây và ánh sáng. `src/actors.js` điều khiển các khớp, khăn và vùng quan sát. `src/mechanism.js` tạo khóa, `src/logic.js` xử lý va chạm và nhiệm vụ, `src/play.js` quản lý camera và điều khiển. Chuyển động và hiệu ứng thời gian thực chạy trong Three.js. Tệp Blender không chứa hoạt cảnh đã dựng sẵn trên timeline.
- Dùng lại `assets/logo.webp` và `assets/trieu.mp3` từ Sử Việt bản trước. Thư viện Three.js, biểu tượng Phosphor, phông Lora và Be Vietnam Pro cùng giấy phép được đóng gói trong HTML.

## Dựng lại từ thư mục vừa giải nén

Đã dùng Windows, Node.js 22.23.2, npm 10.9.8, Three.js 0.180.0 và Blender 4.5.18 LTS. Chỉ cần Node và npm để tạo lại HTML từ các tài nguyên có sẵn. Cần mạng khi lấy gói npm lần đầu. Mở PowerShell trong thư mục này.

```powershell
npm.cmd ci --no-audit --no-fund
npm.cmd run build
npm.cmd test
```

`tools/build.mjs` đọc `src/`, `assets/TuPhuc.glb`, logo, nhạc và phụ thuộc trong `package-lock.json`, xuất `Su-Viet-3D.html`. Không có khóa API, tệp .env, dịch vụ máy chủ hay bước triển khai.

### Chỉnh sửa với Blender

Trên máy dựng bản này, nhấp đúp `Mo-Blender.cmd` để mở cảnh bằng bản portable trong `.work`. Gói ZIP không kèm ứng dụng Blender. Trên máy khác, mở trực tiếp `assets/TuPhuc.blend` bằng Blender 4.5 LTS. Tệp lệnh cũng tìm bản cài đặt chuẩn trên Windows và trong PATH.

**Sao lưu mọi chỉnh sửa thủ công trước khi chạy lại `forge.py`** vì script tạo mới cả hai tệp mô hình. Muốn tái tạo tự động, chỉnh `tools/forge.py` rồi chạy các lệnh sau. Thay đường dẫn chương trình nếu dùng bản cài đặt riêng.

```powershell
$blender = '.\.work\blender-4.5.18-windows-x64\blender.exe'
& $blender -b -t 4 --factory-startup --python-exit-code 1 --python tools/forge.py
& $blender -b assets/TuPhuc.blend -t 4 -o '//../evidence/Blender-####' -f 1
npm.cmd run build
npm.cmd test
```

Nếu chỉnh trực tiếp trong Blender, xuất GLB với trục Y hướng lên, giữ tên và phân cấp đối tượng, màu đỉnh, cả `Barricade` đang ẩn. Loại camera, đèn và nhóm `Set_*` chỉ dùng cho bản xem trước. Thay `assets/TuPhuc.glb` rồi chạy lại lệnh đóng gói. Nếu di chuyển vật cản, cập nhật tọa độ trong `src/logic.js` và kiểm tra lại lộ trình.

## Kiểm tra và bằng chứng

Chạy sau bước build. Cần Chrome và Edge cài cục bộ có WebGL 2. Các bài kiểm tra trình duyệt sử dụng Playwright Core chạy ngoại tuyến trên tệp HTML. Tạo `.work` cho ảnh chẩn đoán nếu chưa có.

```powershell
New-Item -ItemType Directory -Force -Path .work, evidence | Out-Null
npm.cmd test
node tests/touch.mjs
npm.cmd run playtest
$env:CHANNEL = 'msedge'
npm.cmd run playtest
Remove-Item Env:CHANNEL
Get-FileHash -Algorithm SHA256 -LiteralPath Su-Viet-3D.html
```

- `tests/logic.mjs` có 8 ca gồm phân cấp khớp GLB, ba ấn, cả mã sai và đúng, lượt lưu hỏng, hai lối qua hồ, va chạm cột, tầm nhìn, hướng và vị trí của bốn lính cùng lộ trình tới đích.
- `tests/browser.mjs` điều khiển bằng bàn phím và chuột từ vị trí ban đầu qua 15 mốc. Kiểm tra cả mở khóa sai, tải lại sau chiến thắng, chơi lại, lướt, xoay camera và tạm dừng. Trạng thái mong đợi theo thứ tự là `mask` bằng 0, 1, 3, 7 rồi `mode` bằng `lock`, `play` và `won`. Hậu tố `#test` chỉ bật hàm đọc bản sao trạng thái.
- `tests/touch.mjs` kiểm tra giao diện dọc 390 × 844, ngang 844 × 390, cần di chuyển, lướt đồng thời bằng ngón thứ hai, vuốt camera và thay đổi đồ họa. Đây là mô phỏng trên Chrome. Chưa kiểm tra trên điện thoại thật.
- Đối chiếu SHA-256 của tệp đang chơi với `sha256` trong [Chrome](evidence/chrome.json), [Edge](evidence/edge.json) và [cảm ứng](evidence/touch.json). Ảnh `evidence/01-bridge.jpg` đến `15-finish.jpg` ghi lại lượt chơi Chrome. Chạy lại các lệnh trên sẽ cập nhật bằng chứng.

### Kết quả cho bản đóng gói 2.0.0

Ngày 30/12/2026, Chrome 159.0.8154.113 và Edge 159.0.4402.78 hoàn thành cả 15 mốc trên cùng tệp HTML. Chrome cũng qua bài thử cảm ứng mô phỏng. Bộ logic đạt 8/8.

SHA-256 của `Su-Viet-3D.html` trong bản phát hành này là `c0ce34f8235b3ae4dd76f619fecc56a9dfb528185a659762ffd444646fe77e96`.
