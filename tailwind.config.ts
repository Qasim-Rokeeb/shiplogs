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
        canvas: "#121212",
        surface: "#1C1C1C",
        "surface-hover": "#232323",
        border: "#2E2E2E",
        accent: "#3ECF8E",
        "accent-hover": "#34B27B",
        "accent-muted": "rgba(62, 207, 142, 0.12)",
        ink: "#EDEDED",
        "ink-muted": "#8B8B8B",
        "ink-dim": "#A0A0A0",
        warn: "#F59E0B",
        info: "#38BDF8",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(62,207,142,0.25), 0 8px 30px rgba(0,0,0,0.35)",
      },
      backgroundImage: {
        "dot-grid":
          "radial-gradient(circle at 1px 1px, #2a2a2a 1px, transparent 0)",
      },
    },
  },
  plugins: [],
};
export default config;
