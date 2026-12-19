import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { catalogVersion } from "../marker-knowledge/catalog";
import { analyticsEnabled, createAnalyticsClient, emitAnalytics } from "../../app/globals/analytics/client";
import { createQuoteAnalytics } from "./analyticsFlow";
import { deliveryEvents, quoteMetrics, serviceSelection } from "./analyticsPayload";
import { calculateQuote } from "./calculateQuote";

const context = { locale: "es", catalog_version: catalogVersion } as const;
const eventContext = { ...context, quote_flow_id: randomUUID() };

test("SSR, absent GTM and denied consent remain inert", () => {
  const calls: unknown[] = [];
  const client = createAnalyticsClient({ start: (id) => calls.push(id), consent: (state) => calls.push(state), push: (event) => calls.push(event) });
  assert.equal(analyticsEnabled(), false);
  assert.equal(emitAnalytics("quote_started", eventContext), false);
  client.configure("G-ANALYTICS");
  client.setConsent(true);
  assert.equal(client.emit("quote_started", eventContext), false);
  client.setConsent(false);
  client.configure("GTM-TEST");
  assert.equal(client.emit("quote_started", eventContext), false);
  assert.deepEqual(calls, []);
});

test("only explicit consent starts GTM and revocation blocks subsequent events", () => {
  const calls: unknown[] = [];
  const client = createAnalyticsClient({ start: (id) => calls.push(id), consent: (state) => calls.push(state), push: (event) => calls.push(event) });
  client.configure("GTM-TEST");
  assert.deepEqual(calls, []);
  client.setConsent(true);
  client.configure("GTM-TEST");
  client.setConsent(true);
  assert(client.emit("quote_started", eventContext));
  client.setConsent(false);
  assert(!client.emit("quote_started", eventContext));
  assert.deepEqual(calls, ["GTM-TEST", { ...eventContext, event: "quote_started", marker_analytics_consent: "granted" }, false]);
});

test("dedupe survives navigation, keeps step keys distinct and clears for a new project", () => {
  const events: string[] = [];
  const values = new Map<string, string>();
  let allowed = false;
  const store: Storage = {
    get length() { return values.size; },
    clear() { values.clear(); },
    getItem(key) { return values.get(key) ?? null; },
    key(index) { return [...values.keys()][index] ?? null; },
    removeItem(key) { values.delete(key); },
    setItem(key, value) { values.set(key, value); },
  };
  const deps = {
    enabled: () => allowed,
    id: randomUUID,
    storage: () => store,
    emit: (event: string) => { events.push(event); return true; },
  };
  const tab = createQuoteAnalytics(deps);
  assert.equal(tab.track("quote_started", context), undefined);
  assert.equal(store.length, 0);
  allowed = true;
  const flowId = tab.track("quote_started", context);
  assert(flowId);
  tab.track("quote_step_completed", { ...context, step_id: "categories", step_index: 2 }, { key: "categories" });
  const nextDocument = createQuoteAnalytics(deps);
  assert.equal(nextDocument.track("quote_started", context), flowId);
  nextDocument.track("quote_step_completed", { ...context, step_id: "categories", step_index: 2 }, { key: "categories" });
  nextDocument.track("quote_step_completed", { ...context, step_id: "branding", step_index: 3 }, { key: "branding" });
  nextDocument.reset();
  assert.notEqual(nextDocument.track("quote_started", context), flowId);
  assert.equal(nextDocument.track("quote_started", context, { flowId }), undefined);
  assert.deepEqual(events, ["quote_started", "quote_step_completed", "quote_step_completed", "quote_started"]);
});

test("quote metrics whitelist configuration, count MXN units and omit nonexistent amounts", () => {
  const outcome = calculateQuote({ catalogVersion, web: { service: "landing-page", additionalLanguages: 1 }, digitalMarketing: true });
  const custom = calculateQuote({ catalogVersion, digitalMarketing: true });
  const complete = calculateQuote({ catalogVersion, branding: { services: ["naming"] } });
  assert(outcome.ok && custom.ok && complete.ok);
  const withExtraFields = { ...outcome.quote, email: "name@example.test", name: "Person" };
  assert.deepEqual(quoteMetrics(withExtraFields), {
    quote_status: "partial", is_minimum: false, has_pending_valuation: true, marketing_selected: true,
    web_type: "landing-page", static_pages_count: 1, catalogs_count: 0, additional_languages_count: 1,
    estimated_subtotal: 27000, currency: "MXN",
  });
  assert.equal(quoteMetrics(complete.quote).quote_status, "complete");
  assert.equal(quoteMetrics(custom.quote).quote_status, "custom-valuation");
  assert(!("estimated_subtotal" in quoteMetrics(custom.quote)));
  assert(!("currency" in quoteMetrics(custom.quote)));
  assert.deepEqual(serviceSelection(["digital-marketing", "branding"]), { selected_services: "branding,digital-marketing", marketing_selected: true });
});

test("provider responses convert only on internal acceptance, once even after retry", () => {
  const events: string[] = [];
  const tracker = createQuoteAnalytics({
    enabled: () => true,
    id: randomUUID,
    storage: () => { throw new Error("unavailable"); },
    emit: (event) => { events.push(event); return true; },
  });
  const issue = (prospect: boolean, internal: boolean) => {
    const result = deliveryEvents({ prospect, internal });
    if (result.lead) tracker.track("generate_lead", { ...context, quote_status: "complete", is_minimum: false, has_pending_valuation: false });
    if (result.failed) tracker.track("quote_submission_failed", { ...context, failure_reason: "provider" });
  };
  issue(true, false);
  assert.deepEqual(events, ["quote_submission_failed"]);
  issue(false, true);
  issue(true, true);
  assert.deepEqual(events, ["quote_submission_failed", "generate_lead"]);
});
