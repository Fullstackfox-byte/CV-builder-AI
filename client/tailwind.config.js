/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Sora', 'Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          950: 'rgb(var(--navy-950) / <alpha-value>)',
          900: 'rgb(var(--navy-900) / <alpha-value>)',
          800: 'rgb(var(--navy-800) / <alpha-value>)',
          700: 'rgb(var(--navy-700) / <alpha-value>)',
          600: 'rgb(var(--navy-600) / <alpha-value>)',
        },
        electric: {
          DEFAULT: '#2563FF',
          400: '#5485FF',
          500: '#2563FF',
          600: '#1A4FE0',
        },
        violet: {
          DEFAULT: '#783BFF',
          400: '#9B6BFF',
          500: '#783BFF',
          600: '#6228E8',
        },
        cyan: {
          DEFAULT: 'rgb(var(--accent-cyan) / <alpha-value>)',
          400: '#33E3FF',
          500: '#00D9FF',
        },
        ink: {
          primary: 'rgb(var(--ink-primary) / <alpha-value>)',
          secondary: 'rgb(var(--ink-secondary) / <alpha-value>)',
          muted: 'rgb(var(--ink-muted) / <alpha-value>)',
        },
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#2563FF',
          700: '#783BFF',
          800: '#3730a3',
          900: '#312e81',
        },
      },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(18px)' }, '100%': { opacity: 1, transform: 'none' } },
        float: { '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' }, '50%': { transform: 'translateY(-10px) rotate(0.6deg)' } },
        floatSlow: { '0%, 100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-6px)' } },
        pop: { '0%': { opacity: 0, transform: 'scale(.96)' }, '100%': { opacity: 1, transform: 'none' } },
        pulseGlow: { '0%, 100%': { opacity: 0.55 }, '50%': { opacity: 0.95 } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
      },
      animation: {
        fadeUp: 'fadeUp .55s cubic-bezier(.22,1,.36,1) both',
        float: 'float 6s ease-in-out infinite',
        floatSlow: 'floatSlow 4.5s ease-in-out infinite',
        pop: 'pop .22s cubic-bezier(.22,1,.36,1) both',
        pulseGlow: 'pulseGlow 4s ease-in-out infinite',
        shimmer: 'shimmer 2.4s linear infinite',
      },
    },
  },
  plugins: [],
};
