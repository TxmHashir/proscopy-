import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#FAFAF7",
        "paper-deep": "#F1EEE3",
        line: "#DAD6C6",
        ink: "#1C2321",
        "ink-soft": "#5B6360",
        stamp: "#2B4C6F",
        "flag-high": "#B3261E",
        "flag-high-bg": "#F6E7E5",
        "flag-medium": "#9C5F09",
        "flag-medium-bg": "#F5EBD9",
        "flag-low": "#3F6B4F",
        "flag-low-bg": "#E7EFE9",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "serif"],
        sans: ["var(--font-sans)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
