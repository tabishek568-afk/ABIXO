/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        abixo: {
          blue: '#3652E1',
          blueDark: '#263EC2',
          blueLight: '#526DFF',
          black: '#090909',
          white: '#FFFFFF',
          offwhite: '#F4F6FC',
          charcoal: '#1A1C24',
          silver: '#CBD2E6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Syne', 'Space Grotesk', 'sans-serif'],
        heading: ['Space Grotesk', 'Inter', 'sans-serif'],
      },
      letterSpacing: {
        widest: '0.24em',
      },
    },
  },
  plugins: [],
};
