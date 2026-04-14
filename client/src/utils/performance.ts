// src/utils/performance.ts
import { useState, useEffect } from 'react';

// Types for web-vitals v3
interface Metric {
  name: 'CLS' | 'FCP' | 'INP' | 'LCP' | 'TTFB';
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  entries: PerformanceEntry[];
  id: string;
}

type ReportHandler = (metric: Metric) => void;

// Analytics import
import { AnalyticsEvent } from './analytics';

// Performance metrics interface
export interface PerformanceMetrics {
  FCP?: number;  // First Contentful Paint
  LCP?: number;  // Largest Contentful Paint
  FID?: number;  // First Input Delay (deprecated in v3, use INP)
  INP?: number;  // Interaction to Next Paint (replaces FID)
  CLS?: number;  // Cumulative Layout Shift
  TTFB?: number; // Time to First Byte
  TTI?: number;  // Time to Interactive
}

// Performance budget
export const PERFORMANCE_BUDGET = {
  FCP: 1800,  // 1.8 seconds
  LCP: 2500,  // 2.5 seconds
  INP: 200,   // 200 milliseconds (replaces FID)
  CLS: 0.1,   // 0.1
  TTFB: 600,  // 600 milliseconds
  TTI: 3500,  // 3.5 seconds
};

// Extended PerformanceEntry interface
interface ExtendedPerformanceEntry extends PerformanceEntry {
  initiatorType?: string;
  decodedBodySize?: number;
  transferSize?: number;
  encodedBodySize?: number;
}

// Extended LayoutShiftEntry
interface LayoutShiftEntry extends PerformanceEntry {
  value: number;
  hadRecentInput: boolean;
  sources: Array<any>;
}

// Extended FirstInputEntry
interface FirstInputEntry extends PerformanceEntry {
  processingStart: number;
  startTime: number;
}

// Performance monitoring class
class PerformanceMonitor {
  private metrics: PerformanceMetrics = {};
  private observers: PerformanceObserver[] = [];
  private startTime: number = Date.now();
  private isMonitoring: boolean = false;

  constructor() {
    this.init();
  }

  private init() {
    if (typeof window !== 'undefined' && 'PerformanceObserver' in window) {
      this.setupObservers();
      this.isMonitoring = true;
    }
  }

