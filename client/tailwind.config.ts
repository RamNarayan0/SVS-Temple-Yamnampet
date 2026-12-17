/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        temple: {
          ivory: '#FFFDF9',
          gold: '#D4AF37',
          maroon: '#800000',
          saffron: '#FF9933'
        }
      }
    },
  },
  plugins: [],
}
