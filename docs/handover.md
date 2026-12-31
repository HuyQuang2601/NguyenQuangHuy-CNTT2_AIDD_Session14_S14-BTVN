# Bàn giao Giặt Là Cô Ba

Nguyễn Quang Huy · CNTT2 · 31/12/2026

## App làm gì

Nhân viên nhận đồ, báo giá, lập và tìm phiếu theo tên, điện thoại hoặc trạng thái. Khi trả đồ, máy chủ ghi ngày trả thực tế để cộng doanh thu ngày đó. Ngày hẹn không quyết định doanh thu.

## Cách chạy và kiểm

Dùng Node.js từ 22.13. Trong thư mục chứa package.json, chạy lần lượt `npm install`, `npm run build`, `npm start`. Mở http://localhost:4310. Chạy `node --test` ở terminal khác (cần cổng 14310 trống). Test dùng SQLite riêng. Muốn thử tay mà không ghi vào sổ thật, đặt `$env:DB_PATH=':memory:'` trong cửa sổ PowerShell riêng trước khi chạy máy chủ. Dữ liệu thử mất khi tắt.

## Sơ đồ

```mermaid
flowchart TD
  UI["React · App.jsx"] -->|GET và POST /api/orders| API["Node HTTP · server.js"]
  UI -->|POST trạng thái| API
  UI -->|GET /api/report| API
  API <-->|Đọc và ghi| DB[(SQLite · shop.db · orders)]
  API -->|JSON| UI
  API -->|Tạo phiếu| R["Mới nhận · received"]
  R --> W["Đang giặt · washing"]
  R --> C["Đã huỷ · cancelled"]
  W --> P["Chờ trả · ready"]
  P --> D["Đã trả · delivered"]
  D --> T["Tính doanh thu theo delivered_date"]
```

### Đối chiếu bản gốc e4b4927

| Nhận định | Bằng chứng kiểm tra | Kết quả |
|---|---|---|
| Máy chủ dùng cổng 4310 | Chạy npm start và mở Chrome ở localhost:4310 | Đúng, hiện Giặt Là Cô Ba |
| Bảng trống được thêm bốn phiếu | GET /api/orders trả 4 dòng trước khi thử, ảnh trước lưu có #4 chị Hạnh | Đúng |
| Báo cáo chỉ cộng phiếu đã trả hôm nay | So điều kiện trong server.js dòng 107–112 với #1 và dòng doanh thu trên web | Đúng, 1 phiếu 45.000 đ |
| Phiếu thường hẹn sau hai ngày | Xem #5 trên ảnh sau lưu | Đúng, nhận 31/12/2026 và hẹn 02/01/2027 |

## README cũ sai ở đâu

- package.json không có script server. Phải build giao diện rồi chạy npm start. Cổng mặc định là 4310 thay vì 3000 (server.js dòng 9).
- SQLite dùng shop.db hoặc DB_PATH (dòng 10). Hướng dẫn xoá data.json sai và không nên xoá sổ thật.
- README ghi từ 10 kg. Bảng giá và App.jsx ghi từ 5 kg. Máy chủ cũ bỏ sót đúng 5 kg (dòng 59).
- Danh sách trạng thái thiếu Chờ trả và nhánh huỷ khi mới nhận (dòng 98–100).
- Xuất CSV tháng đã bị bỏ (dòng 115). Web hiển thị báo cáo ngày.

## Phiếu lỗi #7

