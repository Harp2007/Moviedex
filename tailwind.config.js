/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#07070c', coal: '#101018', navy: '#0b1022', edge: '#1d1d2b',
        violet: { 400: '#a78bfa', 500: '#8b5cf6', 600: '#7c3aed' },
        crimson: { 400: '#fb4d6d', 500: '#e11d48' },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['Figtree', 'system-ui', 'sans-serif'],
      },
      boxShadow: { glow: '0 0 0 1px rgba(139,92,246,.5), 0 18px 50px -12px rgba(139,92,246,.55)' },
    },
  },
  plugins: [],
}
