# Plan: Quy tắc từ chối khi hủy lịch đặt phòng (v0.2)

## Bối cảnh

Bản `v0.1` (`starter-booking-app`) đã có tính năng hủy lịch đặt phòng bằng cách đổi trạng thái từ `booked` sang `cancelled`. Tuy nhiên, API `PATCH /api/bookings/:id/cancel` hiện chưa kiểm tra các trường hợp phải từ chối:
- Hủy một lịch đã ở trạng thái `cancelled` vẫn trả về `200 OK`.
- Hủy một lịch đã đến giờ bắt đầu hoặc đã qua trong quá khứ vẫn cho phép đổi sang `cancelled`.

Bản `v0.2` bổ sung quy tắc từ chối khi hủy lịch theo quy trình TDD (Đỏ -> Xanh -> Kiểm chứng bỏ quy tắc -> Kiểm thử trên trình duyệt), đảm bảo giữ nguyên toàn bộ dữ liệu hiện có từ bản `v0.1`.

## Tiêu chí nghiệm thu (Acceptance Criteria)

### AC1 (Chấp nhận): Hủy lịch chưa bắt đầu thành công và mở lại khung giờ
- **Làm gì:** Tạo một lịch đặt phòng trong tương lai (ví dụ: Phòng Sen, ngày `2099-06-10`, `09:00–10:00`, trạng thái `booked`). Vào màn `Lịch của tôi`, bấm `Hủy lịch` rồi bấm `Xác nhận hủy` (hoặc gọi `PATCH /api/bookings/:id/cancel` với `{"scope":"single"}`).
- **Thấy gì:** API trả `200`, bản ghi không bị xóa mà đổi `status` thành `cancelled`. Trên giao diện, thẻ lịch chuyển nhãn sang `Đã hủy`, nút `Hủy lịch` biến mất; tải lại trang thẻ `Đã hủy` vẫn còn. Trên màn `Phòng họp` ngày `10/06/2099`, khung giờ `09:00–10:00` không còn bị khóa và có thể đặt lại.

### AC2 (Từ chối): Không hủy lịch đã hủy
- **Làm gì:** Với một lịch đã ở trạng thái `cancelled` (ví dụ lịch vừa hủy ở AC1), gửi tiếp yêu cầu `PATCH /api/bookings/:id/cancel` với `{"scope":"single"}` (hoặc `{"scope":"following"}`).
- **Thấy gì:** API trả `409 Conflict` kèm JSON `{"error": "Lịch này đã được hủy trước đó"}`. Bản ghi trong CSDL giữ nguyên trạng thái `cancelled`. Trên giao diện, thẻ `Đã hủy` không hiển thị nút `Hủy lịch`; nếu thao tác cũ/trùng gửi lên server vẫn nhận thông báo lỗi tiếng Việt rõ ràng.

### AC3 (Từ chối): Không hủy lịch đã bắt đầu
- **Làm gì:** Với một lịch đang ở trạng thái `booked` nhưng thời điểm bắt đầu đã qua hoặc đúng bằng thời điểm hiện tại (ví dụ: lịch `2020-01-01 09:00–10:00`, hoặc lịch mẫu v0.1 ngày `14/12/2026 09:00–10:00` khi thời điểm hiện tại là `31/12/2026`, hoặc lịch có thời điểm bắt đầu bằng mốc `NOW_ISO`). Bấm `Hủy lịch` -> `Xác nhận hủy` trên trình duyệt hoặc gọi `PATCH /api/bookings/:id/cancel`.
- **Thấy gì:** API trả `409 Conflict` kèm JSON `{"error": "Không thể hủy lịch đã bắt đầu"}`. Bản ghi trong CSDL vẫn giữ nguyên `status = 'booked'`. Trên giao diện, hộp thoại xác nhận đóng lại, hiển thị thông báo lỗi `Không thể hủy lịch đã bắt đầu` và thẻ lịch vẫn giữ nhãn `Đã đặt`.

### AC4 (Từ chối & Chuỗi lặp): Chuỗi lặp tôn trọng quy tắc từ chối
- **Làm gì:** Tạo một chuỗi lặp hằng tuần gồm 3 buổi, trong đó buổi đầu đã bắt đầu hoặc đã hủy; gửi `PATCH /api/bookings/:id/cancel` với `{"scope":"following"}` vào buổi đã bắt đầu (hoặc đã hủy) đó.
- **Thấy gì:** API trả `409 Conflict` với thông báo lỗi tương ứng và không thay đổi trạng thái của bất kỳ buổi nào trong chuỗi. Khi gửi `{"scope":"following"}` vào một buổi chưa bắt đầu ở trạng thái `booked`, các buổi `booked` từ buổi đó trở đi (chưa bắt đầu) mới bị hủy và trả `200`.

