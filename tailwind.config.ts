import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      colors: {
        accent: {
          DEFAULT: "#e8543f",
          50: "#fdf1ef",
          100: "#fbdfd9",
          200: "#f6bcae",
          300: "#f0937d",
          400: "#ec6f52",
          500: "#e8543f",
          600: "#d13c28",
          700: "#ad2f1f",
          800: "#87271b",
          900: "#6e2219",
        },
        ink: {
          950: "#0a0a0b",
          900: "#121214",
          800: "#1a1a1d",
          700: "#232327",
          600: "#2e2e33",
          500: "#48484f",
          400: "#6b6b74",
          300: "#96969e",
          200: "#c4c4cb",
          100: "#e4e4e8",
          50: "#f6f6f8",
        },
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
        "3xl": "2rem",
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "slide-up": { from: { opacity: "0", transform: "translateY(12px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        "check-pop": {
          "0%": { transform: "scale(0.6)", opacity: "0" },
          "60%": { transform: "scale(1.15)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "pulse-ring": {
          "0%": { boxShadow: "0 0 0 0 rgba(232,84,63,0.45)" },
          "100%": { boxShadow: "0 0 0 12px rgba(232,84,63,0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.4s ease-out",
        "slide-up": "slide-up 0.45s cubic-bezier(0.22,1,0.36,1)",
        "check-pop": "check-pop 0.35s cubic-bezier(0.22,1,0.36,1)",
        "pulse-ring": "pulse-ring 1.4s cubic-bezier(0,0,0.2,1) infinite",
      },
    },
  },
  plugins: [],
};

export default config;
