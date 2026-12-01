// Đã kiểm cho người mù màu đỏ–lục và lam–vàng. Gán theo thứ tự cố định, không xoay vòng.
// Hổ phách tương phản nền dưới 3:1 nên luôn đi kèm bảng số hoặc chú giải chữ.
export const SERIES_COLORS = ['#b5305a', '#eda100', '#2a78d6'] as const;

/** Khớp `admin-wine` / `stone` ở tailwind.config.ts, cho nơi cần màu dạng chuỗi: SVG, bản đồ, style. */
export const WINE_HEX = {
  wine: '#881144',
  raspberry: '#B5305A',
  rose: '#C24366',
  stone400: '#C7A3A5',
} as const;