### AC5 (Bảo toàn dữ liệu bản 0.1): Giữ nguyên dữ liệu hiện có
- **Làm gì:** Khởi động ứng dụng bản `v0.2` trên cùng tệp CSDL `server/data.db` từ bản `v0.1`.
- **Thấy gì:** Toàn bộ phòng họp (`Phòng Sen`, `Phòng Trúc`, `Phòng Mai`) và các lịch đã tạo từ bản `v0.1` (`Họp nhóm tuần`, `Demo cho khách`, `Phỏng vấn`) vẫn còn nguyên vẹn, xem được trên giao diện và API.

## Cách giữ dữ liệu đang có

- Không thay đổi cấu trúc bảng `rooms` và `bookings` theo hướng phá vỡ tương thích, không xóa hoặc reset `server/data.db`.
- Các quy tắc từ chối chỉ kiểm tra trên các cột sẵn có (`status`, `date`, `start_time`, `series_id`).
- Kiểm thử tự động tiếp tục dùng cơ sở dữ liệu tạm (`mkdtempSync` qua `DB_PATH` trong `tests/support/app-server.js`), hoàn toàn tách biệt với `server/data.db`.

## Danh sách task nhỏ (TDD)

### Task 1: Từ chối hủy lịch đã hủy (409 Conflict)
- **Test cần viết (`tests/cancel-booking-rules.test.js`):**
  - Hủy lịch chưa bắt đầu thành công (`200`), đổi trạng thái sang `cancelled`, khung giờ được mở lại để đặt mới.
  - Hủy lại chính lịch đã hủy đó (cả `scope: 'single'` và `scope: 'following'`) bị từ chối với mã `409` và thông báo lỗi chứa nội dung lịch đã được hủy.
- **Cài đặt:** Cập nhật handler `PATCH /api/bookings/:id/cancel` trong `server/index.js` để trả `409` khi `existing.status === 'cancelled'`.
- **Cách kiểm trên trình duyệt:** Tạo một lịch mới trong tương lai, hủy trên màn `Lịch của tôi`, kiểm tra thẻ chuyển `Đã hủy`, nút `Hủy lịch` biến mất, tải lại trang thẻ vẫn còn, và đặt lại đúng khung giờ đó thành công.

### Task 2: Từ chối hủy lịch đã bắt đầu (409 Conflict)
- **Test cần viết (`tests/cancel-booking-rules.test.js`):**
  - Hủy lịch có thời điểm bắt đầu trong quá khứ (so với thời điểm hiện tại / `NOW_ISO`) bị từ chối `409`, giữ nguyên `status = 'booked'`.
  - Hủy lịch có thời điểm bắt đầu đúng bằng thời điểm hiện tại (`start == now`) cũng bị từ chối `409`.
  - Hủy lịch có thời điểm bắt đầu ngay sau thời điểm hiện tại (`start > now`) vẫn thành công `200`.
  - Hủy chuỗi lặp (`scope: 'following'`) từ một buổi đã bắt đầu bị từ chối `409` và không hủy các buổi còn lại.
- **Cài đặt:** Tạo module `server/booking-rules.js` với hàm `hasBookingStarted(booking, referenceDate)` (hỗ trợ biến môi trường `NOW_ISO` để test xác định), áp dụng trong `server/index.js` trước khi cập nhật CSDL.
- **Cách kiểm trên trình duyệt:** Trên màn `Lịch của tôi`, thử bấm `Hủy lịch` -> `Xác nhận hủy` với lịch đã qua (`Họp nhóm tuần` ngày `14/12/2026`), kiểm tra hệ thống từ chối và lịch vẫn ở trạng thái `Đã đặt`.

### Task 3: Cải thiện phản hồi lỗi từ chối trên giao diện `Lịch của tôi`
- **Test cần viết (`tests/cancel-booking-rules.test.js`):**
  - Xác nhận API trả về đầy đủ JSON `{error}` bằng tiếng Việt cho cả hai quy tắc từ chối và dữ liệu lịch cũ từ v0.1 không bị thay đổi khi yêu cầu hủy bị từ chối.
- **Cài đặt:** Cập nhật `src/MyBookingsView.jsx` để khi yêu cầu hủy bị từ chối (`!response.ok`), đóng hộp thoại xác nhận, hiển thị thông báo lỗi rõ ràng ở đầu màn hình và đồng bộ lại danh sách lịch từ API.
- **Cách kiểm trên trình duyệt:** Bấm hủy lịch đã bắt đầu trên màn `Lịch của tôi`, xác nhận hộp thoại đóng, banner lỗi tiếng Việt hiển thị rõ ràng, thẻ lịch vẫn giữ trạng thái `Đã đặt`, không có lỗi console.
