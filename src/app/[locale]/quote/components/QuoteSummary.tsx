"use client";

import { useLocale, useTranslations } from "next-intl";
import { categories, complements, services } from "@/features/marker-knowledge/catalog";
import { commercialPolicy } from "@/features/marker-knowledge/policies";
import type { OfferingReference, Quote } from "@/features/marker-quotation/types";

export function useQuoteMoney() {
  const locale = useLocale();
  const formatter = new Intl.NumberFormat(locale === "es" ? "es-MX" : locale, {
    style: "currency", currency: commercialPolicy.currency, currencyDisplay: "code",
    minimumFractionDigits: 0, maximumFractionDigits: 2,
  });
  return (minor: number) => formatter.format(minor / commercialPolicy.minorUnitsPerMajor);
}

function offering(reference: OfferingReference) {
  if (reference.kind === "service") return services[reference.id];
  if (reference.kind === "complement") return complements[reference.id];
  return categories[reference.id];
}

export default function QuoteSummary({ quote, final = false, incomplete = false }: {
  quote?: Quote;
  final?: boolean;
  incomplete?: boolean;
}) {
  const t = useTranslations("MarkerQuotation");
  const knowledge = useTranslations();
  const money = useQuoteMoney();
  return (
    <section className={`quote__summary${final ? " quote__summary--final" : " quote__summary--preview"}${quote?.amounts ? " quote__summary--priced" : ""}`} aria-label={t("summary.title")}>
      <h2>{t(final ? "result.investment" : "summary.title")}</h2>
      <div aria-live="polite" aria-atomic="true" className="quote__totals">
        {quote?.amounts ? (
          <dl className="quote__amounts">
            <div className="quote__total">
              <dt>{t(final ? "summary.subtotal" : "summary.preview")}</dt>
              <dd>{t(quote.isMinimum ? "price.minimumPlusTax" : "price.plusTax", { amount: money(quote.amounts.subtotalMinor) })}</dd>
            </div>
            {final && <>
              <div><dt>{t("summary.tax")}</dt><dd>{money(quote.amounts.taxMinor)}</dd></div>
              <div><dt>{t("summary.total")}</dt><dd>{quote.isMinimum ? t("price.minimum", { amount: money(quote.amounts.totalMinor) }) : money(quote.amounts.totalMinor)}</dd></div>
            </>}
          </dl>
        ) : <p>{t(quote ? "result.assessment" : "summary.empty")}</p>}
      </div>
      {quote && (
        <>
          <ul className="quote__lines">
            {quote.lines.map(({ reference, quantity, pricing, unitAmountMinor, amountMinor }) => (
              <li key={reference.id}>
                <span>
                  {reference.id === "additional-catalog" ? t("corporate.extraManagedLine") : knowledge(offering(reference).label)}
                  {quantity > 1 && <small>{t("summary.units", { quantity, price: money(unitAmountMinor) })}</small>}
                </span>
                <span>{pricing === "minimum" ? t("price.minimum", { amount: money(amountMinor) }) : money(amountMinor)}</span>
              </li>
            ))}
          </ul>
          {quote.pending.length > 0 && (
            <div className="quote__pending">
              <h3>{t("summary.pending")}</h3>
              <ul>{quote.pending.map(({ reference, reason }) => (
                <li key={`${reference.id}-${reason}`}>{reference.id === "additional-catalog" ? t("corporate.extraManagedLine") : knowledge(offering(reference).label)}{reason === "special-applications" && ` · ${t("branding.special")}`}</li>
              ))}</ul>
            </div>
          )}
        </>
      )}

      {incomplete && <p className="quote__note">{t("summary.incomplete")}</p>}
      {quote?.status === "partial" && <p className="quote__note">{t("summary.partialNote")}</p>}
    </section>
  );
}
