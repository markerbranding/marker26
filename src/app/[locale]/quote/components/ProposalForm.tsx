"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { budgetOptions, proposalRequestSchema, startOptions, type DeliveryStatus, type ProposalRequest } from "@/features/marker-quotation/submission";
import type { Quote } from "@/features/marker-quotation/types";
import type { Draft } from "./quotationState";

import { deliveryEvents } from "@/features/marker-quotation/analyticsPayload";
import { analyticsContext, quoteAnalytics } from "./quoteAnalytics";

export default function ProposalForm({ quote, draft, privacyUrl, onReset }: {
  quote: Quote;
  draft: Draft;
  privacyUrl?: string;
  onReset: () => void;
}) {
  const t = useTranslations("MarkerQuotation");
  const locale = useLocale();
  const payload = useRef<ProposalRequest | null>(null);
  const busy = useRef(false);
  const [sending, setSending] = useState(false);
  const [delivery, setDelivery] = useState<DeliveryStatus & { email: string }>();
  const [error, setError] = useState("");
  const [locked, setLocked] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    setError("");
    if (!payload.current) {
      const data = new FormData(event.currentTarget);
      const field = (name: string) => String(data.get(name) ?? "").trim() || undefined;
      const parsed = proposalRequestSchema.safeParse({
        requestKey: crypto.randomUUID(),
        locale,
        configuration: quote.configuration,
        context: draft.context,
        marketingGoals: quote.configuration.digitalMarketing ? draft.marketingGoals : undefined,
        contact: {
          email: field("email"), name: field("name"), company: field("company"),
          start: field("start"), budget: quote.amounts ? field("budget") : undefined, notes: field("notes"),
          marketingConsent: data.has("marketingConsent"), website: field("website"),
        },
      });
      if (!parsed.success) { setError("invalid"); return; }
      payload.current = parsed.data;
      setLocked(true);
    }

    busy.current = true;
    setSending(true);
    const analytics = analyticsContext(locale);
    const flowId = quoteAnalytics.track("quote_email_submitted", { ...analytics, quote_status: quote.status });
    function trackFailure(failure_reason: "provider" | "request" | "network") {
      if (flowId) quoteAnalytics.track("quote_submission_failed", { ...analytics, failure_reason }, { flowId, key: failure_reason });
    }
    try {
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload.current),
      });
      const outcome = await response.json();
      if (typeof outcome.id === "string" && typeof outcome.prospect === "boolean" && typeof outcome.internal === "boolean") {
        setDelivery({ id: outcome.id, prospect: outcome.prospect, internal: outcome.internal, email: payload.current.contact.email });
        const events = deliveryEvents(outcome);
        if (flowId && events.lead && (response.ok || response.status === 502)) {
          quoteAnalytics.track("generate_lead", {
            ...analytics,
            quote_status: quote.status,
            is_minimum: quote.isMinimum,
            has_pending_valuation: quote.pending.length > 0,
          }, { flowId });
        }
        if (events.failed) trackFailure("provider");
      } else {
        if (outcome.code !== "in_progress") trackFailure("request");
        setError(outcome.code === "catalog_changed" ? "catalogChanged"
          : outcome.code === "rate_limit" ? "rateLimit"
          : outcome.code === "in_progress" ? "inProgress"
          : outcome.code === "invalid" ? "invalid"
          : outcome.code === "unavailable" ? "unavailable"
          : "network");
        if (outcome.code === "invalid" || outcome.code === "unavailable") {
          payload.current = null;
          setLocked(false);
        }
      }
    } catch {
      trackFailure("network");
      setError("network");
    } finally {
      busy.current = false;
      setSending(false);
    }
  }

  const needsRetry = Boolean(delivery && (!delivery.prospect || !delivery.internal));
  const received = delivery?.prospect === true;

  return (
    <div className="quote__leadForm">
      <h2>{t(received ? "lead.confirmTitle" : "lead.title")}</h2>
      {!privacyUrl ? (
        <p>{t("lead.unavailable")}</p>
      ) : (
        <form onSubmit={submit} aria-busy={sending}>
          {received ? (
            <div role="status">
              <p>{t(delivery.internal ? "lead.confirmBoth" : "lead.confirmProspect")}</p>
              <p>{t("lead.confirmEmail", { email: delivery.email })}</p>
              <p>{t("lead.reference", { id: delivery.id })}</p>
            </div>
          ) : (
            <>
              <p>{t("lead.description")}</p>
              <fieldset disabled={locked || sending}>
                <legend className="quote__sr">{t("lead.title")}</legend>
                <div className="quote__leadGrid">
                  <label>{t("lead.email")}<input type="email" name="email" autoComplete="email" required maxLength={254} /></label>
                  <label>{t("lead.name")}<input name="name" autoComplete="name" maxLength={100} /></label>
                  <label>{t("lead.company")}<input name="company" autoComplete="organization" maxLength={150} /></label>
                  <label>{t("lead.start")}<select name="start" defaultValue="">
                    <option value="">{t("lead.optional")}</option>
                    {startOptions.map((key) => <option key={key} value={key}>{t(`lead.startOptions.${key}`)}</option>)}
                  </select></label>
                  {quote.amounts && <label>{t("lead.budget")}<select name="budget" defaultValue="">
                    <option value="">{t("lead.optional")}</option>
                    {budgetOptions.map((key) => <option key={key} value={key}>{t(`lead.budgetOptions.${key}`)}</option>)}
                  </select></label>}
                  <label className="quote__leadNotes">{t("lead.notes")}<textarea name="notes" rows={3} maxLength={2000} /></label>
                </div>
                <div hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
                <p className="quote__note">{t("lead.privacy")} <a href={privacyUrl} target="_blank" rel="noopener noreferrer">{t("lead.privacyLink")}</a></p>
                <label className="quote__consent"><input type="checkbox" name="marketingConsent" />{t("lead.consent")}</label>
              </fieldset>
            </>
          )}

          <div role="alert">
            {error && <p>{t(`lead.errors.${error}`)}</p>}
            {delivery && !delivery.prospect && <p>{t(delivery.internal ? "lead.internalOnly" : "lead.failedBoth")}</p>}
          </div>
          <div className="quote__actions">
            {error === "catalogChanged"
              ? <button type="button" className="quote__action" onClick={() => window.location.reload()}>{t("lead.review")}</button>
              : (!received || needsRetry) && <button type="submit" className="quote__action" disabled={sending}>
                {t(sending ? "lead.sending" : locked ? "lead.retry" : "lead.submit")}
              </button>}
          </div>
        </form>
      )}
      <div className="quote__actions">
        <Link className="quote__back" href={`/${locale}/contact`}
          onClick={() => quoteAnalytics.track("quote_contact_clicked", { ...analyticsContext(locale), contact_channel: "contact_page" })}>{t("actions.contact")}</Link>
        {received && <a className="quote__back" href={`/${locale}/projects`} target="_blank" rel="noopener noreferrer">{t("lead.explore")}</a>}
        <button className="quote__back" type="button" onClick={onReset}>{t("actions.restart")}</button>
      </div>
    </div>
  );
}
