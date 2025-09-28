/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  safelist: [
    // Neon dynamic classes used via string interpolation
    'bg-neon-purple/20', 'bg-neon-pink/20', 'bg-neon-blue/20', 'bg-neon-cyan/20', 'bg-neon-green/20', 'bg-neon-yellow/20',
    'border-neon-purple/30', 'border-neon-pink/30', 'border-neon-blue/30', 'border-neon-cyan/30', 'border-neon-green/30', 'border-neon-yellow/30',
    'text-neon-purple', 'text-neon-pink', 'text-neon-blue', 'text-neon-cyan', 'text-neon-green', 'text-neon-yellow',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
        // GenZ Neon Colors
        neon: {
          purple: '#8B5CF6',
          pink: '#EC4899',
          blue: '#3B82F6',
          cyan: '#06B6D4',
          green: '#10B981',
          yellow: '#F59E0B',
        },
        // Study Café Colors
        cafe: {
          cream: '#FEF7ED',
          latte: '#F3E8D0',
          mocha: '#D4A574',
          espresso: '#8B4513',
          lavender: '#E6E6FA',
          sage: '#9CAF88',
          teal: '#5F9EA0',
        },
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
        'neon': '0 0 20px rgba(139, 92, 246, 0.3)',
        'neon-pink': '0 0 20px rgba(236, 72, 153, 0.3)',
        'neon-blue': '0 0 20px rgba(59, 130, 246, 0.3)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 2s infinite',
        'gradient': 'gradient 15s ease infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        gradient: {
          '0%, 100%': {
            'background-size': '200% 200%',
            'background-position': 'left center'
          },
          '50%': {
            'background-size': '200% 200%',
            'background-position': 'right center'
          },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'cafe-gradient': 'linear-gradient(135deg, #FEF7ED 0%, #E6E6FA 50%, #F0F8FF 100%)',
        'neon-gradient': 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 50%, #3B82F6 100%)',
      },
    },
  },
  plugins: [],
};