// Nguồn màu hex duy nhất của web; CommonJS để Tailwind require() được.
// Khoá viết đúng tên class Tailwind (kebab-case).
const colors = {
  primary: {
    dark: '#1A4794',
    darker: '#2158B8',
  },
  accent: {
    dark: '#D9A511',
    text: '#8A6410',
    'text-hover': '#6E3018',
  },
  ink: {
    DEFAULT: '#20242B',
    soft: '#2C323C',
  },
  gray: {
    50: '#FAFBFC',
    100: '#EDEFF2',
    150: '#EBEEF1',
    200: '#E9ECEF',
    250: '#E4E8EC',
    300: '#E3E7EB',
    350: '#DEE3E8',
    400: '#D6DCE2',
    450: '#CBD2D9',
    500: '#B9C1CA',
    600: '#9AA5B1',
    700: '#B4BDC7',
    800: '#55606B',
    900: '#39424B',
  },
  'accent-soft': {
    100: '#FFF4D3',
    200: '#FFEDBE',
    border: '#F5DC93',
    'border-strong': '#E9C351',
  },
  'primary-soft': {
    100: '#E4ECFA',
    200: '#E9F0FC',
    border: '#B9CFF2',
  },
  // Thang xám ấm riêng của Admin, khác thang "gray" lạnh phía trên.
  stone: {
    25: '#FAF9F6',
    50: '#F6F4EF',
    75: '#F4F2EC',
    100: '#EFECE5',
    150: '#EEECE7',
    200: '#E6E2DA',
    300: '#E0DCD3',
    400: '#C9C3B8',
    500: '#A19C91',
    600: '#8B867C',
    700: '#5D5950',
    900: '#17150F',
  },
  'admin-green': {
    DEFAULT: '#1F6F52',
    soft: '#E4F0E9',
    'soft-border': '#CFE3D8',
  },
  'admin-amber': {
    DEFAULT: '#C9902A',
    soft: '#FBF0DC',
    'soft-border': '#ECD9AE',
    text: '#7A5C14',
  },
  'admin-red': {
    DEFAULT: '#C2492F',
    soft: '#FBE9E4',
    'soft-border': '#F0C9BD',
    text: '#7D2C18',
  },
};

module.exports = { colors };
