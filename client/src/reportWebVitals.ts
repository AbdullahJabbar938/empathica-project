// src/reportWebVitals.ts
interface WebVitalMetric {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  entries: any[];
  id: string;
}

type ReportHandler = (metric: WebVitalMetric) => void;

const reportWebVitals = (onPerfEntry?: ReportHandler) => {
  if (onPerfEntry && typeof onPerfEntry === 'function') {
    // Basic performance monitoring without web-vitals library
    const observePerformance = () => {
      if ('PerformanceObserver' in window) {
        try {
          // Observe Largest Contentful Paint
          const po = new PerformanceObserver((entryList) => {
            const entries = entryList.getEntries();
            const lastEntry = entries[entries.length - 1];
            
            if (lastEntry) {
              onPerfEntry({
                name: 'LCP',
                value: lastEntry.startTime,
                rating: lastEntry.startTime < 2500 ? 'good' : 
                       lastEntry.startTime < 4000 ? 'needs-improvement' : 'poor',
                delta: lastEntry.startTime,
                entries: [lastEntry],
                id: `v2-${Date.now()}-${Math.floor(Math.random() * (9e12 - 1)) + 1e12}`
              });
            }
          });

          po.observe({ type: 'largest-contentful-paint', buffered: true });
        } catch (e) {
          console.warn('Performance monitoring not supported', e);
        }
      }
    };

    // Wait for page to load
    if (document.readyState === 'complete') {
      observePerformance();
    } else {
      window.addEventListener('load', observePerformance);
    }
  }
};

export default reportWebVitals;