# Phân tích chuyển động và thời gian

## Dữ liệu

FFprobe và Video Understanding xác nhận 1.417 khung ở 30 fps, 47,233 giây, 576×1024. Đã lấy mẫu video theo 11 mốc và soi ảnh crop 10 fps ở các pha. Các chuỗi liên tiếp lấy từ frame gốc 30 fps. Mốc gần đúng theo capture, phụ thuộc ghi màn hình, cắt dựng và góc quay. Track audio có mặt trong metadata, nhận định dưới đây dựa trên hình.

## Diễn biến quan sát

| Khoảng | Dấu hiệu | Cơ chế khả thi |
| --- | --- | --- |
| 0–0,9s | Nền tối, vài cụm cursor đã hoạt động ngay khung đầu, thành từng hướng ngắn với trail dịu. | Intro cho agent xuất phát theo cụm có seed, chuyển sang mục tiêu đầu. Không cần ép cụm tụ vào một điểm tại 0,0s. |
| 1,0–1,57s | Đường ngang/dọc, crosshair, kích thước và tay nắm cùng khung chữ nhật lớn; chữ tên hiện khi vùng ảnh còn trống. | Box task từ góc đầu tới góc sau, đường guide lấy theo mép thật; một task khung và nhiều task con được chạy song song sau khi có nền. |
| 1,60–1,83s | Chuỗi frame 48–54 cho thấy portrait xuất hiện sau khung tạm rồi chữ lớn rõ lên phía sau. Một số guide vẫn tồn tại trong khi lớp khác cùng dựng. | Ảnh có nút DOM và clip riêng so với heading. Dùng dependency để không chờ mọi chữ trước khi bắt đầu ảnh. Tiến độ do agent tại đích kích hoạt. |
| 2,1–4,9s | Hero đã đọc được, một số cursor tiếp tục lo metadata và cột phải. 4,8–5,1s vùng dự án bắt đầu vào viewport, Hero vẫn hiện. | Quy tắc đủ lớp quan trọng để cuộn; giữ layer hoàn tất. Cho phần tiếp theo bắt đầu quan sát được trước khi chuyển trọng tâm. |
| 5,4–9s | Ba khung ảnh, guide, metadata từng vùng, hình tạm chuyển thành ảnh riêng. | Đánh dấu từng card/frame/image/text. Mỗi task gắn cùng rect DOM. Placeholder mang tỷ lệ thật; dùng clip wipe khi ảnh đã decode. |
| 9–30s | Qua dải logo, recognition, showcase, about, experience, contact. Có lúc hai khu liền nhau cùng hiện. Đường và text đi theo hàng, ảnh lớn có đợt reveal riêng. | Scheduler ưu tiên vùng nhìn thấy và vùng kế, xử lý anchor theo nhóm. Mỗi view có task nòng cốt, không ép cùng cadence cho media và text. |
| 30,3–31,1s | Các frame 909–933 cho thấy tụ nhanh ở Contact rồi tỏa, các đuôi di chuyển đổi hướng. Nội dung Contact giữ ổn định. | Chuyển vai trò agent từ dựng sang settle/cluster; giới hạn thời gian và giảm trail khi dừng. Có thể dùng flock với lực tách, đồng hướng và tụ nhóm. |
| 32,8–40,5s | Bắt đầu quay về phía trên khoảng 32,8s. Các khu đã dựng vẫn có nội dung. 39,5s thấy Hero/Work; 40,5s Hero trở lại rõ. | Return theo anchor và đồng hồ tour, lớp giữ hiện. Dừng auto-scroll khi người dùng can thiệp. |
| 40,9–42,3s | Cụm cursor đi ngang và bẻ hướng trên Hero hoàn chỉnh, thấy vệt nhiều màu. | Flock ngắn decor, không click giả, không che vùng điều khiển. |
| 43,3–47,23s | Crop 43,3s đã thấy TikTok. Video tiếp tục đoạn thương hiệu nền tảng. | Không tính vào thời lượng UX. Chưa quan sát được trang tĩnh sau khi flock biến mất vì video cắt. |

[Bảng Hero](evidence/reference-hero.jpg) · [Bảng chuyển đoạn](evidence/reference-sequence.jpg) · [Bảng kết](evidence/reference-handoff.jpg) · [30 fps khung/ảnh](evidence/reference-30fps-structure.jpg) · [30 fps tụ ở contact](evidence/reference-30fps-contact.jpg) · [30 fps cụm cuối](evidence/reference-30fps-flock.jpg)

## Chênh lệch với kit và thông số đề xuất

Timeline nói outro từ 44s hoặc khoảng 43,5s, trong khi ảnh 43,3s đã thấy outro. Mốc nhóm cursor có ít nhất hai cụm hành vi ở Contact và Hero. Giữ hai câu chuyện chuyển trạng thái nếu cần, tránh gộp hết vào một đoạn cuối. Hình có nhiều guide và placeholder, nhưng không xác nhận được từng engine dùng screenshot hay DOM, người xem click gì, curve cụ thể, số agent toàn clip, count DOM hoặc thuật toán flock. Giá trị 18 agents và 364 layers là mốc tham khảo của kit. Total phải tính từ blueprint của Kha.

Dùng RAF với bước nhỏ và giảm tốc trước target. Spring có damping giảm rung sẽ cho quỹ đạo có gia tốc; trail dùng buffer điểm theo thời gian, alpha giảm theo tuổi. Có thể đặt quỹ đạo Bézier cho intro. Trong action, vị trí đầu con trỏ và mép reveal cùng hàm progress để khóa nguyên nhân–kết quả. Khung 1px và tay nắm xuất hiện tới settle, text reveal theo dòng hoặc grapheme. Ở 1× thử 25–35s build, 7–10s return và khoảng 1,5–2s flock. Đây là mục tiêu cần đo, giữ quyền thoát ngay từ đầu.

