# Sử Việt

Hai trò chơi tiếng Việt lấy cảm hứng từ vụ án Trần Quốc Chẩn năm 1328. Mỗi bản kể một câu chuyện hư cấu và có phần đối chiếu với sử liệu.

![Sứ giả trước cầu vào chùa Tư Phúc](su-viet-3d/evidence/01-bridge.jpg)

## Chơi ngay

Tải và giải nén kho mã hoặc dùng Git để sao chép về máy. Mở một trong hai tệp HTML bằng Chrome hay Edge. Cả hai trò chơi đều chạy ngoại tuyến và đã kèm tài nguyên.

| Trò chơi | Tệp mở trên máy | Hướng dẫn |
| --- | --- | --- |
| Đêm Tư Phúc · 3D · 2.0.0 | `su-viet-3d/Su-Viet-3D.html` | [Di chuyển, né lính và mở khóa](su-viet-3d/README.md) |
| Án oan năm 1328 · 2D · 1.0.0 | `su-viet/Su-Viet.html` | [Điều tra và xét án](su-viet/README.md) |

Bản 3D cần WebGL 2. Dùng WASD để di chuyển, kéo chuột để nhìn, giữ Shift để chạy, nhấn Space để lướt và E để tương tác. [Xem 13 giây chơi thử](su-viet-3d/evidence/Gameplay.mp4).

Hai bản lưu tiến độ riêng trong trình duyệt. Khi chuyển tệp sang đường dẫn mới, trình duyệt có thể tạo vùng lưu mới. Bản 2D có chức năng tải và mở bản lưu trong Cài đặt.

## Dựng từ mã nguồn

Dùng Node.js 22 và npm 10. Từ thư mục gốc, chạy lệnh sau trong PowerShell để cài phụ thuộc, dựng lại và kiểm thử cả hai bản.

```powershell
foreach ($game in 'su-viet-3d', 'su-viet') {
    npm.cmd --prefix $game ci
    if ($LASTEXITCODE) { throw "Lỗi cài gói cho $game" }
    npm.cmd --prefix $game run build
    if ($LASTEXITCODE) { throw "Lỗi dựng $game" }
    npm.cmd --prefix $game test
    if ($LASTEXITCODE) { throw "Lỗi kiểm thử $game" }
}
```

Để sửa cảnh 3D, mở [TuPhuc.blend](su-viet-3d/assets/TuPhuc.blend) trong Blender 4.5 LTS. [Hướng dẫn dựng cảnh](su-viet-3d/README.md#chỉnh-sửa-với-blender) mô tả cách xuất GLB và đóng gói lại. Ứng dụng Blender và các tệp tạm chỉ nằm trên máy phát triển.
