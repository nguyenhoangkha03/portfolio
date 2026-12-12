# Audit repository hiện tại

Root `D:\xampp\htdocs\project\portfolio`, nhánh `main`, HEAD `85ee68d`. `references/` đã xuất hiện dưới dạng untracked từ trước. Vite 7.0.5 cài cục bộ, Node 22.21.0, React 19, CSS/Tailwind, Framer Motion, Three.js với React Three Fiber và Drei. npm và package-lock là luồng cài có sẵn. `npm run dev`, `npm run lint`, `npm run build` và `npm run preview` là các lệnh package công bố. App SPA dùng `createRoot` tại [main.jsx](../../src/main.jsx), HTML có metadata tĩnh. Trong luồng đang hoạt động, điều hướng qua anchor, chi tiết dự án qua dialog. Gói router tồn tại trong package. Source đang dùng các tài nguyên tuyệt đối từ gốc, nên một lần phục vụ dưới đường dẫn con phải được kiểm trên môi trường triển khai thật.

## Kiểm kê và chức năng

| Lớp | Nguồn | Hành vi đang có |
| --- | --- | --- |
| Shell | [Portfolio.jsx](../../src/Portfolio.jsx), [Navigation.jsx](../../src/components/common/Navigation.jsx), Footer | Overlay tiến độ, khóa cuộn và inert trong lúc tải scene, fallback và nút bỏ chờ sau 15 giây. Navigation theo anchor, mobile dialog hỗ trợ Esc, điều khiển VI/EN, theme, chất lượng và chuyển động. |
| Nội dung | [Hero](../../src/components/sections/Hero.jsx), StudioTour, About, Experience | CTA tới Studio/About, ba điểm dừng 3D, chân dung ở About, CV, tech strip, kinh nghiệm và học vấn/chứng nhận. |
| Dự án | [Projects.jsx](../../src/components/sections/Projects.jsx) | 3 showcase nổi bật và kho 9 mục, bộ lọc theo category, detail dialog, link live/GitHub theo dữ liệu. Bộ lọc áp dụng kho dự án; ba showcase có cấu trúc riêng. |
| Liên hệ | [Contact.jsx](../../src/components/sections/Contact.jsx) | React Hook Form, 5 trường bắt buộc, EmailJS qua biến Vite, thông báo kết quả và mailto dự phòng, copy email, liên kết mạng xã hội, CV. |
| Dữ liệu | [i18n.js](../../src/i18n.js), `src/locales/{en,vi}/translation.json`, `kael.js` | 9 ID dự án, 3 mục kinh nghiệm, 1 học vấn, 2 chứng nhận và 5 nhóm kỹ năng mỗi ngôn ngữ. Dữ liệu nội dung đóng gói tĩnh, i18next dò ngôn ngữ. |
| Chuyển động | [JourneyContext.jsx](../../src/contexts/JourneyContext.jsx), [SpatialScene.jsx](../../src/components/three/SpatialScene.jsx), AtelierRoom, cameraRoute | Đo mốc `data-scene-step`, scroll và pointer theo RAF. Camera có Catmull–Rom riêng cho vị trí và hướng nhìn. Canvas render liên tục lúc warm-up, theo nhu cầu ở Studio, nghỉ ngoài vùng. Hạ DPR khi chậm. `Reveal` và `Tilt` bổ trợ Live. |
| Giao diện và SEO | `src/index.css`, `src/fonts.css`, `public/studio/`, `index.html` | Inter và JetBrains Mono có subset Việt. Icon, CV, WebP, HDRI/tài nguyên 3D cục bộ. Canonical, OG, Twitter, hreflang, JSON-LD, sitemap và robots có trong source. Footer trỏ đến credits 3D. |
| Tệp/hook dự trữ | `src/components/ui/`, `src/hooks/`, `src/assets/` | Có GSAP cursor, PixelTransition, LightRays và hook scroll/magnetic/tilt. Entry hiện hành dùng chuỗi Portfolio → Navigation/sections/SpatialScene. Hồ sơ P02 cần phân biệt kỹ từng tệp được dùng trước khi dọn. |

## Kiểm tra trên máy

- ESLint thoát 0. Vite build bản kiểm vào thư mục tạm, thoát 0. Chunk entry 467,17 kB (149,48 kB gzip), SpatialScene 325,62 kB (104,14 kB gzip) và Three 748,75 kB (193,09 kB gzip). Catalog Browserslist cũ và cảnh báo chunk >500 kB còn xuất hiện.
- Chrome 158 với SwiftShader trên dev server local, viewport 1440×900, 768×1024, 390×844 và 320×568. Trang trả 200, 1 Canvas, WebGL báo ready, scrollWidth bằng viewport, không ghi lỗi page/console hay HTTP lỗi trong lượt chính. Desktop chế độ chuyển động đầy đủ, ba viewport còn lại dùng reduced motion. Thông tin ở [baseline-browser.json](evidence/baseline-browser.json).
- Kiểm focus bàn phím ở dialog dự án, Esc đóng lại, menu mobile mở và Esc đóng, form trống báo 5 lỗi, CV trả 200. Click tự động vào project khi site còn smooth scroll mất ổn định trong cửa sổ timeout 6 giây ở lượt đầu, phép thử bàn phím sau đó đạt. Cần đo lại thao tác pointer và điều hướng tới section khi có Motion Tour.
- Chặn WebGL làm fallback hiện và nội dung hoạt động. Tắt toàn bộ JavaScript cho kết quả `#root` rỗng và không có `main`. Đây là khoảng cách cần xử lý nếu tiêu chí F02 đòi nội dung vẫn đọc được khi tắt JavaScript. Phân biệt với tắt riêng Swarm.
- Việc gửi email thật, link ngoài, GPU thực, dữ liệu người dùng và kết quả deploy ngoài phạm vi lượt baseline. Không dùng giá trị trong `.env` làm dữ liệu nghiên cứu. README nhắc tới `docs/QA.md` và `docs/THIRD_PARTY_ASSETS.md` chưa có tại mốc audit. Credits Poly Haven thực tế nằm trong `public/studio/`.

## Nhận định giao diện

Ở [desktop](evidence/baseline-desktop-hero.jpg), studio có chiều sâu tốt và hệ chữ dễ nhận diện. Hero là text mảng bên trái và nền 3D toàn khung, mạnh về không gian nhưng ít thể hiện danh tính ở nhịp đầu. [Mobile](evidence/baseline-mobile-hero.jpg) giữ chữ và CTA rõ, nhưng ảnh phòng chiếm phần lớn nửa trên. Ba đoạn Studio kéo dài hành trình tới danh mục. Mẫu tham chiếu đưa portrait và giá trị cá nhân lên đầu, sau đó tiếp cận dự án bằng lưới ảnh. Phương án mới giữ chiều sâu thành một trải nghiệm riêng và đưa đường dẫn Projects lên nhịp đầu.

[Xem cuộn trang desktop](evidence/baseline-desktop-full.jpg) · [Xem cuộn trang mobile](evidence/baseline-mobile-full.jpg). Hai ảnh dài là ghép các viewport khi cuộn, có reduced motion để giữ trạng thái đọc ổn định. Dùng ảnh theo section để đối chiếu camera và hiệu ứng Live tại từng vùng.

