import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          red: "#E11D2E",
          darkred: "#B8121F",
          orange: "#FF7A00",
          gold: "#FFC107",
          amber: "#FFB800",
          flame: "#FF4D00",
          cream: "#FFF8F0",
          ink: "#0D0D0D",
          muted: "#6B7280",
        },
      },
      fontFamily: { sans: ["Inter", "system-ui", "sans-serif"] },
      borderRadius: { xl2: "1.25rem" },
    },
  },
  plugins: [],
};
export default config;
