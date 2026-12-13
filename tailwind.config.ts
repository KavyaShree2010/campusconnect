import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'cyber-bg': '#040814',
        'cyber-surface': 'rgba(15, 23, 42, 0.6)',
        'cyber-surface-light': 'rgba(15, 23, 42, 0.4)',
        'cyber-surface-dark': 'rgba(15, 23, 42, 0.8)',
        'neon-cyan': '#42E6D0',
        'neon-magenta': '#FF007F',
        'text-primary': '#F8FAFC',
        'text-muted': '#64748B',
        'border-subtle': 'rgba(255, 255, 255, 0.1)',
      },
      fontFamily: {
        'heading': ['Orbitron', 'Bebas Neue', 'sans-serif'],
        'body': ['Inter', 'sans-serif'],
        'tech': ['JetBrains Mono', 'Space Mono', 'monospace'],
      },
      borderRadius: {
        'cyber': '0px',
        'micro': '2px',
        'sm': '4px',
      },
      boxShadow: {
        'cyber-cyan': '0 0 20px rgba(66, 230, 208, 0.3)',
        'cyber-cyan-lg': '0 0 40px rgba(66, 230, 208, 0.4)',
        'cyber-magenta': '0 0 20px rgba(255, 0, 127, 0.3)',
        'cyber-magenta-lg': '0 0 40px rgba(255, 0, 127, 0.4)',
      },
      backdropBlur: {
        'glass': '4px',
      },
      spacing: {
        '4.5': '1.125rem',
        '7': '1.75rem',
        '9': '2.25rem',
      },
      opacity: {
        '15': '0.15',
        '25': '0.25',
        '35': '0.35',
      },
    },
  },
  plugins: [],
};

export default config;
