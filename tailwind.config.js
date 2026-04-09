/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      animation: {
        'float':       'float 3s ease-in-out infinite',
        'slide-up':    'slideUp 0.35s ease-out',
        'slide-in':    'slideIn 0.3s ease-out',
        'glow-pulse':  'glowPulse 2.5s ease-in-out infinite',
        'bar-fill':    'barFill 0.5s ease-out forwards',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
        slideUp: {
          '0%':   { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
        slideIn: {
          '0%':   { transform: 'translateX(-12px)', opacity: '0' },
          '100%': { transform: 'translateX(0)',      opacity: '1' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 8px var(--glow-color, #6366f1)' },
          '50%':      { boxShadow: '0 0 24px var(--glow-color, #6366f1), 0 0 48px var(--glow-color, #6366f1)40' },
        },
        barFill: {
          '0%':   { transform: 'scaleX(0)', opacity: '0.5' },
          '100%': { transform: 'scaleX(1)', opacity: '1'   },
        },
      },
    },
  },
  plugins: [],
}
