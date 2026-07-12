/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Obsidian Glassmorphism premium dark theme
        canvas: '#030712',
        surface: '#090e1a',
        card: '#111827',
        border: '#1f293d',
        muted: '#94a3b8',
        ink: '#f8fafc',
        // accent is a runtime CSS var so the Themes switcher can re-skin live
        accent: 'rgb(var(--accent) / <alpha-value>)',
        accent2: '#38bdf8',
        highlight: '#f59e0b',
      },
      fontFamily: {
        sans: ['Nunito', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        widget: '0 10px 30px -12px rgba(0,0,0,0.6), 0 2px 6px -2px rgba(0,0,0,0.4)',
        glow: '0 0 0 1px rgb(var(--accent) / 0.35), 0 12px 40px -12px rgb(var(--accent) / 0.45)',
      },
      keyframes: {
        floaty: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        fadein: {
          '0%': { opacity: 0, transform: 'translateY(8px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        floaty: 'floaty 6s ease-in-out infinite',
        fadein: 'fadein 0.5s ease-out both',
      },
    },
  },
  plugins: [],
}
