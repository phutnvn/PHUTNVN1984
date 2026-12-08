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
          dark: "#0F2942",      // Academic Navy chủ đạo
          primary: "#0F2942",
          accent: "#2563EB",    // Cobalt Blue điểm nhấn
          surface: "#F8FAFC",   // Nền sáng trang nhã
          muted: "#475569",     // Slate-600 đảm bảo tương phản >= 4.5:1
          border: "#E2E8F0",    // Slate-200 viền sắc nét
          card: "#FFFFFF",
        },
        academic: {
          navy: "#0F2942",
          navyLight: "#163A5F",
          cobalt: "#2563EB",
          cobaltHover: "#1D4ED8",
          amber: "#D97706",
          ink: "#0F172A",
          slate: "#475569",
          paper: "#F8FAFC",
          linen: "#F1F5F9",
          border: "#E2E8F0",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        serif: ["var(--font-crimson)", "Crimson Pro", "Georgia", "serif"],
      },
      boxShadow: {
        editorial: "0 1px 2px rgba(15, 41, 66, 0.04), 0 4px 16px rgba(15, 41, 66, 0.05)",
        "editorial-hover": "0 4px 12px rgba(15, 41, 66, 0.06), 0 12px 28px rgba(15, 41, 66, 0.08)",
      },
    },
  },
  plugins: [],
};
export default config;
