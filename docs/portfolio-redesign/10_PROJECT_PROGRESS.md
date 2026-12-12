# Tiến độ portfolio redesign

**12/12/2026 · Triển khai và kiểm thử cục bộ sau khi chủ dự án duyệt Research & Audit.**

| Mốc | Kết quả |
| --- | --- |
| P01 · Research & Audit | Đọc hai bộ tài liệu, kiểm ZIP, xem contact sheet toàn video và 60 frame gốc liên tiếp tại ba pha. Kiểm snapshot và giấy phép của năm repo, audit source và ghi baseline trình duyệt. [Nghiên cứu](00_RESEARCH_REPORT.md) · [Phân tích chuyển động](03_REFERENCE_MOTION_ANALYSIS.md) · [Baseline](evidence/baseline-browser.json) |
| P02–P03 · Visual và Live | Bố cục editorial Việt/Anh, chân dung từ tài nguyên hiện có, 9 dự án và 3 showcase, kỹ năng, kinh nghiệm, CV, form, chế độ sáng/tối. Nội dung Live hiển thị sau khi tour kết thúc hoặc khi người xem chọn xem trang ngay. Studio 3D tải từ nút ở cuối trang. |
| P04–P06 · Swarm | Các lớp DOM được đo và dựng theo nhóm, giữ Hero hoàn chỉnh một nhịp trước khi cuộn sang Gallery. Canvas 2D hiển thị 12 con trỏ desktop hoặc 5 con trỏ mobile, với nhiệm vụ, đường căn, tay nắm và vệt. Có tự cuộn, pause/resume, 0,5–3×, Esc, Go Live và Replay. |
| P07–P08 · Polishing và QA | Sửa việc lượt cũ làm mất phiên Replay mới, hủy bước chờ ảnh khi thoát, trả focus, xử lý URL mở thẳng tới section. Đồng hồ tour theo thời gian khung hình để giảm kéo dài trên máy chậm. Canvas có thể hạ độ phân giải và giảm số nét vệt trên khung hình khi tải cao. |
| P09 · Phát hành | Bản production chạy cục bộ. Working tree giữ trên `main`, chưa commit, push hoặc triển khai công khai. |

## Chế độ khi mở trang chủ

Swarm tự bắt đầu khi mở trang chủ. Người xem cuộn để dựng vùng đang xem và có thể bật **Tự cuộn** trong thanh điều khiển. Các hình ảnh, video và số đo bên dưới được ghi với tour tự cuộn. URL trỏ tới một phần cụ thể, chế độ giảm chuyển động và `?swarm=off` mở nội dung trực tiếp.

## Đối chiếu hình ảnh và chuyển động

- **Hero.** Chữ lớn màu cam nằm sau chân dung, phần giới thiệu và CTA ở cột trái, chuyên môn ở cột phải. Dùng ảnh nghiêng của Kha với mép trên được làm mềm, bố cục mobile xếp dọc. Reference dùng chân dung chính diện, ánh viền mạnh hơn và chữ rộng hơn. [Reference Hero](evidence/reference-hero.jpg) · [Live 1440](evidence/after-live-1440.jpg) · [Live 1920](evidence/after-live-1920.jpg) · [Live mobile](evidence/after-live-390.jpg) · [Live sáng](evidence/after-live-light.jpg)
- **Gallery.** Hàng ảnh xuất hiện sau phần mở đầu tương tự mốc Work trong reference. Bản này dùng screenshot dự án thực tế, với bố cục 3/2/1 cột. Đường căn và tay nắm được vẽ theo hộp DOM. Khung ảnh mở trước rồi ảnh thật thay phần tạm, còn chữ lộ dần theo chiều ngang. Ảnh Work của Swarm chụp khi tour đã tạm dừng và vị trí cuộn giữ nguyên. [Reference Work](evidence/reference-sequence.jpg) · [Work desktop](evidence/after-live-work-1440.jpg) · [Work mobile](evidence/after-live-work-390.jpg) · [Swarm Hero](evidence/after-swarm-hero.jpg) · [Swarm Work](evidence/after-swarm-work.jpg) · [Swarm mobile](evidence/after-swarm-mobile.jpg)
- **Kết tour.** Sau khi dựng đủ lớp, con trỏ tụ lại, cuộn ngược trong khi nội dung vẫn hiện, rồi flock ngắn trên Hero. Portfolio có mục Studio ở cuối nên điểm tụ nằm dưới phần liên hệ. [Reference chuyển pha](evidence/reference-handoff.jpg) · [Tour 1×](evidence/implementation-tour-1x.mp4)

