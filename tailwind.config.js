/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
  	extend: {
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		colors: {
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: { DEFAULT: 'hsl(var(--card))', foreground: 'hsl(var(--card-foreground))' },
  			popover: { DEFAULT: 'hsl(var(--popover))', foreground: 'hsl(var(--popover-foreground))' },
  			primary: { DEFAULT: 'hsl(var(--primary))', foreground: 'hsl(var(--primary-foreground))' },
  			secondary: { DEFAULT: 'hsl(var(--secondary))', foreground: 'hsl(var(--secondary-foreground))' },
  			muted: { DEFAULT: 'hsl(var(--muted))', foreground: 'hsl(var(--muted-foreground))' },
  			accent: { DEFAULT: 'hsl(var(--accent))', foreground: 'hsl(var(--accent-foreground))' },
  			destructive: { DEFAULT: 'hsl(var(--destructive))', foreground: 'hsl(var(--destructive-foreground))' },
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			/* NDFM Brand Colors */
  			'ndfm-dark': '#171411',
  			'ndfm-deeper': '#0F0D0B',
  			'ndfm-charcoal': '#2E2A25',
  			'ndfm-surface': '#28251E',
  			'ndfm-gold': '#D1AB5C',
  			'ndfm-gold-light': '#F5E0AD',
  			'ndfm-gold-deep': '#A6801C',
  			'ndfm-cream': '#FAF5EB',
  			'ndfm-divide': '#E0D6C2',
  			'ndfm-gray': '#706B61',
  		},
  		fontFamily: {
  			serif: ['Playfair Display', 'Georgia', 'Times New Roman', 'serif'],
  			sans: ['DM Sans', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
  		},
  		boxShadow: {
  			'gold': '0 8px 32px rgba(209,171,92,0.35)',
  			'gold-lg': '0 12px 40px rgba(209,171,92,0.5)',
  		},
  		keyframes: {
  			'accordion-down': { from: { height: '0' }, to: { height: 'var(--radix-accordion-content-height)' } },
  			'accordion-up': { from: { height: 'var(--radix-accordion-content-height)' }, to: { height: '0' } },
  			'ken-burns': { from: { transform: 'scale(1.0)' }, to: { transform: 'scale(1.06)' } },
  			'fade-up': { from: { opacity: '0', transform: 'translateY(28px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
  			'scroll-pulse': { '0%, 100%': { transform: 'translateY(0)', opacity: '1' }, '50%': { transform: 'translateY(8px)', opacity: '0.4' } },
  			'heroScaleIn': { from: { transform: 'scale(1.08)' }, to: { transform: 'scale(1)' } },
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
  			'ken-burns': 'ken-burns 20s ease-in-out infinite alternate',
  			'fade-up': 'fade-up 0.8s ease-out both',
  			'scroll-pulse': 'scroll-pulse 2s ease-in-out infinite',
  		},
  	},
  },
  safelist: [
    // Ministry page accent colors
    'from-amber-400','to-orange-500','text-amber-400','bg-amber-400/15','border-amber-400/20',
    'from-cyan-400','to-blue-600','text-cyan-400','bg-cyan-400/15','border-cyan-400/20',
    'from-rose-400','to-pink-600','text-rose-400','bg-rose-400/15','border-rose-400/20',
    'from-slate-400','to-blue-700','text-slate-300','bg-slate-400/15','border-slate-400/20',
    'from-red-400','to-rose-600','text-red-400','bg-red-400/15','border-red-400/20',
  ],
  plugins: [require("tailwindcss-animate")],
}