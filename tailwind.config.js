/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        primary: {
          50: "#E6F4F1",
          100: "#B3E4D9",
          200: "#80D4C1",
          300: "#4DC4A9",
          400: "#1AB491",
          500: "#00D4AA",
          600: "#00B08E",
          700: "#008C71",
          800: "#006855",
          900: "#004438",
        },
        deep: {
          50: "#E6EAF0",
          100: "#B3BFD1",
          200: "#8094B2",
          300: "#4D6993",
          400: "#1A3E74",
          500: "#0A2540",
          600: "#081F35",
          700: "#061929",
          800: "#04131E",
          900: "#020D12",
        },
        warning: {
          500: "#FF6B35",
          600: "#E55A2B",
        },
        danger: {
          500: "#E53935",
          600: "#C62828",
        },
        success: {
          500: "#43A047",
          600: "#2E7D32",
        },
      },
      fontFamily: {
        display: ["Orbitron", "sans-serif"],
        sans: ["'Noto Sans SC'", "sans-serif"],
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
        "float": "float 3s ease-in-out infinite",
        "count-up": "countUp 0.6s ease-out forwards",
      },
      keyframes: {
        glow: {
          "0%": { boxShadow: "0 0 5px rgba(0, 212, 170, 0.3)" },
          "100%": { boxShadow: "0 0 20px rgba(0, 212, 170, 0.6)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        countUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(rgba(0, 212, 170, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 212, 170, 0.05) 1px, transparent 1px)",
        "radial-glow":
          "radial-gradient(circle at 50% 0%, rgba(0, 212, 170, 0.15) 0%, transparent 60%)",
      },
    },
  },
  plugins: [],
};
