import type { Config } from "tailwindcss";

// Escala vermelha pivotando em hsl(348 78% 38%) — painel DIREITO PRIME
const YELLOW = {
  50:  "hsl(350 100% 97%)",
  100: "hsl(350 95% 92%)",
  200: "hsl(350 90% 85%)",
  300: "hsl(350 82% 70%)",
  400: "hsl(349 80% 55%)",
  500: "hsl(348 78% 38%)",
  600: "hsl(350 75% 30%)",
  700: "hsl(350 72% 26%)",
  800: "hsl(350 70% 22%)",
  900: "hsl(350 70% 18%)",
  950: "hsl(350 68% 12%)",
};

// Escala cinza neutra pivotando em #212121 (HSL 0 0% 13%)
const GRAY = {
  50:  "hsl(0 0% 96%)",
  100: "hsl(0 0% 90%)",
  200: "hsl(0 0% 80%)",
  300: "hsl(0 0% 68%)",
  400: "hsl(0 0% 55%)",
  500: "hsl(0 0% 42%)",
  600: "hsl(0 0% 28%)",
  700: "hsl(0 0% 22%)",
  800: "hsl(0 0% 16%)",
  900: "hsl(0 0% 13%)",
  950: "hsl(0 0% 8%)",
};

// Escala verde / esmeralda autêntica para sucesso, acertos e etapas concluídas
const EMERALD = {
  50:  "#ecfdf5",
  100: "#d1fae5",
  200: "#a7f3d0",
  300: "#6ee7b7",
  400: "#34d399",
  500: "#10b981",
  600: "#059669",
  700: "#047857",
  800: "#065f46",
  900: "#064e3b",
  950: "#022c22",
};

const GREEN = {
  50:  "#f0fdf4",
  100: "#dcfce7",
  200: "#bbf7d0",
  300: "#86efac",
  400: "#4ade80",
  500: "#22c55e",
  600: "#16a34a",
  700: "#15803d",
  800: "#166534",
  900: "#14532d",
  950: "#052e16",
};

const PURPLE = {
  50:  "#faf5ff",
  100: "#f3e8ff",
  200: "#e9d5ff",
  300: "#d8b4fe",
  400: "#c084fc",
  500: "#a855f7",
  600: "#9333ea",
  700: "#7e22ce",
  800: "#6b21a8",
  900: "#581c87",
  950: "#3b0764",
};

const BLUE = {
  50:  "#eff6ff",
  100: "#dbeafe",
  200: "#bfdbfe",
  300: "#93c5fd",
  400: "#60a5fa",
  500: "#3b82f6",
  600: "#2563eb",
  700: "#1d4ed8",
  800: "#1e40af",
  900: "#1e3a8a",
  950: "#172554",
};

