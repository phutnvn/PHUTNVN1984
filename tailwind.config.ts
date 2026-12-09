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
        brand: {
          dark: "#0B1F2E",      // Deep Prussian Ink
          primary: "#0B1F2E",
          accent: "#0F6E56",    // Scholarly Viridian
          "accent-hover": "#0B5643",
          "accent-soft": "#E6F3EF",
          surface: "#F9FAF8",   // Archival Alabaster
          mist: "#EEF2F0",      // Architectural Mist
          muted: "#4A5D6A",     // Slate Ink (WCAG AA >= 4.5:1)
          border: "#D6DFE3",    // Crisp Hairline
          card: "#FFFFFF",
        },
        academic: {
          navy: "#0B1F2E",
          navyLight: "#143147",
          cobalt: "#0F6E56",
          cobaltHover: "#0B5643",
          amber: "#B45309",
          ink: "#0D1B24",
          slate: "#4A5D6A",
          paper: "#F9FAF8",
          linen: "#EEF2F0",
          border: "#D6DFE3",
        },
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        serif: ["var(--font-newsreader)", "Newsreader", "Georgia", "serif"],
      },
      boxShadow: {
        editorial: "0 1px 2px rgba(11, 31, 46, 0.04), 0 8px 24px rgba(11, 31, 46, 0.05)",
        "editorial-hover": "0 4px 12px rgba(11, 31, 46, 0.06), 0 18px 36px rgba(11, 31, 46, 0.09)",
      },
    },
  },
  plugins: [],
};
export default config;
