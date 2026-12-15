import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/modules/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/shared/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "rgb(var(--color-primary-rgb) / <alpha-value>)",
        secondary: "rgb(var(--color-secondary-rgb) / <alpha-value>)",
        accent: "rgb(var(--color-accent-rgb) / <alpha-value>)",
        natural: {
          green: "rgb(var(--color-green-rgb) / <alpha-value>)",
          beige: "rgb(var(--color-beige-rgb) / <alpha-value>)",
          terracotta: "rgb(var(--color-terracotta-rgb) / <alpha-value>)",
          sage: "rgb(var(--color-sage-rgb) / <alpha-value>)",
          cream: "rgb(var(--color-cream-rgb) / <alpha-value>)",
        },
      },
      fontFamily: {
        poppins: ["var(--font-Poppins)", "system-ui", "sans-serif"],
        quicksand: ["var(--font-quickSand)", "system-ui", "sans-serif"],
      },
      gridTemplateColumns: {
        responsiveGrid: "repeat(auto-fill , minmax(24rem , 1fr))",
        responsiveGrid2: "repeat(auto-fit , minmax(20rem , 1fr))",
        responsiveGrid3: "repeat(auto-fill , minmax(6rem , 1fr))",
        responsiveGrid2Small: "repeat(auto-fill , minmax(14rem , 1fr))",
      },
    },
  },
  plugins: [],
} satisfies Config;
