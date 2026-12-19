import type { QuoteAnalyticsEvents } from "./analyticsPayload";

type EventName = keyof QuoteAnalyticsEvents;
type Flow = { id: string; sent: Set<string> };
const storageKey = "marker-quote-analytics";
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function createQuoteAnalytics(deps: {
  enabled(): boolean;
  id(): string;
  storage(): Storage;
  emit<K extends EventName>(event: K, payload: QuoteAnalyticsEvents[K]): boolean;
}) {
  let current: Flow | undefined;
  function flow() {
    if (current) return current;
    try {
      const saved = JSON.parse(deps.storage().getItem(storageKey) ?? "null");
      if (saved && typeof saved.id === "string" && uuidPattern.test(saved.id) && Array.isArray(saved.sent)) {
        return current = { id: saved.id, sent: new Set(saved.sent.slice(0, 100).filter((key: unknown): key is string => typeof key === "string")) };
      }
    } catch { /* Session storage is optional. */ }
    return current = { id: deps.id(), sent: new Set() };
  }

  return {
    reset() {
      current = undefined;
      try { deps.storage().removeItem(storageKey); } catch { /* Session storage is optional. */ }
    },
    track<K extends EventName>(
      event: K,
      data: Omit<QuoteAnalyticsEvents[K], "quote_flow_id">,
      options: { key?: string; flowId?: string } = {},
    ) {
      try {
        if (!deps.enabled()) return undefined;
        const active = flow();
        if (options.flowId !== undefined && active.id !== options.flowId) return undefined;
        const key = options.key ? `${event}:${options.key}` : event;
        if (!active.sent.has(key) && deps.emit(event, { ...data, quote_flow_id: active.id } as QuoteAnalyticsEvents[K])) {
          if (active.sent.size < 100) active.sent.add(key);
          try {
            deps.storage().setItem(storageKey, JSON.stringify({ id: active.id, sent: [...active.sent] }));
          } catch { /* Dedupe is still available in this document. */ }
        }
        return active.id;
      } catch {
        return undefined;
      }
    },
  };
}
