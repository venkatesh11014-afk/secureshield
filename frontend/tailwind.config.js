/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['"DM Sans"', 'sans-serif'],
      },
      colors: {
        cyber: {
          black: '#020408',
          dark: '#060d14',
          panel: '#0a1520',
          border: '#0d2035',
          cyan: '#00d4ff',
          'cyan-dim': '#007a99',
          green: '#00ff88',
          'green-dim': '#00994d',
          red: '#ff3355',
          'red-dim': '#991f33',
          yellow: '#ffcc00',
          purple: '#9d00ff',
          text: '#c8e0f0',
          'text-dim': '#4a6880',
          'text-muted': '#2a4055',
        },
      },
      boxShadow: {
        'cyber-cyan': '0 0 20px rgba(0, 212, 255, 0.15), 0 0 40px rgba(0, 212, 255, 0.05)',
        'cyber-green': '0 0 20px rgba(0, 255, 136, 0.15), 0 0 40px rgba(0, 255, 136, 0.05)',
        'cyber-red': '0 0 20px rgba(255, 51, 85, 0.2), 0 0 40px rgba(255, 51, 85, 0.08)',
        'glow-cyan': '0 0 30px rgba(0, 212, 255, 0.4)',
        'glow-green': '0 0 30px rgba(0, 255, 136, 0.4)',
      },
      animation: {
        'scan-line': 'scanLine 3s linear infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'blink': 'blink 1s step-end infinite',
        'glitch': 'glitch 0.3s ease-in-out',
        'matrix-fall': 'matrixFall 10s linear infinite',
      },
      keyframes: {
        scanLine: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        glitch: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-3px)' },
          '40%': { transform: 'translateX(3px)' },
          '60%': { transform: 'translateX(-2px)' },
          '80%': { transform: 'translateX(2px)' },
        },
      },
    },
  },
  plugins: [],
}
