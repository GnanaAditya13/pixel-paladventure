import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        pixel: ['"Press Start 2P"', 'cursive'],
        retro: ['"VT323"', 'monospace'],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        // Game-specific colors
        sky: {
          top: "hsl(var(--sky-top))",
          bottom: "hsl(var(--sky-bottom))",
        },
        grass: {
          DEFAULT: "hsl(var(--grass))",
          light: "hsl(var(--grass-light))",
        },
        dirt: "hsl(var(--dirt))",
        coin: {
          DEFAULT: "hsl(var(--coin))",
          glow: "hsl(var(--coin-glow))",
        },
        health: {
          DEFAULT: "hsl(var(--health))",
          bg: "hsl(var(--health-bg))",
        },
        energy: "hsl(var(--energy))",
        xp: "hsl(var(--xp))",
        world1: {
          primary: "hsl(var(--world1-primary))",
          secondary: "hsl(var(--world1-secondary))",
        },
        world2: {
          primary: "hsl(var(--world2-primary))",
          secondary: "hsl(var(--world2-secondary))",
        },
        world3: {
          primary: "hsl(var(--world3-primary))",
          secondary: "hsl(var(--world3-secondary))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "coin-spin": {
          "0%": { transform: "rotateY(0deg)" },
          "100%": { transform: "rotateY(360deg)" },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 10px hsl(var(--primary) / 0.5)" },
          "50%": { boxShadow: "0 0 25px hsl(var(--primary) / 0.8)" },
        },
        "walk": {
          "0%, 100%": { transform: "translateY(0)" },
          "25%": { transform: "translateY(-2px) rotate(-2deg)" },
          "50%": { transform: "translateY(0)" },
          "75%": { transform: "translateY(-2px) rotate(2deg)" },
        },
        "jump": {
          "0%": { transform: "translateY(0) scaleY(1)" },
          "15%": { transform: "translateY(0) scaleY(0.8) scaleX(1.1)" },
          "30%": { transform: "translateY(-60px) scaleY(1.1) scaleX(0.9)" },
          "50%": { transform: "translateY(-80px) scaleY(1)" },
          "100%": { transform: "translateY(0) scaleY(1)" },
        },
        "attack": {
          "0%": { transform: "rotate(0deg)" },
          "25%": { transform: "rotate(-30deg)" },
          "50%": { transform: "rotate(45deg)" },
          "100%": { transform: "rotate(0deg)" },
        },
        "slide-in-up": {
          from: { opacity: "0", transform: "translateY(20px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in-scale": {
          "0%": { opacity: "0", transform: "scale(0.9)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "coin-spin": "coin-spin 1s linear infinite",
        "float": "float 3s ease-in-out infinite",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "walk": "walk 0.4s linear infinite",
        "jump": "jump 0.6s ease-out",
        "attack": "attack 0.3s ease-out",
        "slide-in-up": "slide-in-up 0.4s ease-out",
        "fade-in-scale": "fade-in-scale 0.3s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
