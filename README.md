# Kha — Beyond Ordinary

Portfolio của Nguyễn Hoàng Kha với bố cục editorial, trải nghiệm Swarm Rebuild và Studio 3D. Swarm bắt đầu khi mở trang chủ và dựng từng vùng theo thao tác cuộn của người xem. Studio 3D tải khi được mở.

## Chạy cục bộ

Yêu cầu Node.js 22.12 trở lên. Dùng các lệnh sau trong thư mục gốc của portfolio.

```bash
npm ci
npm run dev -- --host 127.0.0.1 --port 5188 --strictPort
```

Kiểm tra bằng bản dựng production cục bộ.

```bash
npm run lint
npm run build
npm run preview -- --host 127.0.0.1 --port 5190 --strictPort
```

Vite xuất bản dựng vào `dist/`. Các gói tham chiếu nằm trong `references/` và minh chứng nằm trong `docs/`. Vite đóng gói mã nguồn và tài nguyên production từ `public/`.

## Trải nghiệm

- **Live** có chân dung từ ảnh gốc, bố cục Việt/Anh, chế độ sáng/tối, 9 dự án có bộ lọc và dialog chi tiết, 3 showcase, kinh nghiệm, tải CV và liên hệ.
- **Swarm Rebuild** dựng từng lớp HTML thật. Các con trỏ trên Canvas 2D nhận nhiệm vụ theo nhóm và thứ tự phụ thuộc. Khung chọn, đường căn chỉnh, vệt con trỏ và tiến độ đi cùng thao tác dựng. Có tốc độ 0,5×, 1×, 2× và 3×, tạm dừng, tiếp tục và phát lại. Chọn **Xem trang ngay** hoặc nhấn **Esc** để kết thúc tour. Bật **Tự cuộn** nếu muốn xem tour tự động. Cuộn tay trong tour tự động để tiếp tục dựng theo vị trí cuộn của bạn.
- **Chế độ giảm chuyển động** và tham số `?swarm=off` mở Live với các điều khiển Swarm ẩn. Liên kết tới một mục cụ thể mở thẳng ở mục đó. Bản HTML khi tắt JavaScript cung cấp phần giới thiệu, một số dự án, CV và email trực tiếp.
- **Studio 3D** tải theo yêu cầu bằng nút ở cuối trang. Người xem cuộn qua bàn làm việc, tường dự án và góc đọc sách. Studio tự chọn DPR và kích thước texture theo thiết bị, chỉ render khi cần, có chế độ tiết kiệm và ưu tiên giảm chuyển động. Khi tải cảnh lỗi, mô tả các điểm dừng và hình dự phòng vẫn xuất hiện.
- Studio dùng tám model Poly Haven, texture PBR và HDRI Venice Sunset. Model được nén Meshopt, texture dùng WebP. Xem [nguồn và giấy phép CC0](docs/THIRD_PARTY_ASSETS.md).

## Mã nguồn và kiểm thử

| Đường dẫn | Vai trò |
| --- | --- |
| `src/Portfolio.jsx`, `src/editorial.css` | Bố cục, giao diện responsive và tải Studio theo yêu cầu |
| `src/effects/swarm/` | Đo lớp DOM, vòng đời tour, nhiệm vụ và chuyển động con trỏ |
| `src/components/sections/` | Hero, dự án, giới thiệu, kinh nghiệm, liên hệ và Studio |
| `src/components/three/`, `public/studio/` | Cảnh, camera, profile render và tài nguyên 3D |
| `src/locales/` | Nội dung Việt/Anh |
| `docs/portfolio-redesign/` | Nghiên cứu, tiêu chí, kết quả nghiệm thu và minh chứng |

Build có thể báo dữ liệu Browserslist cũ và kích thước chunk Three.js. Swarm và Studio có chunk riêng. Swarm tải khi vào trang chủ và Studio tải theo yêu cầu.

Các phép thử cần Python, Playwright và Chrome. Quay tour cần thêm FFmpeg và FFmpeg của Playwright.

```powershell
$env:PORTFOLIO_QA_URL = "http://127.0.0.1:5190/"
python docs/portfolio-redesign/evidence/verify-implementation.py
python docs/portfolio-redesign/evidence/capture-swarm.py --mode measure
python -m playwright install ffmpeg
python docs/portfolio-redesign/evidence/capture-swarm.py --mode record
```

Xem [kết quả và giới hạn kiểm thử](docs/portfolio-redesign/10_PROJECT_PROGRESS.md).

## EmailJS

Form sử dụng cấu hình Vite sau.

```dotenv
VITE_EMAILJS_SERVICE_ID=
VITE_EMAILJS_TEMPLATE_ID=
VITE_EMAILJS_PUBLIC_KEY=
```

Template nhận `first_name`, `last_name`, `user_email`, `subject` và `message`. Khởi động lại Vite hoặc build lại sau khi thay đổi `.env`. Khi gửi gặp lỗi, người xem có thể dùng liên kết email trực tiếp. Kiểm thử trình duyệt chặn request gửi và mô phỏng cả phản hồi thành công lẫn thất bại.
