/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './hooks/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      colors: {
        bg: '#030303',
        surface: '#0d0d0d',
        surface2: '#161616',
        surface3: '#1e1e1e',
        border: '#282828',
        'border-lit': '#404040',
        'neon-green': '#39ff14',
        'neon-cyan': '#00f5ff',
        'neon-pink': '#ff006e',
        'neon-amber': '#ffab00',
        'gray-dim': '#555555',
        'gray-mid': '#888888',
        'gray-bright': '#cccccc',
        'off-white': '#f0f0f0',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'flicker': 'flicker 4s linear infinite',
        'scan': 'scan 8s linear infinite',
        'glow-green': 'glow-green 2s ease-in-out infinite alternate',
        'glow-cyan': 'glow-cyan 2s ease-in-out infinite alternate',
        'slide-up': 'slide-up 0.3s ease-out',
        'fade-in': 'fade-in 0.25s ease-out',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        flicker: {
          '0%, 95%, 100%': { opacity: '1' },
          '96%': { opacity: '0.8' },
          '97%': { opacity: '1' },
          '98%': { opacity: '0.85' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        'glow-green': {
          from: { boxShadow: '0 0 5px #39ff14, 0 0 10px #39ff14' },
          to: { boxShadow: '0 0 10px #39ff14, 0 0 30px #39ff14, 0 0 50px #39ff1433' },
        },
        'glow-cyan': {
          from: { boxShadow: '0 0 5px #00f5ff, 0 0 10px #00f5ff' },
          to: { boxShadow: '0 0 10px #00f5ff, 0 0 30px #00f5ff, 0 0 50px #00f5ff33' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
      backgroundImage: {
        'grid-pattern': "linear-gradient(rgba(57,255,20,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(57,255,20,0.03) 1px, transparent 1px)",
        'radial-glow': 'radial-gradient(ellipse at center, rgba(57,255,20,0.06) 0%, transparent 70%)',
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
    },
  },
  plugins: [],
};
