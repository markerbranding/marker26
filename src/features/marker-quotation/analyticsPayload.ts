import type { CategoryId } from "../marker-knowledge/types";
import { commercialPolicy } from "../marker-knowledge/policies";
import { webStructurePolicy } from "../marker-knowledge/webModel";
import type { Quote } from "./types";
import { getWebTotals } from "./webStructure";

export type QuoteEventContext = { quote_flow_id: string; catalog_version: string; locale: "es" | "en" };
type StepData = { step_id: string; step_index: number };
type QuoteData = ReturnType<typeof quoteMetrics>;
type Failure = "provider" | "request" | "network";

export type QuoteAnalyticsEvents = {
  quote_started: QuoteEventContext;
  quote_service_selected: QuoteEventContext & { selected_services: string; marketing_selected: boolean };
  quote_step_completed: QuoteEventContext & StepData;
  quote_completed: QuoteEventContext & QuoteData;
  quote_email_submitted: QuoteEventContext & Pick<QuoteData, "quote_status">;
  generate_lead: QuoteEventContext & Pick<QuoteData, "quote_status" | "is_minimum" | "has_pending_valuation">;
  quote_submission_failed: QuoteEventContext & { failure_reason: Failure };
  quote_contact_clicked: QuoteEventContext & { contact_channel: "contact_page" };
  quote_related_project_clicked: QuoteEventContext & { related_project_slug: string };
};

export function serviceSelection(categories: readonly CategoryId[]) {
  // Read known IDs explicitly. Never serialize draft objects or open-text fields.
  return {
    selected_services: (["branding", "web-development", "digital-marketing"] as const)
      .filter((category) => categories.includes(category)).join(","),
    marketing_selected: categories.includes("digital-marketing"),
  };
}

export function quoteMetrics(quote: Quote) {
  const { web, branding, digitalMarketing } = quote.configuration;
  const units = web && "structure" in web ? getWebTotals(web.structure) : undefined;
  return {
    quote_status: quote.status,
    is_minimum: quote.isMinimum,
    has_pending_valuation: quote.pending.length > 0,
    marketing_selected: digitalMarketing === true,
    ...(branding?.services.length ? { branding_services: branding.services.join(",") } : {}),
    ...(web ? { web_type: web.service } : {}),
    ...(units ? { static_pages_count: units.pages, catalogs_count: units.catalogs }
      : web?.service === "landing-page" ? { static_pages_count: webStructurePolicy.landingPages, catalogs_count: 0 } : {}),
    ...(web?.service === "ecommerce" ? { ecommerce_features_count: web.features.length } : {}),
    ...(web && web.service !== "custom-platform" ? { additional_languages_count: web.additionalLanguages ?? 0 } : {}),
    ...(quote.amounts ? {
      currency: quote.currency,
      estimated_subtotal: quote.amounts.subtotalMinor / commercialPolicy.minorUnitsPerMajor,
    } : {}),
  };
}

export function deliveryEvents(outcome: { prospect: boolean; internal: boolean }) {
  return {
    lead: outcome.internal === true,
    failed: outcome.prospect === false || outcome.internal === false,
  };
}
