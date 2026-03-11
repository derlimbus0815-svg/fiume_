/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Fiume dark palette
        fiume: {
          bg: '#1a1a1a',
          'bg-secondary': '#242424',
          'bg-card': '#2a2a2a',
          'bg-elevated': '#333333',
          text: '#f5f5f0',
          'text-secondary': '#a8a8a0',
          'text-muted': '#6b6b63',
          gold: '#d4af37',
          'gold-light': '#e8c84a',
          'gold-dark': '#b8962e',
          border: '#3a3a3a',
          'border-light': '#4a4a4a',
        },
        // Light mode overrides
        light: {
          bg: '#fafaf8',
          'bg-secondary': '#f0ede8',
          'bg-card': '#ffffff',
          'bg-elevated': '#f5f2ed',
          text: '#1a1a1a',
          'text-secondary': '#4a4a42',
          'text-muted': '#8a8a82',
          border: '#e0ddd8',
          'border-light': '#d0cdc8',
        },
      },
      fontFamily: {
        serif: ['"Libre Baskerville"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        'display': ['"Cormorant Garamond"', '"Libre Baskerville"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      fontSize: {
        'hero': ['clamp(2rem, 7vw, 4rem)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'display': ['clamp(1.5rem, 5vw, 3rem)', { lineHeight: '1.15', letterSpacing: '-0.01em' }],
        'article': ['1.125rem', { lineHeight: '1.8', letterSpacing: '0.01em' }],
      },
      spacing: {
        'safe-bottom': 'env(safe-area-inset-bottom)',
        'safe-top': 'env(safe-area-inset-top)',
        'nav': '4rem',
      },
      borderRadius: {
        'card': '12px',
        'pill': '50px',
        'chip': '6px',
      },
      boxShadow: {
        'card': '0 2px 20px rgba(0,0,0,0.3)',
        'card-hover': '0 8px 40px rgba(0,0,0,0.5)',
        'gold': '0 0 20px rgba(212,175,55,0.3)',
        'nav': '0 -1px 0 rgba(255,255,255,0.05)',
      },
      animation: {
        'shimmer': 'shimmer 1.5s infinite',
        'fade-up': 'fadeUp 0.4s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-in-bottom': 'slideInBottom 0.3s cubic-bezier(0.32, 0.72, 0, 1)',
        'slide-in-right': 'slideInRight 0.3s cubic-bezier(0.32, 0.72, 0, 1)',
        'pulse-gold': 'pulseGold 2s ease-in-out infinite',
        'spin-slow': 'spin 1.5s linear infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideInBottom: {
          '0%': { opacity: '0', transform: 'translateY(100%)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        pulseGold: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(212,175,55,0)' },
          '50%': { boxShadow: '0 0 12px 4px rgba(212,175,55,0.4)' },
        },
      },
      transitionTimingFunction: {
        'ios': 'cubic-bezier(0.32, 0.72, 0, 1)',
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      backdropBlur: {
        'nav': '20px',
      },
    },
  },
  plugins: [],
}
