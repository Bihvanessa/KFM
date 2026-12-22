/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // KFM Logo Core Brand Palette (sampled from src/assets/logo.jpeg)
        // Royal Cerulean Blue: #1069A9 | Vibrant Crimson Red: #EF1827 / #D61522 | Ink Navy: #0B2239 / #061E34
        kfm: {
          blue: '#1069A9',
          'blue-dark': '#0D568B',
          'blue-deep': '#0A426C',
          'blue-light': '#DCF0FA',
          'blue-mist': '#F0F7FC',
          red: '#EF1827',
          'red-deep': '#D61522',
          'red-hover': '#B2101B',
          'red-light': '#FFE0E3',
          'red-mist': '#FFF1F2',
          // Soft brand red for CTAs (lighter than alert red; AA contrast with white text)
          rose: '#E04F5F',
          'rose-hover': '#CB4352',
          'rose-soft': '#FDEDEF',
          sky: '#4AA5DF',
          ice: '#EEF5FB',
          navy: '#071D33',
          'navy-mid': '#0B2C4D',
          'navy-ink': '#0B2239',
          mist: '#F6F9FC',
        },

        // Tuned Tailwind Blue Ramp -> Logo Cerulean Blue (#1069A9)
        blue: {
          50: '#F0F7FC',
          100: '#DCF0FA',
          200: '#B9DFF4',
          300: '#84C4EB',
          400: '#3F9AD6',
          500: '#1781C4',
          600: '#1069A9',
          700: '#0D568B',
          800: '#0A426C',
          900: '#092F50',
          950: '#061E34',
        },

        // Tuned Tailwind Sky Ramp -> Luminous Cerulean Highlights from #1069A9
        sky: {
          50: '#F0F7FC',
          100: '#DCF0FA',
          200: '#C2E4F8',
          300: '#8CC9EE',
          400: '#4AA5DF',
          500: '#1A84C7',
          600: '#1069A9',
          700: '#0D568B',
          800: '#0A426C',
          900: '#092F50',
          950: '#061E34',
        },

        // Tuned Tailwind Red Ramp -> Logo Crimson Red (#EF1827)
        red: {
          50: '#FFF1F2',
          100: '#FFE0E3',
          200: '#FFC2C7',
          300: '#FF949D',
          400: '#F64E5B',
          500: '#EF1827',
          600: '#D61522',
          700: '#B2101B',
          800: '#8F0D16',
          900: '#6F0B12',
          950: '#45050A',
        },

        // Tuned Tailwind Slate Ramp -> Logo Dove White & Oceanic Ink (#0B2239)
        slate: {
          50: '#F6F9FC',
          100: '#ECF2F7',
          200: '#DAE5EF',
          300: '#BECEDD',
          400: '#8BA2B7',
          500: '#5E7890',
          600: '#425B73',
          700: '#2D4459',
          800: '#173047',
          900: '#0B2239',
          950: '#061627',
        },

        // Dominant & Light Backgrounds
        white: '#ffffff',
        lightBackground: '#F6F9FC',
        surface: '#ffffff',
        'surface-low': '#ECF2F7',
        'surface-high': '#DAE5EF',

        // Primary Brand Colors (Logo Blue & Red)
        primaryBlue: '#1069A9',
        darkBlue: '#0A426C',
        lightBlue: '#DCF0FA',

        // Text Colors (Logo Oceanic Ink)
        black: '#061627',
        darkCharcoal: '#173047',
        mutedText: '#5E7890',

        // Accent Red (Logo Crimson CTA)
        accentRed: '#D61522',
        'accentRed-hover': '#B2101B',
        'accentRed-light': '#FFE0E3',

        // Semantic Alias Mapping
        primary: '#1069A9',
        'primary-hover': '#0D568B',
        secondary: '#0A426C',
        'secondary-container': '#B9DFF4',
        'secondary-fixed': '#DCF0FA',
        'surface-container-lowest': '#ffffff',
        'surface-container-low': '#F6F9FC',
        'surface-container': '#ECF2F7',
        'surface-container-high': '#DAE5EF',
        'surface-container-highest': '#BECEDD',
        'on-surface': '#0B2239',
        'on-surface-variant': '#5E7890',
        'on-background': '#0B2239',
        background: '#F6F9FC',

        // Borders & Lines
        border: '#DAE5EF',
        'border-strong': '#BECEDD',
        'outline-variant': '#BECEDD',

        // Status Colors
        success: '#15803d',
        warning: '#b45309',
        error: '#D61522',
        'error-container': '#FFE0E3',
        'on-error-container': '#8F0D16'
      },
      fontFamily: {
        // One clean geometric family for everything (headings use font-display = same family, tighter)
        sans: ['Urbanist', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        display: ['Urbanist', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        kenburns: {
          '0%': { transform: 'scale(1.04) translate(0, 0)' },
          '100%': { transform: 'scale(1.16) translate(-1.5%, -1%)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'word-rise': {
          '0%': { transform: 'translateY(105%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0) rotate(var(--tilt, 0deg))' },
          '50%': { transform: 'translateY(-12px) rotate(var(--tilt, 0deg))' },
        },
        progress: {
          '0%': { transform: 'scaleX(0)' },
          '100%': { transform: 'scaleX(1)' },
        },
        // Hero: soft light ray drifting side to side
        'light-ray': {
          '0%': { transform: 'translateX(-14%) rotate(18deg)' },
          '100%': { transform: 'translateX(14%) rotate(18deg)' },
        },
        // Featured event: background glows drifting like mist
        'mist-a': {
          '0%': { transform: 'translate(0, 0)' },
          '100%': { transform: 'translate(38px, -30px)' },
        },
        'mist-b': {
          '0%': { transform: 'translate(0, 0)' },
          '100%': { transform: 'translate(-34px, 32px)' },
        },
        'pop-in': {
          '0%': { transform: 'scale(0.6)', opacity: '0' },
          '70%': { transform: 'scale(1.08)', opacity: '1' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        kenburns: 'kenburns 9s ease-out forwards',
        marquee: 'marquee 38s linear infinite',
        'word-rise': 'word-rise 0.9s cubic-bezier(0.16, 1, 0.3, 1) both',
        float: 'float 7s ease-in-out infinite',
        'pop-in': 'pop-in 0.5s cubic-bezier(0.16, 1, 0.3, 1) both',
        'light-ray': 'light-ray 14s ease-in-out infinite alternate',
        'mist-a': 'mist-a 12s ease-in-out infinite alternate',
        'mist-b': 'mist-b 16s ease-in-out infinite alternate',
      }
    },
  },
  plugins: [],
}
