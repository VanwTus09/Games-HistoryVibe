# Ghi chú quay phim · Đêm Tư Phúc

**[Xem video gameplay](media/Gameplay.mp4)** · [Chơi trong trình duyệt](https://su-viet-dem-tu-phuc.kh-ng-gian-l-7910.chatgpt.site/) · [Mã quay phim](tools/demo.mjs)

Bản quay dài 13 giây, gồm 312 khung hình 1280 × 720 ở 24 hình/giây. Video H.264 không có đường tiếng. Máy quay bám sau vai sứ giả. Các lần đổi hướng đều dùng điều khiển của người chơi.

| Thời gian gần đúng | Hành động | Góc máy |
| --- | --- | --- |
| 0–1 giây | Đứng ở đầu cầu | Giữ chính điện giữa khung hình |
| 1–4,25 giây | Chạy qua hồ sen, bước chậm, lấy ấn Nhật | Camera đi lên theo độ cong của cầu |
| 4,25–7,83 giây | Qua chân cầu rồi lướt sang Tây | Xoay trái bằng Q trước khi chạy ngang sân |
| 7,83–10,96 giây | Lên bậc thủy đình, lấy ấn Liên | Xoay phải bằng R để nhìn thẳng vào bàn |
| 10,96–13 giây | Dừng lại, nhìn về phía sân | Xoay phải và giữ khung cuối |

![Từ trên cầu nhìn về phía sân chùa](media/3d/02-pond.jpg)

## Quay lại

Cài Chrome, Node.js 22 và FFmpeg có bộ mã hóa libx264. Kiểm tra `ffmpeg -version` trong terminal, sau đó chạy từ gốc dự án.

```sh
npm ci
npm run build
npm run film
```

Lệnh ghi đè `media/Gameplay.mp4`. Nếu có bản dựng riêng, lưu ra tên khác trước khi quay. Kịch bản mở tệp HTML trong hồ sơ Chrome ngoại tuyến, gửi phím, điều khiển nhịp khung hình rồi chuyển từng ảnh qua ống dẫn cho FFmpeg. Hàm đọc trạng thái ở chế độ `#test` xác nhận nhân vật đã lấy đúng hai ấn. Nếu đổi tốc độ chạy, góc quay hoặc bố cục sân, cập nhật số khung trong [demo.mjs](tools/demo.mjs).

Để kiểm tra thông số tệp sau khi quay, dùng lệnh sau.

```sh
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,r_frame_rate -show_entries format=duration -of json media/Gameplay.mp4
```

## Âm thanh

Clip chỉ ghi hình. Trò chơi sử dụng [nhạc nền](public/audio/trieu.mp3) được tạo cho Sử Việt bằng Sound. Các hiệu ứng thao tác phát bằng Web Audio. Xem thêm [nguồn tài nguyên](NOTES.md#nguồn-tài-nguyên).
