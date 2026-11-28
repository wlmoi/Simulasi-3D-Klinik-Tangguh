/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0B1724',
          light: '#132436',
          lighter: '#1C334B',
          dark: '#07101A',
        },
        teal: {
          clinical: '#0F766E',
          light: '#14B8A6',
          dark: '#0A544E',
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
