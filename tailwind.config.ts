import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        linear: {
          bg: "#08090a",
          panel: "#0f1011",
          surface: "#191a1b",
          surface2: "#28282c",
          border: "rgba(255,255,255,0.08)",
          "border-subtle": "rgba(255,255,255,0.05)",
          text: "#f7f8f8",
          "text-secondary": "#d0d6e0",
          "text-muted": "#8a8f98",
          "text-dim": "#62666d",
          accent: "#5e6ad2",
          "accent-bright": "#7170ff",
          "accent-hover": "#828fff",
          success: "#10b981",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "SF Pro Display",
          "-apple-system",
          "system-ui",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
