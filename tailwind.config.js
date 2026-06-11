/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      colors: {
        bg: {
          DEFAULT: "#070707",
          2: "#0d0d0d",
          3: "#121212",
          4: "#181818",
        },
        accent: {
          DEFAULT: "#4a9eff",
          dim: "rgba(74,158,255,0.08)",
        },
        line: "rgba(255,255,255,0.12)",
      },
    },
  },
  plugins: [],
};
