/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', "system-ui", "sans-serif"],
        sans: ['"Inter"', "system-ui", "sans-serif"],
      },
      colors: {
        surface: {
          950: "#07070b",
          900: "#0c0c14",
          800: "#13131f",
        },
        accent: {
          DEFAULT: "#8b5cf6",
          light: "#a78bfa",
          dark: "#6d28d9",
        },
      },
      boxShadow: {
        glow: "0 0 30px -5px rgba(139, 92, 246, 0.35)",
        "glow-sm": "0 0 18px -4px rgba(139, 92, 246, 0.25)",
      },
    },
  },
  plugins: [],
};
