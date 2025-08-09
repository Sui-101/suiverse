'use client';

import React, { createContext, useContext, useEffect, useCallback, useState } from 'react';
import { useTheme as useNextTheme } from 'next-themes';
import { useThemePreference } from '@/src/presentation/hooks/data/useUserPreferences';
import { useAuth } from '@/src/presentation/hooks/auth/useAuth';

interface ThemeContextValue {
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  resolvedTheme: 'light' | 'dark';
  isLoading: boolean;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { theme: nextTheme, setTheme: setNextTheme, resolvedTheme: nextResolvedTheme, systemTheme } = useNextTheme();
  const { theme: userPrefTheme, setTheme: setUserPrefTheme } = useThemePreference();
  const { isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  // Handle mounting
  useEffect(() => {
    setMounted(true);
  }, []);

  // Always force dark theme
  useEffect(() => {
    if (!mounted) return;

    // Always set dark theme regardless of user preference
    setNextTheme('dark');
    
    // Also update localStorage to dark theme
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', 'dark');
    }
    
    setIsLoading(false);
  }, [mounted, setNextTheme]);

  const setTheme = useCallback(async (theme: 'light' | 'dark' | 'system') => {
    // Always force dark theme - ignore any attempts to change
    console.log('Theme change attempted:', theme, '- forcing dark mode');
    
    // Always set dark theme
    setNextTheme('dark');
    
    // Save dark theme to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', 'dark');
    }
  }, [setNextTheme]);

  // Always return dark theme
  const resolvedTheme = 'dark' as const;

  // Always return dark theme for current theme as well
  const currentTheme = 'dark' as const;

  const value: ThemeContextValue = {
    theme: currentTheme,
    setTheme,
    resolvedTheme,
    isLoading: false, // No loading needed since we always use dark
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}