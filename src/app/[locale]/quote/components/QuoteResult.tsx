"use client";

import { useTranslations } from "next-intl";
import { categories, complements, services } from "@/features/marker-knowledge/catalog";
import { webPolicy } from "@/features/marker-knowledge/policies";
import type { MessageKey } from "@/features/marker-knowledge/types";
import type { Quote } from "@/features/marker-quotation/types";
import type { Draft } from "./quotationState";
import ProposalForm from "./ProposalForm";
import QuoteSummary from "./QuoteSummary";
import RelatedProjects, { type ContextProject } from "./RelatedProjects";

type Scope = {
  label: MessageKey;
  examples?: readonly MessageKey[];
  includes?: readonly MessageKey[];
  excludes?: readonly MessageKey[];
  notes?: readonly MessageKey[];
};

export default function QuoteResult({ quote, draft, projects, onEdit, onReset, privacyUrl }: {
  quote: Quote;
  draft: Draft;
  projects: ContextProject[];
  onEdit: () => void;
  onReset: () => void;
  privacyUrl?: string;
}) {
  const t = useTranslations("MarkerQuotation");
  const knowledge = useTranslations();
  const corporate = quote.configuration.web?.service === "corporate-website" ? quote.configuration.web : undefined;
  const extras = quote.lines.filter(({ reference }) => reference.kind === "complement");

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
      <QuoteSummary quote={quote} final />
      <div className="quote__resultBlock">
        <h2>{t("result.scope")}</h2>
        {quote.selectedServices.map((id) => {
          const service = services[id];
          return <article className="quote__serviceScope" key={id}>
            <h3>{knowledge(service.label)}</h3>
            <p>{knowledge(service.summary)}</p>
            <details className="quote__details">
              <summary>{t("result.scopeDetails")}</summary>
              <div>{scopeDetails(service)}</div>
            </details>
            {id === "corporate-website" && corporate && <>
              <p>{t("result.customStructures", { views: corporate.customViews })}</p>
              <ul className="quote__scopeSections" role="list">
                {draft.structure.sections.map((key) => <li key={key}>{t(`corporate.options.${key}`)}</li>)}
                {draft.structure.services !== "none" && <li>{t(`corporate.modes.${draft.structure.services}`)}</li>}
                {draft.structure.managed.map((key) => <li key={key}>{t(`corporate.managed.${key}`)}</li>)}
                {draft.structure.informationCount > 0 && <li>{t("corporate.informationCount")} · {draft.structure.informationCount}</li>}
                {draft.structure.managedCount > 0 && <li>{t("corporate.managedCount")} · {draft.structure.managedCount}</li>}
              </ul>
            </>}
          </article>;
        })}
        {quote.configuration.digitalMarketing && <p>{knowledge("MarkerKnowledge.policies.marketing.summary")}</p>}
        {extras.length > 0 && <div className="quote__resultExtras">
          <h3>{t("result.extras")}</h3>
          {extras.map(({ reference, quantity }) => {
            if (reference.kind !== "complement") return null;
            const complement = complements[reference.id];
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
          <div><ul>{webPolicy.conditions.map((key) => <li key={key}>{knowledge(key)}</li>)}</ul></div>
        </details>}
      </div>
      <RelatedProjects projects={projects} />
      <div className="quote__actions">
        <button className="quote__back" type="button" onClick={onEdit}>{t("actions.edit")}</button>
      </div>
      <ProposalForm quote={quote} draft={draft} privacyUrl={privacyUrl} onReset={onReset} />
    </div>
  );
}
