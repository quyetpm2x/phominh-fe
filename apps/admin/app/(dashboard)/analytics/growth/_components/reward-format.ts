// Định dạng số cho khối "Hiệu quả thưởng & giới thiệu" (G11).

export const num = (value: number) => value.toLocaleString('vi-VN');

export const money = (value: number | null) => (value === null ? '—' : `${num(value)}đ`);

export const factor = (value: number | null) =>
  value === null ? '—' : (Math.round(value * 100) / 100).toLocaleString('vi-VN');
