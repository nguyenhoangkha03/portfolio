# Nghiên cứu mã nguồn Swarm

Ngày rà 12/12/2026. Đã mở trang GitHub của năm repo và đọc snapshot Git theo SHA dưới đây. Đánh giá hiệu năng là theo cấu trúc mã. Chưa chạy benchmark so sánh các repo trong cùng viewport và chưa cài extension.

| Repository tại commit đã đọc | Dấu hiệu trong mã | Quyền và khả năng tích hợp |
| --- | --- | --- |
| [califa/swarm-site · 486d72a](https://github.com/califa/swarm-site/tree/486d72a278d70fc803f30fd56e760535736a6e85) | Index và bundle minified. Có RAF, Canvas, scrollTo và dấu hiệu nhóm flock. Bản public trông là đầu ra deploy, thiếu cấu trúc nguồn dễ bảo trì cho React hiện tại. | Không thấy LICENSE cấp repo tại snapshot. Banner giấy phép thành phần trong bundle không cấp quyền mặc định cho toàn bộ motion engine. Dùng để hiểu hiệu ứng. |
| [DhvanilPatel/swarm-cursors · eef4b5e](https://github.com/DhvanilPatel/swarm-cursors/tree/eef4b5e38dcfe30064d5272d8ce5ee738d855f80) | `captureModel` đi DOM lấy text, pseudo, media và rect. Có Canvas, stylized cursor, flock, chế độ tour, AudioContext. Background dùng `chrome.scripting.executeScript`. Renderer xử lý trang tùy ý nên có chi phí đọc style và xử lý clone. | Không thấy LICENSE cấp repo. README ghi rõ một phần lớn engine thích nghi trực tiếp từ Califa. Cơ chế extension và dạng hành vi gần mẫu, nguồn video vẫn chưa xác định. |
| [JoelBastoneLopez/swarm-rebuild · 8b63031](https://github.com/JoelBastoneLopez/swarm-rebuild/tree/8b630315fd2500dab293c5775933746d6aba7731) | Extension MV3 có activeTab/scripting, background inject, `swarm.js` dùng lại cấu trúc captureModel, clone style, Canvas, flock, đồ họa hướng 3D/WebGL. Cấu hình FLOCK_AGENTS 36 là của snapshot. | Tệp LICENSE MIT ghi Dhvanil Patel và Joel Bastone Lopez. Nhiều ký hiệu và dòng tương đồng nhánh Dhvanil. Giấy phép cấp repo là bằng chứng cho phần tác giả có quyền cấp. Nguồn quyền từng đoạn upstream chưa xác minh. |
| [gost1930/cursor-swarm-build · de9e599](https://github.com/gost1930/cursor-swarm-build/tree/de9e5999cd9be9d25ed5a751b4885fdeb5ad5204) | TS module không runtime dependency. `collectLayers` phân DOM, `buildPlan` ấn lịch, `startPlayer` chạy RAF, Canvas và WAAPI. Có smoothDamp cho cuộn và Shadow HUD. Có đường cong cursors, tay nắm, caret, Tour, Skip/Esc, reduced-motion, replay gate. | MIT có tệp LICENSE và package metadata. Ứng viên tốt nhất nếu thử thư viện. Tốc độ 1/2/4, thiếu Pause/Resume trong public player đã đọc. Khôi phục bằng removeProperty visibility, cần kiểm nguồn đã có inline visibility. Plan là timeline tính trước, cần thêm ownership/dependency, sẵn sàng theo section và kiểm scroll/sticky. |
| [TejasLamba2006/swarm-page-builder · b77ac3c](https://github.com/TejasLamba2006/swarm-page-builder/tree/b77ac3c181f6cd2fbfffc8b00bebc9b3768037a8) | Gói skill và standalone script khoảng 152 KB source. Engine walk DOM, dựng blueprint, Shadow DOM opaque, timeline generators và Web Audio. Template Next App Router có route phụ cho model. | Có LICENSE MIT ở root. Cùng họ hàm, cùng nhiều vị trí của `captureModel`, `fixSvgRefs`, `emitForm`, `FLOCK_AGENTS` với các bản extension. Cần làm rõ nguồn quyền khi tái dùng code. Cơ chế snapshot và Next route làm tăng phạm vi so với Vite SPA. |

## So sánh phương án

| Phương án | Lợi thế | Chi phí trong portfolio này |
| --- | --- | --- |
| Tích hợp nguyên extension/engine chung | Demo sẵn cách dựng nhiều kiểu phần tử và choreography phong phú. | Snapshot toàn trang, xử lý iframe/media/clone, quyền extension ở một số gói, khôi phục focus/scroll và nguồn quyền phái sinh. |
| Bọc thư viện nhỏ có MIT | Tiết kiệm công Canvas/travel và là đối chứng tốt cho PoC. | Cần adapter thật cho clock, dynamic DOM, tốc độ 0,5/1/2/3, pause, complete có đếm thật và fail-open có kết quả định lượng. |
| Engine độc lập cho DOM đã biết | Một nguồn nội dung và một đồng hồ. Chỉ đo layer đánh dấu. Chủ động ownership, scroll, phá vòng lặp và bàn giao. | Tự thiết kế các hành động và tinh chỉnh theo video. P04 phải chứng minh tốc độ, timing và khung reveal giữa quá trình trước khi tăng số agent. |

**Quyết định đề xuất** là engine độc lập bằng JS hiện có, Canvas 2D chỉ vẽ phần trang trí điều khiển và DOM/CSS giữ lớp nội dung thật. Giữ gost1930 làm đối chứng kỹ thuật trong audit. Nếu dùng một phần mã có giấy phép ở giai đoạn sau, chốt commit, nguồn quyền, diff, copyright notice và điều kiện sử dụng trước khi nhập. Không dùng API AI hoặc thêm framework để lập lịch.

Chi phí dự kiến cho một frame gồm khoảng N agent, N×trail points, overlay viewport giới hạn DPR, cập nhật DOM vài layer đang dựng. Flock toàn cục có thể O(N²) khi N nhỏ. Dùng batch đo hình học theo thay đổi layout và tọa độ quy đổi trong frame. Headless audit chỉ kiểm trang hiện hữu. Chất lượng quỹ đạo, nhịp CPU và tốc độ cần đo trong P04/P08.

