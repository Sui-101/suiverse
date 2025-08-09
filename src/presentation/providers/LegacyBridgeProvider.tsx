/**
 * Legacy Bridge Provider
 * 
 * Provides backward compatibility for legacy components that haven't been migrated yet
 */

'use client';

import React, { ReactNode } from 'react';
import { useCleanAuth } from './CleanAuthProvider';
import { useAuthBridge } from '../hooks/useAuthBridge';
import { useUserPreferencesBridge } from '../hooks/useUserPreferencesBridge';
import { useBookmarksBridge } from '../hooks/useBookmarksBridge';

interface LegacyBridgeProviderProps {
  children: ReactNode;
}

export function LegacyBridgeProvider({ children }: LegacyBridgeProviderProps) {
  // Initialize bridge hooks to provide legacy compatibility
  const cleanAuth = useCleanAuth();
  const authBridge = useAuthBridge();
  const preferencesBridge = useUserPreferencesBridge();
  const bookmarksBridge = useBookmarksBridge();

  // The bridge hooks automatically expose their interfaces to legacy components
  // through the existing hook patterns, so we just need to render children
  return <>{children}</>;
}

// Higher-order component for legacy components that need bridge functionality
export function withLegacyBridge<P extends object>(
  Component: React.ComponentType<P>
) {
  const WrappedComponent = (props: P) => (
    <LegacyBridgeProvider>
      <Component {...props} />
    </LegacyBridgeProvider>
  );

  WrappedComponent.displayName = `withLegacyBridge(${Component.displayName || Component.name})`;
  
  return WrappedComponent;
}