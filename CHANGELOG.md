# Changelog

Tất cả các thay đổi đáng chú ý của dự án **Đặt phòng họp** được ghi nhận tại đây.

## [v0.2] - 2026-12-31

### Thêm mới (Added)
- Bổ sung quy tắc từ chối hủy lịch đã hủy (`PATCH /api/bookings/:id/cancel` trả về `409 Conflict`, mã lỗi `ALREADY_CANCELLED`).
- Bổ sung quy tắc từ chối hủy lịch đã bắt đầu (`start <= now`, áp dụng cho cả hủy lẻ `single` và hủy chuỗi lặp `following`, trả về `409 Conflict`, mã lỗi `BOOKING_ALREADY_STARTED`).
- Thêm module `server/booking-rules.js` chứa logic kiểm tra thời điểm bắt đầu (`hasBookingStarted`, `parseBookingStartTime`, `getCurrentTime` hỗ trợ `NOW_ISO` cho kiểm thử xác định).
- Thêm bộ kiểm thử tự động `tests/cancel-booking-rules.test.js` (8 test mới, nâng tổng số lên 16 test).
- Thêm tài liệu kế hoạch TDD (`docs/plans/cancel-booking-rules.md`), hướng dẫn triển khai (`docs/deploy.md`), nhật ký giao việc (`docs/delegation-log.md`), và bằng chứng Đỏ/Xanh + bảng kiểm (`docs/evidence/`).

### Cải thiện (Changed)
- Cập nhật `src/MyBookingsView.jsx` để đóng hộp thoại xác nhận khi hủy bị từ chối, hiển thị rõ thông báo lỗi tiếng Việt ở đầu màn hình và đồng bộ lại danh sách nếu lịch đã bị hủy trước đó.

### Bảo toàn dữ liệu (Data Compatibility)
- Không thay đổi cấu trúc bảng `rooms` và `bookings`; toàn bộ dữ liệu tạo từ bản `v0.1` vẫn nguyên vẹn và sử dụng được trên bản `v0.2`.

## [v0.1] - 2026-12-31

### Khởi tạo (Initial)
- Khởi tạo từ `starter-booking-app` với đầy đủ 3 màn hình (`Đặt phòng`, `Phòng họp`, `Lịch của tôi`), hỗ trợ đặt phòng đơn, đặt lặp hằng tuần, hủy lịch đổi trạng thái, và 8 test cơ bản (`tests/booking-basics.test.js`).
