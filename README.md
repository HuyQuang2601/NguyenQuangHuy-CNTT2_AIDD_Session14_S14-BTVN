# Giặt Là Cô Ba

Ứng dụng React, Node.js và SQLite cho quầy nhận đồ. Nhân viên có thể lập phiếu, tìm theo tên hoặc điện thoại, lọc trạng thái và xem doanh thu hôm nay.

## Chạy tại máy

Cần Node.js 22.13 trở lên và npm. Tại thư mục gốc của repo, chạy

```sh
npm install
npm run build
npm start
```

Mở http://localhost:4310. Chạy lại `npm run build` sau khi sửa giao diện. Chạy `node --test` để kiểm tra API với dữ liệu riêng trên cổng 14310.

- `PORT` đổi cổng máy chủ, mặc định 4310.
- `DB_PATH` chọn tệp SQLite, mặc định `shop.db` tại gốc dự án. Khi bảng orders trống, ứng dụng tạo bốn phiếu mẫu. Dừng máy chủ và sao lưu tệp trước khi nâng cấp.
- Khi thử nghiệm, có thể đặt `$env:DB_PATH=':memory:'` trước `npm start` trong PowerShell riêng. Đóng cửa sổ sau khi thử.

## Lập và trả phiếu

Nhập tên khách, số điện thoại 10 chữ số bắt đầu bằng 0, dịch vụ và khối lượng trên 0 đến 100 kg. Giao diện nhận bước 0,1 kg.

| Dịch vụ | Mã | Đồng/kg |
|---|---|---:|
| Giặt | wash | 15.000 |
| Giặt sấy | wash_dry | 20.000 |
| Giặt ủi | wash_iron | 30.000 |

Từ 5 kg giảm 10%. Phiếu thường hẹn sau hai ngày. Chọn **Giặt gấp** để cộng 30% sau giảm giá và hẹn trong ngày. Làm tròn đến đồng ở bước cuối. Ví dụ, giặt sấy gấp 3 kg là 78.000 đ và 5 kg là 117.000 đ. Danh sách đánh dấu **GẤP**.

Mới nhận → Đang giặt → Chờ trả → Đã trả. Chỉ huỷ được khi mới nhận. Doanh thu tính theo ngày thực trả trên máy chủ.

## API

| Phương thức và đường dẫn | Công dụng |
|---|---|
| GET /api/orders | Tìm bằng q và lọc theo status |
| POST /api/orders | Tạo phiếu với customer, phone, service, weight và express (boolean, mặc định false) |
| POST /api/orders/:id/status | Gửi status tiếp theo hoặc cancelled khi mới nhận |
| GET /api/report | Tổng số phiếu đã trả và doanh thu, chọn date dạng YYYY-MM-DD hoặc mặc định hôm nay |

Mỗi phiếu trả về có trường `express`. Khi nâng cấp, máy chủ tự thêm cột này nếu thiếu và giữ nguyên giá cũ. Xem [bàn giao](docs/handover.md) và [nhật ký giao việc](docs/delegation-log.md).
