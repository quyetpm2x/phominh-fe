// Màu hex lấy từ @pho-minh/design-tokens, không chép tay vào đây.
const { colors } = require('@pho-minh/design-tokens');

module.exports = {
  darkMode: ['class'],
  theme: {
    extend: {
      colors: {
        background: 'var(--color-background)',
        foreground: 'var(--color-foreground)',
        primary: {
          DEFAULT: 'var(--color-primary)',
          foreground: 'var(--color-primary-foreground)',
          ...colors.primary,
        },
        secondary: {
          DEFAULT: 'var(--color-secondary)',
          foreground: 'var(--color-secondary-foreground)',
        },
        accent: {
          DEFAULT: 'var(--color-accent)',
          foreground: 'var(--color-accent-foreground)',
          ...colors.accent,
        },
        // ink là màu thiết kế cố định, tách khỏi foreground (màu ngữ nghĩa, có thể đổi theo dark mode).
        ink: colors.ink,
        muted: {
          DEFAULT: 'var(--color-muted)',
          foreground: 'var(--color-muted-foreground)',
        },
        destructive: {
          DEFAULT: 'var(--color-destructive)',
          foreground: 'var(--color-destructive-foreground)',
        },
        success: {
          DEFAULT: 'var(--color-success)',
          foreground: 'var(--color-success-foreground)',
        },
        warning: {
          DEFAULT: 'var(--color-warning)',
          foreground: 'var(--color-warning-foreground)',
        },
        border: 'var(--color-border)',
        input: 'var(--color-input)',
        ring: 'var(--color-ring)',
        gray: colors.gray,
        'accent-soft': colors['accent-soft'],
        'primary-soft': colors['primary-soft'],
        stone: colors.stone,
        'admin-green': colors['admin-green'],
        'admin-amber': colors['admin-amber'],
        'admin-red': colors['admin-red'],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 4px)',
        sm: 'calc(var(--radius) - 8px)',
      },
      fontFamily: {
        sans: ["'Be Vietnam Pro'", 'system-ui', 'sans-serif'],
        mono: ["'JetBrains Mono'", 'monospace'],
      },
    },
  },
  plugins: [],
};
