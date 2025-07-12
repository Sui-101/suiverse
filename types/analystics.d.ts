
interface AnalyticsTrack {
  (event: string, properties?: Record<string, any>): void;
}

interface AnalyticsIdentify {
  (userId: string, traits?: Record<string, any>): void;
}

interface AnalyticsPage {
  (category?: string, name?: string, properties?: Record<string, any>): void;
}

interface AnalyticsGroup {
  (groupId: string, traits?: Record<string, any>): void;
}

interface AnalyticsAlias {
  (userId: string, previousId?: string): void;
}

interface AnalyticsReset {
  (): void;
}

interface Analytics {
  track: AnalyticsTrack;
  identify: AnalyticsIdentify;
  page: AnalyticsPage;
  group: AnalyticsGroup;
  alias: AnalyticsAlias;
  reset: AnalyticsReset;
  load: (writeKey: string) => void;
  ready: (callback: () => void) => void;
  debug: (enable?: boolean) => void;
  on: (event: string, callback: Function) => void;
  timeout: (timeout: number) => void;
  user: () => {
    id: () => string | null;
    traits: () => Record<string, any>;
  };
}

declare global {
  interface Window {
    analytics: Analytics;
    // Google Analytics
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
    // Facebook Pixel
    fbq?: (...args: any[]) => void;
    _fbq?: any;
    // Twitter
    twttr?: {
      widgets: {
        load: (element?: HTMLElement) => void;
        createTimeline: (...args: any[]) => Promise<any>;
        createTweet: (...args: any[]) => Promise<any>;
      };
      events: {
        bind: (event: string, callback: Function) => void;
      };
    };
    // Other analytics tools
    mixpanel?: any;
    amplitude?: any;
    heap?: any;
    // File system API for reading uploaded files
    fs?: {
      readFile: (path: string, options?: { encoding?: string }) => Promise<Uint8Array | string>;
    };
  }
}

export {};
