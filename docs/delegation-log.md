# Nhật ký giao việc

| STT | Lời giao tóm tắt | Agent làm gì | Cách kiểm | Quyết định và lý do | Commit |
|---|---|---|---|---|---|
| 1 | Đọc trước khi sửa, so README | Đọc mã, lịch sử, vẽ Mermaid | Đối chiếu cổng, bốn phiếu, doanh thu và ngày hẹn trên Chrome với API | Dùng kết quả chạy thật để viết lại hướng dẫn | Bản gốc e4b4927 |
| 2 | Tái hiện #7 rồi viết test | Chụp trước và sau lưu, thử POST tại ba mức cân | Test trượt 100000 khác 90000 ở 5 kg | Giữ test vì khớp phản ánh của nhân viên | 17cc331 |
| 3 | Sửa đúng nguyên nhân | Đổi dấu so sánh máy chủ | Chạy lại test và lưu phiếu trên Chrome với SQLite trong bộ nhớ | Nhận vì cả hai số tiền đều 90.000 đ, phiếu cũ giữ nguyên | 17cc331 |
| 4 | Lập kế hoạch giặt gấp và chờ duyệt | Đề xuất dùng chung hàm tính, thêm cột mặc định 0, giữ giá cũ | Người dùng duyệt kế hoạch trong hội thoại, đã sao lưu và so SHA-256 trước khi chạy bản mới | Làm theo kế hoạch, không sửa giá lịch sử | a14d862 |
| 5 | Thêm giặt gấp | Cập nhật React, API và SQLite | So 5 phiếu với bản sao, xem ảnh #6 và chạy node --test | Nhận, giá 117.000 đ khớp và đúng ngày hẹn | a14d862 |
| 6 | Review độc lập, chỉ báo cáo | Phiên mới so e4b4927 với a14d862 | Đọc lại test dùng sổ trống, nhập −1 kg trên Chrome thấy −15.000 đ | Xác nhận cả hai phát hiện | a14d862 (bản được review) |
| 7 | Xử lý sau review | Khôi phục tạm tính 0 đ khi cân âm, thêm test nâng cấp sổ cũ có phiếu #42 riêng | Chrome hiện 0 đ ở −1 kg, node --test đạt 5/5, build thành công | Agent chọn sửa cả hai vì đây là lỗi hiển thị mới và nguy cơ bỏ sót mất dữ liệu | fb4af89 |
