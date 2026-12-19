import type { QuoteAnalyticsEvents } from "../../../features/marker-quotation/analyticsPayload";

type SiteAnalyticsEvents = QuoteAnalyticsEvents;
type EventName = keyof SiteAnalyticsEvents;

type Transport = {
  start(container: string): void;
  consent(granted: boolean): void;
  push(value: Record<string, unknown>): void;
};

export function createAnalyticsClient(transport: Transport) {
  let container: string | undefined;
  let granted = false;
  let started = false;
  const revokeListeners = new Set<() => void>();

  function startIfReady() {
    if (!started && container && granted) {
      transport.start(container);
      started = true;
    }
  }

  return {
    configure(id?: string) {
      if (started) return;
      container = id && /^GTM-[A-Z0-9]+$/.test(id) ? id : undefined;
      startIfReady();
    },
    setConsent(allowed: boolean) {
      if (allowed === granted) return;
      granted = allowed;
      if (started) transport.consent(granted);
      else startIfReady();
      if (!allowed) revokeListeners.forEach((listener) => listener());
    },
    onRevoke(listener: () => void) { revokeListeners.add(listener); },
    enabled() { return started && granted; },
    emit<K extends EventName>(event: K, payload: SiteAnalyticsEvents[K]) {
      if (!started || !granted) return false;
      transport.push({ ...payload, event, marker_analytics_consent: "granted" });
      return true;
    },
  };
}

function pushConsent(mode: "default" | "update", granted: boolean) {
  const values = {
    analytics_storage: granted ? "granted" : "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  };
  function gtag() {
    // eslint-disable-next-line prefer-rest-params -- Use the standard Google consent command format.
    (window.dataLayer ??= []).push(arguments);
  }
  Reflect.apply(gtag, undefined, ["consent", mode, values]);
}

declare global {
  interface Window { dataLayer?: unknown[] }
}

let previousEventFields: string[] = [];

const browserClient = createAnalyticsClient({
  start(container) {
    pushConsent("default", false);
    pushConsent("update", true);
    (window.dataLayer ??= []).push({ "gtm.start": Date.now(), event: "gtm.js" });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(container)}`;
    document.head.append(script);
  },
  consent(granted) {
    pushConsent("update", granted);
    (window.dataLayer ??= []).push({ marker_analytics_consent: granted ? "granted" : "denied" });
  },
  push(event) {
    const layer = (window.dataLayer ??= []);
    const absent = previousEventFields.filter((key) => !Object.hasOwn(event, key));
    // GTM variables persist between pushes. Clear omitted fields before the next event.
    if (absent.length) layer.push(Object.fromEntries(absent.map((key) => [key, undefined])));
    layer.push(event);
    previousEventFields = Object.keys(event);
  },
});

export function configureAnalytics(id?: string) {
  if (typeof window !== "undefined") browserClient.configure(id);
}

// The approved consent mechanism must call this adapter at initialization and on changes.
export function setAnalyticsConsent(allowed: boolean) {
  if (typeof window !== "undefined") browserClient.setConsent(allowed === true);
}

export const onAnalyticsRevoked = browserClient.onRevoke;
export function analyticsEnabled() {
  return typeof window !== "undefined" && browserClient.enabled();
}
export function emitAnalytics<K extends EventName>(event: K, payload: SiteAnalyticsEvents[K]) {
  return typeof window !== "undefined" && browserClient.emit(event, payload);
}
