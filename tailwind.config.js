/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void:    '#060006',
        surface: { DEFAULT: '#100010', 2: '#170015', 3: '#200018' },
        crimson: { DEFAULT: '#8B0000', light: '#B50020', dark: '#5C0000' },
        vine:    { DEFAULT: '#1A3A1A', light: '#2A4A2A', bright: '#3A6B3A' },
        gold:    { DEFAULT: '#C9A96E', muted: '#8B7355', bright: '#E8C88A' },
        ghost:   '#EDE0ED',
        mist:    '#6A5070',
        petal:   '#C9748A',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans:  ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        crimson:    '0 0 24px rgba(139,0,0,0.40), 0 0 60px rgba(139,0,0,0.12)',
        'crimson-sm':'0 0 10px rgba(139,0,0,0.28)',
        gold:        '0 0 15px rgba(201,169,110,0.30)',
      },
      animation: {
        'pulse-glow':  'pulseGlow 3s ease-in-out infinite',
        'fade-in':     'fadeIn 0.4s ease-out',
        'slide-up':    'slideUp 0.3s ease-out',
        'float':       'float 6s ease-in-out infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%,100%': { boxShadow: '0 0 18px rgba(139,0,0,0.20)' },
          '50%':     { boxShadow: '0 0 36px rgba(139,0,0,0.55), 0 0 80px rgba(139,0,0,0.15)' },
        },
        fadeIn:  { from: { opacity: '0' },                         to: { opacity: '1' } },
        slideUp: { from: { transform: 'translateY(8px)', opacity: '0' }, to: { transform: 'translateY(0)', opacity: '1' } },
        float:   { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
      },
    },
  },
  plugins: [],
}
