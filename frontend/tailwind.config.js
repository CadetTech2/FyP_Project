/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#0f291e',
          DEFAULT: '#1b4332',
          medium: '#2d6a4f',
          light: '#40916c',
          emerald: '#10b981',
          mint: '#d8f3dc',
        },
        navy: {
          900: '#0f172a',
          800: '#1e293b',
          700: '#334155',
          600: '#0284c7',
        },
        accent: {
          amber: '#f59e0b',
          orange: '#ea580c',
          yellow: '#facc15',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
