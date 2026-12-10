/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0e0d12',
        panel: '#17151d',
        raised: '#211e29',
        edge: '#332f3d',
        paper: '#f2ede3',
        muted: '#9b95a6',
        accent: '#ff5577',
        good: '#5fd68a',
        bad: '#ff6161',
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Dela Gothic One"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
