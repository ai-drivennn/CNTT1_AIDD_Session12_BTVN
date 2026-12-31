export function getCurrentTime() {
  if (process.env.NOW_ISO) {
    const parsed = new Date(process.env.NOW_ISO);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return new Date();
}

export function parseBookingStartTime(date, startTime) {
  if (typeof date !== 'string' || typeof startTime !== 'string') return null;
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const timeMatch = /^(\d{2}):(\d{2})$/.exec(startTime);
  if (!dateMatch || !timeMatch) return null;

  const [, year, month, day] = dateMatch.map(Number);
  const [, hour, minute] = timeMatch.map(Number);
  return new Date(year, month - 1, day, hour, minute, 0, 0);
}

export function hasBookingStarted(booking, now = getCurrentTime()) {
  const start = parseBookingStartTime(booking?.date, booking?.startTime ?? booking?.start_time);
  if (!start) return false;
  return start.getTime() <= now.getTime();
}
