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
        brand: {
          50: "#fdf4f8",
          100: "#fce8f1",
          200: "#fbd0e3",
          300: "#f8a9cb",
          400: "#f472a8",
          500: "#ea4587",
          600: "#d92566",
          700: "#bc174d",
          800: "#9c1640",
          900: "#821738",
          950: "#4f061c",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-playfair)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
export default config;
