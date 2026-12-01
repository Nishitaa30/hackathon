/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Real Augustinnovate brand palette (pulled from their site CSS).
        august: {
          crimson: "#bf2051", // primary brand colour
          wine: "#771333", // dark crimson
          rose: "#e05a7a", // lighter accent
          blush: "#fdf2f4", // soft pink background
          petal: "#fce4e9", // pink tint
          cream: "#f4f2ed", // signature warm background
          sand: "#fafaf9",
          ink: "#1c1917", // near-black text
          gold: "#fbbf24", // amber accent
        },
      },
      fontFamily: {
        // Inter for body, Playfair Display for elegant headings — matches their brand.
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["'Playfair Display'", "serif"],
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-18px)" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0px) translateX(0px)" },
          "50%": { transform: "translateY(24px) translateX(16px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        "float-slow": "float-slow 9s ease-in-out infinite",
        shimmer: "shimmer 6s ease infinite",
      },
    },
  },
  plugins: [],
};
