import type { Config } from 'tailwindcss';

const config: Config = {
  // Preset chung là CommonJS (module.exports) — Tailwind nạp config qua jiti nên require là cách chuẩn ở đây.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  presets: [require('@pho-minh/ui/tailwind-preset')],
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    '../../packages/ui/src/**/*.{ts,tsx}',
  ],
  // Hover chỉ áp dụng trên thiết bị có chuột — tránh trạng thái hover "dính" sau khi chạm trên điện thoại.
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      // Các bước lẻ (18px, 22px, 26px, 34px, 52px) mà trang đang dùng nhưng thang Tailwind 3 mặc
      // định không có — thiếu khai báo thì class như mt-4.5/gap-13 không sinh CSS, layout bị dính.
      spacing: {
        4.5: '1.125rem',
        5.5: '1.375rem',
        6.5: '1.625rem',
        8.5: '2.125rem',
        13: '3.25rem',
      },
      // next/font/google nạp font qua CSS variable — ghi đè font-sans/font-mono tĩnh
      // của packages/ui/tailwind-preset.js (Admin chưa dùng next/font nên giữ nguyên bên đó).
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      // Chuyển thẳng từ Homepage.dc.html — animation trang trí riêng của Marketing,
      // không thuộc bộ design-tokens dùng chung (không phải màu/spacing thương hiệu).
      keyframes: {
        pmpulse: { '0%,100%': { opacity: '.35' }, '50%': { opacity: '1' } },
        pmup: {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'none' },
        },
        pmfloat: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-9px)' },
        },
        pmring: {
          '0%': { transform: 'translate(-50%,-50%) scale(.72)', opacity: '.55' },
          '100%': { transform: 'translate(-50%,-50%) scale(1.5)', opacity: '0' },
        },
        pmfade: { from: { opacity: '0' }, to: { opacity: '1' } },
        pmsweep: {
          '0%': { transform: 'translateX(-120%)' },
          '60%,100%': { transform: 'translateX(220%)' },
        },
      },
      animation: {
        pmpulse: 'pmpulse 2.4s infinite',
        pmup: 'pmup .7s ease both',
        pmfloat: 'pmfloat 9s ease-in-out infinite',
        pmring: 'pmring 3.6s ease-out infinite',
        pmsweep: 'pmsweep 4.5s ease-in-out infinite',
      },
    },
  },
};

export default config;
