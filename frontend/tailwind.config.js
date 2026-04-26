/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Manrope", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      colors: {
        brand: {
          50: "#f2f8ff",
          100: "#deecff",
          200: "#b7d4ff",
          300: "#82b5ff",
          400: "#4b8fff",
          500: "#276ef1",
          600: "#1c56d8",
          700: "#1645ad",
          800: "#183f8b",
          900: "#19386f"
        }
      },
      boxShadow: {
        card: "0 20px 40px -24px rgba(20, 32, 79, 0.45)"
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        }
      },
      animation: {
        rise: "rise 0.35s ease-out"
      }
    }
  },
  plugins: []
};
