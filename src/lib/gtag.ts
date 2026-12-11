// Google Analytics 4 utility
// Measurement ID is loaded from site_settings (database) at runtime,
// NOT from environment variables (which aren't available in frontend builds).

let GA_MEASUREMENT_ID: string | null = null;
let gaReady = false;
let initPromise: Promise<void> | null = null;

// Events fired before GA is set up (e.g. a purchase on a page opened straight
// from the payment gateway) wait here and are sent once initGA runs.
const pending: Array<() => void> = [];
const MAX_PENDING = 50;

function flushPending() {
  if (!isReady()) return;
  pending.splice(0).forEach((send) => send());
}

/** Send an event now if GA is ready, otherwise as soon as it initialises. */
function sendEvent(name: string, params: Record<string, unknown>) {
  if (isReady()) {
    window.gtag('event', name, params);
  } else if (pending.length < MAX_PENDING) {
    pending.push(() => window.gtag('event', name, params));
  }
}

/**
 * Set the measurement ID (called from RouteTracker after fetching from DB).
 * Then inject the gtag script.
 */
export function initGA(measurementId?: string) {
  const id = measurementId || (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined);
  if (!id) return;
  if (GA_MEASUREMENT_ID === id) return; // already initialised with same ID

  GA_MEASUREMENT_ID = id;

  // Prevent duplicate script injection
  if (document.querySelector(`script[src*="googletagmanager.com/gtag"]`)) {
    flushPending();
    return;
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag = function (...args: any[]) {
    window.dataLayer.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  script.onload = () => {
    gaReady = true;
  };
  document.head.appendChild(script);

  flushPending();
}

function isReady() {
  return !!GA_MEASUREMENT_ID && typeof window.gtag === 'function';
}

// Track page views
export function trackPageView(path: string, title?: string) {
  sendEvent('page_view', {
    page_path: path,
    page_title: title || document.title,
  });
}

// Track view_item (product impression)
export function trackViewItem(item: {
  id: string;
  name: string;
  price: number;
  variant?: string;
  currency?: string;
}) {
  sendEvent('view_item', {
    currency: item.currency || 'INR',
    value: item.price,
    items: [{
      item_id: item.id,
      item_name: item.name,
      item_variant: item.variant,
      price: item.price,
    }],
  });
}

// Track search
export function trackSearch(searchTerm: string) {
  sendEvent('search', { search_term: searchTerm });
}

// Track login
export function trackLogin(method: string = 'email') {
  sendEvent('login', { method });
}

// Track sign_up
export function trackSignUp(method: string = 'email') {
  sendEvent('sign_up', { method });
}

// Ecommerce: add_to_cart
export function trackAddToCart(item: {
  id: string;
  name: string;
  price: number;
  variant?: string;
  quantity: number;
}) {
  sendEvent('add_to_cart', {
    currency: 'INR',
    value: item.price * item.quantity,
    items: [
      {
        item_id: item.id,
        item_name: item.name,
        item_variant: item.variant,
        price: item.price,
        quantity: item.quantity,
      },
    ],
  });
}

// Ecommerce: begin_checkout
export function trackBeginCheckout(items: Array<{
  id: string;
  name: string;
  price: number;
  variant?: string;
  quantity: number;
}>, value: number) {
  sendEvent('begin_checkout', {
    currency: 'INR',
    value,
    items: items.map((i) => ({
      item_id: i.id,
      item_name: i.name,
      item_variant: i.variant,
      price: i.price,
      quantity: i.quantity,
    })),
  });
}

// Ecommerce: purchase
export function trackPurchase(transactionId: string, value: number, items: Array<{
  id: string;
  name: string;
  price: number;
  variant?: string;
  quantity: number;
}>) {
  sendEvent('purchase', {
    transaction_id: transactionId,
    currency: 'INR',
    value,
    items: items.map((i) => ({
      item_id: i.id,
      item_name: i.name,
      item_variant: i.variant,
      price: i.price,
      quantity: i.quantity,
    })),
  });
}

// Type augmentation
declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
  }
}
