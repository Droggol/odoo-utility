/** @type {import('tailwindcss').Config} */

const defaultTheme = require('tailwindcss/defaultTheme');

module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  darkMode: ['selector', '[data-mode="dark"]'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f9f6f9',
          100: '#f4eff4',
          200: '#ebdfea',
          300: '#dbc6d8',
          400: '#c5a1c0',
          500: '#b084a9',
          600: '#99698e',
          700: '#825476',
          800: '#714b67',
          900: '#5c3f55',
        }
      },
      fontFamily: {
        sans: ['Lexend Deca', ...defaultTheme.fontFamily.sans]
      },
      keyframes: {
        beat: {
          '0%, 30%, 100%': { transform: 'scale(1)' },
          '12%': { transform: 'scale(1.3)' },
        }
      },
      animation: {
        beat: 'beat 2s ease-in-out infinite',
        turn: 'spin 0.8s cubic-bezier(0.3, 1.5, 0.5, 1)', // `spin` comes with Tailwind
      }
    }
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}
