/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#1f1d3a", soft: "#4a4766", mute: "#6b6888" },
        night: { 900: "#121124", 800: "#1a1931", 700: "#24233f", 600: "#302f52" },
        lilac: { 50: "#f7f5ff", 100: "#efebff", 200: "#ddd5ff", 300: "#c5b8ff", 400: "#a693ff", 500: "#8a74fb", 600: "#6d5dfc", 700: "#5644d6" },
        peach: { 100: "#ffeee6", 200: "#ffd9c7", 400: "#ffab85", 600: "#d9683a" },
        mint: { 100: "#e3f7ef", 200: "#c3eedc", 400: "#6fd3ab", 600: "#1f8f66" },
        sky: { 100: "#e5f2ff", 200: "#c7e2ff", 400: "#7ab8f5", 600: "#2f74c0" },
        butter: { 100: "#fff6d9", 200: "#ffeaa8", 400: "#f6c945", 600: "#a87b00" },
        rose: { 100: "#ffe8ef", 200: "#ffcfdd", 400: "#f58aa8", 600: "#c23d66" },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', "system-ui", "sans-serif"],
        display: ['"Fraunces Variable"', "Georgia", "serif"],
      },
      borderRadius: { "4xl": "2rem" },
      spacing: { 4.5: "1.125rem" },
      keyframes: {
        rise: { "0%": { opacity: 0, transform: "translateY(10px)" }, "100%": { opacity: 1, transform: "none" } },
        pop: { "0%": { transform: "scale(.96)" }, "60%": { transform: "scale(1.03)" }, "100%": { transform: "scale(1)" } },
      },
      animation: { rise: "rise .4s ease-out both", pop: "pop .3s ease-out" },
    },
  },
  plugins: [],
};
