/**
 * Component Factory
 * 
 * Factory pattern for creating components with consistent configuration
 * Single Responsibility: Component creation and configuration
 * Dependency Inversion: Uses interfaces for configuration
 */

import React, { ComponentType, ReactNode } from 'react';
import { 
  ComponentConfig, 
  ComponentAnalytics, 
  Theme,
  BaseComponentProps 
} from './types';
import { withErrorBoundary, withAnalytics } from './BaseComponent';

// Component registration interface
interface ComponentRegistration<P = any> {
  component: ComponentType<P>;
  config?: ComponentConfig;
  defaultProps?: Partial<P>;
  wrappers?: ComponentWrapper<P>[];
}

// Component wrapper interface for composition
interface ComponentWrapper<P = any> {
  name: string;
  wrapper: (component: ComponentType<P>) => ComponentType<P>;
}

// Factory configuration
interface FactoryConfig {
  theme?: Theme;
  analytics?: ComponentAnalytics;
  globalWrappers?: ComponentWrapper[];
  errorBoundary?: {
    fallback?: (error: Error) => ReactNode;
    onError?: (error: Error) => void;
  };
}

export class ComponentFactory {
  private components = new Map<string, ComponentRegistration>();
  private config: FactoryConfig;

  constructor(config: FactoryConfig = {}) {
    this.config = config;
  }

  // Register a component with configuration
  register<P extends BaseComponentProps>(
    name: string,
    component: ComponentType<P>,
    registration?: Omit<ComponentRegistration<P>, 'component'>
  ): void {
    this.components.set(name, {
      component,
      ...registration
    });
  }

  // Create a component instance with all configured wrappers
  create<P extends BaseComponentProps>(
    name: string,
    additionalProps?: Partial<P>
  ): ComponentType<P> | null {
    const registration = this.components.get(name);
    if (!registration) {
      console.warn(`Component '${name}' not found in factory`);
      return null;
    }

    let WrappedComponent = registration.component as ComponentType<P>;

    // Apply default props
    if (registration.defaultProps || additionalProps) {
      const defaultProps = { ...registration.defaultProps, ...additionalProps };
      WrappedComponent = this.withDefaultProps(WrappedComponent, defaultProps);
    }

    // Apply component-specific wrappers
    if (registration.wrappers) {
      registration.wrappers.forEach(wrapper => {
        WrappedComponent = wrapper.wrapper(WrappedComponent);
      });
    }

    // Apply global wrappers
    if (this.config.globalWrappers) {
      this.config.globalWrappers.forEach(wrapper => {
        WrappedComponent = wrapper.wrapper(WrappedComponent);
      });
    }

    // Apply error boundary
    if (this.config.errorBoundary) {
      WrappedComponent = withErrorBoundary(WrappedComponent, this.config.errorBoundary);
    }

    // Apply analytics
    if (this.config.analytics) {
      WrappedComponent = withAnalytics(WrappedComponent, this.config.analytics);
    }

    // Set display name for debugging
    WrappedComponent.displayName = `Factory(${name})`;

    return WrappedComponent;
  }

  // Create multiple components
  createBatch<P extends BaseComponentProps>(
    names: string[]
  ): Record<string, ComponentType<P> | null> {
    const components: Record<string, ComponentType<P> | null> = {};
    
    names.forEach(name => {
      components[name] = this.create<P>(name);
    });

    return components;
  }

  // Get all registered component names
  getRegisteredComponents(): string[] {
    return Array.from(this.components.keys());
  }

  // Update global configuration
  updateConfig(config: Partial<FactoryConfig>): void {
    this.config = { ...this.config, ...config };
  }

  // Helper method to add default props
  private withDefaultProps<P>(
    Component: ComponentType<P>,
    defaultProps: Partial<P>
  ): ComponentType<P> {
    const WrappedComponent = React.forwardRef<any, P>((props, ref) => {
      const mergedProps = { ...defaultProps, ...props } as P;
      return React.createElement(Component, { ...mergedProps, ref });
    });

    WrappedComponent.displayName = `WithDefaultProps(${Component.displayName || Component.name})`;
    return WrappedComponent;
  }

  // Helper method to create theme wrapper
  static createThemeWrapper(theme: Theme): ComponentWrapper {
    return {
      name: 'theme',
      wrapper: <P extends object>(Component: ComponentType<P>) => {
        const WrappedComponent = React.forwardRef<any, P>((props, ref) => {
          return React.createElement(
            'div',
            { 'data-theme': 'custom' },
            React.createElement(Component, { ...props, ref })
          );
        });
        
        WrappedComponent.displayName = `WithTheme(${Component.displayName || Component.name})`;
        return WrappedComponent;
      }
    };
  }

  // Helper method to create loading wrapper
  static createLoadingWrapper(
    fallback?: ReactNode
  ): ComponentWrapper {
    return {
      name: 'suspense',
      wrapper: <P extends object>(Component: ComponentType<P>) => {
        const WrappedComponent = React.forwardRef<any, P>((props, ref) => {
          const defaultFallback = fallback || React.createElement('div', {}, 'Loading...');
          return React.createElement(
            React.Suspense,
            { fallback: defaultFallback },
            React.createElement(Component, { ...props, ref })
          );
        });
        
        WrappedComponent.displayName = `WithSuspense(${Component.displayName || Component.name})`;
        return WrappedComponent;
      }
    };
  }

  // Helper method to create memo wrapper for performance
  static createMemoWrapper<P extends object>(
    areEqual?: (prevProps: P, nextProps: P) => boolean
  ): ComponentWrapper<P> {
    return {
      name: 'memo',
      wrapper: (Component: ComponentType<P>) => {
        const MemoComponent = React.memo(Component, areEqual);
        MemoComponent.displayName = `Memo(${Component.displayName || Component.name})`;
        return MemoComponent;
      }
    };
  }

  // Helper method to create validation wrapper
  static createValidationWrapper<P extends object>(
    validator: (props: P) => string[] | null
  ): ComponentWrapper<P> {
    return {
      name: 'validation',
      wrapper: (Component: ComponentType<P>) => {
        const WrappedComponent = React.forwardRef<any, P>((props, ref) => {
          const errors = validator(props);
          
          if (errors && errors.length > 0) {
            console.warn(`Validation errors in ${Component.displayName || Component.name}:`, errors);
            
            if (process.env.NODE_ENV === 'development') {
              return React.createElement(
                'div',
                { 
                  style: { 
                    border: '2px solid red', 
                    padding: '8px', 
                    backgroundColor: '#ffe6e6' 
                  } 
                },
                `Validation Errors: ${errors.join(', ')}`
              );
            }
          }

          return React.createElement(Component, { ...props, ref });
        });
        
        WrappedComponent.displayName = `WithValidation(${Component.displayName || Component.name})`;
        return WrappedComponent;
      }
    };
  }
}

// Singleton factory instance
let globalFactory: ComponentFactory | null = null;

export function getComponentFactory(): ComponentFactory {
  if (!globalFactory) {
    globalFactory = new ComponentFactory();
  }
  return globalFactory;
}

export function initializeComponentFactory(config: FactoryConfig): ComponentFactory {
  globalFactory = new ComponentFactory(config);
  return globalFactory;
}