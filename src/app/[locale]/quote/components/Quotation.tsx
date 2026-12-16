"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { useLenis } from "@/app/globals/components/lenis/LenisProvider";
import { categories, complements, services } from "@/features/marker-knowledge/catalog";
import { brandingPolicy, webPolicy } from "@/features/marker-knowledge/policies";
import type { Price } from "@/features/marker-knowledge/types";
import { calculateQuote } from "@/features/marker-quotation/calculateQuote";
import QuoteResult from "./QuoteResult";
import RelatedProjects, { selectRelated, type ContextProject } from "./RelatedProjects";
import QuoteSummary, { useQuoteMoney } from "./QuoteSummary";
import { businessStages } from "@/features/marker-quotation/submission";
import { corporateSections, getWebTotals, managedContentOptions, serviceModes } from "@/features/marker-quotation/webStructure";
import { draftKey, getSteps, initialDraft, readDraft, serializeDraft, toConfiguration, webOptions, type Draft, type Step } from "./quotationState";

function toggle<T>(values: T[], value: T) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

function Choice({ checked, onChange, children, name }: {
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
  name?: string;
}) {
  return (
    <label className="quote__choice">
      <input type={name ? "radio" : "checkbox"} name={name} checked={checked} onChange={onChange} />
      <span>{children}</span>
    </label>
  );
}

function Quantity({ label, value, onChange }: {
  label: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
}) {
  const t = useTranslations("MarkerQuotation");
  const count = value ?? 0;
  return (
    <div className="quote__quantity" role="group" aria-label={label}>
      <span>{label}</span>
      <div className="quote__stepper">
        <button type="button" aria-label={t("quantity.decrease", { label })} disabled={count === 0} onClick={() => onChange(count - 1)}>−</button>
        <output aria-live="polite">{count}</output>
        <button type="button" aria-label={t("quantity.increase", { label })} disabled={count >= Number.MAX_SAFE_INTEGER} onClick={() => onChange(count + 1)}>+</button>
      </div>
    </div>
  );
}

