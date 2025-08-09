/** @type {import('tailwindcss').Config} */
const config = {
  darkMode: 'class',
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./contexts/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      animation: {
        'spin-slow': 'spin 8s linear infinite',
        'cube-float': 'cubeFloat 6s ease-in-out infinite',
        'shimmer': 'shimmer 3s linear infinite',
      },
      keyframes: {
        cubeFloat: {
          '0%, 100%': { 
            transform: 'translateY(0) rotateY(0deg) rotateX(0deg)', 
            filter: 'drop-shadow(0 4px 6px rgba(59, 130, 246, 0.3))' 
          },
          '25%': { 
            transform: 'translateY(-8px) rotateY(20deg) rotateX(5deg)', 
            filter: 'drop-shadow(0 8px 12px rgba(59, 130, 246, 0.4))' 
          },
          '50%': { 
            transform: 'translateY(-4px) rotateY(-10deg) rotateX(-5deg)', 
            filter: 'drop-shadow(0 6px 10px rgba(59, 130, 246, 0.35))' 
          },
          '75%': { 
            transform: 'translateY(-6px) rotateY(10deg) rotateX(3deg)', 
            filter: 'drop-shadow(0 7px 11px rgba(59, 130, 246, 0.38))' 
          },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