Trên bản gốc, nhập Test 5 kg, 0900000000, Giặt sấy, 5 kg. [Trước khi lưu](evidence/bug-preview.png) hiện 90.000 đ. Bấm Lưu phiếu, [phiếu #5](evidence/bug-saved.png) ghi 100.000 đ.

Hai nơi tự tính tiền. Giao diện tính cả mốc 5, máy chủ dùng dấu lớn hơn nên thu đủ giá tại mốc này cho cả ba dịch vụ. Commit 17cc331 đổi điều kiện thành `>= 5`. Cùng một test POST kiểm 4,9 / 5 / 5,1 kg, chạy bằng node --test.

```text
✖ discount starts at exactly 5 kg
100000 !== 90000
ℹ pass 0
ℹ fail 1

✔ discount starts at exactly 5 kg
ℹ pass 1
ℹ fail 0
```

Giữ nguyên phiếu #4 chị Hạnh 100.000 đ. Cô Ba quyết định đối soát và hoàn chênh lệch 10.000 đ nếu đã thu dư. Khi rà phiếu 5 kg cũ, loại phiếu thử #5 khỏi đối soát.

Kiểm lại bằng Chrome với SQLite trong bộ nhớ, [tạm tính](evidence/fixed-preview.png) và [phiếu mới](evidence/fixed-saved.png) cùng ghi 90.000 đ. ID #5 ở lần kiểm này thuộc cơ sở dữ liệu tạm.

## Yêu cầu đổi giặt gấp

Sau khi duyệt kế hoạch, thêm ô Giặt gấp và nhãn GẤP. React và Node cùng gọi calculateTotal trong src/pricing.js. Từ 5 kg giảm 10%, sau đó tăng 30% nếu gấp rồi làm tròn một lần. Máy chủ tự tính lại, hẹn ngày nhận hoặc sau hai ngày theo giờ địa phương. POST /api/orders cho phép bỏ express (false), từ chối kiểu khác boolean. Tạo phiếu, lấy danh sách và chuyển trạng thái đều trả express.

### Kiểm tra nâng cấp

1. Dừng tiến trình bản gốc. Sao chép shop.db sang ../shop-before-express.db ngoài repo. Get-FileHash cho cùng SHA-256 ở cả hai tệp.
2. Khi khởi động, server.js kiểm tra PRAGMA table_info(orders). Chỉ khi thiếu mới thêm express INTEGER NOT NULL DEFAULT 0. Không cập nhật total. Khởi động lại trên cùng tệp vẫn thành công.
3. Trên Chrome, [tạm tính 117.000 đ](evidence/express-preview.png) khớp [phiếu #6 có nhãn GẤP](evidence/express-saved.png), nhận và hẹn 31/12/2026. Ô chọn được bỏ đánh dấu sau lưu.
4. Đọc hai tệp SQLite ở chế độ chỉ đọc, ghép theo id. Cả 5 dòng ban đầu khớp từng trường và có express bằng 0. Sau thử có 6 dòng, #5 và #6 là phiếu thử. Test API kiểm thêm ví dụ 3 kg giặt sấy gấp 78.000 đ, ba dịch vụ, ngày hẹn, đọc lại, chuyển trạng thái và kiểu dữ liệu.

### Quay lại bản trước

Dừng máy chủ, sao lưu riêng sổ hiện tại. Dùng `git switch --detach a3ba0e2`, chạy `npm ci` và `npm run build`. Nếu chưa có giao dịch mới, sao chép bản dự phòng về đúng DB_PATH rồi chạy `npm start`. Nếu đã có giao dịch mới, không chép đè. Giữ sổ mới vì bản cũ truy vấn được bảng có thêm cột. Đối soát và ghi riêng danh sách phiếu gấp trước khi quay lại vì giao diện cũ không hiện nhãn. Kiểm tra số phiếu, tổng tiền và ngày hẹn trước khi mở quầy. Dùng `git switch main` để trở về nhánh mới rồi build lại.

## Kết quả review độc lập

Phiên review chỉ báo cáo hai điểm. Đã khôi phục tạm tính 0 đ khi nhập −1 kg và kiểm tra trên Chrome. Test nâng cấp tạo bảng chưa có express với phiếu #42 riêng để nhận ra trường hợp mất dữ liệu rồi sinh lại phiếu mẫu. Giá lịch sử 100.000 đ, ngày và trạng thái đều giữ nguyên. Chạy node --test đạt 5/5 kể cả test con. Build thành công.

## Rủi ro và nợ kỹ thuật

- Bảng trống tự thêm dữ liệu mẫu, có thể làm sai báo cáo khi triển khai cho tiệm mới.
- Ứng dụng chưa phân quyền. Chỉ chạy trong môi trường tin cậy vì danh sách có số điện thoại khách.
- Ngày nhận và ngày trả phụ thuộc đồng hồ máy chủ. Kiểm tra múi giờ khi đổi máy.
- Máy chủ tải toàn bộ phiếu rồi mới lọc. Khi lượng phiếu tăng, cân nhắc lọc và phân trang trong SQLite.
