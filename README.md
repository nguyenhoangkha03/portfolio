# Kha — Beyond Ordinary

Bản nâng cấp toàn diện portfolio cá nhân, ngày 23/10/2026.

## Chạy trên máy

Dùng Node.js **22.12 trở lên**. Trong thư mục `portfolio-edit`:

```bash
npm ci
npm run dev
```

Kiểm tra bản production:

```bash
npm run build
npm run preview
```

Vite tạo thư mục `dist` để triển khai. Source này chưa được tự động đưa lên website đang chạy.

## Thiết kế mới

- Art direction graphite + mint, typography lớn, hai chế độ sáng/tối.
- Studio kiến trúc với **8 model thật từ Poly Haven**: ghế gỗ bọc da, sofa, bàn đá, cây cảnh, đèn bàn, laptop, bộ sách và lọ gốm. Các model có texture PBR của tác giả, không còn dùng khối màu đơn giản làm đồ nội thất chính.
- Vật liệu gỗ, tường và bàn từ Poly Haven; ánh sáng môi trường Venice Sunset HDRI, bóng hướng chiếu và bóng tiếp xúc lưu lại sau khi tính. Ngoài cửa kính là panorama từ cùng HDRI.
- Toàn bộ asset có giấy phép CC0, được đóng gói tại `public/studio`. Xem tác giả, nguồn, thay đổi và giấy phép trong `docs/THIRD_PARTY_ASSETS.md`; website có liên kết nguồn ở footer.
- Cuộn trang để camera đi từ góc toàn cảnh vào bàn làm việc, sang tường dự án rồi đến góc đọc sách và sofa. Cuộn ngược để quay lại. Phòng và đồ vật giữ nguyên vị trí.
- Ba điểm dừng Studio có khoảng giữ góc nhìn để đọc, tiếp theo là nội dung portfolio chi tiết. Camera đi theo hai đường cong riêng cho vị trí và hướng nhìn; phản hồi con trỏ nhẹ trên desktop.
- Showcase dự án dạng màn hình nổi, tương tác nghiêng theo con trỏ, bộ lọc danh mục và dialog chi tiết.
- Giới thiệu cá nhân, chuyên môn, timeline kinh nghiệm và khu vực liên hệ thiết kế lại.
- Tiếng Việt/Anh, tải CV, sao chép email, menu mobile có quản lý focus, form kiểm tra lỗi bằng React Hook Form.

## Cách giữ hiệu năng

- Nội dung HTML được dựng sẵn để giữ bố cục. Màn hình chờ che trang và khóa tương tác cho đến khi cảnh 3D render xong những khung hình đầu tiên. Scene và Three.js được tách thành các bundle riêng.
- Chỉ một Canvas. Model được gộp theo vật liệu và nén Meshopt; texture WebP. Cây giảm từ 69,806 xuống 21,033 tam giác, sách và lọ gốm cũng được giảm chi tiết hình học.
- Shadow map và contact shadows chỉ tính khi scene cần cập nhật, không tính lại theo mỗi bước camera. Không bloom, SSR, physics hoặc ray tracing chạy liên tục.
- DPR giới hạn 1.5 trên desktop, 1 trên mobile/máy được nhận diện hạn chế tài nguyên.
- Theo dõi thời gian khung hình trong lúc camera đang chuyển động, sau warm-up: hai cửa sổ liên tiếp dưới 40 FPS sẽ giảm DPR, thấp nhất 0.75. Nếu dưới 27 FPS, tắt phản hồi con trỏ trong phiên. Không coi thời gian đứng yên là khung hình chậm.
- Cả Auto và Tiết kiệm đều render theo nhu cầu, dừng khi camera đã ổn định. Khi tab bị ẩn hoặc đã đi qua Studio tới phần nội dung chi tiết: dừng vòng render.
- Profile mobile/máy ít bộ nhớ được chọn khi tải scene: texture model 512 px và sàn 1K; desktop dùng model 1K và sàn 2K. Giữ cùng profile khi resize để tránh nạp gấp đôi bộ texture.
- Bộ asset thực tế tải cho desktop khoảng **8.25 MB**, mobile khoảng **4.59 MB**, chưa gồm bundle và nội dung portfolio. Các asset tải song song sau HTML, có tiến độ tải trên giao diện.
- Nút **Tự thích ứng / Tiết kiệm** ở góc dưới: Tiết kiệm giới hạn DPR ở 1, bỏ phản hồi con trỏ, giữ nguyên hành trình camera theo cuộn.
- Nút tạm dừng: giữ camera ở góc toàn cảnh; mặc định cũng tôn trọng thiết lập giảm chuyển động của hệ điều hành.
- Ảnh dự án/ảnh đại diện được chuyển sang WebP, lazy-load và giới hạn kích thước. Bộ 11 ảnh chuyển đổi: 9.53 MB → 0.62 MB, giảm khoảng 94%. Ảnh gốc vẫn được giữ để chỉnh sửa về sau, không được tải trong giao diện mới.
- Font Inter và JetBrains Mono đặt trong `public/fonts`, có subset tiếng Việt và giấy phép đi kèm.
- WebGL, model hoặc chunk 3D lỗi: màn hình chờ đóng để nội dung vẫn hoạt động với hình dự phòng bằng CSS. Sau 15 giây chờ, người xem cũng có thể chọn xem portfolio ngay.

