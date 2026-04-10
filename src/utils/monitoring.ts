/**
 * Enterprise-grade monitoring and analytics utility.
 * In a production environment, these would be connected to real services
 * like Sentry, LogRocket, or Google Analytics.
 */

export type Severity = 'info' | 'warning' | 'error' | 'fatal';

interface ErrorDetails {
  message: string;
  severity: Severity;
  context?: Record<string, unknown>;
  stack?: string;
}

interface AnalyticsEvent {
  name: string;
  properties?: Record<string, unknown>;
}

class MonitoringService {
  private static instance: MonitoringService;
  private isProduction = import.meta.env.PROD;
  private isEnabled = import.meta.env.VITE_MONITORING_ENABLED === 'true';

  private constructor() {}

  public static getInstance(): MonitoringService {
    if (!MonitoringService.instance) {
      MonitoringService.instance = new MonitoringService();
    }
    return MonitoringService.instance;
  }

  /**
   * Initialize global error handlers
   */
  public init(): void {
    if (!this.isEnabled) return;

    window.addEventListener('error', (event) => {
      this.logError({
        message: event.message,
        severity: 'error',
        context: { filename: event.filename, lineno: event.lineno, colno: event.colno },
        stack: event.error?.stack,
      });
    });

    window.addEventListener('unhandledrejection', (event) => {
      this.logError({
        message: 'Unhandled Promise Rejection',
        severity: 'error',
        context: { reason: event.reason },
      });
    });

    console.log('[Monitoring] Initialized global error handlers');
  }

  /**
   * Log an error to the monitoring service
   */
  public logError(details: ErrorDetails): void {
    if (!this.isEnabled) return;
    const { message, severity, context, stack } = details;
    
    // Log to console in development
    if (!this.isProduction) {
      const consoleMethod = severity === 'fatal' || severity === 'error' ? 'error' : 'warn';
      console[consoleMethod](`[Monitoring] ${severity.toUpperCase()}: ${message}`, { context, stack });
      return;
    }

    // In production, send to external service (e.g., Sentry)
    const dsn = import.meta.env.VITE_SENTRY_DSN;
    if (dsn) {
      // Example of how Sentry would be called if installed
      // Sentry.captureException(new Error(message), { extra: context, level: severity });
      console.log(`[Production Monitoring] Sending ${severity} report to Sentry...`);
    } else {
      console.warn('[Monitoring] Sentry DSN not configured, falling back to console');
      console.error(`[Production Monitoring] ${severity.toUpperCase()}: ${message}`, { context, stack });
    }
  }

  /**
   * Track a user interaction or application event
   */
  public trackEvent(event: AnalyticsEvent): void {
    if (!this.isEnabled) return;
    const { name, properties } = event;

    if (!this.isProduction) {
      console.log(`[Analytics] Event: ${name}`, properties);
      return;
    }

    // In production, send to analytics service (e.g., GA4, Mixpanel)
    const trackingId = import.meta.env.VITE_GA_TRACKING_ID;
    if (trackingId) {
      // analytics.track(name, properties);
      console.log(`[Production Analytics] Tracking event: ${name} to GA...`);
    } else {
      console.log(`[Production Analytics] Tracking event: ${name} (No GA ID configured)`);
    }
  }

  /**
   * Performance monitoring
   */
  public trackPerformance(metricName: string, value: number): void {
    if (this.isProduction) {
      // Send performance metrics to monitoring service
      console.log(`[Performance] ${metricName}: ${value}ms`);
    }
  }
}

export const monitoring = MonitoringService.getInstance();

/**
 * Hook for easy analytics tracking in components
 */
export function useAnalytics() {
  return {
    trackView: (pageName: string) => monitoring.trackEvent({ name: 'page_view', properties: { page: pageName } }),
    trackAction: (action: string, label: string) => monitoring.trackEvent({ name: 'user_action', properties: { action, label } }),
    trackWeatherSearch: (location: string) => monitoring.trackEvent({ name: 'weather_search', properties: { location } }),
  };
}
