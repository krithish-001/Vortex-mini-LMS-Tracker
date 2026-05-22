/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Primary brand palette - mapped to monochrome whites/greys
        brand: {
          50: '#FAFAFA',
          100: '#F5F5F5',
          400: '#A3A3A3',
          500: '#FFFFFF', // Premium White Accent
          600: '#E5E5E5', // Soft Light Grey
          700: '#737373', // Muted Grey
          900: '#1A1A1A', // Dark Charcoal
        },
        // Premium accent colors - mapped to monochrome
        accent: {
          mint: '#E5E5E5', // Success (light monochrome grey)
          sky: '#A3A3A3',  // Sky (medium grey)
          glow: 'rgba(255,255,255,0.12)',
        },
        surface: {
          DEFAULT: '#050505', // Pure Premium Black Background
          card: 'rgba(18,18,18,0.85)',    // Minimalistic dark card base
          elevated: 'rgba(255,255,255,0.05)', // Hover base
          border: 'rgba(255, 255, 255, 0.08)', // Ultra-fine premium white border
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'progress-fill': 'progressFill 0.6s ease-out forwards',
        'fade-in': 'fadeIn 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-in': 'slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'pulse-glow': 'pulseGlow 2.5s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        progressFill: {
          from: { width: '0%' },
          to: { width: 'var(--progress-width)' },
        },
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          from: { opacity: '0', transform: 'translateX(-12px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.15', transform: 'scale(1)' },
          '50%': { opacity: '0.25', transform: 'scale(1.08)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px) scale(1)' },
          '50%': { transform: 'translateY(-15px) scale(1.03)' },
        },
      },
    },
  },
  plugins: [],
};
