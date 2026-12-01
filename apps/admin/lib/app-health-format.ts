// Chỉ import kiểu (bị xoá khi chạy) để node --test nạp trực tiếp được.

import type { Tone } from './types';

export function formatRate(rate: number | null, digits = 1): string {
  if (rate === null) return '—';
  return `${(rate * 100).toLocaleString('vi-VN', { maximumFractionDigits: digits })}%`;
}

export function formatNumber(value: number | null, digits = 1): string {
  return value === null ? '—' : value.toLocaleString('vi-VN', { maximumFractionDigits: digits });
}

export function formatMs(ms: number | null): string {
  if (ms === null) return '—';
  return ms < 1000
    ? `${ms} ms`
    : `${(ms / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} giây`;
}

/**
 * Ngưỡng theo thông lệ app di động: không crash từ 99,5% là tốt, dưới 98% là xấu;
 * phiên đóng bất thường trên 20% đáng lo; khởi động p50 trên 3 giây là chậm.
 */
export function crashFreeTone(rate: number | null): 'ok' | 'warn' | 'bad' | 'neutral' {
  if (rate === null) return 'neutral';
  return rate >= 0.995 ? 'ok' : rate >= 0.98 ? 'warn' : 'bad';
}

export function abnormalTone(rate: number | null): 'ok' | 'warn' | 'bad' | 'neutral' {
  if (rate === null) return 'neutral';
  return rate <= 0.05 ? 'ok' : rate <= 0.2 ? 'warn' : 'bad';
}

export function coldStartTone(ms: number | null): Tone {
  if (ms === null) return 'neutral';
  return ms <= 2000 ? 'ok' : ms <= 3000 ? 'warn' : 'bad';
}

/** Dưới 80% thường do token hết hạn hoặc cấu hình Firebase sai. */
export function deliveryTone(rate: number | null): Tone {
  if (rate === null) return 'neutral';
  return rate >= 0.95 ? 'ok' : rate >= 0.8 ? 'warn' : 'bad';
}

export function serverErrorTone(rate: number | null): Tone {
  if (rate === null) return 'neutral';
  return rate <= 0.01 ? 'ok' : rate <= 0.05 ? 'warn' : 'bad';
}

export function latencyTone(label: string | null): Tone {
  if (label === null) return 'neutral';
  if (label.startsWith('≥')) return 'bad';
  return label === '< 3 giây' ? 'warn' : 'ok';
}

/** Sai số GPS trên 100 m dễ làm lệch khu ở nơi nhà cao tầng. */
export function gpsTone(rate: number | null): Tone {
  if (rate === null) return 'neutral';
  return rate <= 0.1 ? 'ok' : rate <= 0.25 ? 'warn' : 'bad';
}
