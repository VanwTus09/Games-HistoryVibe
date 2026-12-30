# Ghi chú quay phim · Đêm Tư Phúc

## Thăng Long · Phim mở đầu

[Xem bản quay](media/Thang-Long.mp4) · [Xem trong game](https://su-viet-dem-tu-phuc.kh-ng-gian-l-7910.chatgpt.site/?intro=1) · [Chuyển động camera](src/3d/opening.js) · [Mô hình kinh thành](src/3d/capital.js)

![Camera trên bến sông Thăng Long](media/3d/thang-long.jpg)

Camera bay từ bến thuyền, vượt tường thành, sau đó đổi cảnh khi logo hiện trên nền tối. Cảnh thứ hai dùng trực tiếp sân chùa và nhân vật đang chơi. Kinh thành là bối cảnh hư cấu lấy cảm hứng từ thời Trần.

| Mốc | Hình ảnh |
| --- | --- |
| 0–2,3 giây | Mặt nước phản chiếu thuyền buồm. Dòng chữ Thăng Long hiện ở góc trái. |
| 2,3–7,85 giây | Máy quay lên cao, lướt qua cổng thành. Logo Sử Việt và tên chương hiện dần. |
| 7,85–11,2 giây | Máy quay hạ vào sân chùa, lùi dưới mái cổng rồi dừng sau lưng sứ giả. |
| 11,2–13 giây | Trò chơi nhận điều khiển. Đoạn quay mẫu cho sứ giả bước về phía cầu đỏ. |

Sau khi dựng trò chơi, dùng `npm run film:opening` để ghi lại phim cùng hai ảnh trong `media/3d/`. Bản MP4 không tiếng, 1280 × 720, 24 hình/giây. Trang chơi dựng cảnh trực tiếp bằng WebGL, nên không phải tải video.

## Trận đầu trên cầu đỏ

**[Xem video gameplay](media/Gameplay.mp4)** · [Chơi trong trình duyệt](https://su-viet-dem-tu-phuc.kh-ng-gian-l-7910.chatgpt.site/tu-phuc/) · [Mã quay phim](tools/demo.mjs)

Bản quay dài 13 giây, gồm 312 khung hình 1280 × 720 ở 24 hình/giây. Video H.264 không có đường tiếng. Máy quay bám sau vai sứ giả. Các lần đổi hướng đều dùng điều khiển của người chơi.

| Thời gian gần đúng | Hành động | Góc máy |
| --- | --- | --- |
| 0–1 giây | Đứng ở đầu cầu | Giữ chính điện giữa khung hình |
| 1–3,46 giây | Chạy qua hồ sen, bước chậm ở cuối cầu | Camera đi lên theo độ cong của cầu |
| 3,46–5,63 giây | Đọc câu hỏi về Thăng Long và chọn đáp án | Tạm dừng nhiệm vụ khi bảng câu hỏi mở |
| 5,63–10,33 giây | Nhận ấn Nhật, rút kiếm và đánh trả phục binh | Nâng máy qua vai phải |
| 10,33–13 giây | Tiến vào sân, chạy về phía Tây | Xoay trái bằng Q |

![Từ trên cầu nhìn về phía sân chùa](media/3d/02-pond.jpg)

## Quay lại

Cài Chrome, Node.js 22 và FFmpeg có bộ mã hóa libx264. Kiểm tra `ffmpeg -version` trong terminal, sau đó chạy từ gốc dự án.

```sh
npm ci
npm run build
npm run film
```

Lệnh ghi đè `media/Gameplay.mp4`. Nếu có bản dựng riêng, lưu ra tên khác trước khi quay. Kịch bản mở tệp HTML trong hồ sơ Chrome ngoại tuyến, gửi phím, điều khiển nhịp khung hình rồi chuyển từng ảnh qua ống dẫn cho FFmpeg. Hàm đọc trạng thái ở chế độ `#test` xác nhận nhân vật đã nhận ấn Nhật và vượt trận đầu. Nếu đổi tốc độ chạy, góc quay hoặc bố cục sân, cập nhật số khung trong [demo.mjs](tools/demo.mjs).

Để kiểm tra thông số tệp sau khi quay, dùng lệnh sau.

```sh
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,r_frame_rate -show_entries format=duration -of json media/Gameplay.mp4
```

## Âm thanh

Clip chỉ ghi hình. Trò chơi sử dụng [nhạc nền](public/audio/trieu.mp3) được tạo cho Sử Việt bằng Sound. Các hiệu ứng thao tác phát bằng Web Audio. Xem thêm [nguồn tài nguyên](NOTES.md#nguồn-tài-nguyên).
