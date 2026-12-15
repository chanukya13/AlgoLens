import type { Config } from "tailwindcss";
export default {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { background:"hsl(var(--background))", foreground:"hsl(var(--foreground))", card:"hsl(var(--card))", border:"hsl(var(--border))", muted:"hsl(var(--muted))", "muted-foreground":"hsl(var(--muted-foreground))", primary:"hsl(var(--primary))", "primary-foreground":"hsl(var(--primary-foreground))" },
    borderRadius: { lg: "12px", md: "8px" },
    fontFamily: { sans: ["Arial", "Helvetica", "sans-serif"], mono: ["Consolas", "ui-monospace", "monospace"] }
  } },
  plugins: []
} satisfies Config;
