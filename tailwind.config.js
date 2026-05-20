/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "var(--bg-900)",
        secondary: "var(--bg-800)",
        card: "var(--bg-card)",
        accent: {
          DEFAULT: "var(--gold-400)",
          hover: "var(--gold-500)",
        },
        slate: {
          400: "var(--text-secondary)",
          500: "var(--text-muted)",
        }
      },
      fontFamily: {
        display: ["Playfair Display", "serif"],
        sans: ["Inter", "sans-serif"],
      }
    },
  },
  plugins: [],
}

