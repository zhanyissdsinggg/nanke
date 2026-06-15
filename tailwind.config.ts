import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: "#F7F9FC",
        ink: "#0B1520",
        muted: "#64748B",
        line: "#E5EAF0",
        navy: "#06111D",
        "navy-deep": "#081827",
        "card-dark": "#0D2133",
        green: "#16C784",
        teal: "#14B8A6",
        gold: "#D9A441",
      },
      boxShadow: {
        panel: "0 28px 80px rgba(6, 17, 29, 0.16)",
        lift: "0 20px 45px rgba(8, 24, 39, 0.12)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      backgroundImage: {
        "hero-glow":
          "radial-gradient(circle at top left, rgba(20, 184, 166, 0.22), transparent 32%), radial-gradient(circle at top right, rgba(22, 199, 132, 0.18), transparent 28%), linear-gradient(135deg, #06111D 0%, #081827 55%, #0D2133 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
