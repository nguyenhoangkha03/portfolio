# Research & Audit · Kha Portfolio

**Mốc P01 · 12/12/2026 · bản trình duyệt kế hoạch**

Đề xuất giữ React/Vite hiện tại, dựng trước trang portfolio dạng tạp chí điện ảnh bằng nội dung thật của Kha. Hero dùng chữ condensed cỡ lớn, chân dung thật và ảnh dự án đủ rõ. Chuyển studio 3D vào trải nghiệm tùy chọn có liên kết riêng trên trang. Sau khi giao diện Live được duyệt, thử nghiệm Swarm trên Hero bằng các lớp DOM được đánh dấu, bộ lập lịch theo phụ thuộc và Canvas 2D vẽ con trỏ.

## Căn cứ quyết định

- Video 47,233 giây có hành trình dựng xuống trang rồi quay lại Hero. Ảnh 30 fps cho thấy khung chọn, chữ và chân dung có lúc cùng tồn tại trước khi chốt. Khi cuộn về, nội dung vẫn hiện. Phân tích tách diễn biến nhìn thấy khỏi cơ chế giả định. [Thị giác](02_REFERENCE_VISUAL_ANALYSIS.md) · [Chuyển động](03_REFERENCE_MOTION_ANALYSIS.md)
- Portfolio hiện tại có điểm mạnh là studio 3D có chiều sâu, nhưng bố cục đặt studio trước nhu cầu xem dự án. Trang chờ WebGL trước khi mở tương tác. Môi trường headless dùng SwiftShader ghi thời gian đến trạng thái sẵn sàng khoảng 4,9–13,5 giây trong bốn lượt, gồm chi phí dev server và render phần mềm. Đây là mốc kiểm tra cục bộ, không phải số đo người dùng thật. [Audit mã và kiểm thử](01_EXISTING_SOURCE_AUDIT.md)
- Đã đọc mã ở 5 repository. Một số bản mang giấy phép MIT ở cấp repo có các hàm và cấu trúc tương đồng rất gần với nhánh gốc chưa thấy giấy phép. Phương án engine độc lập phù hợp hơn cho DOM đã biết, yêu cầu Pause/Resume và bàn giao ổn định cho React. [Nghiên cứu kỹ thuật](04_SWARM_TECHNICAL_RESEARCH.md)
- Hai locale có cùng ID của 9 dự án, 3 mục kinh nghiệm, 1 mục học vấn và 2 chứng nhận. Chân dung trong `public` là ảnh vuông RGB có nền. Ưu tiên chọn ảnh thật đủ khung vai rồi tách nền. Nếu ảnh phù hợp chưa sẵn sàng khi bắt đầu Hero, dùng bố cục chữ dẫn cùng ảnh thật hiện có để duyệt hướng. [Đề xuất thiết kế](05_VISUAL_REDESIGN_PROPOSAL.md) · [Tài nguyên](07_ASSET_REQUIREMENTS.md)

## Phạm vi đã thực hiện

Đọc mục hướng dẫn, master prompt, năm nhóm đặc tả, kế hoạch, P01–P09, ba cấu hình và hai chỉ mục ảnh trong kit. Hai ZIP qua kiểm tra CRC. Gói frame có 1.417 ảnh toàn khung, 440 crop và bốn contact sheet. Đã xem video bằng lượt lấy mẫu 11 mốc, bốn tấm tổng hợp theo giây, 14 keyframe toàn khung, ba bảng crop theo pha và ba chuỗi liên tiếp ở 30 fps. Kiểm kê thư mục source/config, theo luồng thực thi từ entry tới từng section và scene 3D, chạy lint, build và kiểm thử Chrome headless. [Bằng chứng](10_PROJECT_PROGRESS.md)

Trang mẫu được quay từ màn hình nghiêng. Font, tọa độ CSS, lực flock và công cụ đã dùng chỉ có thể suy luận từ ảnh. Lượt này bàn giao tài liệu cùng bằng chứng nội bộ. Phê duyệt P02 cần chốt hướng Hero nguyên bản cho Kha, Live mở ngay, Swarm chủ động bật và vị trí Studio 3D trong trải nghiệm.

[Kiến trúc](06_SYSTEM_ARCHITECTURE.md) · [Lộ trình](08_IMPLEMENTATION_ROADMAP.md) · [Tiêu chí qua mốc](09_ACCEPTANCE_CRITERIA.md)

