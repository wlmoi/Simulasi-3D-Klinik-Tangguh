/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Tahoma', 'Verdana', 'system-ui', 'sans-serif'],
        mono: ['Tahoma', 'Verdana', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          DEFAULT: '#0B1724',
          light: '#132436',
          lighter: '#1C334B',
          dark: '#07101A',
        },
        brand: {
          primary: '#3d4ee8',
          deep: '#025aab',
          soft: '#6d7bf0',
        },
        surface: '#F8FAFC',
        muted: '#94A3B8',
        warn: '#F59E0B',
        critical: '#DC2626',
      },
    },
  },
  plugins: [],
};
