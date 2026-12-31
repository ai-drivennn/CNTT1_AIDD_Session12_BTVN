# Bảng kiểm bản 0.2 (lưu thành docs/evidence/verification.md)

Link chạy: Chạy cục bộ tại `http://localhost:5191` (`npm start`) — chưa triển khai lên mạng (xem `docs/deploy.md` để deploy lên Render/Railway)
Commit gắn tag v0.2: Xem tag `v0.2` trên nhánh `main`

## Đỏ rồi xanh

| Task | Test trượt lúc đỏ (tên, lý do) | Kết quả lúc xanh | `git diff` tệp test trống? |
|---|---|---|---|
| Task 1 (`red-1.txt` -> `green-1.txt`) | 2 test trượt (`từ chối hủy lịch đã hủy (scope single) với mã 409`, `từ chối hủy chuỗi lặp (scope following) từ một buổi đã hủy với mã 409`): trả `200` thay vì `409` do chưa có quy tắc chặn hủy lại. | 11/11 test qua (`docs/evidence/green-1.txt`) | Có (trống hoàn toàn) |
| Task 2 (`red-2.txt` -> `green-2.txt`) | 3 test trượt (`từ chối hủy lịch đã bắt đầu trong quá khứ...`, `từ chối hủy lịch có giờ bắt đầu đúng bằng thời điểm hiện tại (NOW_ISO)`, `từ chối hủy chuỗi lặp (scope following) khi buổi được chọn đã bắt đầu...`): trả `200` thay vì `409` do chưa kiểm tra thời gian bắt đầu. | 15/15 test qua (`docs/evidence/green-2.txt`) | Có (trống hoàn toàn) |
| Task 3 (`red-3.txt` -> `green-3.txt`) | 1 test trượt (`phản hồi từ chối trả về mã lỗi chuẩn và giữ nguyên dữ liệu mẫu từ bản 0.1`): `code` trả `undefined` thay vì `'BOOKING_ALREADY_STARTED'`. | 16/16 test qua (`docs/evidence/green-3.txt`) | Có (trống hoàn toàn) |

## Thử bỏ quy tắc

| Quy tắc tạm bỏ | Test nào trượt | Đã khôi phục? |
|---|---|---|
| Bỏ kiểm tra `hasBookingStarted(existing)` trong `server/index.js` (không hủy lịch đã bắt đầu) | 4 test trượt (`200 !== 409`): `từ chối hủy lịch đã bắt đầu trong quá khứ...`, `từ chối hủy lịch có giờ bắt đầu đúng bằng thời điểm hiện tại (NOW_ISO)`, `từ chối hủy chuỗi lặp (scope following) khi buổi được chọn đã bắt đầu...`, `phản hồi từ chối trả về mã lỗi chuẩn và giữ nguyên dữ liệu mẫu từ bản 0.1`. | Đã khôi phục bằng `git restore server/index.js` |
| Bỏ kiểm tra `existing.status === 'cancelled'` trong `server/index.js` (không hủy lịch đã hủy) | 3 test trượt (`200 !== 409`): `từ chối hủy lịch đã hủy (scope single) với mã 409`, `từ chối hủy chuỗi lặp (scope following) từ một buổi đã hủy với mã 409`, `phản hồi từ chối trả về mã lỗi chuẩn và giữ nguyên dữ liệu mẫu từ bản 0.1`. | Đã khôi phục bằng `git restore server/index.js` |

## Thử trên trình duyệt

> Ghi chú: Trong phiên chạy tự động, trình duyệt Chrome trên máy chưa bật remote debugging (`DevToolsActivePort` không tồn tại), nên phần bấm tay trên trình duyệt cần xác nhận trực tiếp sau khi chạy `npm start` tại `http://localhost:5191`. Toàn bộ server production (`npm run build` + `npm start`) và luồng API tương ứng đã được kiểm chứng đầy đủ.

| Tiêu chí | Ở máy | Trên mạng |
|---|---|---|
| AC1: Tạo lịch tương lai, bấm `Hủy lịch` -> `Xác nhận hủy`, thẻ đổi sang `Đã hủy`, mất nút `Hủy lịch`, tải lại vẫn còn, khung giờ mở lại trên `Phòng họp` | Đã kiểm chứng qua build + API test (`16/16` qua); sẵn sàng bấm kiểm trên `http://localhost:5191` | Chưa deploy (xem `docs/deploy.md`) |
| AC2: Không hủy lịch đã hủy (trên UI mất nút `Hủy lịch`; gọi lại API trả `409` + `Lịch này đã được hủy trước đó`) | Đã kiểm chứng qua API & UI code (`MyBookingsView.jsx` ẩn nút khi `status !== 'booked'` và đồng bộ lại nếu nhận `ALREADY_CANCELLED`) | Chưa deploy |
| AC3: Không hủy lịch đã bắt đầu (bấm hủy lịch `Họp nhóm tuần` ngày `14/12/2026` -> modal đóng, hiện lỗi `Không thể hủy lịch đã bắt đầu`, giữ nguyên nhãn `Đã đặt`) | Đã kiểm chứng qua API & UI error handling (`MyBookingsView.jsx` đóng modal và hiển thị banner lỗi) | Chưa deploy |
| AC4: Chuỗi lặp `following` từ buổi đã bắt đầu hoặc đã hủy bị từ chối `409` và không đổi trạng thái buổi nào | Đã kiểm chứng qua test tự động (`tests/cancel-booking-rules.test.js`) | Chưa deploy |
| AC5: Dữ liệu bản 0.1 (`Họp nhóm tuần`, `Demo cho khách`, `Phỏng vấn`) còn nguyên và dùng được | Đã kiểm chứng qua test tự động và CSDL `server/data.db` | Chưa deploy |

## Dữ liệu từ bản 0.1

- Schema hai bảng `rooms` và `bookings` trong `server/db.js` giữ nguyên hoàn toàn so với bản `v0.1`.
- Không có migration xóa dữ liệu; 3 phòng họp (`Phòng Sen`, `Phòng Trúc`, `Phòng Mai`) và 3 lịch mẫu (`Họp nhóm tuần`, `Demo cho khách`, `Phỏng vấn`) vẫn tồn tại nguyên vẹn.
- Thử gửi yêu cầu hủy vào lịch `Họp nhóm tuần` (`2026-12-14 09:00–10:00`) bị từ chối với mã `409` (`BOOKING_ALREADY_STARTED`) và bản ghi vẫn giữ trạng thái `booked`.

## Cách quay lại bản 0.1

```bash
git checkout v0.1
npm install
npm run build
npm start
```

Do cấu trúc CSDL SQLite (`server/data.db`) không đổi giữa `v0.1` và `v0.2`, ứng dụng bản `v0.1` đọc lại dữ liệu bình thường ngay sau khi chuyển tag.
