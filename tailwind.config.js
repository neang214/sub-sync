/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Studio/console palette — near-black chassis, warm signal accent,
        // cyan for the "playhead / active" state. Named for the domain
        // (tape/console vocabulary) rather than generic slate-500 etc.
        console: {
          950: '#0b0d0f',
          900: '#111417',
          800: '#181c20',
          700: '#22272c',
          600: '#2e3439',
          500: '#454d54',
          400: '#6b747c',
          300: '#9aa3ab',
          200: '#c7ced3',
          100: '#e9ecee',
        },
        signal: {
          DEFAULT: '#ff8a3d', // waveform peak / primary accent (warm amber)
          dim: '#c9682a',
        },
        tape: {
          DEFAULT: '#3ddc97', // playhead / success / "in sync" cyan-green
          dim: '#2a9c6c',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'grain': "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [],
};
