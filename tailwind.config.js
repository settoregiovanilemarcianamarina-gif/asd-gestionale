/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Colori sociali ASD Marciana Marnina — usabili come bg-rosso, text-blu-notte, ecc.
        rosso: {
          DEFAULT: "#D3362D",
          hover: "#B52C24",
        },
        "blu-notte": {
          DEFAULT: "#1B365D",
          light: "#274B7D",
        },
        oro: {
          DEFAULT: "#C5A059",
          light: "#D9BD86",
        },
      },
    },
  },
  plugins: [],
};
