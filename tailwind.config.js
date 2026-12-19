/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', '"Poppins"', 'system-ui', 'sans-serif'],
        display: ['"Baloo 2"', '"Be Vietnam Pro"', 'sans-serif'],
        script: ['"Baloo 2"', 'cursive'],
        poppins: ['"Poppins"', '"Be Vietnam Pro"', 'sans-serif'],
      },
      colors: {
        blendy: {
          berry: '#C2B0DC',
          kiwi: '#B4D58A',
          banana: '#F3DA8A',
          strawberry: '#F2AFC0',
          ink: '#231B2E',
          surface: '#FAF8FC',
        },
        // Remap existing theme tokens cleanly so all POS/Admin pages automatically inherit the Blendy plum + lilac palette
        espresso: {
          950: '#231B2E',
          900: '#2F2440',
          800: '#3F3154',
          700: '#53436E',
        },
        amberaura: {
          400: '#D6C4EE',
          500: '#B79AD9',
          600: '#9B7AC4',
        },
        latte: {
          50: '#FAF8FC',
          100: '#F4EFFA',
          200: '#E8DFF4',
        },
      },
    },
  },
  plugins: [],
};
