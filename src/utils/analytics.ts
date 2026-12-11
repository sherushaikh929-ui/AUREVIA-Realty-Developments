import type { AnalyticsEvent } from '../types';

const EVENT_LOG_KEY = 'aurevia_analytics_events';

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

let isFirstPageLoad = true;

export function trackPageView(pagePath: string): void {
  if (typeof window === 'undefined') return;
  const pageTitle = document.title;
  const pageLocation = window.location.href;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: 'page_view',
    page_path: pagePath,
    page_location: pageLocation,
    page_title: pageTitle,
  });

  if (typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_path: pagePath,
      page_location: pageLocation,
      page_title: pageTitle,
    });

    // index.html fires the initial Page view (3) conversion on first load;
    // subsequent SPA route navigations fire it here for every page transition.
    if (!isFirstPageLoad) {
      window.gtag('event', 'conversion', {
        send_to: 'AW-18615397527/EPutCMm9nsodEJfZwaxF',
        value: 1.0,
        currency: 'INR',
      });
    }
  }

  isFirstPageLoad = false;
}

export function trackEvent(
  eventName: string,
  category: string,
  label: string,
  metadata: Record<string, unknown> = {},
): void {
  const entry: AnalyticsEvent = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    eventName,
    category,
    label,
    timestamp: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: eventName,
      event_category: category,
      event_label: label,
      ...metadata,
    });

    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, {
        event_category: category,
        event_label: label,
        ...metadata,
      });
    }

    if (typeof window.fbq === 'function') {
      window.fbq('trackCustom', eventName, { category, label, ...metadata });
    }

    try {
      const existing = getAnalyticsLog();
      const updated = [entry, ...existing].slice(0, 60);
      localStorage.setItem(EVENT_LOG_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota issues
    }
  }
}

export function getAnalyticsLog(): AnalyticsEvent[] {
  try {
    const raw = localStorage.getItem(EVENT_LOG_KEY);
    return raw ? (JSON.parse(raw) as AnalyticsEvent[]) : [];
  } catch {
    return [];
  }
}
