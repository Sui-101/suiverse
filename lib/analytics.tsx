import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';

interface TrackingEvent {
  event: string;
  properties?: Record<string, any>;
}

interface UserTraits {
  id?: string;
  email?: string;
  name?: string;
  role?: string;
  [key: string]: any;
}

class AnalyticsService {
  private isInitialized = false;

  /**
   * Initialize analytics with your tracking ID
   */
  init(writeKey?: string) {
    if (typeof window === 'undefined') return;

    // Simple initialization without Segment
    // You can replace this with your preferred analytics solution
    if (!window.analytics) {
      // Create a simple analytics object if it doesn't exist
      window.analytics = {
        track: (event: string, properties?: Record<string, any>) => {
          console.log('Analytics Track:', event, properties);
          // Here you can add your actual analytics implementation
          // For example: Google Analytics, Mixpanel, etc.
          if (typeof window !== 'undefined' && window.gtag) {
            window.gtag('event', event, {
              event_category: 'engagement',
              event_label: JSON.stringify(properties),
              ...properties
            });
          }
        },
        identify: (userId: string, traits?: Record<string, any>) => {
          console.log('Analytics Identify:', userId, traits);
          if (typeof window !== 'undefined' && window.gtag) {
            window.gtag('set', { user_id: userId });
            window.gtag('event', 'user_identified', {
              event_category: 'user',
              user_properties: traits
            });
          }
        },
        page: (category?: string, name?: string, properties?: Record<string, any>) => {
          console.log('Analytics Page:', category, name, properties);
          if (typeof window !== 'undefined' && window.gtag) {
            window.gtag('event', 'page_view', {
              page_title: name || document.title,
              page_location: window.location.href,
              page_path: window.location.pathname,
              ...properties
            });
          }
        },
        reset: () => {
          console.log('Analytics Reset');
          // Clear any stored user data
          if (typeof window !== 'undefined' && window.gtag) {
            window.gtag('set', { user_id: undefined });
          }
        },
        load: (key: string) => {
          console.log('Analytics Load:', key);
        },
        ready: (callback: () => void) => {
          callback();
        },
        debug: (enable?: boolean) => {
          console.log('Analytics Debug:', enable);
        },
        on: (event: string, callback: Function) => {
          console.log('Analytics On:', event);
        },
        timeout: (timeout: number) => {
          console.log('Analytics Timeout:', timeout);
        },
        user: () => ({
          id: () => null as string | null,
          traits: () => ({} as Record<string, any>)
        }),
        group: (groupId: string, traits?: Record<string, any>) => {
          console.log('Analytics Group:', groupId, traits);
        },
        alias: (userId: string, previousId?: string) => {
          console.log('Analytics Alias:', userId, previousId);
        }
      };
    }

    this.isInitialized = true;
  }

  /**
   * Track a custom event
   */
  track({ event, properties }: TrackingEvent) {
    if (typeof window === 'undefined' || !window.analytics) return;

    try {
      window.analytics.track(event, {
        ...properties,
        timestamp: new Date().toISOString(),
        url: window.location.href,
        path: window.location.pathname,
      });
    } catch (error) {
      console.error('Analytics track error:', error);
    }
  }

  /**
   * Identify a user
   */
  identify(userId: string, traits?: UserTraits) {
    if (typeof window === 'undefined' || !window.analytics) return;

    try {
      window.analytics.identify(userId, traits);
    } catch (error) {
      console.error('Analytics identify error:', error);
    }
  }

  /**
   * Track page view
   */
  page(category?: string, name?: string, properties?: Record<string, any>) {
    if (typeof window === 'undefined' || !window.analytics) return;

    try {
      window.analytics.page(category, name, properties);
    } catch (error) {
      console.error('Analytics page error:', error);
    }
  }

  /**
   * Reset analytics (logout)
   */
  reset() {
    if (typeof window === 'undefined' || !window.analytics) return;

    try {
      window.analytics.reset();
    } catch (error) {
      console.error('Analytics reset error:', error);
    }
  }

