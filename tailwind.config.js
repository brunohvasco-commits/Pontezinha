/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Turquesa da identidade visual "A Ponte" (somosaponte.inpeaceapp.com).
        brand: {
          50: "#f0fafa",
          100: "#daf2f1",
          200: "#b3e4e3",
          300: "#82d0ce",
          400: "#52bcb9",
          500: "#34b1b0",
          600: "#2a8f8e",
          700: "#226f6e",
          800: "#1b5756",
          900: "#153f3f",
        },
        // Coral quente para destaques lúdicos (convites, números, badges).
        sunny: {
          50: "#fff4ed",
          100: "#ffe6d5",
          200: "#ffc9a8",
          300: "#ffa66e",
          400: "#ff8438",
          500: "#fa6a14",
          600: "#e2530b",
          700: "#bb3f0b",
          800: "#953310",
          900: "#792c10",
        },
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      fontFamily: {
        // "PONTE" — bold, arredondada, chapada.
        display: ["Fredoka", "system-ui", "sans-serif"],
        // "zinha" — script solto, como na marca original.
        script: ["Pacifico", "cursive"],
      },
    },
  },
  plugins: [],
};
