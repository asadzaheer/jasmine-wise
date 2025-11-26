/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        wise: {
          green: '#9FE870',
          'green-dark': '#7BC043',
          blue: '#00B9FF',
          'blue-dark': '#0099CC',
          gray: {
            50: '#F7F7F7',
            100: '#F2F2F2',
            200: '#E5E5E5',
            300: '#D4D4D4',
            400: '#A3A3A3',
            500: '#737373',
            600: '#525252',
            700: '#404040',
            800: '#262626',
            900: '#171717',
          }
        }
      },
      borderRadius: {
        'wise': '12px',
      }
    },
  },
  plugins: [],
}