/**
 * Dependency Provider
 * 
 * Initializes the DI container for the application
 * Should be placed at the root of the React app
 */

'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { Container } from '@/src/infrastructure/di/Container';
import { initializeContainer } from '@/src/infrastructure/di/ContainerConfig';
import { BACKEND_BASE_URL } from '@/src/infrastructure/config/AppConfig';

interface DependencyContextValue {
  container: Container | null;
  isInitialized: boolean;
}

const DependencyContext = createContext<DependencyContextValue>({
  container: null,
  isInitialized: false
});

interface DependencyProviderProps {
  children: React.ReactNode;
  getAuthToken: () => string | null;
  onAuthError?: () => void;
}

export function DependencyProvider({ 
  children, 
  getAuthToken,
  onAuthError 
}: DependencyProviderProps) {
  const [container, setContainer] = useState<Container | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const container = initializeContainer({
      baseUrl: BACKEND_BASE_URL,
      getAuthToken,
      onAuthError
    });

    setContainer(container);
    setIsInitialized(true);

    return () => {
      container.clear();
    };
  }, [getAuthToken, onAuthError]);

  return (
    <DependencyContext.Provider value={{ container, isInitialized }}>
      {children}
    </DependencyContext.Provider>
  );
}

export function useDependencyContainer() {
  const context = useContext(DependencyContext);
  
  if (!context.isInitialized || !context.container) {
    throw new Error('DependencyProvider not initialized');
  }

  return context.container;
}