/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
        display: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(0 0 0 / 0.04), 0 4px 12px -2px rgb(91 33 182 / 0.08)',
        glow: '0 0 40px -8px rgb(139 92 246 / 0.45)',
        'glow-sm': '0 0 24px -6px rgb(192 38 211 / 0.35)',
      },
      backgroundImage: {
        'mesh-light':
          'radial-gradient(at 40% 20%, rgb(237 233 254 / 0.9) 0px, transparent 50%), radial-gradient(at 80% 0%, rgb(250 232 255 / 0.7) 0px, transparent 50%), radial-gradient(at 0% 50%, rgb(224 231 255 / 0.6) 0px, transparent 45%)',
        'gradient-brand': 'linear-gradient(135deg, #7c3aed 0%, #c026d3 45%, #4f46e5 100%)',
        'gradient-sidebar':
          'linear-gradient(165deg, #0f172a 0%, #1e1b4b 42%, #0f172a 100%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out forwards',
        shimmer: 'shimmer 2s infinite',
      },
    },
  },
  plugins: [
    function ({ addUtilities }) {
      addUtilities({
        '.scrollbar-none': {
          '-ms-overflow-style': 'none',
          'scrollbar-width': 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        },
      });
    },
  ],
};
