/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./*.html"],
  theme: {
    extend: {
      fontFamily: {
        titulo: ['"Barlow Condensed"', "sans-serif"],
        cuerpo: ["Barlow", "sans-serif"],
},
      colors: {
        ince: { azul: "#0F578A", lima: "#C9CA2F", limahover: "#aaab11", naranja: "#F9943B",naranjahover: "#d16f19", gris: "#CCCCCC" },
      },
    },
  },
};