  private setupObservers() {
    // LCP Observer
    if ('PerformanceObserver' in window) {
      try {
        const lcpObserver = new PerformanceObserver((entryList) => {
          const entries = entryList.getEntries();
          const lastEntry = entries[entries.length - 1];
          this.metrics.LCP = lastEntry.startTime;
          this.checkBudget('LCP', lastEntry.startTime);
        });
        lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });

        // INP Observer (replaces FID)
        const inpObserver = new PerformanceObserver((entryList) => {
          const entries = entryList.getEntries() as FirstInputEntry[];
          entries.forEach((entry) => {
            // Calculate interaction delay
            const delay = entry.processingStart - entry.startTime;
            this.metrics.INP = delay;
            this.checkBudget('INP', delay);
          });
        });
        inpObserver.observe({ type: 'first-input', buffered: true });

        // CLS Observer
        const clsObserver = new PerformanceObserver((entryList) => {
          let clsValue = 0;
          const entries = entryList.getEntries() as LayoutShiftEntry[];
          entries.forEach((entry) => {
            if (!entry.hadRecentInput) {
              clsValue += entry.value;
            }
          });
          this.metrics.CLS = clsValue;
          this.checkBudget('CLS', clsValue);
        });
        clsObserver.observe({ type: 'layout-shift', buffered: true });

        this.observers.push(lcpObserver, inpObserver, clsObserver);
      } catch (e) {
        console.warn('Performance monitoring not supported:', e);
      }
    }
  }

  // Track custom metrics
  public trackMetric(name: string, value: number, tags?: Record<string, string>) {
    console.log(`[Performance] ${name}: ${value}ms`, tags || '');
    
    // Send to analytics
    AnalyticsEvent.track('performance_metric', {
      metric_name: name,
      metric_value: value,
      ...tags,
    });

    // Check against budget
    if (PERFORMANCE_BUDGET[name as keyof typeof PERFORMANCE_BUDGET]) {
      this.checkBudget(name, value);
    }
  }

  // Check if metric meets budget
  private checkBudget(metric: string, value: number) {
    const budget = PERFORMANCE_BUDGET[metric as keyof typeof PERFORMANCE_BUDGET];
    if (budget && value > budget) {
      console.warn(`[Performance] ${metric} exceeded budget: ${value}ms > ${budget}ms`);
      
      AnalyticsEvent.track('performance_budget_exceeded', {
        metric,
        value,
        budget,
      });
    }
  }

  // Start time measurement
  public startMeasurement(label: string) {
    const key = `measure_${label}`;
    performance.mark(`${key}_start`);
  }

  // End time measurement
  public endMeasurement(label: string, tags?: Record<string, string>) {
    const key = `measure_${label}`;
    performance.mark(`${key}_end`);
    
    try {
      performance.measure(key, `${key}_start`, `${key}_end`);
      const measures = performance.getEntriesByName(key);
      const duration = measures[0]?.duration || 0;
      
      this.trackMetric(label, duration, tags);
      
      // Clean up
      performance.clearMarks(`${key}_start`);
      performance.clearMarks(`${key}_end`);
      performance.clearMeasures(key);
      
      return duration;
    } catch (e) {
      console.warn(`Failed to measure ${label}:`, e);
      return 0;
    }
  }

  // Get all metrics
  public getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  // Get app startup time
  public getStartupTime(): number {
    return Date.now() - this.startTime;
  }

  // Clean up
  public destroy() {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
    this.isMonitoring = false;
  }

  // Log bundle sizes
  public logBundleSizes() {
    if (typeof window !== 'undefined' && 'performance' in window) {
      const resources = performance.getEntriesByType('resource');
      const scripts = resources.filter((r: ExtendedPerformanceEntry) => 
        r.initiatorType === 'script' || r.name.includes('.js')
      );
      
      scripts.forEach((script: ExtendedPerformanceEntry) => {
        const size = script.decodedBodySize || 0;
        if (size > 100000) { // Log files > 100KB
          console.log(`[Bundle] ${script.name}: ${(size / 1024).toFixed(2)}KB`);
        }
      });
    }
  }
}

// Singleton instance
export const performanceMonitor = new PerformanceMonitor();

