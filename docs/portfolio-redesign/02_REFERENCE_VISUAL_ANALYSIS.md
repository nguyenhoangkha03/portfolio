# Phân tích thị giác tham chiếu

Nguồn là video 576×1024, chủ thể trong video là màn hình desktop quay nghiêng. Thanh tab, viền máy, phụ đề POV, logo TikTok, taskbar và bàn phím RGB thuộc bản ghi. Ảnh crop giữ nguyên phối cảnh. Không dùng pixel diff trực tiếp để suy ra kích thước CSS, hex, font hoặc độ tương phản thật của web nguồn. [Contact sheets trong kit](evidence/reference-supplied-contact.jpg) · [Keyframe toàn khung](evidence/reference-kit-keyframes.jpg)

| Mốc | Quan sát | Quyết định thiết kế cho Kha |
| --- | --- | --- |
| 1,5–2,3s và 40,5s | Chữ đỏ cam condensed lớn nằm sau đầu/vai, chân dung làm foreground. Tên và CTA phía trái, ba hàng số đối trọng bên phải, nav nhỏ phía trên. Rim ấm bên vai, ánh sáng trung tính ở mặt, nền charcoal. | Kha và vai trò có thứ bậc riêng. Chữ nền có thể là một từ hoặc cụm liên quan kỹ thuật, thử tỷ lệ với portrait thật. Cột phụ dùng chuyên môn lấy từ source, thêm số liệu duy nhất khi kiểm chứng được. |
| 5,4–8s | Lưới ba thumbnail gần đồng kích thước, nhịp filter nằm trên, metadata mảnh ở dưới. Tại 7,2s ba khung tạm chia sẻ hình, 7,5s các ảnh cuối đã phân biệt. | Một lưới 3/2/1 cột dùng ảnh thật. Khung chia sẻ tỷ lệ để reveal ổn định, final luôn có đúng ảnh từng dự án. |
| 9–13,8s | Logo strip nằm giữa hai divider, kế tiếp cụm headline và số lớn bên trái, list thành tựu bên phải. Cam/vàng ưu tiên tiêu điểm nhỏ. | Dùng công nghệ thực và mục chứng nhận/học vấn đã có. Xác minh link chứng thực khi đưa ra trang. |
| 14–17s | Khung media rộng đối trọng headline cỡ lớn. Chuyển từ hình đơn sắc sang đầy chi tiết. | Dùng breakdown dự án với 2–3 ảnh thật. So sánh trước/sau chỉ khi có cặp cùng dự án. |
| 18–26s | Bố cục chia lưới có một khối cam rõ ở bên phải, nội dung chữ và danh sách ở trái/giữa, giữa các cụm có divider. | Dùng một điểm màu nhấn cho quy trình qua dự án thật. Chọn một headline ngắn cho About, timeline dùng dữ liệu đã có. |
| 27,5–32s | CTA trái, danh sách liên hệ giữa, card hình phải, một dải điều khiển nhỏ nằm gần đáy. | Bảo toàn form, email, CV và link. Dành riêng một khu chức năng rõ cho Tour/Pause/Skip, tránh che CTA. |

## Hệ phân lớp

Canvas màu than sâu → khối và divider → chữ display → portrait alpha → tên/vai trò/CTA → HUD/cursor chỉ khi tour hoạt động. Làm hero bằng CSS grid với `isolation`, chữ độc lập và ảnh đứng cùng mặt đáy. Soi vị trí tóc, tai, vai trên cả sáng/tối. Ánh sáng tập trung vào ảnh và giao điểm chữ, dùng khoảng âm để tạo chiều sâu thay cho nhiều bóng/glow cùng lúc. Typography cần hai cấp display và body. Các mã charcoal, cam, vàng và lưới trong kit là điểm bắt đầu. Palette đề xuất cho Kha dựa trên ngôn ngữ tạp chí với màu than, giấy ngà và cam gạch dịu, chỉnh thêm ở P02 khi xem portrait thật.

Video chỉ có bằng chứng desktop được ghi bằng máy quay. Tablet/mobile thiết kế theo dòng đọc riêng. Màn hẹp xếp intro/portrait/CTA theo thứ tự, chuyển các nội dung cạnh Hero xuống dưới. Giữ nội dung ngắn, CTA thật và chiều ngang trong khung ở 320px. [Đề xuất hệ giao diện](05_VISUAL_REDESIGN_PROPOSAL.md)

