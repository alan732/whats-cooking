import type { Config } from "tailwindcss";

// Colours are CSS variables (see globals.css) so light/dark switch without class duplication.
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "rgb(var(--bg) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        sunken: "rgb(var(--sunken) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        leaf: {
          DEFAULT: "rgb(var(--leaf) / <alpha-value>)",
          soft: "rgb(var(--leaf-soft) / <alpha-value>)",
        },
        saffron: {
          DEFAULT: "rgb(var(--saffron) / <alpha-value>)",
          soft: "rgb(var(--saffron-soft) / <alpha-value>)",
        },
        danger: "rgb(var(--danger) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-fraunces)", "Georgia", "serif"],
      },
      borderRadius: { card: "16px", chip: "999px" },
      boxShadow: {
        card: "0 1px 2px rgb(0 0 0 / 0.04), 0 4px 16px rgb(0 0 0 / 0.05)",
        lift: "0 8px 28px rgb(0 0 0 / 0.10)",
      },
    },
  },
  plugins: [],
};
export default config;
