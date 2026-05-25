import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        clinic: {
          teal: "#0F9D9A",
          mint: "#DFF7F3",
          ink: "#10242A",
          slate: "#587076",
          cloud: "#F6FAFA",
          line: "#DDEAEA"
        }
      },
      boxShadow: {
        premium: "0 24px 80px rgba(15, 157, 154, 0.16)",
        glass: "0 20px 70px rgba(16, 36, 42, 0.12)"
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui"]
      },
      backgroundImage: {
        "teal-radial":
          "radial-gradient(circle at top left, rgba(15, 157, 154, 0.22), transparent 35%), radial-gradient(circle at bottom right, rgba(16, 36, 42, 0.12), transparent 40%)"
      }
    }
  },
  plugins: []
};

export default config;
