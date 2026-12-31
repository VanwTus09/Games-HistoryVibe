# Sử Việt · 3.0.0

## Working the waterfront

[Neighborhood state](src/film/life.js) uses integer thousands of đồng and active simulation seconds. The first delivery goes to the workshop. Later routes vary with the contact, completed orders, time and seeded encounters. The journal and transaction handler derive offers from the same state. A job locks in its price at acceptance. A late express job loses its 12,000 đồng bonus. Reputation affects express work and profit. Each sender has a separate trust score that raises their next fee.

- [Street movement](src/film/neighbors.js) advances walking and cycling circuits independently. People slow to browse or yield to a vehicle. A fast close pass can start a 32-second pursuit. A patrol bike navigates between selected intersections, avoiding the tea cart. A catch costs up to 32,000 đồng and one reputation point. Traffic has proximity responses and no rigid-body impacts. A rider can still cross another actor.
- Timed encounters can overlap a delivery. Quýt can be bought, salvaged after a spill, sold to Dì Sáu at changing prices or delivered to ferry passengers. The family stall accrues income once per active minute with a 40,000 đồng cap.
- The newspaper assignment follows four moving basket carriers. A camera projection, range and street obstacle check decide eligibility. Press F on foot to frame a portrait from the current camera. Only the first sale per subject pays. The original three family prints remain available.
- Browser keys are `su-viet.life.1` for progression, `su-viet.street-prints.1` for portraits and `su-viet.film.1` for the family album. Reloading during delivery or pursuit restores player and bike positions with zero velocity. Other visits start at the quay. The nearby crowd restarts its routines. Replacing the film preserves earnings. Clear only the first key to restart the economy. Saves are local to the origin.
- Run `npm run build`, `npm test` and `npm run test:film`. The [playable test](tests/film/life.mjs) uses separate Chrome contexts for photography, delivery and pursuit. Set `SITE_URL` to run it against a hosted build. Set `PORT_SHOTS=1` to capture the route under `.work/life/`.

## The waterfront market

