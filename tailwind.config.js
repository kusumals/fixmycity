/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#3b82f6',
        secondary: '#10b981',
        winter: {
          light: '#B8E3E9',
          secondary: '#93B1B5',
          primary: '#4F7C82',
          deep: '#0B2E33',
        },
      },
    },
  },
  plugins: [],
}