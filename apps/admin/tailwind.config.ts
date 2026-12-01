import type { Config } from 'tailwindcss';

const config: Config = {
  // hover: chỉ áp dụng cho thiết bị có chuột, tránh trạng thái hover bị "dính" sau khi chạm trên màn cảm ứng.
  future: { hoverOnlyWhenSupported: true },
  // Preset chung là CommonJS, Tailwind nạp config qua jiti nên dùng require.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  presets: [require('@pho-minh/ui/tailwind-preset')],
  theme: {
    extend: {
      colors: {
        // Palette chỉ dành cho admin: #881144 màu chính, #800021 hover, #B5305A/#C24366 nhấn phụ,
        // #FF69B4 chỉ để trang trí (không làm nền hay màu chữ), #FFE4D8 nền giấy.
        primary: { dark: '#800021', darker: '#24050F' },
        'admin-wine': {
          DEFAULT: '#881144',
          dark: '#800021',
          raspberry: '#B5305A',
          rose: '#C24366',
          pink: '#FF69B4',
          blush: '#FFE4D8',
          soft: '#FCE8ED',
          'soft-border': '#EBA3B8',
          deep: '#4A0A1E',
          midnight: '#24050F',
        },
        // Chữ phụ dùng 600 trở lên (đủ 5.8:1 trên nền thẻ); 500 chỉ làm viền ô.
        stone: {
          25: '#FFFBF9',
          50: '#FFF5F1',
          75: '#FCEDE8',
          100: '#F7E5E0',
          150: '#FCEDE8',
          200: '#F1DEDA',
          300: '#E2C5C2',
          400: '#C7A3A5',
          500: '#957077',
          600: '#77535A',
          700: '#5A3940',
          900: '#2B0D16',
        },
        'primary-soft': { 100: '#FCE8ED', 200: '#F7CEDA', border: '#EBA3B8' },
      },
      borderRadius: {
        xl: '1.125rem',
        '2xl': '1.5rem',
      },
      boxShadow: {
        sm: '0 1px 2px rgb(74 10 30 / 0.05), 0 10px 28px -14px rgb(136 17 68 / 0.22)',
        md: '0 2px 4px rgb(74 10 30 / 0.06), 0 16px 36px -16px rgb(136 17 68 / 0.28)',
        lg: '0 4px 8px rgb(74 10 30 / 0.06), 0 24px 48px -20px rgb(136 17 68 / 0.32)',
      },
    },
  },
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    // lib/field-styles.ts giữ chuỗi class dùng chung cho mọi ô nhập.
    './lib/**/*.{ts,tsx}',
    '../../packages/ui/src/**/*.{ts,tsx}',
  ],
};

export default config;
