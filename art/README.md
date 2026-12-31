# Hội An shophouses

Open [HoiAn.blend](HoiAn.blend) in Blender 4.5 LTS to inspect three adjacent shops. The file contains the buildings, a sun and a preview camera. Vertex colours show the base palette. The river, lights, plants, street furniture, characters and surface scans are added by the browser game.

The architecture is an original interpretation of Hội An. The [Sketchfab scene by WannesVanHooste](https://sketchfab.com/3d-models/cityscene-hoi-an-vietnam-3ba1b177678a42198c9bb5b277211a3d) provided a visual reference for the waterfront. No mesh or texture from that scene is distributed here.

## Hội An 2000

Open [Shopfronts.blend](Shopfronts.blend) for the waterfront variants with inset shops. The [film GLB](../public/models/Shopfronts.glb) has the same layer names as the port model. Use the film switch to rebuild its two files independently. Back up manual edits first.

```sh
blender -b --factory-startup --python-exit-code 1 -P art/port.py -- --film
npm run build
npm test
```

The shop bays are scenery seen from the pavement. The street adds the signs, carts, potted plants, bougainvillea and people at runtime. See [the market notes](../NOTES.md) for references.

## Rebuild

From the repository root, run the following with Blender 4.5, Node and the project dependencies installed. Back up manual edits first. The Python generator overwrites both the Blender file and [the runtime GLB](../public/models/HoiAn.glb).

```sh
blender -b --factory-startup --python-exit-code 1 -P art/port.py
npm run build
npm test
```

Keep the mesh names in the form `Silk_Wall`, pairing Silk, Tea or Kiln with Wall, Wood, Trim, Stone and Tile. Each part uses an active Tint vertex colour attribute and a UV layer. The scene offsets separate the modules for inspection. [The game](../src/port/shops.js) places each module using local geometry and the existing six-metre building grid. Recheck collisions if the ground footprint changes.

---

# Cảnh Tư Phúc trong Blender

Mở [TuPhuc.blend](TuPhuc.blend) với Blender 4.5 LTS. Trên Windows có thể dùng [Mo-Blender.cmd](Mo-Blender.cmd) khi Blender nằm trong PATH, thư mục cài đặt chuẩn hoặc `.work/blender-4.5.18-windows-x64/` ở gốc dự án. Bản portable ở máy dựng không đi kèm Git.

![Cảnh dựng trong Blender](../media/3d/Blender-0001.png)

## Từ cảnh đến trò chơi

[forge.py](forge.py) dựng chùa, cổng, cầu, nhân vật và các khớp. Script xuất [TuPhuc.glb](../public/models/TuPhuc.glb) trước khi thêm phần trang trí dùng cho bản xem trước trong Blender. Game dựng mặt nước, phản chiếu, cây, ánh sáng và cờ trong [world.js](../src/3d/world.js). Chuyển động của sứ giả, lính tuần và khăn được tính theo thời gian thực trong [actors.js](../src/3d/actors.js).

Nếu chỉ muốn xem cảnh, mở tệp Blender và nhấn F12. Khi tự xuất GLB, giữ phân cấp khớp, tên đối tượng và màu đỉnh. Đặt trục Y hướng lên. Xuất cả `Barricade` đang ẩn, bỏ camera, đèn và nhóm `Set_*`. Sau khi dịch chuyển cột, cây hay chân cầu, sửa vùng va chạm trong [logic.js](../src/3d/logic.js).

## Tái tạo bằng Python

**Sao lưu chỉnh sửa thủ công trước khi chạy.** Lệnh dưới đây tạo lại cả tệp Blender lẫn GLB. Chạy từ gốc repo đã cài phụ thuộc npm. Thay `blender` bằng đường dẫn đến Blender nếu ứng dụng chưa có trong PATH.

```sh
blender -b -t 4 --factory-startup --python-exit-code 1 --python art/forge.py
blender -b art/TuPhuc.blend -t 4 -o "//../media/3d/Blender-####" -f 1
npm run build
npm test
```

Kiểm tra lại đường qua hai cầu đá, hướng mở hai cánh cửa, góc máy khi nhận thư và việc mô hình còn đủ các khớp. [art-direction.json](art-direction.json) lưu mô tả bộ tranh 2D, còn [public/images](../public/images/) chứa các tệp dùng khi đóng gói.
