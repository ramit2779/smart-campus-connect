/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}"
  ],
  safelist: [
    "bg-bg", "bg-surface", "bg-surfaceCard", "bg-accent", "bg-accentSoft",
    "text-bg", "text-accent", "text-white",
    "border-borderSoft", "border-accent",
    "shadow-soft", "shadow-softCard", "shadow-glow",
    "ring-accent", "ring-offset-bg",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0B1220",
        surface: "rgba(255,255,255,0.06)",
        surfaceSoft: "rgba(255,255,255,0.03)",
        surfaceCard: "#FFFFFF",
        borderSoft: "rgba(255,255,255,0.08)",
        accent: "#62D84E",
        accentSoft: "rgba(98,216,78,0.18)",
        accentDark: "#2D5A3D",
        primary: "#62D84E"
      },
      borderRadius: {
        xl2: "1.25rem",
        xl3: "1.75rem"
      },
      boxShadow: {
        glow: "0 0 50px rgba(98,216,78,0.2)",
        soft: "0 20px 60px rgba(0,0,0,0.4)",
        softCard: "0 8px 32px rgba(0,0,0,0.18), 0 2px 8px rgba(0,0,0,0.08)"
      },
      fontFamily: {
        display: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
}
