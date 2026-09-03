/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f4f7f4",
          100: "#e4ece3",
          200: "#c9d9c8",
          300: "#a3bfa1",
          400: "#78a075",
          500: "#578354",
          600: "#436740",
          700: "#375235",
          800: "#2f422d",
          900: "#283727",
        },
      },
    },
  },
  plugins: [],
};
