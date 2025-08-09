/**
 * Base Component Abstract Class
 * 
 * Provides common functionality following SOLID principles
 * Single Responsibility: Common component concerns
 * Open/Closed: Extensible through inheritance and composition
 * Dependency Inversion: Uses abstractions for analytics, theme, etc.
 */

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { 
  BaseComponentProps, 
  ComponentState, 
  ComponentAnalytics, 
  ComponentConfig,
  Theme 
} from './types';

// Error boundary interface
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

// Base component class with common functionality
export abstract class BaseComponent<
  P extends BaseComponentProps = BaseComponentProps,
  S extends ComponentState = ComponentState
> extends Component<P, S & ErrorBoundaryState> {
  
  protected analytics?: ComponentAnalytics;
  protected theme?: Theme;
  protected config: ComponentConfig;

  constructor(props: P, config?: ComponentConfig) {
    super(props);
    this.config = config || {};
    this.state = {
      ...this.getInitialState(),
      hasError: false,
      error: null
    } as S & ErrorBoundaryState;
  }

  // Abstract method for initial state - to be implemented by subclasses
  protected abstract getInitialState(): S;

  // Abstract method for rendering - to be implemented by subclasses
  public abstract render(): ReactNode;

  // Error boundary implementation
  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.handleError(error, errorInfo);
  }

  // Dependency injection methods
  public setAnalytics(analytics: ComponentAnalytics): void {
    this.analytics = analytics;
  }

  public setTheme(theme: Theme): void {
    this.theme = theme;
  }

  // Common error handling
  protected handleError(error: Error, errorInfo?: ErrorInfo): void {
    console.error(`Error in ${this.constructor.name}:`, error);
    
    if (this.analytics) {
      this.analytics.trackEvent('component_error', {
        component: this.constructor.name,
        error: error.message,
        errorInfo: errorInfo?.componentStack
      });
    }

    // Call custom error handler if provided
    this.props.onError?.(error);
  }

  // Loading state management
  protected setLoading(loading: boolean): void {
    this.setState({ loading } as Partial<S & ErrorBoundaryState>);
  }

  protected setError(error: Error | null): void {
    this.setState({ error } as Partial<S & ErrorBoundaryState>);
  }

  protected setData<T>(data: T): void {
    this.setState({ data } as Partial<S & ErrorBoundaryState>);
  }

  // Utility methods
  protected getClassName(...classes: (string | undefined | null | false)[]): string {
    return classes.filter(Boolean).join(' ');
  }

  protected getTestId(suffix?: string): string | undefined {
    if (!this.props.testId) return undefined;
    return suffix ? `${this.props.testId}-${suffix}` : this.props.testId;
  }

  // Analytics tracking helpers
  protected trackEvent(eventName: string, properties?: Record<string, any>): void {
    if (this.analytics) {
      this.analytics.trackEvent(eventName, {
        component: this.constructor.name,
        ...properties
      });
    }
  }

  protected trackView(properties?: Record<string, any>): void {
    if (this.analytics) {
      this.analytics.trackView(this.constructor.name, properties);
    }
  }

  // Lifecycle tracking
  componentDidMount(): void {
    this.trackView();
  }

  // Error UI renderer
  protected renderError(error: Error): ReactNode {
    return (
      <div 
        className="p-4 border border-red-200 rounded-lg bg-red-50 text-red-800"
        data-testid={this.getTestId('error')}
      >
        <h3 className="font-semibold mb-2">Something went wrong</h3>
        <p className="text-sm">{error.message}</p>
        <button
          className="mt-2 px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
          onClick={() => this.setState({ hasError: false, error: null } as Partial<S & ErrorBoundaryState>)}
        >
          Try Again
        </button>
      </div>
    );
  }

  // Loading UI renderer
  protected renderLoading(text?: string): ReactNode {
    return (
      <div 
        className="flex items-center justify-center p-4"
        data-testid={this.getTestId('loading')}
      >
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
        {text && <span className="ml-2 text-sm text-gray-600">{text}</span>}
      </div>
    );
  }
}

// Functional component wrapper with error boundary
interface WithErrorBoundaryProps {
  fallback?: (error: Error) => ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

export function withErrorBoundary<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  errorBoundaryProps?: WithErrorBoundaryProps
) {
  return class WithErrorBoundary extends Component<
    P & WithErrorBoundaryProps,
    { hasError: boolean; error: Error | null }
  > {
    constructor(props: P & WithErrorBoundaryProps) {
      super(props);
      this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error) {
      return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
      const onError = this.props.onError || errorBoundaryProps?.onError;
      onError?.(error, errorInfo);
    }

    render() {
      if (this.state.hasError) {
        const fallback = this.props.fallback || errorBoundaryProps?.fallback;
        if (fallback) {
          return fallback(this.state.error!);
        }

        return (
          <div className="p-4 border border-red-200 rounded-lg bg-red-50 text-red-800">
            <h3 className="font-semibold mb-2">Something went wrong</h3>
            <p className="text-sm">{this.state.error?.message}</p>
          </div>
        );
      }

      return <WrappedComponent {...this.props} />;
    }
  };
}

// Higher-order component for analytics
export function withAnalytics<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  analytics: ComponentAnalytics
) {
  return React.forwardRef<any, P>((props, ref) => {
    React.useEffect(() => {
      analytics.trackView(WrappedComponent.name || 'Unknown');
    }, []);

    return <WrappedComponent {...props} ref={ref} />;
  });
}

// Hook for component analytics
export function useComponentAnalytics(componentName: string, analytics?: ComponentAnalytics) {
  React.useEffect(() => {
    if (analytics) {
      analytics.trackView(componentName);
    }
  }, [componentName, analytics]);

  const trackEvent = React.useCallback(
    (eventName: string, properties?: Record<string, any>) => {
      if (analytics) {
        analytics.trackEvent(eventName, {
          component: componentName,
          ...properties
        });
      }
    },
    [analytics, componentName]
  );

  return { trackEvent };
}