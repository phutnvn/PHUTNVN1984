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
        studio: {
          ground: "#E7E3DA",
          secondary: "#DCD7CB",
          ink: "#1A1917",
          ink2: "#4A4741",
          muted: "#6E6A61",
          pigment: "#9B3418",
        },
        brand: {
          dark: "#123B65",
          primary: "#123B65",
          accent: "#2F80ED",
          surface: "#F4F7FB",
          muted: "#344054",
          border: "#E4E7EC",
          card: "#FFFFFF",
        },
      },
      fontFamily: {
        serif: [
          "var(--font-instrument-serif)",
          "var(--font-vn-serif)",
          "Georgia",
          "serif",
        ],
        mono: [
          "var(--font-azeret-mono)",
          "var(--font-vn-mono)",
          "ui-monospace",
          "SFMono-Regular",
          "monospace",
        ],
        sans: [
          "var(--font-inter)",
          "Inter",
          "system-ui",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
export default config;
