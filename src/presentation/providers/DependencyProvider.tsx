/**
 * Dependency Provider
 * 
 * React context provider for dependency injection container
 */

'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { Container } from '../../infrastructure/di/Container';
import { appContainer } from '../../infrastructure/di/ContainerConfig';

interface DependencyContextValue {
  container: Container;
}

const DependencyContext = createContext<DependencyContextValue | null>(null);

interface DependencyProviderProps {
  children: ReactNode;
  container?: Container;
}

export function DependencyProvider({ 
  children, 
  container = appContainer 
}: DependencyProviderProps) {
  return (
    <DependencyContext.Provider value={{ container }}>
      {children}
    </DependencyContext.Provider>
  );
}

export function useDependencyContainer(): Container {
  const context = useContext(DependencyContext);
  
  if (!context) {
    throw new Error('useDependencyContainer must be used within a DependencyProvider');
  }
  
  return context.container;
}

export function useService<T>(identifier: symbol | string | Function): T {
  const container = useDependencyContainer();
  return container.resolve<T>(identifier);
}