# Ứng dụng Đặt phòng họp (v0.2)

- **Bản chạy cục bộ (local):** `http://localhost:5191` (chạy bằng `npm install && npm run build && npm start`)
- **Trạng thái bản trên mạng:** Chưa triển khai lên máy chủ công khai (chạy cục bộ do chưa cấu hình tài khoản nền tảng hosting; đã chuẩn bị sẵn quy trình triển khai tại [docs/deploy.md](docs/deploy.md) để đưa lên Render/Railway với Node.js >= 22.13).
- **Tag phát hành:** `v0.1` (bản gốc `starter-booking-app`) -> `v0.2` (bổ sung quy tắc từ chối khi hủy lịch theo TDD).

## Tính năng bản 0.2

Phát triển từ `starter-booking-app` (`v0.1`), bản `v0.2` bổ sung các quy tắc từ chối khi hủy lịch đặt phòng theo quy trình TDD (Plan -> Đỏ -> Xanh -> Thử bỏ quy tắc -> Kiểm thử):

1. **Không hủy lịch đã hủy:** Gửi yêu cầu hủy (`single` hoặc `following`) vào lịch đã ở trạng thái `cancelled` trả về `409 Conflict` kèm mã lỗi `ALREADY_CANCELLED` và thông báo tiếng Việt rõ ràng.
2. **Không hủy lịch đã bắt đầu:** Gửi yêu cầu hủy (`single` hoặc `following`) vào lịch có thời điểm bắt đầu nhỏ hơn hoặc bằng thời điểm hiện tại trả về `409 Conflict` kèm mã lỗi `BOOKING_ALREADY_STARTED`, giữ nguyên trạng thái `booked` và không ảnh hưởng các buổi khác trong chuỗi lặp.
3. **Phản hồi giao diện rõ ràng:** Trên màn `Lịch của tôi`, khi hủy bị từ chối, hộp thoại xác nhận tự đóng, hiển thị thông báo lỗi tiếng Việt rõ ràng và đồng bộ lại trạng thái lịch.
4. **Giữ nguyên dữ liệu bản 0.1:** Không thay đổi schema phá vỡ tương thích, giữ nguyên toàn bộ phòng họp và lịch đặt sẵn có trong `server/data.db`.

## Yêu cầu môi trường & Cách chạy

- **Node.js:** `>= 22.13.0` (sử dụng `node:sqlite` tích hợp sẵn).

```bash
npm install
npm run build
npm start
```

Mở trình duyệt tại `http://localhost:5191`.

### Chạy kiểm thử tự động

```bash
npm test
```

## Tài liệu & Bằng chứng Session 12

- Kế hoạch TDD & Tiêu chí nghiệm thu: [docs/plans/cancel-booking-rules.md](docs/plans/cancel-booking-rules.md)
- Nhật ký giao việc cho AI: [docs/delegation-log.md](docs/delegation-log.md)
- Bảng kiểm bản 0.2: [docs/evidence/verification.md](docs/evidence/verification.md)
- Kết quả Đỏ / Xanh: `docs/evidence/red-1.txt`, `green-1.txt`, `red-2.txt`, `green-2.txt`, `red-3.txt`, `green-3.txt`
- Hướng dẫn triển khai: [docs/deploy.md](docs/deploy.md)
- Lịch sử phiên bản: [CHANGELOG.md](CHANGELOG.md)