Không thể đảm bảo một mức FPS chung cho mọi GPU, trình duyệt và chế độ tiết kiệm pin. Kết quả kiểm thử chức năng và giới hạn đo được ghi trong `docs/QA.md`.

## Nội dung và cấu trúc

| File | Vai trò |
| --- | --- |
| `src/Portfolio.jsx` | Bố cục, tải trễ scene, error boundary |
| `src/components/three/SpatialScene.jsx` | Camera, trạng thái tải, DPR tự thích ứng và vòng render |
| `src/components/three/AtelierRoom.jsx` | Asset GLB, vật liệu PBR, kiến trúc, ánh sáng và bóng |
| `src/components/three/cameraRoute.js` | Các góc camera và đường cong di chuyển trong Studio |
| `public/studio/` | Model, texture, HDRI, bộ mobile và giấy phép |
| `src/components/sections/StudioTour.jsx` | Ba điểm dừng khám phá căn phòng |
| `src/contexts/JourneyContext.jsx` | Vị trí chương, tiến độ cuộn, tùy chọn hiệu ứng |
| `src/components/sections/` | Nội dung các phần và tương tác |
| `src/components/common/Navigation.jsx` | Điều hướng, ngôn ngữ, theme, menu mobile, nút hiệu ứng |
| `src/index.css` | Giao diện responsive |
| `src/fonts.css` | Font cục bộ |
| `src/locales/kael.js` | Nội dung giao diện Việt/Anh |
| `src/locales/{en,vi}/translation.json` | Thông tin cá nhân, dự án, kinh nghiệm |

Các component/hook cũ chưa dùng vẫn được giữ để tham khảo. Không có backend mới hoặc thay đổi đường dẫn website hiện có.

## EmailJS

Cấu hình `.env` từ source đầu vào được giữ nguyên. Form dùng:

```dotenv
VITE_EMAILJS_SERVICE_ID=
VITE_EMAILJS_TEMPLATE_ID=
VITE_EMAILJS_PUBLIC_KEY=
```

Template nhận `first_name`, `last_name`, `user_email`, `subject`, `message`. Sau khi thay `.env`, khởi động lại Vite hoặc build lại. Kiểm thử đã xác nhận validation, chưa gửi email thật. Nếu EmailJS thất bại, form cung cấp liên kết email trực tiếp.

## Kiểm tra mã nguồn

```bash
npm run lint
npm run build
```

Build có cảnh báo kích thước Three.js: engine này nằm trong chunk tải trễ, không nằm trong bundle khởi tạo nội dung. Tham khảo nguyên tắc render theo nhu cầu: https://r3f.docs.pmnd.rs/advanced/scaling-performance
