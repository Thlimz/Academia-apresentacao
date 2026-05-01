/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        akxe: {
          // dark base — preto profundo do fundo da logo
          black: '#08080a',
          coal: '#111114',
          steel: '#1a1a1f',
          graphite: '#26262c',
          ash: '#3a3a42',
          // metálicos — espelham o tratamento "AKXE" da logo
          silver: '#c9ccd1',
          pearl: '#e8eaee',
          chrome: '#a8acb3',
          // vermelho da águia / "Jiu Jitsu Academy"
          blood: '#c8102e',
          ember: '#e11d2c',
          flame: '#ff2d3a',
        },
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'Impact', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'hero-gradient':
          'linear-gradient(135deg, rgba(8,8,10,0.95) 0%, rgba(26,26,31,0.88) 45%, rgba(200,16,46,0.55) 100%)',
        'mat-pattern':
          "radial-gradient(circle at 20% 30%, rgba(201,204,209,0.06) 0%, transparent 40%), radial-gradient(circle at 80% 70%, rgba(200,16,46,0.14) 0%, transparent 45%)",
        'metal-sheen':
          'linear-gradient(180deg, #e8eaee 0%, #c9ccd1 35%, #7a7d83 60%, #c9ccd1 80%, #e8eaee 100%)',
        'red-streak':
          'linear-gradient(90deg, transparent 0%, #c8102e 50%, transparent 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'slide-up': 'slideUp 0.7s ease-out forwards',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'float-slow': 'floatSlow 9s ease-in-out infinite',
        'float-subtle': 'floatSubtle 8s ease-in-out infinite',
        'spin-slow': 'spin 60s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translate(-50%, -50%) rotate(-1.5deg) scale(1)' },
          '50%': { transform: 'translate(-50%, -52%) rotate(1.5deg) scale(1.04)' },
        },
        floatSubtle: {
          '0%, 100%': { transform: 'rotate(-2deg) scale(1)' },
          '50%': { transform: 'rotate(2deg) scale(1.04)' },
        },
      },
    },
  },
  plugins: [],
};