// React hook for performance monitoring
export const usePerformance = () => {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({});

  useEffect(() => {
    // Update metrics periodically
    const interval = setInterval(() => {
      setMetrics(performanceMonitor.getMetrics());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return {
    metrics,
    trackMetric: performanceMonitor.trackMetric.bind(performanceMonitor),
    startMeasurement: performanceMonitor.startMeasurement.bind(performanceMonitor),
    endMeasurement: performanceMonitor.endMeasurement.bind(performanceMonitor),
    getStartupTime: performanceMonitor.getStartupTime.bind(performanceMonitor),
  };
};

// Web Vitals reporting (web-vitals v3 API)
export const reportWebVitals = (onPerfEntry?: ReportHandler) => {
  if (onPerfEntry && onPerfEntry instanceof Function && typeof window !== 'undefined') {
    import('web-vitals').then((webVitals) => {
      // web-vitals v3 uses onCLS, onINP, onFCP, onLCP, onTTFB
      // Note: onFID is replaced by onINP in v3
      webVitals.onCLS(onPerfEntry);
      webVitals.onINP(onPerfEntry); // Changed from onFID
      webVitals.onFCP(onPerfEntry);
      webVitals.onLCP(onPerfEntry);
      webVitals.onTTFB(onPerfEntry);
    }).catch((error) => {
      console.warn('Failed to load web-vitals:', error);
    });
  }
};

// Performance optimization utilities
export class PerformanceUtils {
  // Debounce function
  static debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): (...args: Parameters<T>) => void {
    let timeout: NodeJS.Timeout;
    
    return (...args: Parameters<T>) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  }

  // Throttle function
  static throttle<T extends (...args: any[]) => any>(
    func: T,
    limit: number
  ): (...args: Parameters<T>) => void {
    let inThrottle: boolean;
    
    return (...args: Parameters<T>) => {
      if (!inThrottle) {
        func(...args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  }

  // Memoize expensive functions
  static memoize<T extends (...args: any[]) => any>(func: T): T {
    const cache = new Map();
    
    return ((...args: Parameters<T>): ReturnType<T> => {
      const key = JSON.stringify(args);
      
      if (cache.has(key)) {
        return cache.get(key);
      }
      
      const result = func(...args);
      cache.set(key, result);
      return result;
    }) as T;
  }

  // Batch updates
  static batchUpdates(callback: () => void) {
    if (typeof requestAnimationFrame !== 'undefined') {
      requestAnimationFrame(callback);
    } else {
      setTimeout(callback, 0);
    }
  }

  // Virtual list helper for large datasets
  static createVirtualList<T>(
    items: T[],
    itemHeight: number,
    containerHeight: number
  ) {
    return {
      getVisibleItems: (scrollTop: number) => {
        const startIndex = Math.floor(scrollTop / itemHeight);
        const visibleCount = Math.ceil(containerHeight / itemHeight);
        const endIndex = Math.min(startIndex + visibleCount + 5, items.length); // +5 buffer
        
        return {
          items: items.slice(startIndex, endIndex),
          startIndex,
          offset: startIndex * itemHeight,
        };
      },
      getTotalHeight: () => items.length * itemHeight,
    };
  }

  // Image lazy loading helper
  static lazyLoadImages(selector = 'img[data-src]') {
    if (typeof window !== 'undefined' && 'IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target as HTMLImageElement;
            const src = img.getAttribute('data-src');
            
            if (src) {
              img.src = src;
              img.removeAttribute('data-src');
            }
            
            imageObserver.unobserve(img);
          }
        });
      });

      document.querySelectorAll(selector).forEach((img) => {
        imageObserver.observe(img);
      });

      return imageObserver;
    }
    
    return null;
  }

  // Preload critical resources
  static preloadResources(resources: Array<{ href: string; as?: string }>) {
    if (typeof document !== 'undefined') {
      resources.forEach((resource) => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.href = resource.href;
        if (resource.as) link.as = resource.as;
        document.head.appendChild(link);
      });
    }
  }

  // Remove unused CSS
  static removeUnusedCSS() {
    if (process.env.NODE_ENV === 'production') {
      // This would typically be done at build time
      // For runtime, we could implement PurgeCSS-like functionality
      console.log('[Performance] Consider using PurgeCSS at build time');
    }
  }
}

// Performance monitoring middleware for API calls
export const performanceMiddleware = (store: any) => (next: any) => (action: any) => {
  const startTime = performance.now();
  
  const result = next(action);
  
  const endTime = performance.now();
  const duration = endTime - startTime;
  
  if (duration > 100) { // Log slow actions (>100ms)
    console.warn(`[Performance] Slow action: ${action.type} took ${duration.toFixed(2)}ms`);
    
    // Track in analytics
    AnalyticsEvent.track('slow_action', {
      action_type: action.type,
      duration,
    });
  }
  
  return result;
};

// Bundle analyzer utility (for development)
export const analyzeBundle = () => {
  if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
    import('webpack-bundle-analyzer').then(({ BundleAnalyzerPlugin }) => {
      console.log('[Performance] Bundle analyzer available');
      // This would be configured in webpack.config.js
    }).catch((error) => {
      console.warn('Failed to load webpack-bundle-analyzer:', error);
    });
  }
};