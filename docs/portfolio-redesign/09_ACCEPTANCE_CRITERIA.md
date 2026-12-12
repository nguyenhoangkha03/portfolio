# Tiêu chí nghiệm thu

Mã dùng theo mục 06 trong kit. P01 chỉ ghi baseline. Từng mốc ghi tên môi trường, phiên bản browser, viewport/DPR, chế độ motion, bằng chứng và hạn chế. Điểm cảm quan tách khỏi xác minh kỹ thuật.

| ID | Mốc | Cách nghiệm thu | Trạng thái tại P01 |
| --- | --- | --- | --- |
| V01 | P02/P07 | So Hero 1440×900 và 1920×1080 với mốc 2,3s và 40,5s về hierarchy, chữ sau portrait, ánh sáng, CTA. Review bằng ảnh ở 100%. | Chờ thiết kế |
| V02 | P03/P07 | Full page có nhịp rõ, module khác nhau, gallery 3/2/1, khoảng trắng và contrast. Chấm 1–5 từng vùng từ ảnh và video. | Đã có ảnh before |
| V03 | P02/P03 | 1920/1440/1280/768/390/320 và zoom 200%, mở menu và kiểm text dài Việt–Anh không xô ra ngoài. | 4 viewport baseline đạt width; zoom & phần còn lại chưa chạy |
| V04 | P02–P08 | So dữ liệu hai locale, 9 dự án, CV, thành tựu, link và thông tin liên hệ với source. Duyệt thay đổi nội dung riêng. | Đã kiểm kê |
| V05 | P07 | Quan sát ở crop thật, chữ Việt đủ dấu, mặt người tự nhiên, không viền alpha, ảnh đúng dự án. | Chờ asset |
| F01 | P03/P08 | Anchor, bộ lọc 9/5/1/3, dialog/Esc, CV, Contact, theme, i18n, Studio và menu mobile. Mock form thành công/thất bại, gửi thật khi được phép. | Một phần đạt, chưa gửi thật |
| F02 | P03/P04/P06 | Tắt Swarm vẫn dùng hết tính năng. Lỗi đủ loại khôi phục DOM, focus, cuộn. Khi tắt JS, nội dung HTML tối thiểu có thể đọc và liên hệ trực tiếp theo quyết định P03. | WebGL fallback đạt. Full JS-off thiếu nội dung. Swarm chưa có. |
| M01–M02 | P04/P05 | Trace agent nhận đúng ID, đến rect rồi mới reveal. Kiểm DAG, count monotonic, commit một lần, 0 layer Live, cuối 100% hoặc báo lý do skip. | Chưa triển khai |
| M03–M04 | P05 | Scroll xuống theo readiness, quay lại với nội dung giữ hiện. Pointer/touch/phím trigger hủy auto-scroll. | Chưa triển khai |
| M05 | P04/P05/P07 | So trail, guide, tay nắm và text/image reveal tại các cửa sổ 30 fps. Có nhịp tăng giảm tốc, mỗi vai trò rõ. Điểm cảm quan mục tiêu ≥4/5. | Đã xác định mốc reference |
| M06 | P06 | Speed 0,5/1/2/3 chi phối task và scroll. Đo 1× so 2× cùng seed. Pause giữ trạng thái, resume không nhảy. | Chưa triển khai |
| M07–M08 | P06 | Skip/Esc ở từng phase đạt mục tiêu <250ms. Replay ×5, một overlay/clock, count reset, không tăng listener/canvas/timer. | Chưa triển khai |
| M09–M12 | P06 | Resize, xoay màn, theme/locale/filter, tab ẩn, giảm chuyển động, lỗi ảnh/font/cycle/timeout. Kiểm chính xác restore inline style, scroll và focus. | Có baseline reduced/WebGL; Swarm chưa có |
| A01–A02 | P03/P06 | Thứ tự đọc, focus, tab, Esc, menu/form/dialog, aria-live throttle, alt/H1, contrast AA, touch target ~44px. Test thủ công và tự động. | Menu/dialog bàn phím một phần đạt |
| P01–P03 | P08 | Mục tiêu desktop 60 FPS, p95 ≤24ms ở máy ghi rõ; mobile ≥30 FPS khi bật hoặc tự hạ mức. Điều tra long task >50ms. Đo LCP/CLS/INP với điều kiện đo thích hợp. | Chưa có trace người dùng thật |
| P04 | P08 | Console, HTTP, asset lỗi và không ghi dữ liệu input. | Chrome local 4 viewport không ghi lỗi trong lượt chính |
| D01 | P01/P09 | Lockfile, lint, build và phép thử đã định. | Lint/build baseline đạt, có cảnh báo chunk và Browserslist |
| D02 | P09 | Preview deploy, canonical/hreflang, asset base path, reload/hash, Live mặc định, tắt feature và rollback. | Chưa xác minh deploy |

## Minh chứng cần thu khi làm code

- Chụp trước/sau cùng viewport, ngôn ngữ, theme và browser; đối chiếu theo tỷ lệ chữ/ảnh, không gian âm, độ sâu và thứ tự đọc.
- Lưu tour 1×, Skip/Replay, ảnh tương ứng lúc kéo khung, khi ảnh/text vừa lộ, mốc chuyển section, lúc đạt 100%, quay về và Live. Trace lấy từ engine chạy thật.
- Ghi frame interval theo phase, p50/p95, long tasks, agent/layer count, dropped frames nếu đo được và chế độ thiết bị. Báo lab và field riêng. Thời lượng đánh giá theo workload, cửa sổ 25–35 giây build và 7–10 giây return theo kit.
- Mọi P0 applicable phải đạt rồi mới trình release. Lỗi nguồn sẵn có, thiết bị chưa chạy, evidence visual review và quyết định Owner ghi rõ.

