/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/renderer/**/*.{html,tsx,ts}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: {
          primary: "rgb(var(--color-bg-primary) / <alpha-value>)",
          secondary: "rgb(var(--color-bg-secondary) / <alpha-value>)"
        },
        surface: {
          DEFAULT: "rgb(var(--color-surface, 30 41 59) / <alpha-value>)"
        },
        text: {
          primary: "rgb(var(--color-text-primary) / <alpha-value>)",
          secondary: "rgb(var(--color-text-secondary) / <alpha-value>)"
        },
        accent: "rgb(var(--color-accent) / <alpha-value>)",
        xp: { DEFAULT: "rgb(var(--color-xp) / <alpha-value>)", gold: "#f59e0b", glow: "#fbbf24" },
        success: "rgb(var(--color-success) / <alpha-value>)",
        danger: "rgb(var(--color-danger) / <alpha-value>)",
        primary: {
          50: "#eef2ff",
          100: "#e0e7ff",
          200: "#c7d2fe",
          300: "#a5b4fc",
          400: "#818cf8",
          500: "#6366f1",
          600: "#4f46e5",
          700: "#4338ca",
          800: "#3730a3",
          900: "#312e81",
          950: "#1e1b4b"
        },
        achievement: {
          bronze: "#cd7f32",
          silver: "#c0c0c0",
          gold: "#ffd700",
          platinum: "#e5e4e2"
        }
      },
      animation: {
        "xp-pop": "xpPop 0.6s ease-out",
        "achievement-slide": "achievementSlide 0.5s ease-out",
        "level-up": "levelUp 1s ease-in-out",
        "glow-pulse": "glowPulse 2s ease-in-out infinite"
      },
      keyframes: {
        xpPop: {
          "0%": { transform: "scale(0.5)", opacity: "0" },
          "50%": { transform: "scale(1.2)" },
          "100%": { transform: "scale(1)", opacity: "1" }
        },
        achievementSlide: {
          "0%": { transform: "translateX(100%)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" }
        },
        levelUp: {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.3)", filter: "brightness(1.5)" },
          "100%": { transform: "scale(1)" }
        },
        glowPulse: {
          "0%, 100%": { boxShadow: "0 0 5px rgba(99, 102, 241, 0.5)" },
          "50%": { boxShadow: "0 0 20px rgba(99, 102, 241, 0.8)" }
        }
      }
    }
  },
  plugins: [require("@tailwindcss/typography")]
}