## Xác minh chức năng

Kịch bản browser dùng Chrome 158 với SwiftShader cho Studio. Form được chặn tại trình duyệt và mô phỏng phản hồi EmailJS. Không gửi email thật.

| Phạm vi | Đã kiểm tra |
| --- | --- |
| Live | Sáu viewport 1920, 1440, 1280, 768, 390 và 320 px. Bộ lọc 9/5/1/3, mở và thoát dialog, validation form và phản hồi mô phỏng 200/503, CV, Việt/Anh, giao diện sáng/tối. |
| Điều hướng | Menu mobile cảm ứng, vòng focus, Esc, deeplink Dự án/Liên hệ/Studio và reload. Kiểm bố cục ở 720 CSS px, DPR 2 bằng CDP. |
| Swarm | Tour 3× đạt 80/80 lớp, gồm đủ 13 lớp Hero trước khi rời đầu trang. Pause giữ tiến độ, resume, giữ scroll khi tắt tự cuộn. Replay năm lượt qua Go Live/Esc, trả focus; resize và bật giảm chuyển động trong tour khôi phục DOM. |
| Đường lỗi | Replay sau khi bỏ qua trong lúc chờ ảnh; Canvas 2D không khởi tạo; reduced motion; `?swarm=off`; HTML có CV và email khi tắt JS. Studio tải theo yêu cầu, mở/đóng và có fallback khi không tải được chunk. |
| Build | Lint, production build và `git diff --check` đạt. Build báo Browserslist cũ và kích thước chunk Three.js tải theo yêu cầu. Thư mục `references/`, ảnh QA và video QA nằm ngoài bản dựng. |

[Ma trận trình duyệt và trace DOM](evidence/implementation-browser.json) · [Tiêu chí nghiệm thu](09_ACCEPTANCE_CRITERIA.md)

## Đo tour

Chrome 158 headless trên AMD Ryzen 5 5500U. Vị trí cuộn cuối là 0 px và mỗi lượt đạt 80/80 lớp. Thời lượng bắt đầu khi engine hoạt động. Clip 1440×900, 25 fps dài 40,52 giây, gồm cả lúc mở tour và trở về Live.

| Profile | Tốc độ | Pha dựng | Pha quay về | Tổng | FPS trung bình | p95 khoảng cách khung | Long task >50 ms |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Desktop 1440×900 | 1× | 27,70 s | 7,53 s | 38,77 s | 57,9 | 17,1 ms | 0 |
| Desktop 1440×900 | 2× | 13,80 s | 3,77 s | 19,37 s | 59,8 | 17,0 ms | 0 |
| Mobile mô phỏng 390×844 | 1× | 48,28 s | 8,52 s | 60,33 s | 59,5 | 17,0 ms | 0 |

Ở desktop 1×, con trỏ bắt đầu dựng ảnh Hero khoảng 0,99 s, ảnh Gallery khoảng 5,35 s, kết thúc dựng ở 28,37 s và bắt đầu quay về ở 29,62 s. Reference bắt đầu dựng vùng ảnh Work khoảng 5,4 s, bắt đầu quay về khoảng 32,8 s và tới Hero khoảng 40,5 s. Bản này dành 7,53 s để quay về, với thời điểm kết thúc sớm hơn do nhịp dựng và các nhóm nội dung riêng của portfolio. [Bảng đo và mốc từng section](evidence/implementation-tour-metrics.json)

## Giới hạn kiểm thử

Kết quả FPS là số callback rAF trên Chrome headless, ghi riêng với lượt quay video. Mobile được mô phỏng, chưa chạy trên điện thoại thật. Chưa đo LCP, CLS hoặc INP thực địa, chưa audit contrast bằng công cụ chuyên dụng và chưa kiểm hosting công khai hay dịch vụ mail thật.