  /**
   * Track clicks with data attributes
   */
  trackClick(element: HTMLElement) {
    const event = element.dataset.trackEvent;
    const properties = element.dataset.trackProperties;

    if (event) {
      this.track({
        event,
        properties: properties ? JSON.parse(properties) : undefined,
      });
    }
  }

  /**
   * Auto-track page views
   */
  enableAutoTrack() {
    if (typeof window === 'undefined') return;

    // Track initial page view
    this.page();

    // Track route changes (for SPAs)
    if (typeof window.history !== 'undefined') {
      const originalPushState = window.history.pushState;
      const originalReplaceState = window.history.replaceState;
      const self = this;

      window.history.pushState = function(...args: Parameters<typeof originalPushState>) {
        originalPushState.apply(window.history, args);
        self.page();
      };

      window.history.replaceState = function(...args: Parameters<typeof originalReplaceState>) {
        originalReplaceState.apply(window.history, args);
        self.page();
      };

      window.addEventListener('popstate', () => {
        this.page();
      });
    }
  }
}

// Create singleton instance
export const analytics = new AnalyticsService();

// React Hook for analytics
export function useAnalytics(writeKey?: string) {
  const pathname = usePathname();

  useEffect(() => {
    // Initialize analytics on mount
    if (writeKey) {
      analytics.init(writeKey);
      analytics.enableAutoTrack();
    } else {
      // Initialize without key for basic functionality
      analytics.init();
    }
  }, [writeKey]);

  useEffect(() => {
    // Track page views on route change
    analytics.page(undefined, undefined, {
      path: pathname,
    });
  }, [pathname]);

  return analytics;
}

export function withTracking<P extends object>(
  ComponentToWrap: React.ComponentType<P>,
  eventName: string,
  getProperties?: (props: P) => Record<string, unknown>
): React.FC<P> {
  const TrackedComponent: React.FC<P> = (props: P) => {
    useEffect(() => {
      analytics.track({
        event: `${eventName} Viewed`,
        properties: getProperties?.(props),
      });
    }, [props]);

    return <ComponentToWrap {...props} />;
  };

  const name = (ComponentToWrap as any).displayName || (ComponentToWrap as any).name || 'Component';
  TrackedComponent.displayName = `WithTracking(${name})`;

  return TrackedComponent;
}



// Directive for tracking clicks
interface TrackableButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  trackEvent: string;
  trackProperties?: Record<string, any>;
}

export function TrackableButton({
  onClick,
  trackEvent,
  trackProperties,
  children,
  ...props
}: TrackableButtonProps) {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    analytics.track({
      event: trackEvent,
      properties: trackProperties,
    });
    onClick?.(e);
  };

  return (
    <button {...props} onClick={handleClick}>
      {children}
    </button>
  );
}

// Additional tracking components
interface TrackableLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  trackEvent: string;
  trackProperties?: Record<string, any>;
}

export function TrackableLink({
  onClick,
  trackEvent,
  trackProperties,
  children,
  ...props
}: TrackableLinkProps) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    analytics.track({
      event: trackEvent,
      properties: trackProperties,
    });
    onClick?.(e);
  };

  return (
    <a {...props} onClick={handleClick}>
      {children}
    </a>
  );
}

// Generic trackable wrapper
interface TrackableProps {
  trackEvent: string;
  trackProperties?: Record<string, any>;
  trackOn?: 'click' | 'hover' | 'focus';
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export function Trackable({
  trackEvent,
  trackProperties,
  trackOn = 'click',
  children,
  className,
  style,
}: TrackableProps) {
  const track = () => {
    analytics.track({
      event: trackEvent,
      properties: trackProperties,
    });
  };

  const handlers = {
    onClick: trackOn === 'click' ? track : undefined,
    onMouseEnter: trackOn === 'hover' ? track : undefined,
    onFocus: trackOn === 'focus' ? track : undefined,
  };

  return (
    <div className={className} style={style} {...handlers}>
      {children}
    </div>
  );
}