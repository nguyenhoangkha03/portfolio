# Kế hoạch triển khai theo giai đoạn

Mỗi mốc bắt đầu sau khi đầu vào đã rõ và kết thúc bằng bằng chứng có thể review. P01 bàn giao hồ sơ này. P02 chờ Owner duyệt phương án hình ảnh và vị trí Studio.

| Mốc | Khu vực code dự kiến | Bàn giao và điều kiện sang mốc sau |
| --- | --- | --- |
| P01 · Research & Audit | `docs/portfolio-redesign/` | Audit, video/contact sheets, snapshot repo ngoài, ảnh before và phép thử. Owner duyệt phương án. |
| P02 · Visual system + Hero | `src/index.css`, `src/fonts.css`, Hero, Navigation, Portfolio | Dựng hệ chữ/màu/lưới, hai theme, VI/EN, chân dung alpha có quyền hoặc bố cục chữ dẫn trong thời gian chờ ảnh. Hero 1440/390/320 và zoom; V01/V03/V04. Chốt cơ chế Live hiện trước Studio. |
| P03 · Nội dung Live | Projects, About, Experience, Contact, StudioTour; i18n khi cần copy mới | Work 3/2/1 cột, đi đúng anchor, filter đúng, dialog/CV/contact, case thật, Studio tùy chọn. Đảm bảo mức nội dung HTML khi JS tắt theo F02 và quy trình deploy hiện có. V02–V04/F01/F02/A01–A02. |
| P04 · PoC Hero | `src/effects/swarm`, wrapper nhỏ và marker Hero | 3–6 agent, scan, DAG, khung, text, ảnh và một clock. Có Skip/Esc và fail-open. Capture giữa action và lúc Live, đồ thị số task hoàn thành. M01/M02/F02. Quay thử cùng layout với engine off để so handoff. |
| P05 · Full Tour | Schedule theo section, actions, overlay, Tour/return/flock | Nhịp scroll bám readiness; có bản quay đầy đủ ở 1× cùng trace. Count thực từ blueprint. M01–M05. Khởi điểm desktop ~18 agent, điều chỉnh khi đo. |
| P06 · Controls và resilience | HUD, lifecycle, scroll controller, preferences, failure triggers | Pause/Resume, tốc độ, Skip, Replay, Go Live, hidden tab, mobile/reduced motion, ảnh/font lỗi. M06–M12/A01–A02. |
| P07 · Hình ảnh và polish | `public/`, crop, tokens và layout | Chốt asset thật, giấy phép font và kích cỡ, xem đủ các nhịp motion. So hệ chữ và chiều sâu với video rồi chỉnh. V01–V05. |
| P08 · QA và performance | Script kiểm thử, capture trước/sau, trace, báo cáo | Test matrix có PASS/FAIL/NOT RUN/N/A, sửa P0 rồi retest. P01–P04 cùng các gate liên quan. |
| P09 · Handoff | README, cấu hình, build | Cung cấp thao tác Live/Tour/demo, asset paths và rollback. Xác nhận build/deploy preview theo D01/D02. Owner duyệt phát hành riêng. |

## Rủi ro cần xử lý tại mốc tương ứng

| Rủi ro | Hậu quả và cách xác nhận |
| --- | --- |
| Ảnh người hiện tại vuông, có nền | Mask tóc/vai dễ hỏng. P02 thử crop thật và flow chữ dẫn, P07 duyệt ảnh alpha bằng cạnh sáng/tối ở 100%. |
| Tải WebGL chặn lần đọc đầu | P02/P03 chuyển Studio sang cơ chế riêng và đo lượng request trước khi người dùng vào Studio. So màn hình fallback, LCP trong lab và input sớm. |
| Hai hệ auto-scroll tranh quyền | Tour sở hữu chỉ một luồng cuộn trong phiên, camera/Reveal Live nhường khi cần. P05/P06 đo scroll tick và mô phỏng wheel, touch, space, PageDown, nav. |
| Async ảnh/font, resize, đổi ngôn ngữ, filter | Dễ lộ sai rect và ẩn content. P04 chỉ apply khi blueprint valid. P06 chạy timeout, observer, abort và Replay với cùng dữ liệu. |
| Focus và dialog trùng HUD | Định tuyến Esc vào đúng lớp đang hoạt động. Browser test tập trung focus restore, tránh aria-hidden ancestor còn focus. |
| Chồng motion, hiệu năng GPU yếu | Bounded Canvas, render theo nhu cầu, desktop bật chủ động, mobile/reduced mặc định Live. So p95 từng pha và chế độ eco. |
| Giấy phép code phái sinh | Giữ engine độc lập. Nếu nhập code, chốt nguồn/commit/notice trước khi merge. |
| Mốc kit dễ bị coi là timer | Gate theo readiness, duration là chỉ tiêu so sánh. Xem đầu/giữa/cuối mỗi pha và nhật ký của layer thực. |
| Dữ liệu/đường dẫn deploy | So inventory VI/EN, link CV, i18n, EmailJS, SEO và root paths trước P09. Bản cũ có cảnh báo build và giới hạn SSR cần ghi nhận. |

[Chi tiết kiến trúc](06_SYSTEM_ARCHITECTURE.md) · [Ma trận nghiệm thu](09_ACCEPTANCE_CRITERIA.md)

