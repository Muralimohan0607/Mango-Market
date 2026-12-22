import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        orchard: {
          50: "#f2fbf4",
          100: "#dff6e5",
          200: "#beeccb",
          300: "#8cdba3",
          400: "#4ec275",
          500: "#1ea34f",
          600: "#15803d",
          700: "#176b43",
          800: "#155134",
          900: "#133625",
          950: "#0a2015",
        },
        mango: {
          50: "#fffbeb",
          100: "#fef3c7",
          200: "#fde68a",
          300: "#fcd34d",
          400: "#fbbf24",
          500: "#f59e0b",
          600: "#d97706",
          700: "#b45309",
          800: "#92400e",
          900: "#78350f",
        },
        saffron: {
          400: "#fb923c",
          500: "#f97316",
          600: "#ea580c",
          700: "#c2410c",
        },
        cream: "#fffaf0",
      },
      fontFamily: {
        sans: ["DM Sans", "Plus Jakarta Sans", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        display: ["Plus Jakarta Sans", "DM Sans", "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        soft: "0 2px 14px -2px rgba(180, 83, 9, 0.08), 0 1px 4px -1px rgba(20, 53, 39, 0.05)",
        card: "0 10px 30px -10px rgba(217, 119, 6, 0.18), 0 4px 12px -4px rgba(20, 53, 39, 0.08)",
        mango: "0 10px 26px -8px rgba(245, 158, 11, 0.48)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "mango-rise": {
          "0%": { opacity: "0", transform: "translateY(14px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "mango-pop": {
          "0%": { transform: "scale(0.94)" },
          "60%": { transform: "scale(1.04)" },
          "100%": { transform: "scale(1)" },
        },
        "slide-in": {
          "0%": { opacity: "0", transform: "translateX(16px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.35s ease-out both",
        "mango-rise": "mango-rise 0.45s cubic-bezier(0.16, 1, 0.3, 1) both",
        "mango-pop": "mango-pop 0.25s cubic-bezier(0.16, 1, 0.3, 1) both",
        "slide-in": "slide-in 0.28s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