export default function Quotation({ portfolio, privacyUrl }: { portfolio: ContextProject[]; privacyUrl?: string }) {
  const t = useTranslations("MarkerQuotation");
  const knowledge = useTranslations();
  const lenis = useLenis();
  const money = useQuoteMoney();
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [step, setStep] = useState<Step>("intro");
  const [attempted, setAttempted] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const [storageReady, setStorageReady] = useState(false);
  const [updatedCatalog, setUpdatedCatalog] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = sessionStorage.getItem(draftKey);
        const saved = raw ? readDraft(raw) : undefined;
        if (saved) {
          setDraft(saved.draft);
          setStep(saved.step);
          setUpdatedCatalog(saved.updated);
        } else if (raw) sessionStorage.removeItem(draftKey);
      } catch {
        try { sessionStorage.removeItem(draftKey); } catch { /* Storage is optional. */ }
      }
      setStorageReady(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!storageReady || (step === "intro" && draft === initialDraft)) return;
    try { sessionStorage.setItem(draftKey, serializeDraft(draft, step)); } catch { /* Storage is optional. */ }
  }, [draft, step, storageReady]);

  function restart() {
    try { sessionStorage.removeItem(draftKey); } catch { /* Storage is optional. */ }
    setDraft(initialDraft);
    setUpdatedCatalog(false);
    goTo("intro");
  }

  const previousScroll = useRef<number | null>(null);

  useLayoutEffect(() => {
    const target = heading.current;
    const before = previousScroll.current;
    if (before === null || !target) return;
    previousScroll.current = null;
    target.focus({ preventScroll: true });

    const scrollY = window.scrollY;
    const margin = parseFloat(window.getComputedStyle(target).scrollMarginTop) || 0;
    const headingTop = target.getBoundingClientRect().top;
    const destination = Math.max(0, Math.min(before, scrollY, scrollY + headingTop - margin));
    if (destination >= scrollY) return;
    if (lenis) lenis.scrollTo(destination, { immediate: true, force: true });
    else window.scrollTo({ top: destination, behavior: "instant" });
  }, [step, lenis]);

  function goTo(next: Step) {
    previousScroll.current = window.scrollY;
    setAttempted(false);
    setStep(next);
  }

  function update(patch: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  function tariff(price: Price) {
    if (price.kind === "custom") return t("price.custom");
    const amount = money(price.amountMinor);
    return price.kind === "minimum" ? t("price.minimum", { amount }) : amount;
  }

  const steps = getSteps(draft);
  const position = steps.indexOf(step);
  const incomplete = (draft.categories.includes("branding") && !draft.branding.length)
    || (draft.categories.includes("web-development") && !draft.web);
  const result = step === "intro" ? undefined : calculateQuote(toConfiguration(draft));
  const quote = result?.ok ? result.quote : undefined;
  const validationError = result && !result.ok && result.errors.some(({ code }) => code !== "empty-configuration")
    ? result.errors.find(({ code }) => code !== "empty-configuration")
    : undefined;
  const protection = step === "categories" && !draft.categories.length ? "categories"
    : step === "branding" && !draft.branding.length ? "branding"
    : step === "web" && !draft.web ? "web"
    : steps[position + 1] === "result" && (!quote || incomplete) ? "configuration"
    : undefined;

  function advance() {
    // Earlier steps may be needed to repair a hidden draft. Validate the fields of
    // the current step and require the whole active configuration at the result.
    const validatesHere = (step === "branding" && validationError?.path[0] === "branding")
      || ((step === "corporate" || step === "webExtras") && validationError?.path[0] === "web");
    if (protection || validatesHere || (steps[position + 1] === "result" && validationError)) {
      setAttempted(true);
      return;
    }
    const next = steps[position + 1];
    if (next) goTo(next);
  }

  if (step === "intro") {
    return (
      <section className="quote__intro">
        <div className="column__2">
          <div className="col__left">
            <p className="quote__eyebrow">{t("intro.label")}</p>
            <h1 ref={heading} tabIndex={-1}>{t("intro.title")}</h1>
            <p className="quote__lead">{t("intro.description")}</p>
            <button className="quote__action" type="button" onClick={advance} disabled={!storageReady}>{t("intro.start")}</button>
            <p className="quote__note">{t("intro.note")}</p>
          </div>
          <div className="col__right">
            <ol className="quote__benefits">
              {(["identify", "configure", "investment"] as const).map((id) => <li key={id}>{t(`intro.${id}`)}</li>)}
            </ol>
          </div>
        </div>
      </section>
    );
  }

  const corporateLimits = services["corporate-website"].scopeLimits;
  const { customViews, catalogs } = getWebTotals(draft.structure);
  const extraContent = Math.max(0, catalogs - corporateLimits.maxCatalogs);
  const updateStructure = (patch: Partial<Draft["structure"]>) => update({ structure: { ...draft.structure, ...patch } });
  const catalogNotice = updatedCatalog && <p className="quote__note" role="status">{t("lead.updatedCatalog")}</p>;
  const editableExtras = draft.web && draft.web !== "custom-platform" ? draft.web : undefined;
  const extras = editableExtras ? draft.webExtras[editableExtras] : undefined;
  const atResult = step === "result";
  const chosen = quote?.selectedServices ?? [];
  const relevant = step === "branding" ? chosen.filter((id) => services[id].category === "branding")
    : ["web", "corporate", "webExtras"].includes(step) ? chosen.filter((id) => services[id].category === "web-development")
    : chosen;
  const related = selectRelated(portfolio, relevant, atResult ? 3 : 1);
  const progress = (
    <div className="quote__progress">
      <p className="quote__eyebrow">{t("progress", { step: position, total: steps.length - 1 })}</p>
      <div className="quote__segments" aria-hidden="true">
        {steps.slice(1).map((id, index) => <span key={id} data-progress={id === step ? "current" : index < position - 1 ? "complete" : undefined} />)}
      </div>
    </div>
  );
  if (atResult && quote) return (
    <section className="quote__flow quote__flow--result">
      <div className="column__1">
        {progress}
        {catalogNotice}
        <h1 ref={heading} tabIndex={-1}>{t("steps.result")}</h1>
        <QuoteResult key={JSON.stringify(quote.configuration)} quote={quote} draft={draft} projects={related} onEdit={() => goTo("categories")} onReset={restart} privacyUrl={privacyUrl} />
      </div>
    </section>
  );
  const stepError = validationError?.code === "amount-out-of-range" ? "overflow"
    : validationError?.code === "invalid-input" ? "quantity"
    : protection ?? "configuration";

  return (
    <section className="quote__flow">
      <div className="column__2">
        <div className="col__left">
          {progress}
          {catalogNotice}
          <h1 ref={heading} tabIndex={-1}>{t(`steps.${step}`)}</h1>
          <div key={step} className="quote__step">
            {step === "context" && (
              <fieldset>
                <legend>{t("context.optional")}</legend>
                {businessStages.map((id) => <Choice key={id} name="businessStage" checked={draft.context === id}
                  onChange={() => update({ context: id })}>{t(`context.${id}`)}</Choice>)}
              </fieldset>
            )}
            {step === "categories" && (
              <>
                <p>{t("categories.description")}</p>
                <fieldset>
                  <legend className="quote__sr">{t("steps.categories")}</legend>
                  {(Object.keys(categories) as (keyof typeof categories)[]).map((id) => (
                    <Choice key={id} checked={draft.categories.includes(id)} onChange={() => update({ categories: toggle(draft.categories, id) })}>
                      <strong>{knowledge(categories[id].label)}</strong>
                      <small>{t(`categories.${id}`)}</small>
                    </Choice>
                  ))}
                </fieldset>
              </>
            )}
            {step === "branding" && (
              <>
                <p className="quote__note">{t("price.beforeTax")}</p>
                <fieldset>
                  <legend className="quote__sr">{t("steps.branding")}</legend>
                  {brandingPolicy.stageOrder.map((id) => (
                    <Choice key={id} checked={draft.branding.includes(id)} onChange={() => update({ branding: toggle(draft.branding, id) })}>
                      <strong>{knowledge(services[id].label)}</strong>
                      <small>{knowledge(services[id].summary)}</small>
                      <b>{tariff(services[id].price)}</b>
                    </Choice>
                  ))}
                </fieldset>
                {draft.branding.includes("visual-identity") && (
                  <fieldset>
                    <legend>{t("branding.extras")}</legend>
                    {(["corporate-brochure", "extended-brand-guidelines"] as const).map((id) => {
                      const field = id === "corporate-brochure" ? "brochure" : "extendedGuidelines";
                      return <Choice key={id} checked={draft[field]} onChange={() => update({ [field]: !draft[field] })}>
                        <strong>{knowledge(complements[id].label)}</strong><small>{tariff(complements[id].price)}</small>
                      </Choice>;
                    })}
                    <Quantity label={t("price.perUnit", { label: knowledge(complements["additional-graphic-application"].label), price: tariff(complements["additional-graphic-application"].price) })}
                      value={draft.additionalApplications} onChange={(additionalApplications) => update({ additionalApplications })} />
                    <Choice checked={draft.specialApplications} onChange={() => update({ specialApplications: !draft.specialApplications })}>
                      <strong>{t("branding.special")}</strong><small>{t("price.custom")}</small>
                    </Choice>
                  </fieldset>
                )}
              </>
            )}
            {step === "web" && (
              <>
                <p className="quote__note">{t("price.beforeTax")}</p>
                <fieldset>
                  <legend className="quote__sr">{t("steps.web")}</legend>
                  {webOptions.map((id) => (
                    <Choice key={id} name="webService" checked={draft.web === id} onChange={() => update({ web: id })}>
                      <strong>{knowledge(services[id].label)}</strong>
                      <small>{knowledge(services[id].summary)}</small>
                      <b>{tariff(services[id].price)}</b>
                    </Choice>
                  ))}
                </fieldset>
              </>
            )}
            {step === "corporate" && (
              <>
                <p>{t("corporate.description")}</p>
                <fieldset>
                  <legend>{t("corporate.sections")}</legend>
                  <div className="quote__sections">
                    {corporateSections.map((id) => <Choice key={id} checked={draft.structure.sections.includes(id)}
                      onChange={() => updateStructure({ sections: toggle(draft.structure.sections, id) })}>{t(`corporate.options.${id}`)}</Choice>)}
                  </div>
                  <Quantity label={t("corporate.informationCount")} value={draft.structure.informationCount}
                    onChange={(value) => updateStructure({ informationCount: value ?? 0 })} />
                  <p className="quote__note">{t("corporate.informationExamples")}</p>
                </fieldset>
                <fieldset>
                  <legend>{t("corporate.serviceGroup")}</legend>
                  {serviceModes.map((id) => <Choice key={id} name="serviceStructure" checked={draft.structure.services === id}
                    onChange={() => updateStructure({ services: id })}>
                    {t(`corporate.modes.${id}`)}
                    {id === "individual" && <small>{t("corporate.organic")}</small>}
                  </Choice>)}
                </fieldset>
                <fieldset>
                  <legend>{t("corporate.managedGroup")}</legend>
                  <p className="quote__note">{t("corporate.managedExplanation")}</p>
                  <div className="quote__sections">
                    {managedContentOptions.map((id) => <Choice key={id} checked={draft.structure.managed.includes(id)}
                      onChange={() => updateStructure({ managed: toggle(draft.structure.managed, id) })}>{t(`corporate.managed.${id}`)}</Choice>)}
                  </div>
                  <Quantity label={t("corporate.managedCount")} value={draft.structure.managedCount}
                    onChange={(value) => updateStructure({ managedCount: value ?? 0 })} />
                </fieldset>
                <div className="quote__capacity" aria-hidden="true">
                  {Array.from({ length: corporateLimits.maxCustomViews }, (_, index) => <span key={index} data-filled={index < customViews || undefined} />)}
                  {customViews > corporateLimits.maxCustomViews && <b>+{customViews - corporateLimits.maxCustomViews}</b>}
                </div>
                <dl className="quote__counts" aria-live="polite">
                  <div><dt>{t("corporate.views")}</dt><dd>{t("corporate.counts", { selected: customViews, included: corporateLimits.maxCustomViews, extra: Math.max(0, customViews - corporateLimits.maxCustomViews) })}</dd></div>
                  {extraContent > 0 && <div><dt>{t("corporate.extraManaged", { count: extraContent })}</dt><dd>{t("corporate.extraManagedExplanation")}</dd></div>}
                </dl>
                <div className="quote__editorial">
                  <h2>{t("corporate.editorial", { count: webPolicy.corporateViewCounting.editorialStructures.length })}</h2>
                  <ul>{webPolicy.corporateViewCounting.editorialStructures.map((id) => <li key={id}>{t(`corporate.${id}`)}</li>)}</ul>
                  <p>{t("corporate.editorialNote")}</p>
                </div>
              </>
            )}
            {step === "webExtras" && editableExtras && (
              <>
                <p>{t("webExtras.included", { count: webPolicy.includedLanguages })}</p>
                <Quantity label={t("price.perUnit", { label: knowledge(complements["additional-language"].label), price: tariff(complements["additional-language"].price) })}
                  value={extras?.additionalLanguages} onChange={(additionalLanguages) => update({ webExtras: { ...draft.webExtras, [editableExtras]: { ...extras, additionalLanguages } } })} />
                <p className="quote__note">{knowledge("MarkerKnowledge.complements.additional-language.notes.translations")}</p>
                <Choice checked={extras?.specialFunctionality ?? false} onChange={() => update({ webExtras: { ...draft.webExtras, [editableExtras]: { ...extras, specialFunctionality: !extras?.specialFunctionality } } })}>
                  <strong>{knowledge(complements["special-functionality"].label)}</strong><small>{t("price.custom")}</small>
                </Choice>
              </>
            )}

          </div>
          <div className="quote__feedback" role="alert">{attempted && (protection || validationError) && t(`errors.${stepError}`)}</div>

        </div>
        <div className="col__right quote__aside">
          <QuoteSummary quote={quote} incomplete={incomplete} />
          <RelatedProjects projects={related} compact />
        </div>
        <div className="quote__actions">
          <button className="quote__back" type="button" onClick={() => goTo(steps[position - 1])}>{t("actions.back")}</button>
          {step === "context" && <button className="quote__back" type="button" onClick={() => { update({ context: undefined }); goTo("categories"); }}>{t("actions.skip")}</button>}
          <button className="quote__back" type="button" onClick={restart}>{t("actions.restart")}</button>
          <button className="quote__action" type="button" onClick={advance}>{t(steps[position + 1] === "result" ? "actions.result" : "actions.next")}</button>
        </div>
      </div>
    </section>
  );
}
