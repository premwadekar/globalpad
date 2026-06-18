import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg-solid)",
        surface: "var(--surface)",
        "surface-border": "var(--surface-border)",
        "text-primary": "var(--text-primary)",
        "text-secondary": "var(--text-secondary)",
        accent: "var(--accent)",
        "accent-2": "var(--accent-2)",
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
      borderRadius: {
        card: "var(--radius)",
      },
      boxShadow: {
        glow: "0 0 0 1px var(--surface-border), 0 8px 30px -8px var(--accent-shadow)",
      },
    },
  },
  plugins: [],
};

export default config;
