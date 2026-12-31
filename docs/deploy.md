# Hướng dẫn triển khai (Deploy)

Ứng dụng **Đặt phòng họp** gồm backend HTTP + SQLite (`node:sqlite`, không cần cài thêm driver C++) và frontend React/Vite được build thành tệp tĩnh trong `dist/` rồi phục vụ trực tiếp bởi `server/index.js`.

## 1. Yêu cầu môi trường

- **Node.js:** `>= 22.13.0` (kiểm tra bằng `node -v`).
- **Biến môi trường hỗ trợ:**
  - `PORT`: cổng lắng nghe (mặc định `5191`; các nền tảng như Render/Railway tự cấp biến này).
  - `DB_PATH`: đường dẫn tệp SQLite (mặc định `server/data.db`). Khi chạy trên cloud có ổ đĩa bền vững (Persistent Disk), đặt `DB_PATH` trỏ vào thư mục được gắn ổ đĩa (ví dụ `/var/data/booking.db`) để không mất dữ liệu sau mỗi lần redeploy.
  - `NOW_ISO` *(chỉ dùng cho kiểm thử tự động)*: không đặt biến này trên môi trường chạy thật.

> Lưu ý bảo mật: Không đưa tệp `.env`, mật khẩu, khóa API, token hay thư mục `node_modules/` vào kho Git.

## 2. Kiểm tra trước khi phát hành

```bash
git status
npm test
npm run build
```

Tất cả phải thành công (0 lỗi, 16/16 test qua, thư mục `dist/` được tạo sạch).

## 3. Chạy bản production tại máy (local)

```bash
npm install
npm run build
npm start
```

Kiểm tra nhanh tình trạng dịch vụ:
- Health check: `GET http://localhost:5191/api/health` -> `{"ok":true}`
- Giao diện web: `http://localhost:5191`

## 4. Triển khai lên nền tảng cloud (Render / Railway)

### Render (Web Service)
1. Kết nối repository GitHub `CNTT1_AIDD_Session12_BTVN`.
2. Chọn **Runtime:** `Node`, cấu hình phiên bản Node `>= 22.13.0` (tự nhận từ `package.json` mục `engines.node`).
3. **Build Command:** `npm install && npm run build`
4. **Start Command:** `npm start`
5. **Health Check Path:** `/api/health`
6. *(Khuyến nghị)* Gắn Persistent Disk tại `/var/data` và đặt biến môi trường `DB_PATH=/var/data/booking.db`.

### Railway
1. Tạo dự án mới từ repository GitHub.
2. Cấu hình build `npm install && npm run build` và start `npm start`.
3. Gắn Volume vào `/data` và đặt `DB_PATH=/data/booking.db`.

## 5. Kiểm tra sau triển khai

1. Mở `/api/health` xác nhận `{"ok":true}`.
2. Mở trang chủ, kiểm tra 3 tab `Đặt phòng`, `Phòng họp`, `Lịch của tôi`.
3. Kiểm tra dữ liệu bản `v0.1` vẫn hiển thị đầy đủ trên `Lịch của tôi`.
4. Thử hủy một lịch đã bắt đầu -> hệ thống từ chối và giữ nguyên trạng thái `Đã đặt`.
5. Tạo một lịch mới trong tương lai và hủy -> trạng thái đổi thành `Đã hủy`, khung giờ được mở lại.

## 6. Cách quay lại bản 0.1 (Rollback)

Nếu cần quay lại phiên bản `v0.1`:

```bash
git checkout v0.1
npm install
npm run build
npm start
```

Do bản `v0.2` không thay đổi cấu trúc bảng dữ liệu của `v0.1`, tệp CSDL `server/data.db` hoàn toàn tương thích ngược khi quay lại `v0.1`.
