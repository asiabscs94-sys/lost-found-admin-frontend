/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#00B5E2', // Bright Cyan (London City Inspired)
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#002D56', // Dark Blue (London City Inspired)
          950: '#001a33',
        },
      },
      backgroundImage: {
        'gradient-corporate': 'linear-gradient(135deg, #002D56 0%, #00B5E2 100%)',
        'carbon-pattern': "url('https://www.transparenttextures.com/patterns/carbon-fibre.png')",
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
      },
    },
  },
  plugins: [],
}
