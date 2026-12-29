import type { Config } from "tailwindcss";
import path from "path";
import plugin from "tailwindcss/plugin";

let _contentPaths: string[] = [];
try {
  _contentPaths = [
    path.join(path.dirname(require.resolve("@cyberstudio-software-house/ui")), "**/*.{js,mjs,cjs}"),
  ];
} catch {
  // Not resolvable when building the package itself (e.g. Storybook build)
}

const preset: Config = {
  darkMode: ["class"],
  content: _contentPaths,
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
        sans: ['"Source Sans 3 Variable"', '"Source Sans 3"', "system-ui", "sans-serif"],
        display: ['"Outfit Variable"', "Outfit", '"Source Sans 3 Variable"', "system-ui", "sans-serif"],
        serp: ["Arial", '"Liberation Sans"', "Helvetica", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "Menlo", "Consolas", '"DejaVu Sans Mono"', "monospace"],
      },
      fontSize: {
        "2xs": ["12px", { lineHeight: "16px" }],
        "lg": ["17px", { lineHeight: "24px" }],
        "xl": ["19px", { lineHeight: "26px" }],
        "2xl": ["23px", { lineHeight: "30px" }],
        "3xl": ["29px", { lineHeight: "36px" }],
        "caption": ["13px", { lineHeight: "18px" }],
        "label": ["13px", { lineHeight: "18px", fontWeight: "500" }],
        "body": ["14px", { lineHeight: "20px" }],
        "lead": ["15px", { lineHeight: "22px" }],
        "title": ["17px", { lineHeight: "24px", fontWeight: "600" }],
        "page-title": ["24px", { lineHeight: "32px", letterSpacing: "-0.01em" }],
        "editor-title": ["28px", { lineHeight: "36px", letterSpacing: "-0.015em" }],
      },
      spacing: {
        "0.5": "2px",
        "1": "4px",
        "1.5": "6px",
        "2": "8px",
        "2.5": "10px",
        "3": "12px",
        "4": "16px",
        "5": "20px",
        "6": "24px",
        "8": "32px",
        "10": "40px",
        "12": "48px",
        "16": "64px",
        "18": "72px",
        "sidebar": "260px",
        "sidebar-collapsed": "72px",
        "topbar": "56px",
      },
      borderColor: {
        DEFAULT: "hsl(var(--border))",
      },
      colors: {
        border: "hsl(var(--border))",
        "border-strong": "hsl(var(--border-strong))",
        "border-focus": "hsl(var(--border-focus))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        "foreground-secondary": "hsl(var(--foreground-secondary))",
        "foreground-placeholder": "hsl(var(--foreground-placeholder))",
        surface: "hsl(var(--surface))",
        "surface-elevated": "hsl(var(--surface-elevated))",
        "surface-2": "hsl(var(--surface-2, var(--muted)))",
        "surface-3": "hsl(var(--surface-3, var(--muted-hover)))",
        ai: {
          DEFAULT: "hsl(var(--ai))",
          muted: "hsl(var(--ai-muted))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          hover: "hsl(var(--primary-hover))",
          active: "hsl(var(--primary-active))",
          foreground: "hsl(var(--primary-foreground))",
          muted: "hsl(var(--primary-muted))",
          "muted-foreground": "hsl(var(--primary-muted-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
          hover: "hsl(var(--destructive-hover))",
          active: "hsl(var(--destructive-active))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          hover: "hsl(var(--muted-hover))",
          foreground: "hsl(var(--muted-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
          muted: "hsl(var(--success-muted))",
          "muted-foreground": "hsl(var(--success-muted-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
          muted: "hsl(var(--warning-muted))",
          "muted-foreground": "hsl(var(--warning-muted-foreground))",
        },
        danger: {
          DEFAULT: "hsl(var(--danger))",
          foreground: "hsl(var(--danger-foreground))",
          muted: "hsl(var(--danger-muted))",
          "muted-foreground": "hsl(var(--danger-muted-foreground))",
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
          "primary-soft": "hsl(var(--sidebar-primary-soft, var(--sidebar-primary)))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
          muted: "hsl(var(--sidebar-muted))",
        },
        chart: {
          "1": "hsl(var(--chart-1))",
          "2": "hsl(var(--chart-2))",
          "3": "hsl(var(--chart-3))",
          "4": "hsl(var(--chart-4))",
          "5": "hsl(var(--chart-5))",
        },
      },
      maxWidth: {
        content: "70rem",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "calc(var(--radius) + 4px)",
      },
      boxShadow: {
        "sm": "var(--shadow-1, 0 1px 2px 0 hsl(var(--shadow-color) / calc(0.03 * var(--shadow-strength))))",
        "md": "var(--shadow-1, 0 2px 8px -2px hsl(var(--shadow-color) / calc(0.06 * var(--shadow-strength))), 0 1px 2px -1px hsl(var(--shadow-color) / calc(0.03 * var(--shadow-strength))))",
        "lg": "var(--shadow-2, 0 4px 16px -4px hsl(var(--shadow-color) / calc(0.08 * var(--shadow-strength))), 0 2px 4px -2px hsl(var(--shadow-color) / calc(0.04 * var(--shadow-strength))))",
        "dropdown": "var(--shadow-2, 0 4px 24px -4px hsl(var(--shadow-color) / calc(0.12 * var(--shadow-strength))), 0 2px 8px -2px hsl(var(--shadow-color) / calc(0.06 * var(--shadow-strength))))",
        "modal": "var(--shadow-3, 0 16px 48px -8px hsl(var(--shadow-color) / calc(0.16 * var(--shadow-strength))), 0 4px 16px -4px hsl(var(--shadow-color) / calc(0.08 * var(--shadow-strength))))",
        "1": "var(--shadow-1, 0 1px 2px 0 hsl(var(--shadow-color) / calc(0.03 * var(--shadow-strength))))",
        "2": "var(--shadow-2, 0 4px 24px -4px hsl(var(--shadow-color) / calc(0.12 * var(--shadow-strength))), 0 2px 8px -2px hsl(var(--shadow-color) / calc(0.06 * var(--shadow-strength))))",
        "3": "var(--shadow-3, 0 16px 48px -8px hsl(var(--shadow-color) / calc(0.16 * var(--shadow-strength))), 0 4px 16px -4px hsl(var(--shadow-color) / calc(0.08 * var(--shadow-strength))))",
        "button": "var(--shadow-button, none)",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.23, 1, 0.32, 1)",
        "in-out": "cubic-bezier(0.77, 0, 0.175, 1)",
        drawer: "cubic-bezier(0.32, 0.72, 0, 1)",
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
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "fade-out": {
          from: { opacity: "1" },
          to: { opacity: "0" },
        },
        "slide-in-from-right": {
          from: { transform: "translateX(100%)" },
          to: { transform: "translateX(0)" },
        },
        "slide-out-to-right": {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(100%)" },
        },
        "slide-in-from-bottom": {
          from: { transform: "translateY(8px)", opacity: "0" },
          to: { transform: "translateY(0)", opacity: "1" },
        },
        "scale-in": {
          from: { transform: "scale(0.95)", opacity: "0" },
          to: { transform: "scale(1)", opacity: "1" },
        },
        "shimmer": {
          from: { backgroundPosition: "200% 0" },
          to: { backgroundPosition: "-200% 0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.2s ease-out",
        "fade-out": "fade-out 0.15s ease-out",
        "slide-in-from-right": "slide-in-from-right 0.25s ease-out",
        "slide-out-to-right": "slide-out-to-right 0.2s ease-out",
        "slide-in-from-bottom": "slide-in-from-bottom 0.2s ease-out",
        "scale-in": "scale-in 0.15s ease-out",
        "shimmer": "shimmer 2s infinite linear",
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    plugin(({ addVariant }) => {
      addVariant("next", ':is([data-ui="next"] &)');
    }),
  ],
};

export default preset;
