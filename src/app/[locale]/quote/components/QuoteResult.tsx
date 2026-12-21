"use client";

import { useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { categories, complements, services } from "@/features/marker-knowledge/catalog";
import { commerceFeatures, webModules } from "@/features/marker-knowledge/webModel";
import { webPolicy } from "@/features/marker-knowledge/policies";
import type { MessageKey } from "@/features/marker-knowledge/types";
import type { Quote } from "@/features/marker-quotation/types";
import type { Draft } from "./quotationState";
import ProposalForm, { type ProposalDelivery } from "./ProposalForm";
import { analyticsContext, quoteAnalytics } from "./quoteAnalytics";
import RelatedProjects, { type ContextProject } from "./RelatedProjects";
import Svg from "@/app/globals/components/img/Svg";

type Scope = {
  label: MessageKey;
  examples?: readonly MessageKey[];
  includes?: readonly MessageKey[];
  excludes?: readonly MessageKey[];
  notes?: readonly MessageKey[];
};

export default function QuoteResult({ quote, draft, projects, onEdit, onReset, privacyUrl, previewMode }: {
  quote: Quote;
  draft: Draft;
  projects: ContextProject[];
  onEdit: () => void;
  onReset: () => void;
  privacyUrl?: string;
  previewMode?: "success" | "error";
}) {
  const t = useTranslations("MarkerQuotation");
  const locale = useLocale();
  const [delivery, setDelivery] = useState<ProposalDelivery>();
  const preview = process.env.NODE_ENV === "development" && Boolean(previewMode);
  const knowledge = useTranslations();
  const web = quote.configuration.web;
  const structure = web && "structure" in web ? web.structure : undefined;
  const extras = quote.lines.filter(({ reference }) => reference.kind === "complement" || reference.kind === "commerce-feature");

  function scopeDetails(scope: Scope) {
    return <>
      {scope.includes?.length ? <><h4>{t("result.included")}</h4><ul>{scope.includes.map((key) => <li key={key}>{knowledge(key)}</li>)}</ul></> : null}
      {scope.excludes?.length ? <><h4>{t("result.excluded")}</h4><ul>{scope.excludes.map((key) => <li key={key}>{knowledge(key)}</li>)}</ul></> : null}
      {scope.examples?.length ? <><h4>{t("result.examples")}</h4><ul>{scope.examples.map((key) => <li key={key}>{knowledge(key)}</li>)}</ul></> : null}
      {scope.notes?.map((key) => <p key={key}>{knowledge(key)}</p>)}
    </>;
  }

  return (
    <div className="quote__proposal">
      <div className="quote__resultBlock">
        <h2>{t("result.scope")}</h2>
        {quote.selectedServices.map((id) => {
          const service = services[id];
          return <article className="quote__serviceScope" key={id}>
            
            <h3>{knowledge(service.label)}</h3>
            <p>{knowledge(service.summary)}</p>

            {id === web?.service && structure && <ul className="quote__scopeSections" role="list">
              {structure.pages.map((key) => <li key={key}>{t(`webContent.pages.${key}`)}</li>)}
              {structure.catalogs.map((key) => <li key={key}>{t(`webContent.catalogs.${key}`)}</li>)}
              {structure.otherPages > 0 && <li>{t("webContent.otherPages")} · {structure.otherPages}</li>}
              {structure.otherCatalogs > 0 && <li>{t("webContent.otherCatalogs")} · {structure.otherCatalogs}</li>}
            </ul>}

            <details className="quote__details">
              <summary>{t("result.scopeDetails")}</summary>
              <div>{scopeDetails(service)}</div>
            </details>
            
          </article>;
        })}
        {quote.lines.map(({ reference }) => {
          if (reference.kind !== "web-module") return null;
          const webModule = webModules[reference.id];
          return <details className="quote__details" key={reference.id}>
            <summary>{knowledge(webModule.label)}</summary><div>{scopeDetails(webModule)}</div>
          </details>;
        })}
        {quote.configuration.digitalMarketing && <>
          <p>{knowledge("MarkerKnowledge.policies.marketing.summary")}</p>
          {Boolean(draft.marketingGoals?.length) && <>
            <h3>{t("marketing.needs")}</h3>
            <ul className="quote__scopeSections" role="list">
              {draft.marketingGoals?.map((goal) => <li key={goal}>{t(`marketing.goals.${goal}`)}</li>)}
            </ul>
          </>}
        </>}
        {extras.length > 0 && <div className="quote__resultExtras">
          <h3>{t("result.extras")}</h3>
          {extras.map(({ reference, quantity }) => {
            const complement = reference.kind === "complement" ? complements[reference.id]
              : reference.kind === "commerce-feature" ? commerceFeatures[reference.id] : undefined;
            if (!complement) return null;
            return <details key={reference.id} className="quote__details">
              <summary>{t("result.quantity", { label: knowledge(complement.label), count: quantity })}</summary>
              <div>{scopeDetails(complement)}</div>
            </details>;
          })}
        </div>}
      </div>
      <div className="quote__resultBlock quote__terms">
        <h2>{t("result.terms")}</h2>
        {quote.timelines.length > 0 && <ul role="list">{quote.timelines.map(({ category, estimate }) => (
          <li key={category}>
            <strong>{knowledge(categories[category].label)}</strong>
            <span>{estimate.kind === "scope-dependent" ? t("summary.scopeTime")
              : estimate.min !== estimate.max ? t("summary.rangeWeeks", { min: estimate.min, max: estimate.max })
              : t(estimate.approximate ? "summary.approxWeeks" : "summary.weeks", { count: estimate.min })}</span>
          </li>
        ))}</ul>}
        {quote.warnings.some(({ code }) => code === "joint-schedule-to-confirm") && <p>{t("summary.joint")}</p>}
        {quote.warnings.some(({ code }) => code === "timeline-subject-to-scope") && <p>{t("summary.extraTime")}</p>}
        <p>{t("summary.payment", { deposit: quote.payment.depositPercent, completion: quote.payment.completionPercent })}</p>
        <p>{t("summary.validity", { days: quote.validity.calendarDays })}</p>
        <p>{t("summary.preliminary")}</p>
        {quote.configuration.web && <details className="quote__details">
          <summary>{t("result.webConditions")}</summary>
          <div><ul role="list">{webPolicy.conditions.map((key) => <li key={key}>{knowledge(key)}</li>)}</ul></div>
        </details>}
      </div>
      
      <ProposalForm quote={quote} draft={draft} privacyUrl={privacyUrl} previewMode={previewMode} delivery={delivery} onDelivery={setDelivery} />

      <RelatedProjects projects={projects} />

      <div className="quote__actions">
        <button className="quote__back" type="button" onClick={onEdit}>
          <Svg variant="Edit" />
          {t("actions.edit")}
        </button>
        <button className="quote__back" type="button" onClick={onReset}>
          <Svg variant="Reload" />
          {t("actions.restart")}
        </button>
        <Link className="quote__back" href={`/${locale}/contact`} onClick={() => {
          if (!preview) quoteAnalytics.track("quote_contact_clicked", { ...analyticsContext(locale), contact_channel: "contact_page" });
        }}>
          <Svg variant="Contact" />
          {t("actions.contact")}
          
        </Link>
        {delivery?.prospect && <a className="quote__back" href={`/${locale}/projects`} target="_blank" rel="noopener noreferrer">{t("lead.explore")}</a>}
      </div>
    </div>
  );
}
