export const reportWebVitals = (metric: any) => {
    if (metric.label === 'web-vital') {
      console.log(metric);
      // Send to analytics
      if (window.analytics) {
        window.analytics.track('Web Vitals', {
          name: metric.name,
          value: metric.value,
          rating: metric.rating,
        });
      }
    }
  };
  
  