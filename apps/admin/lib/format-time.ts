const FORMAT = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  hour: '2-digit',
  minute: '2-digit',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

/** "15:55 24/11/2026" — giờ phút trước, không kèm giây (đủ cho kiểm duyệt, dễ đọc hơn). */
export function formatDateTime(iso: string): string {
  return FORMAT.format(new Date(iso));
}