The [Blender shopfronts](art/Shopfronts.blend) use recessed displays, wooden doors with hinged panels, brass rings and carved door eyes. The paired rosettes reference [the Hội An heritage site’s description of mắt cửa](https://hoianworldheritage.org.vn/vi/news/Du-lich-Hoi-An/khach-tay-nhin-qua-mat-cua-pho-hoi-2616.hwh). The [street-vendor photograph](https://artsandculture.google.com/asset/street-vendor-in-hoi-an/PgFF3XAH9SME9w?hl=vi) informed the silhouette. The storefronts, business names and cart positions are fictional. Players can look into the displays from the pavement. Interiors remain scenery. Transactions take place outside.

Four of the fourteen walkers carry produce or flowers and six more vendors tend the stalls. [Hawker animation](src/film/hawker.js) places a bent bamboo pole at the animated shoulder, poses one arm to steady it and swings two woven trays per carrier. The swing is keyed to stride phase. Baskets have no physics colliders. The [carts](src/film/market.js) sell cao lầu, bánh mì and chè bắp along the walking route.

[Vendor.glb](public/models/Vendor.glb) is the rigged download of [Mint’s T-Pose Female Character](https://mint.gg/free-3d-models/t-pose-female-character), distributed under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The file credits Mint for the mesh and Mesh2Motion for the walk and idle clips. All vendors share this model. The game adds fabric colours, hats, straps, poles and baskets. Rebuild instructions are in [art/README.md](art/README.md).

## Walking through Hội An

The home page, `/2000/` and the standalone film open on foot beside the parked motorcycle. Press **E** to ride. Use `/2000/?ride=1` to start mounted. **R** restores the starting mode outside jobs and pursuit. Existing `?walk=1` links still work.

Ground movement follows input on the first simulation step while the model eases into turns. Tests at 30, 60 and 120 Hz check acceleration, braking and reversal. Pedestrians follow the tangent of a continuous path around both ends of the lane. The browser test compares the visible rig direction with displacement for each pedestrian.

- The [character system](src/film/human.js) shares the [CC0 model and PBR maps](public/models/CasualMan.md) across the player, cyclists and ten pedestrians. The other pedestrians share the player mesh. Clothes and body scale vary. Passers-by farther than 28 metres update their poses at most 12 times per second.
- The mixer blends five skeletal clips. Travel distance advances stride phase. A sample of the skinned shoe vertices controls body height and contact shadows over the road and pavements. This approximation can slide on turns and steps. The jump plays a takeoff and landing arc within the existing collision boundaries.
- Two-bone solves place the rider’s wrists and ankles. The pedestrian rig has a static face and no independent finger joints. Cyclists share a pedal loop computed once at load time.
- The [camera](src/film/camera.js) tracks the shoulder, shortens its distance near walls and eases back out. On touch devices the lightweight mode keeps baked occlusion and contact shadows. Enable sun shadows from the pause panel.

## Cuộn phim cuối

Open `/2000/` or the new link in the port pause menu. The standalone page is [Hoi-An-2000.html](play/Hoi-An-2000.html). The older port is available at `/hoi-an/`. Select the era in its pause menu. The build embeds the Blender facades, local road scans and procedural vehicles. It embeds the animated character and makes no remote asset requests at runtime.

The [street layout](src/film/street.js), [bike and rider](src/film/rider.js) and [driving rules](src/film/drive.js) share coordinates. The camera follows the rider or orbits with mouse motion and touch. The game renders three predefined views to 960 × 600 JPEGs. Only the album persists under `su-viet.film.1`. Reloading returns the bike to the starting point. The old saves are independent.

Run `npm ci`, `npm run build`, `npm test` and `npm run test:film` with Node 22+ and Chrome. The character test starts a local preview and checks the rendered rig, blend weights, foot clearance and camera with Playwright. The mission and touch tests use the standalone HTML. Set `SITE_URL` to the deployed origin to exercise the public desktop route. For local testing run `npm start` and open `http://127.0.0.1:4173/2000/`.

## Visual research

The date stamp is an artistic choice. The town and story are imagined. The sources below informed the design. Their photographs are not included in the game.

- [Travel Weekly, 5 September 2000](https://www.travelweekly.com/Destinations2001-2007/Preserved-riverside-section-reflects-Hoi-An-s-glory-days) describes the fish boats and quieter streets beyond the market.
- [Hans-Peter Grumpe's 1990s photographs, Báo Đà Nẵng](https://en.baodanang.vn/hoi-an-in-1990s-rare-moments-captured-by-german-traveller-3333483.html) show narrow roads, bicycles, cables, ageing walls and small signs.
- [David OMalley, 27 April 2000](https://www.flickr.com/photos/21264033%40N00/6470768229/) shows a striped canopy and carved entrance details.
- The road uses the 1K diffuse and OpenGL normal maps of [Asphalt 02](https://polyhaven.com/a/asphalt_02), distributed under [CC0](https://polyhaven.com/license). For the other surfaces see [the port credits](public/port/README.md).

## 2.6.0

## The waterfront

Three original shophouses from [Blender](art/HoiAn.blend) share five surface types. [The renderer](src/port/shops.js) instances these meshes along both shopping streets and the rear row. Geometry, UV coordinates and vertex colours travel in the embedded GLB. The runtime adds scanned maps, plants, shop signs, lighting and furnishings. The updated intro crosses the street before cutting to the rescue.

The HUD uses a smaller marker and compass and a transparent objective panel to preserve the view. Quest rules, controls and saves are unchanged. The [asset test](tests/site.test.mjs) covers surface names, attributes, wall bounds and offline embedding. The port browser route also checks for WebGL shader compilation failures.

## 2.5.0

## Fire on the river

The opening plays in the live scene. A key press, tap or click hands control to the player immediately. Reduced motion skips the shot. The 45-second rescue window begins after the quiz. Bring the boat within 4.3 metres of Bảy to pull him aboard. Delivering the chest first ends the rescue window. His testimony avoids the 32-coin fee and the pursuit. At the west pier, the player can forgo the reward to bring the fishing families forward.

Version 2.4 saves retain their progress and purchases. Players with an active delivery receive a full rescue window. The game checkpoints the timer every five seconds and on story actions. A later save can replay the chapter through the pause menu, which resets only the port.

The [surface renderer](src/port/materials.js) combines local [CC0 maps](public/port/README.md) with a reflected camera view. Low quality disables dynamic shadows and refreshes the reflection less often. The [river scene](src/port/incident.js) and [townspeople](src/port/people.js) are generated in Three.js. The hero and patrols retain their Blender rigs.

To verify the witness route in PowerShell, run `$env:PORT_ROUTE='rescue'` followed by `node tests/port/browser.mjs`. Run `Remove-Item Env:PORT_ROUTE` to return to the paid route. `node tests/port/touch.mjs` runs Chrome touch emulation against the offline build.

## 2.4.0

## Hội An

- The web root starts [Hội An 2000](play/Hoi-An-2000.html). The seventeenth-century [port](play/Hoi-An.html) lives at `/hoi-an/`. The previous 3D quest lives at `/tu-phuc/` and the court story stays at `/an-oan/`. The old `/?intro=1` shortcut forwards to Thăng Long.
- [Game rules](src/port/game.js) handle navigation, combat, trading, the boat race and the two outcomes. [Town geometry](src/port/town.js) uses instanced meshes and a procedural river. The player and patrols use the existing Blender rigs.
- `su-viet.hoian.1` stores story progress, ending, inventory and cash locally. Resume at the central pier. Patrols, boat position and race time reset on reload. The menu restart clears only this chapter.
- Run `npm ci`, `npm run build`, `npm test` and `npm run test:port` with Node 22 and Chrome. The port browser test drives the paid route. In PowerShell run `$env:PORT_ROUTE='steal'` and `node tests/port/browser.mjs` to test the timed race and stolen ledger. Clear the variable after testing. `SITE_URL` optionally selects a deployed host.
- All three pages run locally through `npm start`. Copy the complete `dist/` hierarchy to static hosting. Use `tools/site-static.mjs` only with a separate Sites checkout.

## Earlier releases

[Trang dự án](README.md) · [Cảnh Blender](art/README.md) · [Quay gameplay](FILMS.md) · [Chơi trên web](https://su-viet-dem-tu-phuc.kh-ng-gian-l-7910.chatgpt.site/)

## Bản 2.3.0

- Camera xoay theo chuyển động chuột trên vùng chơi. Phím **L** bật hoặc tắt khóa con trỏ. Khi cận chiến, máy quay nhích lên qua vai phải để người chơi thấy mũi giáo.
- [Chín câu hỏi](src/3d/history.js) chia theo ba chủ đề. Mỗi lượt chọn một câu cho mỗi ấn. Số `seed` cố định nội dung và vị trí đáp án khi tải lại. Bảng câu hỏi dừng đồng hồ và giao chiến.
- [Luật chiến đấu](src/3d/combat.js) xử lý truy đuổi, tìm đường, phục kích, đỡ, phản đòn và liên kích. [Vũ khí](src/3d/blade.js) gắn vào khớp của mô hình. [Hiệu ứng](src/3d/ambience.js) gồm đèn lồng, hoa đăng, lá rơi và mưa.
- Tệp lưu 2.2 vẫn dùng được. Nếu đã có ấn, người chơi nhận kiếm và bỏ qua phục kích đầu. Nếu cửa đã mở, cả hai trận đều được tính là đã qua. Khi tải lại giữa trận, người chơi giữ các ấn và đấu lại trận đang dở.

## Bản 2.2.0

- [Đoạn mở đầu](FILMS.md) kéo dài 11,2 giây. [Kinh thành](src/3d/capital.js) dùng các mô hình lặp lại cho nhà cửa, cây và mái cong. Sau cảnh bay, trò chơi giải phóng tài nguyên đồ họa của kinh thành.
- Trò chơi tự chiếu một lần mỗi phiên tab khi chưa có tiến độ và thiết bị không bật chế độ giảm chuyển động. Khóa `su-viet.opening.v1` trong `sessionStorage` ghi nhận đã xem hoặc bỏ qua. Truy cập [đường dẫn xem lại](https://su-viet-dem-tu-phuc.kh-ng-gian-l-7910.chatgpt.site/?intro=1) để chủ động xem dù đã có bản lưu.
- Lúc chiếu, thời gian nhiệm vụ và vị trí lính gác được giữ nguyên. Xem lại từ menu trả bạn về chính menu vừa mở. Thử với `npm run test:opening`. Xem [kết quả Chrome](media/3d/opening.json).

## Bản 2.1.0

- Hai trò chơi dùng chung một bộ phụ thuộc npm, một mẫu HTML và một lệnh dựng. Mã nguồn của hai chế độ tách riêng trong [src/3d](src/3d/) và [src/2d](src/2d/).
- Trang gốc mở Đêm Tư Phúc. Từ menu tạm dừng hoặc màn kết, chọn **Chơi bản 2D**. Trên màn hình chính của Án oan năm 1328, nhấn **Đêm Tư Phúc · 3D** để quay lại. Khi trình duyệt không mở được cảnh 3D, trang tải có liên kết sang truyện 2D.
- Chữ Sử Việt và nhạc nền dùng chung một tệp nguồn cho mỗi loại. Hai tệp phát hành ngoại tuyến độc lập, không yêu cầu một tệp nằm cạnh tệp còn lại.

## Từ phiên bản cũ

| Tệp cũ | Vị trí hiện tại |
| --- | --- |
| `su-viet-3d/Su-Viet-3D.html` | [play/Su-Viet-3D.html](play/Su-Viet-3D.html) |
| `su-viet/Su-Viet.html` | [play/Su-Viet.html](play/Su-Viet.html) |
| `su-viet-3d/assets/TuPhuc.blend` | [art/TuPhuc.blend](art/TuPhuc.blend) |
| `su-viet-3d/assets/TuPhuc.glb` | [public/models/TuPhuc.glb](public/models/TuPhuc.glb) |
| `su-viet-3d/tools/forge.py` | [art/forge.py](art/forge.py) |
| `su-viet*/evidence/` | [media/3d](media/3d/) và [media/2d](media/2d/) |

### Dữ liệu người chơi

`localStorage` lưu dữ liệu theo trình duyệt và địa chỉ truy cập. Bản web và tệp trên ổ đĩa có thể có tiến độ khác nhau. Trước khi chuyển chỗ tệp bản 2D, vào **Cài đặt → Tải bản lưu**. Mở lại tệp JSON từ Cài đặt trên trang mới. Bản 3D chỉ có tự lưu tại máy, chưa có chức năng nhập hoặc xuất tiến độ.

| Bản | Khóa lưu | Mốc phục hồi |
| --- | --- | --- |
| 3D | `su-viet.tuphuc.2` | Ấn đã thu thập, bộ câu hỏi, trận đã vượt, số đối thủ đã hạ, trạng thái khóa và chặng đưa thư |
| 2D | `su-viet.1328.v1` | Các bước đã chọn và bộ sưu tập kết cục |

## Kiểm tra và xuất bản

Từ một bản sao mới, cài Node.js 22 và npm 10. Lần đầu cần mạng để tải phụ thuộc. Cài Chrome để kiểm tra bằng trình duyệt. Không cần Blender nếu chỉ dựng HTML từ mô hình có sẵn.

| Lệnh | Kết quả |
| --- | --- |
| `npm ci` | Cài các gói đã khóa trong [package-lock.json](package-lock.json). |
| `npm run build` | Build all three standalone files and their web pages. |
| `npm test` | Kiểm tra cốt truyện, dữ liệu lưu, mô hình, va chạm, lính gác, lối ra, trang tĩnh và phạm vi phục vụ của máy chủ. Chạy sau build. |
| `npm start` | Mở máy chủ tại `http://127.0.0.1:4173/`. Dừng bằng Ctrl+C. Chạy lại sau mỗi lần dựng. |
| `npm run test:site` | Khởi chạy máy chủ tạm, kiểm tra chuyển chế độ, giao diện di động và truyện khi không có WebGL. |
| `npm run test:browser` | Mở hai tệp ngoại tuyến trong Chrome, chạy thử cảm ứng và ghi lại kết quả trong `media/`. |
| `npm run check` | Dựng lại, chạy tất cả các kiểm tra trên, tự đóng trình duyệt. |
| `npm run film` | Dựng lại [video](media/Gameplay.mp4) bằng Chrome và FFmpeg. |
| `npm run film:opening` | Ghi lại [mở đầu](media/Thang-Long.mp4) và bước đi đầu tiên. |

Để thử trên Edge trong một phiên PowerShell riêng, chạy từ gốc repo sau khi dựng xong.

```powershell
$env:CHANNEL = 'msedge'
$env:CAPTURE = '0'
node tests/2d/browser.mjs
node tests/3d/browser.mjs
```

[Chrome 3D](media/3d/chrome.json) và [Edge 3D](media/3d/edge.json) ghi 18 mốc từ đầu cầu đến cổng Nam, gồm câu hỏi, phục kích và trận đội trưởng. [Chrome 2D](media/2d/check.json) và [Edge 2D](media/2d/edge.json) ghi bảy đường chơi. [Bài thử chạm](media/3d/touch.json) dùng mô phỏng Chrome. So sánh `sha256` của từng báo cáo với `Get-FileHash play/*.html` trước khi sử dụng làm bằng chứng.

### Đưa lên web

[tools/build.mjs](tools/build.mjs) điền tiêu đề, CSS, tài nguyên và mã JavaScript vào [index.html](index.html). Ba trang web có thêm thẻ khai báo đường dẫn sang chế độ còn lại. Chỉ phục vụ **nội dung của `dist/`** từ gốc tên miền. Phải giữ cấu trúc thư mục để `/an-oan/` mở đúng trang con.

```text
dist/
├── index.html
├── tu-phuc/
│   └── index.html
└── an-oan/
    └── index.html
```

Bản đang chạy dùng ChatGPT Sites. [tools/site-static.mjs](tools/site-static.mjs) nhận đường dẫn đến một thư mục Sites riêng đã có cấu hình `.openai/hosting.json` với `static.directory` là `dist`. Script chép ba trang và so sánh từng byte. Thao tác lưu phiên bản, xuất bản và quản lý quyền truy cập thực hiện trong Sites. Đẩy GitHub không tự cập nhật bản đang chơi.

Để thử bản công khai, mở PowerShell từ gốc repo đã cài phụ thuộc.

```powershell
$env:SITE_URL = 'https://su-viet-dem-tu-phuc.kh-ng-gian-l-7910.chatgpt.site/'
npm run test:site
```

Nếu phát hành gặp lỗi, dùng phiên bản gần nhất đã chạy tốt trong Sites hoặc dựng lại từ commit tương ứng ở một thư mục mới. Chạy lại bài thử với địa chỉ thực sau khi xuất bản.

## Nguồn tài nguyên

- [Mô hình Blender](art/) và [mã chuyển động](src/3d/actors.js) của Sử Việt. Xem [thiết kế tranh](art/art-direction.json) và [ghi chú sử liệu](docs/2D.md#sử-liệu-và-sáng-tác).
- [Logo](brand/logo.webp) và [tranh](public/images/) tạo bằng ImageGen. [Nhạc nền](public/audio/trieu.mp3) tạo bằng Sound. Video gameplay không có đường tiếng.
- [Three.js](THREE-LICENSE.txt) và [Phosphor Icons](docs/licenses/PHOSPHOR.txt) dùng giấy phép MIT. [Lora](docs/licenses/LORA.txt) và [Be Vietnam Pro](docs/licenses/BE-VIETNAM-PRO.txt) dùng SIL Open Font License 1.1. Giấy phép này áp dụng cho từng thư viện tương ứng.
