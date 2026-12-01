// Định dạng số liệu khối Sức khoẻ app (A2). Không import gì để node --test nạp trực tiếp được.

/** Tỉ lệ 0..1 → "33,1%"; chưa có mẫu → "—". */
export function formatRate(rate: number | null, digits = 1): string {
  if (rate === null) return '—';
  return `${(rate * 100).toLocaleString('vi-VN', { maximumFractionDigits: digits })}%`;
}

/** Số có thể trống → "—". */
export function formatNumber(value: number | null, digits = 1): string {
  return value === null ? '—' : value.toLocaleString('vi-VN', { maximumFractionDigits: digits });
}

/** Mili giây → "1,2 giây" / "850 ms". */
export function formatMs(ms: number | null): string {
  if (ms === null) return '—';
  return ms < 1000
    ? `${ms} ms`
    : `${(ms / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} giây`;
}

/**
 * Mức đánh giá để tô màu: ổn / cần để ý / xấu. Ngưỡng theo thông lệ app di động: không crash ≥ 99,5% là tốt, < 98% là
 * xấu; phiên đóng bất thường > 20% đáng lo; khởi động p50 > 3 giây là chậm.
 */
export function crashFreeTone(rate: number | null): 'ok' | 'warn' | 'bad' | 'neutral' {
  if (rate === null) return 'neutral';
  return rate >= 0.995 ? 'ok' : rate >= 0.98 ? 'warn' : 'bad';
}

export function abnormalTone(rate: number | null): 'ok' | 'warn' | 'bad' | 'neutral' {
  if (rate === null) return 'neutral';
  return rate <= 0.05 ? 'ok' : rate <= 0.2 ? 'warn' : 'bad';
}

export function coldStartTone(ms: number | null): 'ok' | 'warn' | 'bad' | 'neutral' {
  if (ms === null) return 'neutral';
  return ms <= 2000 ? 'ok' : ms <= 3000 ? 'warn' : 'bad';
}

type Tone = 'ok' | 'warn' | 'bad' | 'neutral';

/** Gửi thông báo thành công: ≥ 95% ổn, < 80% xấu (token hết hạn / cấu hình Firebase sai). */
export function deliveryTone(rate: number | null): Tone {
  if (rate === null) return 'neutral';
  return rate >= 0.95 ? 'ok' : rate >= 0.8 ? 'warn' : 'bad';
}

/** Lỗi server (5xx) trên tổng request: ≤ 1% ổn, > 5% xấu. */
export function serverErrorTone(rate: number | null): Tone {
  if (rate === null) return 'neutral';
  return rate <= 0.01 ? 'ok' : rate <= 0.05 ? 'warn' : 'bad';
}

/** p95 thời gian xử lý (nhãn khoảng): dưới 1 giây ổn, dưới 3 giây cần để ý, từ 3 giây xấu. */
export function latencyTone(label: string | null): Tone {
  if (label === null) return 'neutral';
  if (label.startsWith('≥')) return 'bad';
  return label === '< 3 giây' ? 'warn' : 'ok';
}

/** % bài đăng có sai số GPS > 100 m: ≤ 10% ổn, > 25% xấu (dễ lệch khu ở nơi nhà cao tầng). */
export function gpsTone(rate: number | null): Tone {
  if (rate === null) return 'neutral';
  return rate <= 0.1 ? 'ok' : rate <= 0.25 ? 'warn' : 'bad';
}
