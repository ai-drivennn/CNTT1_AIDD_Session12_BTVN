import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => {
  app = await startTestServer({NOW_ISO: '2026-12-31T09:00:00'});
});
after(async () => {
  await app.stop();
});

test('hủy lịch chưa bắt đầu thành công và mở lại khung giờ để đặt mới', async () => {
  const createRes = await app.book({
    date: '2099-06-10',
    startTime: '09:00',
    endTime: '10:00',
    title: 'Lịch sẽ hủy hợp lệ',
  });
  assert.equal(createRes.status, 201);

  const created = (await app.listBookings()).find((item) => item.title === 'Lịch sẽ hủy hợp lệ');
  const cancelRes = await app.api(`/api/bookings/${created.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(cancelRes.status, 200);
  assert.equal(cancelRes.body.status, 'cancelled');

  const updated = (await app.listBookings()).find((item) => item.id === created.id);
  assert.equal(updated.status, 'cancelled');

  const rebookRes = await app.book({
    date: '2099-06-10',
    startTime: '09:00',
    endTime: '10:00',
    title: 'Đặt lại khung giờ đã mở',
  });
  assert.equal(rebookRes.status, 201);
});

test('từ chối hủy lịch đã hủy (scope single) với mã 409', async () => {
  await app.book({
    date: '2099-06-11',
    startTime: '09:00',
    endTime: '10:00',
    title: 'Lịch hủy hai lần',
  });
  const target = (await app.listBookings()).find((item) => item.title === 'Lịch hủy hai lần');

  const firstCancel = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(firstCancel.status, 200);

  const secondCancel = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(secondCancel.status, 409);
  assert.match(secondCancel.body.error || '', /đã được hủy/i);

  const afterSecond = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(afterSecond.status, 'cancelled');
});

test('từ chối hủy chuỗi lặp (scope following) từ một buổi đã hủy với mã 409', async () => {
  const createRes = await app.book({
    date: '2099-07-01',
    startTime: '14:00',
    endTime: '15:00',
    title: 'Chuỗi lặp hủy trùng',
    repeatWeekly: true,
    weeks: 2,
  });
  assert.equal(createRes.status, 201);

  const seriesItems = (await app.listBookings()).filter((item) => item.title === 'Chuỗi lặp hủy trùng');
  assert.equal(seriesItems.length, 2);

  const cancelFirst = await app.api(`/api/bookings/${seriesItems[0].id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(cancelFirst.status, 200);

  const cancelFollowingOnCancelled = await app.api(`/api/bookings/${seriesItems[0].id}/cancel`, 'PATCH', {
    scope: 'following',
  });
  assert.equal(cancelFollowingOnCancelled.status, 409);
  assert.match(cancelFollowingOnCancelled.body.error || '', /đã được hủy/i);

  const afterItems = (await app.listBookings()).filter((item) => item.title === 'Chuỗi lặp hủy trùng');
  assert.equal(afterItems[0].status, 'cancelled');
  assert.equal(afterItems[1].status, 'booked');
});

test('từ chối hủy lịch đã bắt đầu trong quá khứ với mã 409 và giữ nguyên trạng thái booked', async () => {
  await app.book({
    date: '2020-01-01',
    startTime: '09:00',
    endTime: '10:00',
    title: 'Lịch quá khứ',
  });
  const target = (await app.listBookings()).find((item) => item.title === 'Lịch quá khứ');

  const cancelRes = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(cancelRes.status, 409);
  assert.match(cancelRes.body.error || '', /đã bắt đầu/i);

  const after = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(after.status, 'booked');
});

test('từ chối hủy lịch có giờ bắt đầu đúng bằng thời điểm hiện tại (NOW_ISO)', async () => {
  await app.book({
    date: '2026-12-31',
    startTime: '09:00',
    endTime: '10:00',
    title: 'Lịch đúng giờ bắt đầu',
  });
  const target = (await app.listBookings()).find((item) => item.title === 'Lịch đúng giờ bắt đầu');

  const cancelRes = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(cancelRes.status, 409);
  assert.match(cancelRes.body.error || '', /đã bắt đầu/i);

  const after = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(after.status, 'booked');
});

test('vẫn cho phép hủy lịch bắt đầu ngay sau thời điểm hiện tại', async () => {
  await app.book({
    date: '2026-12-31',
    startTime: '09:01',
    endTime: '10:00',
    title: 'Lịch sắp bắt đầu',
    roomId: 2,
  });
  const target = (await app.listBookings()).find((item) => item.title === 'Lịch sắp bắt đầu');

  const cancelRes = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(cancelRes.status, 200);
  assert.equal(cancelRes.body.status, 'cancelled');
});

test('từ chối hủy chuỗi lặp (scope following) khi buổi được chọn đã bắt đầu và không đổi buổi nào', async () => {
  const createRes = await app.book({
    date: '2026-12-24',
    startTime: '09:00',
    endTime: '10:00',
    title: 'Chuỗi lặp đã bắt đầu',
    roomId: 3,
    repeatWeekly: true,
    weeks: 3,
  });
  assert.equal(createRes.status, 201);

  const seriesItems = (await app.listBookings()).filter((item) => item.title === 'Chuỗi lặp đã bắt đầu');
  assert.equal(seriesItems.length, 3);

  const cancelRes = await app.api(`/api/bookings/${seriesItems[0].id}/cancel`, 'PATCH', {scope: 'following'});
  assert.equal(cancelRes.status, 409);
  assert.match(cancelRes.body.error || '', /đã bắt đầu/i);

  const afterItems = (await app.listBookings()).filter((item) => item.title === 'Chuỗi lặp đã bắt đầu');
  assert.deepEqual(
    afterItems.map((item) => item.status),
    ['booked', 'booked', 'booked'],
  );
});

test('phản hồi từ chối trả về mã lỗi chuẩn và giữ nguyên dữ liệu mẫu từ bản 0.1', async () => {
  const seeded = (await app.listBookings()).find((item) => item.title === 'Họp nhóm tuần');
  assert.ok(seeded, 'Dữ liệu mẫu bản 0.1 phải tồn tại');
  assert.equal(seeded.status, 'booked');

  const startedRes = await app.api(`/api/bookings/${seeded.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(startedRes.status, 409);
  assert.equal(startedRes.body.code, 'BOOKING_ALREADY_STARTED');

  const stillSeeded = (await app.listBookings()).find((item) => item.id === seeded.id);
  assert.equal(stillSeeded.status, 'booked');

  await app.book({
    date: '2099-08-01',
    startTime: '10:00',
    endTime: '11:00',
    title: 'Lịch kiểm mã lỗi hủy trùng',
  });
  const futureBooking = (await app.listBookings()).find((item) => item.title === 'Lịch kiểm mã lỗi hủy trùng');
  assert.equal((await app.api(`/api/bookings/${futureBooking.id}/cancel`, 'PATCH', {scope: 'single'})).status, 200);

  const duplicateRes = await app.api(`/api/bookings/${futureBooking.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(duplicateRes.status, 409);
  assert.equal(duplicateRes.body.code, 'ALREADY_CANCELLED');
});
