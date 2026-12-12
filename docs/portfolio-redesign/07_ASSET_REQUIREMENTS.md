# Tài nguyên hiện có và đầu vào cần bổ sung

| Ưu tiên | Hạng mục | Kho hiện tại | Hành động ở giai đoạn sau |
| --- | --- | --- | --- |
| P0 | Chân dung Hero | `public/avatar.jpg` 1254×1254, 300.107 B; `avatar.webp` 800×800, 78.708 B; `IMG_5115.JPG` 1254×1254, 329.857 B. Cả ba ảnh kiểm là RGB có nền. About hiện cho thấy ảnh crop. | Chọn ảnh thật do Owner duyệt, lý tưởng khung từ hông/ngực với khoảng trống vai. Tách nền và xuất WebP alpha theo độ phân giải thật, không upsample để giả chi tiết. Kiểm mép tóc/viền ở hai theme. Bản tham khảo không được dùng làm ảnh người. |
| P0 | Thumbnail dự án | 9 ảnh WebP đang dùng ở locale, rộng 1.440 px, 8,8–209,2 kB/ảnh. Source có PNG rộng khoảng 1.875–1.918 px. Social-network có asset nhưng không thuộc 9 mục ở baseline. | Dùng ảnh chụp thật và giữ nội dung UI đọc được. Chọn 16:9 hoặc 16:10. Nếu tỷ lệ gốc quá ngang, khung nhẹ hoặc crop vùng trọng tâm đã duyệt. Tạo responsive variants sau khi kiểm từng ảnh. |
| P0 | Font | Inter/JetBrains Mono tự host, 8 tệp ~185 kB gồm giấy phép. Dùng subset Latin/Việt. Hero hiện có Georgia cho dòng nghiêng. | Giữ body/mono. Thử display condensed với dấu tiếng Việt và font license. Kiểm load Việt–Anh, FOIT/CLS, kích cỡ ở 320 px, weight thực và font fallback. |
| P1 | Case study | Source có mô tả, highlights và ảnh overview. Chưa xác nhận đủ ảnh cùng điểm chụp để làm before/after. | Chọn một dự án từ kho có ảnh đủ minh họa. Thu 2–3 ảnh thật từng trạng thái. Dùng case walkthrough khi không có cặp. |
| P1 | Ảnh Contact | Ảnh thật có sẵn vùng About. Chưa chốt ảnh workspace/chân dung phụ cho Contact. | Dùng crop có quyền hoặc bỏ ô ảnh. Giữ thông tin liên hệ riêng với hình. |
| P1 | Studio | `public/studio/` 33 tệp, 10,67 MB gồm desktop/mobile, model, HDRI, texture và nguồn tác giả. | Giữ asset cho chế độ tự chọn. Đo nhu cầu tải lại trên mobile. Trích poster nhẹ từ cảnh hiện tại nếu cần. |
| P1 | Logo/giải thưởng | Chưa có asset logo khách hàng được duyệt trong audit. Có dữ liệu học vấn/chứng nhận/kinh nghiệm. | Dùng công nghệ và chứng nhận có bằng chứng. Chốt tác giả và nguồn khi thêm tài nguyên. |
| P1 | CV và tài nguyên SEO | Locale trỏ /NguyenHoangKha.pdf, trả 200. Source có Fullstack.pdf khác. Open Graph trỏ avatar.jpg. | Giữ hợp đồng đường dẫn hiện hữu khi thay Hero. Yêu cầu xác nhận nếu đổi CV được liên kết. |
| P2 | Grain/cursor/guide | Kit đề xuất, hiện không có Swarm chính thức. | Tạo path vector nguyên bản, lane và màu dễ đọc. Độ đậm guide/tay nắm phụ thuộc focus, gỡ sạch trong Live. Grain tùy mức đọc chữ. |

Ngân sách đề xuất từ kit, xác nhận tại P07 qua ảnh và waterfall. Portrait 350–650 kB tùy alpha, thumbnail desktop 150–300 kB và mobile dưới 150 kB, tải font critical trong 200 kB. Giữ alt theo mục đích ảnh, SVG khu minh họa có aria-hidden khi trang trí. Kiểm hash/nguồn/giấy phép ở luồng duyệt tài nguyên riêng. [Manifest Studio](../../public/studio/asset-manifest.json) · [Credits Studio](../../public/studio/CREDITS.txt)

