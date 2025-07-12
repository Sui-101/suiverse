export const theme = {
    colors: {
      // Primary palette - Ocean/Water theme
      primary: {
        50: '#e6f7ff',
        100: '#bae7ff',
        200: '#91d5ff',
        300: '#69c0ff',
        400: '#40a9ff',
        500: '#1890ff', // Main brand color
        600: '#096dd9',
        700: '#0050b3',
        800: '#003a8c',
        900: '#002766',
      },
      // Deep ocean colors
      ocean: {
        surface: '#00273a',
        shallow: '#0a3a52',
        mid: '#0f4c6a',
        deep: '#145f82',
        abyss: '#1a729a',
      },
      // Accent colors
      accent: {
        coral: '#ff6b6b',
        sand: '#ffe66d',
        pearl: '#f8f9fa',
        foam: '#a8dadc',
      },
      // Semantic colors
      success: '#52c41a',
      warning: '#faad14',
      error: '#ff4d4f',
      info: '#1890ff',
    },
    
    spacing: {
      xs: '0.25rem',
      sm: '0.5rem',
      md: '1rem',
      lg: '1.5rem',
      xl: '2rem',
      '2xl': '3rem',
      '3xl': '4rem',
    },
    
    typography: {
      fontFamily: {
        sans: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        mono: 'Monaco, Consolas, "Courier New", monospace',
      },
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
        '5xl': '3rem',
      },
      fontWeight: {
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
        extrabold: 800,
      },
    },
    
    shadows: {
      sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
      base: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
      md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
      inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
      glow: '0 0 20px rgba(24, 144, 255, 0.4)',
    },
    
    animations: {
      wave: {
        keyframes: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        duration: '3s',
        timing: 'ease-in-out',
        iteration: 'infinite',
      },
      ripple: {
        keyframes: {
          '0%': { transform: 'scale(0)', opacity: 1 },
          '100%': { transform: 'scale(4)', opacity: 0 },
        },
        duration: '1.5s',
        timing: 'ease-out',
      },
      float: {
        keyframes: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '33%': { transform: 'translateY(-10px) rotate(-3deg)' },
          '66%': { transform: 'translateY(5px) rotate(3deg)' },
        },
        duration: '6s',
        timing: 'ease-in-out',
        iteration: 'infinite',
      },
    },
    
    transitions: {
      fast: '150ms ease-in-out',
      base: '250ms ease-in-out',
      slow: '350ms ease-in-out',
      bounce: '500ms cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    },
    
    borderRadius: {
      none: '0',
      sm: '0.25rem',
      base: '0.5rem',
      md: '0.75rem',
      lg: '1rem',
      xl: '1.5rem',
      '2xl': '2rem',
      full: '9999px',
    },
    
    breakpoints: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
    },
  };
  
  // Theme hooks
  import { useEffect, useState } from 'react';
  
  export const useTheme = () => {
    const [isDark, setIsDark] = useState(false);
    
    useEffect(() => {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      setIsDark(mediaQuery.matches);
      
      const handler = (e: MediaQueryListEvent) => setIsDark(e.matches);
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    }, []);
    
    return { theme, isDark };
  };
  
  // CSS-in-JS utility
  export const css = (styles: Record<string, any>) => {
    return Object.entries(styles)
      .map(([key, value]) => {
        const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
        return `${cssKey}: ${value};`;
      })
      .join(' ');
  };
  