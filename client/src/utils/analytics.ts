// src/utils/analytics.ts
export class AnalyticsEvent {
  static track(event: string, properties?: Record<string, any>) {
    // Implement your analytics tracking here
    // This could be Google Analytics, Mixpanel, etc.
    console.log(`[Analytics] ${event}:`, properties);
    
    // Example: Send to your backend
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', event, properties);
    }
    
    // Or send to your API
    if (process.env.NODE_ENV === 'production') {
      // Uncomment when you have analytics endpoint
      // api.post('/analytics', { event, properties });
    }
  }
  
  static pageView(path: string) {
    this.track('page_view', { path });
  }
  
  static error(error: Error, context?: Record<string, any>) {
    this.track('error', { 
      message: error.message, 
      stack: error.stack,
      ...context 
    });
  }
}

export default AnalyticsEvent;