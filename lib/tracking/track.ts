/**
 * One place every site event goes through.
 *
 * Each event is pushed to the dataLayer (so Tag Manager still sees it) and
 * sent straight to Google Analytics, so GA no longer depends on a Tag Manager
 * tag existing for it. Before this, the site pushed lead, WhatsApp, call and
 * purchase events that no tag listened to, and GA recorded none of them.
 */

export const GA_ID = 'G-4VCRN5SNVT';

// Site event name -> the name GA expects.
const GA_NAME: Record<string, string> = {
  web_lead: 'generate_lead',
};

// Param names GA reads better under another name.
const PARAM_NAME: Record<string, string> = {
  source: 'lead_source',
  payment_id: 'transaction_id',
};

const snake = (key: string) => key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

export function trackEvent(data: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;
  const w = window as any;

  // Read the event before the dataLayer push: Tag Manager adds its own
  // "gtm.*" keys to the pushed object, and those must not reach GA.
  const { event, ...rest } = data;
  const params: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(rest)) {
    if (key.startsWith('gtm.')) continue;
    if (value === undefined || value === null || value === '') continue;
    const name = snake(key);
    params[PARAM_NAME[name] || name] = value;
  }

  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push(data);

  if (typeof event !== 'string' || !event || typeof w.gtag !== 'function') return;

  w.gtag('event', GA_NAME[event] || event, { ...params, send_to: GA_ID });
}
