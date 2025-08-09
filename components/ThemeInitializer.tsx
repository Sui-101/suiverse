'use client';

import { useEffect } from 'react';

export default function ThemeInitializer() {
  useEffect(() => {
    // Force dark mode on client side
    document.documentElement.classList.add('dark');
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('theme', 'dark');
    }
  }, []);

  return null;
}