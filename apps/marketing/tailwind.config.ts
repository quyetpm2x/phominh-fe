import type { Config } from 'tailwindcss';

const config: Config = {
  // Preset chung là CommonJS, Tailwind nạp config qua jiti nên dùng require.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  presets: [require('@pho-minh/ui/tailwind-preset')],
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    '../../packages/ui/src/**/*.{ts,tsx}',
  ],
  // Hover chỉ áp dụng trên thiết bị có chuột, tránh hover bị "dính" sau khi chạm.
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      // Thang Tailwind 3 không có sẵn các bước này; thiếu khai báo thì class như mt-4.5 không sinh CSS.
      spacing: {
        4.5: '1.125rem',
        5.5: '1.375rem',
        6.5: '1.625rem',
        8.5: '2.125rem',
        13: '3.25rem',
      },
      // next/font nạp font qua CSS variable nên ghi đè font tĩnh của preset chung.
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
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