const MONO_COLOR_ALIASES = {
  // Quentes -> vermelho/bordô
  amber: YELLOW, yellow: YELLOW, orange: YELLOW, rose: YELLOW,
  red: YELLOW, pink: YELLOW, fuchsia: YELLOW, lime: YELLOW,
  // Frios/neutros -> cinza
  cyan: GRAY, teal: GRAY,
  stone: GRAY, slate: GRAY, zinc: GRAY, neutral: GRAY, gray: GRAY,
  // Áudio Leis e Áudio Aulas -> Roxo e Azul autênticos
  purple: PURPLE, violet: PURPLE, indigo: PURPLE,
  blue: BLUE, sky: BLUE,
  // Sucesso, acertos e etapas finais -> Verde autêntico vibrante
  emerald: EMERALD,
  green: GREEN,
};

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
      transitionDuration: {
        '700': '700ms',
        '800': '800ms',
        '1400': '1400ms',
      },
      transitionTimingFunction: {
        'bounce-out': 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      fontFamily: {
        display: ['"Bebas Neue"', '"Barlow Condensed"', 'system-ui', 'sans-serif'],
        body: ['"Barlow"', 'system-ui', 'sans-serif'],
        legal: ['"Barlow"', 'Georgia', 'serif'],
        card: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        title: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      /* ==============================================================
       * Typography scale — Material Design 3 + Apple HIG convergence
       * M3: https://m3.material.io/styles/typography
       * Apple HIG: developer.apple.com/design/human-interface-guidelines/typography
       * Sizes in rem (1rem = 16px base). line-height tuned for mobile.
       * ============================================================== */
      fontSize: {
        // Display — hero banners, onboarding
        'display-lg': ['3.5625rem', { lineHeight: '1.12', letterSpacing: '-0.02em' }],  // 57px (M3)
        'display-md': ['2.8125rem', { lineHeight: '1.15', letterSpacing: '-0.01em' }],  // 45px
        'display-sm': ['2.25rem',   { lineHeight: '1.2' }],                              // 36px
        // Headline — page hero, prominent sections
        'headline-lg': ['2rem',     { lineHeight: '1.25' }],                             // 32px
        'headline-md': ['1.75rem',  { lineHeight: '1.28' }],                             // 28px
        'headline-sm': ['1.5rem',   { lineHeight: '1.33' }],                             // 24px
        // Title — nav bar titles, section titles, card titles
        'title-lg':  ['1.375rem', { lineHeight: '1.27' }],                               // 22px (M3) ≈ Apple Title 2
        'title-md':  ['1.0625rem',{ lineHeight: '1.5', letterSpacing: '0.01em' }],       // 17px — Apple Headline / Body
        'title-sm':  ['0.875rem', { lineHeight: '1.43', letterSpacing: '0.01em' }],      // 14px — M3 Title Small
        // Body — paragraphs, long content
        'body-lg':  ['1.0625rem', { lineHeight: '1.5' }],                                // 17px — Apple Body
        'body-md':  ['0.9375rem', { lineHeight: '1.5' }],                                // 15px — Apple Subheadline
        'body-sm':  ['0.8125rem', { lineHeight: '1.45' }],                               // 13px — Apple Footnote
        // Label — buttons, captions, metadata
        'label-lg': ['0.875rem',  { lineHeight: '1.43', letterSpacing: '0.01em' }],      // 14px — M3 Label Large
        'label-md': ['0.75rem',   { lineHeight: '1.33', letterSpacing: '0.02em' }],      // 12px — Apple Caption 1
        'label-sm': ['0.6875rem', { lineHeight: '1.45', letterSpacing: '0.03em' }],      // 11px — Apple Caption 2 / M3 Label Small
        // Escala curta oficial (padronizacao mobile): 11/12/13/15/17/20/24.
        // 13 = body-sm e 17 = title-md acima; estes completam a escala.
        'meta':    ['0.6875rem', { lineHeight: '1.45' }],  // 11px metadado
        'caption': ['0.75rem',   { lineHeight: '1.4' }],   // 12px condicao/instrucao
        'body':    ['0.9375rem', { lineHeight: '1.5' }],   // 15px corpo
        'heading': ['1.25rem',   { lineHeight: '1.3' }],   // 20px titulo de secao
        'display': ['1.5rem',    { lineHeight: '1.25' }],  // 24px destaque
      },
      colors: {
        ...MONO_COLOR_ALIASES,
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          light: "hsl(var(--primary-light))",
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
        copper: {
          DEFAULT: "hsl(var(--copper))",
          light: "hsl(var(--copper-light))",
          dark: "hsl(var(--copper-dark))",
        },
        signature: "hsl(var(--signature))",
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
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        // Raio oficial: controle 12, cartao 16, destaque/sheet 24.
        control: "var(--radius-control)",
        card: "var(--radius-card)",
        highlight: "var(--radius-highlight)",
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
        shimmer: {
          "0%": { transform: "translateX(-100%) skewX(-20deg)" },
          "100%": { transform: "translateX(200%) skewX(-20deg)" },
        },
        shinePratique: {
          "0%, 100%": { left: "-100%" },
          "50%": { left: "100%" },
        },
        "letter-slide": {
          "0%":   { opacity: "0", transform: "translateY(28px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        ticker: {
          "0%":   { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "underline-draw": {
          "0%":   { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(1)" },
        },
        "pulse-hazard": {
          "0%, 100%": { boxShadow: "0 0 0 0 hsl(51 100% 50% / 0.6)" },
          "50%":      { boxShadow: "0 0 0 12px hsl(51 100% 50% / 0)" },
        },
        waveform: {
          "0%, 100%": { transform: "scaleY(0.35)" },
          "50%":      { transform: "scaleY(1)" },
        },
        "cascade-in": {
          "0%":   { opacity: "0", transform: "translateY(14px) scale(0.985)" },
          "60%":  { opacity: "1" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "letter-slide": "letter-slide 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) both",
        ticker: "ticker 30s linear infinite",
        "underline-draw": "underline-draw 0.6s ease-out both",
        "pulse-hazard": "pulse-hazard 2s ease-in-out infinite",
        waveform: "waveform 1.1s ease-in-out infinite",
        "cascade-in": "cascade-in 0.42s cubic-bezier(0.22, 1, 0.36, 1) both",
        shimmer: "shimmer 2.5s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
} satisfies Config;
