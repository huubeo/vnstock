import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Plus Jakarta Sans'", "'Be Vietnam Pro'", "system-ui", "sans-serif"],
        mono: ["'Fira Code'", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        obsidian: "#070b12",
        panel: "#0d1421",
        "vn-ceil": "#c084fc",
        "vn-up": "#10b981",
        "vn-ref": "#f59e0b",
        "vn-down": "#ef4444",
        "vn-floor": "#22d3ee",
      },
    },
  },
  plugins: [],
};

export default config;
