import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        sanctuary: {
          950: "rgb(var(--s-950) / <alpha-value>)",
          900: "rgb(var(--s-900) / <alpha-value>)",
          850: "rgb(var(--s-850) / <alpha-value>)",
          800: "rgb(var(--s-800) / <alpha-value>)",
          750: "rgb(var(--s-750) / <alpha-value>)",
          700: "rgb(var(--s-700) / <alpha-value>)",
          600: "rgb(var(--s-600) / <alpha-value>)",
          500: "rgb(var(--s-500) / <alpha-value>)",
          400: "rgb(var(--s-400) / <alpha-value>)",
          300: "rgb(var(--s-300) / <alpha-value>)",
          200: "rgb(var(--s-200) / <alpha-value>)",
          100: "rgb(var(--s-100) / <alpha-value>)",
          50: "rgb(var(--s-50) / <alpha-value>)",
        },
        gold: {
          50: "#fbf8f1",
          100: "#f5edd9",
          200: "#ead8b0",
          300: "#dcbf80",
          400: "#c5a059", // Signature liturgical bronze/warm gold
          500: "#b58e46",
          600: "#9a7436",
          700: "#7a592b",
          800: "#5c4122",
          900: "#45301a",
        },
        candle: {
          light: "#fef3c7",
          DEFAULT: "#e09f3e",
          deep: "#b45309",
        },
        sacrament: {
          light: "#993d48",
          DEFAULT: "#722f37",
          dark: "#4e1b21",
        },
        olive: {
          DEFAULT: "#4a5340",
          dark: "#32382b",
        },
        parchment: {
          50: "#faf8f5",
          100: "#f5f0e8",
          200: "#ebe2d3",
          800: "#24201c",
          900: "#1c1815",
        },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Playfair Display", "Cinzel", "Georgia", "serif"],
        sans: ["var(--font-sans)", "Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        sanctuary: "var(--shadow-sanctuary)",
        candle: "var(--shadow-candle)",
      },
    },
  },
  plugins: [],
};

export default config;
