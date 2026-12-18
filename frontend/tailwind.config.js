/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        obsidian: '#070812',
        cardDark: '#101224',
        surfaceDark: '#161932',
      },
      boxShadow: {
        glow: '0 0 35px rgba(139, 92, 246, 0.25)',
      },
    },
  },
  plugins: [],
};
