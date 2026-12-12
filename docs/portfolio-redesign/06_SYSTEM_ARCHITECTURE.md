# Kiến trúc Visual System và Swarm Engine đề xuất

## Đường đi Live

`main.jsx → Portfolio → Navigation + sections` vẫn là ứng dụng React/Vite. i18next cung cấp nội dung và SEO tĩnh từ index giữ contract đường dẫn hiện hữu. CSS tokens phân layer base, text, accent, grid, gutters, spacing và focus. Các section giữ ID và hành vi hiện tại. Hero/card có DOM thật, ảnh có size/aspect trước khi tải. Studio đổi qua trạng thái riêng, tải sau lựa chọn hoặc lúc tới vùng, và fallback nhẹ. Cách phục vụ nội dung khi tắt toàn bộ JS cần chọn ở P02/P03 bằng HTML tĩnh cơ bản hoặc prerender trong cùng Vite, đối chiếu SEO và i18n. HTML trống hiện tại là kết quả baseline.

## Đường đi Tour

1. Người xem chọn Tour từ Live. Controller tạo session và đo một số layer được đánh dấu. Đo rect theo document hoặc viewport, với sticky dùng adapter riêng. Batch đọc sau font và decode ảnh quan trọng, có thời hạn thoát. Chỉ đặt trạng thái reveal khi dữ liệu hợp lệ.
2. Blueprint gồm `id, sectionId, kind, element, rect, coordinateSpace, dependsOn, estimatedWork`. Một node giữ nội dung thật. Khung và guide là lớp minh họa. Con có thể hiện độc lập trong khung, ancestor được phân thành wrapper hình thức khi cần. Validate ID trùng, rect rỗng và cycle trước khi ẩn.
3. Scheduler giữ ready queue. Ưu tiên task thấy được, nhóm anchor hiện tại và deadline, sau đó khoảng cách tới task. Từng task có một owner. Agent chuyển từ travel qua build khi đủ gần, rồi settle và báo complete duy nhất một lần. Có parser status cho skipped và abort độc lập.
4. Clock RAF dùng timestamp, clamp elapsed sau tab ẩn, substep nhỏ khi speed cao, time scale apply cho agent, task và scroll cùng lúc. Spring dạng a=k·(target−position)−c·velocity, giới hạn tốc độ và ngưỡng đến. Điểm cuối task và progress reveal cùng tỉ lệ. Trail ring buffer 5–12 điểm dùng thời gian thực để tránh quá dày ở máy nhanh, alpha giảm theo tuổi. Tinh chỉnh biên độ và mật độ bằng PoC.
5. Canvas 2D fixed, DPR giới hạn, chỉ vẽ cursor, trail, guide, crosshair, viền và tay nắm. Mỗi tick lấy scroll offset một lần. DOM update bằng class/CSS progress của task đang chạy và kế hoạch restore. Image clip trong frame, text dùng clip theo line/grapheme, icon/line có track riêng. Giữ nội dung thật cho trình đọc và focus. Chặn trạng thái focus vào lớp đang che bằng handoff sớm khi có thao tác với trang.
6. Auto-scroll đi theo tiến độ các lớp chính. Ngưỡng đề xuất 85% section hiện tại cùng primary layers hoàn tất. Có nhịp giữ vùng mới đủ đọc, wheel/touch/phím điều hướng ưu tiên người dùng. Return đi qua anchors theo chiều ngược, mọi layer giữ hiện. Flock ngắn dùng tách khoảng cách, hướng di chuyển trung bình và hướng về tâm nhóm hoặc mục tiêu giới hạn. Với 18 agent có thể đo O(N²); dùng grid nếu tăng số agent đáng kể.
7. Handoff dọn style, Canvas, listeners, ResizeObserver, timeout, WAAPI callbacks và RAF. Lưu giá trị inline gốc để restore chính xác. Callback cũ bị vô hiệu qua session id. Hook cleanup chạy an toàn khi React StrictMode tái gắn. Skip/Esc/Go Live cùng đi một đường kết thúc để kiểm thử.

| Phase | Điều kiện vào / ra |
| --- | --- |
| Live | Mặc định. Tour chủ động bật, mobile và reduced motion mặc định Live, chế độ dev/demo cấu hình riêng. |
| Preparing/Intro | Dữ liệu đo được hoặc fail-open. Điều khiển Skip xuất hiện từ lúc chuẩn bị. Intro ngắn dẫn agent tới task đầu. |
| Building | Đếm done/total theo graph. Diagnostic ghi skipped riêng. HUD throttle 4–10 Hz. |
| Returning/Flocking | Tất cả layer đọc được. Auto-scroll ngược rồi flock ngắn nếu cấu hình bật. |
| Paused | Lưu phase trước. Pause explicit giữ nguyên elapsed. Resume chỉ bước từ trạng thái đã lưu. |
| Error/Skip/Destroy | Hủy session và khôi phục Live theo một cleanup idempotent. |

## Tách module sau phê duyệt

`src/effects/swarm/`: lifecycle, scan/validate, scheduler/agent, action reveal, overlay, tour scroll và config. React chỉ tiêu thụ snapshot/HUD theo throttle. Chia đúng mức theo PoC, không cần tạo mọi tệp ngay. Tận dụng `JourneyContext` để phân quyền scroll, `Reveal` để tắt motion Live trong Tour và CSS layout làm nguồn hình học. Nếu resize, đổi ngôn ngữ, lọc dự án hoặc mở dialog trong Tour, ưu tiên Live rồi đo lại khi Replay. Modal và HUD có quy tắc focus riêng. Dùng marker trong section để tránh quét form, thông tin nhập hoặc toàn bộ document. Dữ liệu đo và trace để cục bộ.

API controller dự kiến `prepare, start, pause, resume, setSpeed, setTour, skip, goLive, replay, destroy, subscribe`. Chốt tên công khai ở P04 sau khi đo cả đường đi bình thường, lỗi ảnh/font, gián đoạn và nhiều lần Replay.

