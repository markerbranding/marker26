import { analyticsEnabled, emitAnalytics, onAnalyticsRevoked } from "@/app/globals/analytics/client";
import { catalogVersion } from "@/features/marker-knowledge/catalog";
import { createQuoteAnalytics } from "@/features/marker-quotation/analyticsFlow";

export const quoteAnalytics = createQuoteAnalytics({
  enabled: analyticsEnabled,
  emit: emitAnalytics,
  id: () => window.crypto.randomUUID(),
  storage: () => window.sessionStorage,
});

if (typeof window !== "undefined") onAnalyticsRevoked(quoteAnalytics.reset);

export function analyticsContext(locale: string) {
  return { locale: locale === "en" ? "en" as const : "es" as const, catalog_version: catalogVersion };
}
