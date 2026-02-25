import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        saeg: {
          green: "var(--saeg-green-primary)",
          "green-soft": "var(--saeg-green-soft)",
          "green-dark": "var(--saeg-green-dark)",
          logistics: "var(--dept-logistics)",
          qhse: "var(--dept-qhse)",
          security: "var(--dept-security)",
          admin: "var(--dept-admin)"
        },
        surface: "var(--surface)",
        "surface-alt": "var(--surface-alt)",
        line: "var(--line)",
        text: "var(--text)",
        muted: "var(--text-muted)"
      },
      boxShadow: {
        card: "0 12px 30px rgba(0,0,0,0.14)",
        soft: "0 4px 16px rgba(0,0,0,0.08)",
        glow: "0 0 0 6px rgba(10, 122, 43, 0.14)"
      },
      borderRadius: {
        "4xl": "2rem"
      },
      transitionTimingFunction: {
        "saeg": "cubic-bezier(0.4, 0, 0.2, 1)"
      },
      animation: {
        "pulse-soft": "pulse-soft 2s ease-in-out infinite",
        "float-in": "float-in 320ms ease-out both"
      },
      keyframes: {
        "pulse-soft": {
          "0%, 100%": { opacity: "0.75", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.02)" }
        },
        "float-in": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" }
        }
      }
    }
  },
  plugins: []
};

export default config;
