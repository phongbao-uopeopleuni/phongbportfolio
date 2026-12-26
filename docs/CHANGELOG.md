# Nhật ký thay đổi

Ghi việc đã làm và **lý do**, mới nhất ở trên. Trạng thái hiện tại của mã nguồn
xem ở [`ARCHITECTURE.md`](ARCHITECTURE.md).

---

## 26/12/2026 — Làm mới trang chủ

PR [#6](https://github.com/phongbao-uopeopleuni/phongbportfolio/pull/6) và
[#7](https://github.com/phongbao-uopeopleuni/phongbportfolio/pull/7).

### Nội dung

| Thay đổi | Lý do |
|---|---|
| Gỡ thẻ "Mô phỏng vận hành dữ liệu điểm" khỏi trang chủ | Đã có mục Phân tích phổ điểm Khảo thí. Lab vẫn còn ở `/showcase` |
| Phân tích phổ điểm lên đầu mục 01 | Là dự án sát nghề nhất, trước đó đứng thứ ba và không có ảnh |
| "Xem báo cáo" mở thẳng báo cáo | Trang trung gian gần như trống, phải bấm thêm một lần |
| Lab lập lịch CPU sang mục 02 | Không thuộc chủ đề "bài toán vận hành giáo dục" của mục 01 |
| Bốn website có ảnh chụp màn hình, mô tả ngắn lại | Sản phẩm trực quan nhưng trước đó chỉ có chữ |
| Phần Liên hệ bỏ nhắc website phòng khám | Thẻ phòng khám đang ẩn nên không có gì để đối chiếu |
| Hiện cả hai số 077 575 3003 và 035 671 2494 | Phong xác nhận dùng cả hai |
| Giải Nhân viên xuất sắc ghi năm 2023 | Phong xác nhận |

### Giao diện

- Mỗi thẻ có tông màu riêng (`tone-*`), khung màu quanh ảnh, vạch màu ở dòng Kết quả.
- Hiệu ứng: viền sáng theo con trỏ, thẻ nhấc lên và tỏa bóng, mũi tên trượt,
  hiện dần khi cuộn. Tất cả tắt được bằng chế độ giảm chuyển động của máy.
- Ảnh bìa phổ điểm là biểu đồ cột 3D vẽ từ số liệu tổng hợp theo khóa.
- Ảnh chân dung: khử gợn, làm mượt nền, giữ nguyên nét mặt; phía sau là quầng
  màu nhòe. Trên điện thoại ảnh thu nhỏ và đứng trước tên.
- Hoa văn bảng mạch ở hai lề và quanh ảnh chân dung, có ô nhị phân chữ "Phong"
  và vài dòng mã gắn với điểm số và cách làm việc.

### Kiểm chứng

- `tsc --noEmit` sạch, `test:assessment` 6/6, build với `GITHUB_PAGES=true` đạt.
- Xem ở 390, 820, 1280, 1536 và 1920px, có cả nền sáng, nền tối và bản tiếng
  Anh: không tràn ngang, không lỗi ảnh. Không chạy đủ mọi tổ hợp cỡ × theme ×
  ngôn ngữ, và chưa kiểm riêng thao tác bàn phím hay kích thước vùng chạm.
- Chữ màu đạt tương phản ≥ 4.5:1 ở cả hai theme (số đo ở `ARCHITECTURE.md` mục 2).
- Đã mở trang thật sau khi deploy để xác nhận.

---

## Trước đó

Đợt thiết kế lại dạng thẻ (nhánh `redesign/card-layout`) theo brief
[`redesign/PROMPT.md`](redesign/PROMPT.md). Các chỗ bản dựng lệch brief xem ở
`ARCHITECTURE.md` mục 8. PR #5 thêm mục Phân tích phổ điểm vào trang chủ.
