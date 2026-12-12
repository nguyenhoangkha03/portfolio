# Đề xuất giao diện Live

## Hệ thống hình ảnh

Kha là trọng tâm của Hero, với một ảnh thật đã duyệt, chữ display rộng sau người và CTA xem dự án làm điểm vào chính. Tính điện ảnh đến từ lớp rõ ràng, tương phản giữa mắt–vai–chữ và ánh sáng cục bộ trong portrait. Dùng bản charcoal–ivory và cam gạch hoặc amber tiết chế. Kha có thể giữ mint làm màu nhận diện ở link hoặc theme hiện tại trong khi thử palette Hero. Soi mẫu cả dark/light để chốt một hệ tương phản nhất quán.

- **Hero desktop** dùng lưới 12 cột. Intro khoảng 3 cột, portrait 6, cột phải 3. Lớp chữ phải sau portrait và không lấn chiều cao header. Một H1 ngữ nghĩa và một chữ display có thể ẩn với trình đọc nếu chỉ lặp nội dung. Bộ thông tin bên phải dùng 2–3 nhóm năng lực đã có. Tên ngắn và vai trò vẫn đọc được tại mọi breakpoint.
- **Typography** giữ Inter làm body và JetBrains Mono cho metadata. Barlow Condensed hoặc Oswald là ứng viên display ghi trong kit. Lấy giấy phép và thử đủ dấu Việt bằng nội dung thật trước khi thêm. Dùng weight, khoảng chữ, chiều cao dòng và khoảng trắng để tạo nhịp. Token màu khởi điểm từ kit gồm nền #110F15, chữ #F5F0E7, accent #F04A1D; kiểm contrast thực nghiệm, nhất là nút và text nhỏ.
- **Gallery** 3/2/1 cột. Ảnh rõ, cùng aspect ratio, thấp hơn là title/tech/category và hành động. 3 dự án đã chọn giữ điểm nhấn. Toàn bộ 9 dự án có filter và detail. Trình bày dự án nổi bật tăng từ một crop lớn ở nhịp cần kể chuyện.
- **Viewport hẹp** tablet dùng lưới 8 cột, mobile 4 cột và flow một chiều. Dịch nút phụ sang dưới khi dòng dài, text và portrait tránh lấn nhau. Túm media có tỷ lệ định trước, viewport 320px và zoom 200% là gate.
- **Chuyển động Live** dùng hover nhẹ, opacity/scale nhỏ và trạng thái focus rõ. Camera, reveal và cursor không cùng tranh quyền khi Tour chạy. Motion preference và theme nguyên bản có đường đi rõ ràng.

## Mapping từng vùng

| Vùng mới | Nguồn của Kha | Quyết định trải nghiệm |
| --- | --- | --- |
| Hero | Hero, personal, kael | Dùng ảnh thật, headline riêng cho Kha và CTA tới Work/Contact. |
| Work | 3 featured, archive 9 dự án | Gallery ưu tiên ảnh rõ và đúng chức năng. Giữ filter và dialog/link hiện có. |
| Tech strip | About, skills và technologies của dự án | Hiển thị công nghệ có trong repo. Nếu dùng logo, có nguồn và điều kiện sử dụng. |
| Milestones | Experience và education/certifications | Giữ nguyên dữ liệu. Xác minh các liên kết trước khi gắn nhãn chứng thực. |
| Showcase | Nebula Study hoặc dự án Owner chọn | Breakdown từ crop trung tính, chi tiết UI, dữ liệu thật. Thử chọn dự án có ảnh đủ trước. |
| About/Process | About/skills/highlights | Lấy ví dụ từ dự án thật. Block nhấn màu dành cho cách làm việc đã kiểm chứng. |
| Studio 3D | StudioTour, SpatialScene | Đề xuất giữ như trải nghiệm tùy chọn qua anchor Studio và nút vào phòng. Có poster/fallback. Mở trang Live mà không đợi WebGL. |
| Contact | Form + direct links | Dùng H2/CTA lớn, metadata rõ, email/copy, liên kết, CV và form validation như hiện tại. Một hình thật nếu có. |

Gần video mẫu về nhịp, tỷ lệ và chức năng của các lớp. Sử dụng logo Kha, hình ảnh của Kha, bố cục và hình hiệu độc lập. Lượt P02 trình hai viewport đại diện và một bố cục desktop rộng để duyệt.

