/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        veloura: {
          blush: '#F8E8EE',
          'blush-border': '#F3C5D3',
          'blush-deep': '#D87093',
          sage: '#E4EFE7',
          'sage-border': '#C2DEC9',
          'sage-deep': '#3B7A57',
          lavender: '#EDE9FE',
          'lavender-border': '#DDD6FE',
          'lavender-deep': '#7C3AED',
          bg: '#FAFAFA',
          card: '#FFFFFF',
          charcoal: '#1F2937',
          muted: '#6B7280',
          coral: '#FDA4AF',
          gold: '#FEF08A',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(220, 180, 195, 0.15)',
        'card': '0 2px 12px rgba(0, 0, 0, 0.04), 0 1px 3px rgba(0, 0, 0, 0.02)',
        'float': '0 10px 30px -5px rgba(220, 180, 195, 0.25)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        }
      }
    },
  },
  plugins: [],
}
