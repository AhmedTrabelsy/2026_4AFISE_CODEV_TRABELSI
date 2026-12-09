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
        pasture: {
          950: '#07110b',
          900: '#0b1a11',
          850: '#0f2117',
          800: '#132a1c',
          700: '#1b3a27',
        },
        leaf: {
          300: '#86efac',
          400: '#5bd68a',
          500: '#36b56a',
          600: '#2a9154',
          700: '#1f6f41',
        },
        sun: '#f4c95d',
        clay: '#c98457',
        mist: '#9fb3a7',
        harvest: '#e8a13a',
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        panel: '0 18px 40px -18px rgba(0, 0, 0, 0.75)',
        glow: '0 0 0 1px rgba(244, 201, 93, 0.5), 0 0 26px -4px rgba(244, 201, 93, 0.55)',
      },
      keyframes: {
        'toast-in': {
          '0%': { opacity: '0', transform: 'translate(-50%, 12px)' },
          '100%': { opacity: '1', transform: 'translate(-50%, 0)' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-3px)' },
        },
      },
      animation: {
        'toast-in': 'toast-in 0.25s ease-out',
        'pop-in': 'pop-in 0.2s ease-out',
        float: 'float 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
