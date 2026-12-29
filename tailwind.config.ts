import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "rgb(var(--navy-primary-rgb) / <alpha-value>)",
        midnight: "rgb(var(--navy-secondary-rgb) / <alpha-value>)",
        gold: "rgb(var(--gold-antique-rgb) / <alpha-value>)",
        lightgold: "rgb(var(--gold-champagne-rgb) / <alpha-value>)",
        cream: "rgb(var(--ivory-rgb) / <alpha-value>)",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        cinzel: ["var(--font-cinzel)", "Georgia", "serif"],
        sans: ["var(--font-body)", "Arial", "sans-serif"],
      },
      backgroundImage: {
        "gold-gradient":
          "linear-gradient(135deg, #BF953F 0%, #FCF6BA 25%, #B38728 50%, #FBF5B7 75%, #AA771C 100%)",
      },
      boxShadow: {
        "gold-glow": "var(--shadow-gold-glow)",
      },
    },
  },
  plugins: [],
};

export default config;
