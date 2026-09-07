/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'cyber-teal': {
          50: '#e6ffff',
          100: '#b3ffff',
          200: '#80ffff',
          300: '#4dffff',
          400: '#1affff',
          500: '#00e6e6',
          600: '#00b3b3',
          700: '#008080',
          800: '#004d4d',
          900: '#001a1a',
        },
        'dark': {
          900: '#0a0a0f',
          800: '#12121a',
          700: '#1a1a25',
          600: '#222230',
          500: '#2a2a3a',
        }
      },
      fontFamily: {
        'mono': ['JetBrains Mono', 'Fira Code', 'monospace'],
        'display': ['Orbitron', 'sans-serif'],
      },
      boxShadow: {
        'neon-teal': '0 0 5px #00e6e6, 0 0 20px #00e6e6, 0 0 40px #00e6e6',
        'neon-teal-soft': '0 0 10px rgba(0, 230, 230, 0.3)',
        'glass': '0 8px 32px 0 rgba(0, 230, 230, 0.1)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px #00e6e6, 0 0 10px #00e6e6' },
          '100%': { boxShadow: '0 0 10px #00e6e6, 0 0 20px #00e6e6, 0 0 30px #00e6e6' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      },
      backgroundImage: {
        'grid-pattern': 'linear-gradient(rgba(0, 230, 230, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 230, 230, 0.03) 1px, transparent 1px)',
      },
    },
  },
  plugins: [],
}
