import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        pearl: "#fdf7fa",
        mist: "#f5eaf0",
        petal: { 50: "#fff3f8", 100: "#fde3ee", 200: "#fbc9dd", 300: "#f6a2c3", 400: "#ee72a2", 500: "#e24a86", 600: "#c9306c", 700: "#a52358" },
        aubergine: { 500: "#6a2c57", 600: "#541f45", 700: "#431738", 800: "#33102b", 900: "#240b1e" },
        champagne: { 300: "#e4cfae", 400: "#d4b68a", 500: "#c3a06c" },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      boxShadow: { soft: "0 10px 30px -12px rgba(106,44,87,.25)" },
    },
  },
  plugins: [],
};
export default config;
