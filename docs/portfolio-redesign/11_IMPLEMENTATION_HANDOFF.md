# Bàn giao triển khai portfolio

Xem [tiến độ đã cập nhật và kết quả kiểm thử](10_PROJECT_PROGRESS.md). Nội dung bên dưới lưu trạng thái khi chuyển working tree sang chat triển khai tiếp.

Ngày 12/12/2026. Chủ dự án đã duyệt triển khai sau Research & Audit. Tiếp tục trực tiếp trên working tree tại `D:\xampp\htdocs\project\portfolio` (nhánh `main`, baseline `85ee68d`). Giữ các thay đổi chưa commit và dữ liệu tham chiếu đang có. Phạm vi chỉ gồm portfolio.

## Đã triển khai

- Giao diện editorial Live mặc định, Hero dùng chân dung hiện có. Gallery responsive có đủ 9 dự án và 3 showcase, giữ nội dung Việt/Anh, form EmailJS, CV, dự án và kinh nghiệm gốc. Studio 3D tải theo yêu cầu.
- Swarm là tour tự chọn dùng Canvas 2D và các lớp DOM thật, với agent, khung dựng, vệt con trỏ, cuộn theo nhóm, HUD, Pause/Resume, Speed, Go Live và Replay. Reduced motion, `?swarm=off` và fallback HTML đã có mã.
- `npm.cmd run lint` và `npm.cmd run build -- --outDir <thư mục tạm>` đã chạy thành công. Build cảnh báo Browserslist và chunk Three.js tải trễ.
- Kiểm thử Chrome 158 đã đi qua sáu viewport, lọc 9/5/1/3, dialog/Esc, validation form, CV, Việt/Anh và theme. Kịch bản cũng đã đi qua một tour 3×, Pause/Resume, cuộn và các bước build/gather/return/flock, đạt đủ số lớp rồi khôi phục DOM.
- Ảnh after có trong `evidence/`. Ảnh `after-swarm-work.jpg` chụp trong lúc cuộn, cần chụp lại khi HUD đứng yên để đối chiếu.

## Cần xử lý tiếp

1. Kịch bản `evidence/verify-implementation.py` dừng tại line 74 vì lượt Replay không gắn `data-swarm-active`. Điều tra vòng đời trong `src/effects/swarm/useSwarmTour.jsx`, đặc biệt cleanup của effect từ ticket cũ có thể xóa `armed.current` của ticket mới. Xác nhận rồi sửa và chạy lại. Chưa tạo được `implementation-browser.json`.
2. Kiểm tra Replay nhiều lần, resize, reduced motion, `?swarm=off`, JS-off, mobile menu, focus, Auto-scroll off, Studio 3D và fallback. Chạy lại lint, build và `git diff --check`; lượt trước diff báo dòng trắng cuối `src/Portfolio.jsx` và `src/components/sections/Hero.jsx`.
3. Ghi tour 1× và đối chiếu với hình/video tham chiếu. Đo thời điểm các pha, FPS và frame-time nếu có thể. Kiểm tra trực quan desktop/mobile, ảnh chân dung, gallery, text/image reveal và HUD. Ghi rõ những phần chưa đo trên thiết bị thật. Không gửi email thật trong QA.
4. Cập nhật `10_PROJECT_PROGRESS.md` và README theo kết quả xác minh. Chưa deploy, commit hay push. Giữ `references/` ngoài bundle. Không đổi framework, dữ liệu nguồn và danh tính, không dùng asset của trang tham chiếu.

Xem hồ sơ nghiên cứu `00_RESEARCH_REPORT.md` đến `10_PROJECT_PROGRESS.md`. Chạy local với `npm.cmd run dev -- --host 127.0.0.1 --port 5188 --strictPort`. Portfolio đã được bàn giao từ chat khác, nên bắt đầu tại phần cần xử lý tiếp.
