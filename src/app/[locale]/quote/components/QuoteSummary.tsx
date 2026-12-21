"use client";

import { useLocale, useTranslations } from "next-intl";
import { categories } from "@/features/marker-knowledge/catalog";
import type { CategoryId } from "@/features/marker-knowledge/types";
import { getOffering } from "@/features/marker-quotation/offering";
import { commercialPolicy } from "@/features/marker-knowledge/policies";
import type { Quote } from "@/features/marker-quotation/types";

export function useQuoteMoney() {
  const locale = useLocale();
  const formatter = new Intl.NumberFormat(locale === "es" ? "es-MX" : locale, {
    style: "currency", currency: commercialPolicy.currency, currencyDisplay: "code",
    minimumFractionDigits: 0, maximumFractionDigits: 2,
  });
  return (minor: number) => formatter.format(minor / commercialPolicy.minorUnitsPerMajor);
}

export default function QuoteSummary({ quote, final = false, selectedCategories = [] }: {
  quote?: Quote;
  final?: boolean;
  selectedCategories?: readonly CategoryId[];
}) {
  const t = useTranslations("MarkerQuotation");
  const knowledge = useTranslations();
  const money = useQuoteMoney();
  const web = quote?.configuration.web;
  const structure = web && "structure" in web ? web.structure : undefined;
  if (!final && !quote?.amounts) {
    const multiple = selectedCategories.length > 1;
    const empty = selectedCategories.length === 0;
    const topic = empty ? "empty" : multiple ? "integrated" : selectedCategories[0];
    return (
      <section className="quote__summary quote__summary--preview quote__commercial" aria-live="polite">
        <h2>{knowledge(`MarkerKnowledge.quotationPanel.${topic}.title`)}</h2>
        {(multiple || empty) && <p>{knowledge(`MarkerKnowledge.quotationPanel.${topic}.description`)}</p>}
        {selectedCategories.map((category) => (
          <div className="quote__commercial-service" key={category}>
            {multiple && <h3>{knowledge(categories[category].label)}</h3>}
            <ul className="quote__commercial-points">
              {["first", "second", "third"].map((point) => (
                <li key={point}>{knowledge(`MarkerKnowledge.quotationPanel.${category}.${point}`)}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    );
  }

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
              <div><dt>{t("summary.total")}</dt>
              <dd>
              {quote.isMinimum ? t("price.minimum", { amount: money(quote.amounts.totalMinor) }) : money(quote.amounts.totalMinor)}</dd></div>
            </>}
          </dl>
        ) : <p>{t("result.assessment")}</p>}
      </div>
      {quote && (
        <>
          <ul className="quote__lines">
            {quote.lines.map(({ reference, quantity, pricing, unitAmountMinor, amountMinor }) => (
              <li key={reference.id}>
                <span>
                  {knowledge(getOffering(reference).label)}
                  {structure && reference.id === "static-page" && structure.pages.length > 0 &&
                    <small>{structure.pages.map((id) => t(`webContent.pages.${id}`)).join(" · ")}</small>}
                  {structure && reference.id === "catalog-section" && structure.catalogs.length > 0 &&
                    <small>{structure.catalogs.map((id) => t(`webContent.catalogs.${id}`)).join(" · ")}</small>}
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
                <li key={`${reference.id}-${reason}`}>{knowledge(getOffering(reference).label)}{reason === "special-applications" && ` · ${t("branding.special")}`}</li>
              ))}</ul>
            </div>
          )}
        </>
      )}

      {quote?.status === "partial" && <p className="quote__note"><span>* </span>{t("summary.partialNote")}</p>}
    </section>
  );
}
