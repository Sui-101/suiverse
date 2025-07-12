// hooks/useSimpleAnalytics.ts

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// Simple analytics implementation without external dependencies
class SimpleAnalytics {
  private queue: Array<{ type: string; data: any }> = [];
  private isReady = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.isReady = true;
      this.processQueue();
    }
  }

  private processQueue() {
    while (this.queue.length > 0) {
      const item = this.queue.shift();
      if (item) {
        this.send(item.type, item.data);
      }
    }
  }

  private send(type: string, data: any) {
    // In development, just log to console
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Analytics] ${type}:`, data);
    }

    // Here you can add your actual analytics implementation
    // For example, send to Google Analytics:
    if (typeof window !== 'undefined' && window.gtag) {
      switch (type) {
        case 'track':
          window.gtag('event', data.event, {
            event_category: data.category || 'general',
            event_label: data.label,
            value: data.value,
            ...data.properties
          });
          break;
        case 'page':
          window.gtag('config', process.env.NEXT_PUBLIC_GA_ID || '', {
            page_path: data.path,
            page_title: data.title
          });
          break;
      }
    }

    // Or send to your custom analytics endpoint
    if (process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT) {
      fetch(process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, data, timestamp: new Date().toISOString() })
      }).catch(() => {
        // Silently fail analytics calls
      });
    }
  }

  track(event: string, properties?: Record<string, any>) {
    const data = {
      event,
      properties: {
        ...properties,
        url: typeof window !== 'undefined' ? window.location.href : '',
        timestamp: new Date().toISOString()
      }
    };

    if (this.isReady) {
      this.send('track', data);
    } else {
      this.queue.push({ type: 'track', data });
    }
  }

  page(name?: string, properties?: Record<string, any>) {
    const data = {
      name,
      path: typeof window !== 'undefined' ? window.location.pathname : '',
      title: typeof document !== 'undefined' ? document.title : '',
      ...properties
    };

    if (this.isReady) {
      this.send('page', data);
    } else {
      this.queue.push({ type: 'page', data });
    }
  }

  identify(userId: string, traits?: Record<string, any>) {
    const data = {
      userId,
      traits,
      timestamp: new Date().toISOString()
    };

    if (this.isReady) {
      this.send('identify', data);
    } else {
      this.queue.push({ type: 'identify', data });
    }
  }

  reset() {
    this.queue = [];
    if (typeof window !== 'undefined') {
      // Clear any stored user data
      try {
        localStorage.removeItem('analytics_user_id');
        sessionStorage.removeItem('analytics_session_id');
      } catch (e) {
        // Ignore storage errors
      }
    }
  }
}

// Create singleton instance
const analyticsInstance = new SimpleAnalytics();

// Export for direct usage
export const analytics = {
  track: (event: string, properties?: Record<string, any>) => 
    analyticsInstance.track(event, properties),
  page: (name?: string, properties?: Record<string, any>) => 
    analyticsInstance.page(name, properties),
  identify: (userId: string, traits?: Record<string, any>) => 
    analyticsInstance.identify(userId, traits),
  reset: () => analyticsInstance.reset()
};

// React Hook
export function useAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    // Track page views on route change
    analytics.page(pathname);
  }, [pathname]);

  return analytics;
}

// HOC for component tracking
export function withAnalytics<P extends object>(
  Component: React.ComponentType<P>,
  eventName: string
) {
  return function AnalyticsComponent(props: P) {
    useEffect(() => {
      analytics.track(`${eventName} Viewed`);
    }, []);

    return <Component {...props} />;
  };
}

// Component for trackable elements
interface TrackableProps extends React.HTMLAttributes<HTMLElement> {
  event: string;
  properties?: Record<string, any>;
  component?: keyof JSX.IntrinsicElements;
  children: React.ReactNode;
}

export function Trackable({ 
  event, 
  properties, 
  component: Component = 'div',
  onClick,
  children,
  ...props 
}: TrackableProps) {
  const handleClick = (e: React.MouseEvent) => {
    analytics.track(event, properties);
    onClick?.(e as any);
  };

  return (
    <Component {...props} onClick={handleClick}>
      {children}
    </Component>
  );
}