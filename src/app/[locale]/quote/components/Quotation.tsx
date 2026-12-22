"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { blurPlaceholder } from "@/app/globals/components/img/blurPlaceholders";
import { useLocale, useTranslations } from "next-intl";
import { useLenis } from "@/app/globals/components/lenis/LenisProvider";
import { categories, complements, services } from "@/features/marker-knowledge/catalog";
import { brandingPolicy, webPolicy } from "@/features/marker-knowledge/policies";
import type { Price } from "@/features/marker-knowledge/types";
import { calculateQuote } from "@/features/marker-quotation/calculateQuote";
import QuoteResult from "./QuoteResult";
import RelatedProjects, { selectRelated, type ContextProject } from "./RelatedProjects";
import QuoteSummary, { useQuoteMoney } from "./QuoteSummary";
import { businessStages, marketingGoalIds } from "@/features/marker-quotation/submission";
import { commerceFeatureIds, commerceFeatures, requiredCommerceFeature } from "@/features/marker-knowledge/webModel";
import { Choice, Quantity, toggle } from "./QuoteControls";
import WebContent from "./WebContent";
import { draftKey, getSteps, getWebEntryPrice, initialDraft, readDraft, serializeDraft, toConfiguration, webOptions, type Draft, type Step } from "./quotationState";
import Svg from "@/app/globals/components/img/Svg";

import { quoteMetrics, serviceSelection } from "@/features/marker-quotation/analyticsPayload";
import { analyticsContext, quoteAnalytics } from "./quoteAnalytics";

import { useQuoteFooterMeasurements } from "./useQuoteFooterMeasurements";

const introImage = "/quote/quote_intro_example_b.jpg";

export default function Quotation({ portfolio, privacyUrl, previewMode }: {
  portfolio: ContextProject[];
  privacyUrl?: string;
  previewMode?: "success" | "error";
}) {
  useQuoteFooterMeasurements();
  const t = useTranslations("MarkerQuotation");
  const analytics = analyticsContext(useLocale());
  const knowledge = useTranslations();
  const lenis = useLenis();
  const money = useQuoteMoney();
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [step, setStep] = useState<Step>("intro");
  const [attempted, setAttempted] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const [storageReady, setStorageReady] = useState(false);
  const [updatedCatalog, setUpdatedCatalog] = useState(false);
  const [needsWebReview, setNeedsWebReview] = useState(false);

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
          setNeedsWebReview(saved.needsWebReview);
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
    try { sessionStorage.setItem(draftKey, serializeDraft(draft, step, needsWebReview)); } catch { /* Storage is optional. */ }
  }, [draft, step, storageReady, needsWebReview]);

  function restart() {
    quoteAnalytics.reset();
    try { sessionStorage.removeItem(draftKey); } catch { /* Storage is optional. */ }
    setDraft(initialDraft);
    setUpdatedCatalog(false);
    setNeedsWebReview(false);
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

  function tariff(price?: Price) {
    if (!price || price.kind === "custom") return t("price.custom");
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
  const missingAnswer = step === "context" && !draft.context ? "context"
    : step === "marketing" && !draft.marketingGoals?.length ? "marketing"
    : undefined;
  const protection = missingAnswer ?? (step === "categories" && !draft.categories.length ? "categories"
    : step === "branding" && !draft.branding.length ? "branding"
    : step === "web" && !draft.web ? "web"
    : steps[position + 1] === "result" && (!quote || incomplete) ? "configuration"
    : undefined);

  function completeEstimate() {
    if (quote && !previewMode) quoteAnalytics.track("quote_completed", { ...analytics, ...quoteMetrics(quote) });
  }

  function advance() {
    // Earlier steps may be needed to repair a hidden draft. Validate the fields of
    // the current step and require the whole active configuration at the result.
    const validatesHere = (step === "branding" && validationError?.path[0] === "branding")
      || ((step === "structure" || step === "commerce" || step === "webExtras") && validationError?.path[0] === "web");
    if (protection || validatesHere || (steps[position + 1] === "result" && validationError)) {
      setAttempted(true);
      return;
    }
    const next = steps[position + 1];
    if (next) {
      if (step === "intro") quoteAnalytics.track("quote_started", analytics);
      else quoteAnalytics.track("quote_step_completed", { ...analytics, step_id: step, step_index: position }, { key: step });
      if (step === "categories") {
        quoteAnalytics.track("quote_service_selected", { ...analytics, ...serviceSelection(draft.categories) });
      }
      if (next === "result") completeEstimate();
      if (needsWebReview && (step === "structure" || (step === "web" && next !== "structure"))) setNeedsWebReview(false);
      goTo(next);
    }
  }

  if (step === "intro") {
    return (
      <section className="quote__intro">
        <div className="column__2">
          <div className="col__left">
            <p className="quote__eyebrow">{t("intro.label")}</p>
            <h1 ref={heading} tabIndex={-1}>{t("intro.title")}</h1>
            <p className="quote__lead">{t("intro.description")}</p>
            <button className="quote__action" type="button" onClick={advance} disabled={!storageReady}>
              {t("intro.start")}
              <Svg variant="ArrowClassic" />
            </button>
            <p className="quote__note"><span>*</span>{t("intro.note")}</p>
            <ol className="quote__benefits">
              {(["identify", "configure", "investment"] as const).map((id) => <li key={id}>{t(`intro.${id}`)}</li>)}
            </ol>
          </div>
          <div className="col__right">
            <Image
              className="quote__intro-image"
              src={introImage}
              {...blurPlaceholder(introImage)}
              alt=""
              width={800}
              height={800}
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
          </div>
        </div>
      </section>
    );
  }

  const catalogNotice = updatedCatalog && <p className="quote__note" role="status">{t(needsWebReview ? "webContent.reviewDraft" : "lead.updatedCatalog")}</p>;
  const structureMode = draft.web === "corporate-website" ? "corporate" : "ecommerce";
  const editableExtras = draft.web && draft.web !== "custom-platform" ? draft.web : undefined;
  const extras = editableExtras ? draft.webExtras[editableExtras] : undefined;
  const atResult = step === "result";
  const selectedServices = [
    ...(draft.categories.includes("branding") ? draft.branding : []),
    ...(draft.categories.includes("web-development") && draft.web ? [draft.web] : []),
  ];
  const related = selectRelated(portfolio, draft.categories, selectedServices);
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
      <div className="column__2">
        <div className="col__left">
          {progress}
          {catalogNotice}
          <h1 ref={heading} tabIndex={-1}>{t("steps.result")}</h1>
          <QuoteResult key={JSON.stringify(quote.configuration)} quote={quote} draft={draft} projects={related} onEdit={() => goTo("categories")} onReset={restart} privacyUrl={privacyUrl} previewMode={previewMode} />
        </div>
        <div className="col__right quote__aside">
          <div className="quote__summary-container">
            <QuoteSummary quote={quote} final />
          </div>
        </div>
      </div>
    </section>
  );
  const stepError = missingAnswer ?? (validationError?.code === "content-required" ? "webContent"
    : validationError?.code === "page-required" ? "commercePage"
    : validationError?.code === "amount-out-of-range" ? "overflow"
    : validationError?.code === "invalid-input" ? "quantity"
    : protection ?? "configuration");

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
                <h2>{t("context.instructions")}</h2>
                {businessStages.map((id) => <Choice key={id} name="businessStage" checked={draft.context === id}
                  onChange={() => update({ context: id })}>{t(`context.${id}`)}</Choice>)}
              </fieldset>
            )}
            {step === "categories" && (
              <>
                <p>{t("categories.description")}</p>
                <fieldset>
                  <h2 className="quote__sr">{t("steps.categories")}</h2>
                  {(Object.keys(categories) as (keyof typeof categories)[]).map((id) => (
                    <Choice key={id} checked={draft.categories.includes(id)} onChange={() => update({ categories: toggle(draft.categories, id) })}>
                      <strong>{knowledge(categories[id].label)}</strong>
                      <small>{t(`categories.${id}`)}</small>
                    </Choice>
                  ))}
                </fieldset>
              </>
            )}
            {step === "marketing" && (
              <>
                <p>{t("marketing.description")}</p>
                <fieldset>
                  <h2>{t("marketing.instructions")}</h2>
                  {marketingGoalIds.map((id) => <Choice key={id} checked={draft.marketingGoals?.includes(id) ?? false}
                    onChange={() => update({ marketingGoals: toggle(draft.marketingGoals ?? [], id) })}>
                    {t(`marketing.goals.${id}`)}
                  </Choice>)}
                </fieldset>
              </>
            )}
            {step === "branding" && (
              <>
                <p className="quote__note">{t("price.beforeTax")}</p>
                <fieldset>
                  <h2 className="quote__sr">{t("steps.branding")}</h2>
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
                    <h2>{t("branding.extras")}</h2>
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
                  <h2 className="quote__sr">{t("steps.web")}</h2>
                  {webOptions.map((id) => (
                    <Choice key={id} name="webService" checked={draft.web === id} onChange={() => update({ web: id })}>
                      <strong>{knowledge(services[id].label)}</strong>
                      <small>{knowledge(services[id].summary)}</small>
                      <b>{tariff(getWebEntryPrice(id))}</b>
                    </Choice>
                  ))}
                </fieldset>
              </>
            )}
            {step === "structure" && <WebContent
              mode={structureMode}
              structure={draft.structures[structureMode]}
              onChange={(structure) => update({ structures: { ...draft.structures, [structureMode]: structure } })}
            />}
            {step === "commerce" && (
              <>
                <p>{t("commerce.description")}</p>
                <p className="quote__note">{t("price.beforeTax")}</p>
                <fieldset>
                  <h2 className="quote__sr">{t("steps.commerce")}</h2>
                  {commerceFeatureIds.map((id) => {
                    const feature = commerceFeatures[id];
                    const dependency = requiredCommerceFeature(id);
                    return <Choice key={id} checked={draft.features.includes(id)}
                      disabled={Boolean(dependency && !draft.features.includes(dependency))}
                      onChange={() => {
                        const selected = toggle(draft.features, id);
                        update({ features: selected.filter((item) => {
                          const requires = requiredCommerceFeature(item);
                          return !requires || selected.includes(requires);
                        }) });
                      }}>
                      <strong>{knowledge(feature.label)}</strong>
                      {dependency && <small>{t("commerce.requires", { feature: knowledge(commerceFeatures[dependency].label) })}</small>}
                      <b>{tariff(feature.price)}</b>
                    </Choice>;
                  })}
                </fieldset>
              </>
            )}
            {step === "webExtras" && editableExtras && (
              <>
                <p>{t("webExtras.included", { count: webPolicy.includedLanguages })}</p>
                <Quantity label={t("price.perUnit", { label: knowledge(complements["additional-language"].label), price: tariff(complements["additional-language"].price) })}
                  value={extras?.additionalLanguages} onChange={(additionalLanguages) => update({ webExtras: { ...draft.webExtras, [editableExtras]: { ...extras, additionalLanguages } } })} />
                <p className="quote__note">{knowledge("MarkerKnowledge.complements.additional-language.notes.translations")} {t("webExtras.languageScope")}</p>
                {editableExtras !== "ecommerce" && <Choice checked={extras?.specialFunctionality ?? false} onChange={() => update({ webExtras: { ...draft.webExtras, [editableExtras]: { ...extras, specialFunctionality: !extras?.specialFunctionality } } })}>
                  <strong>{knowledge(complements["special-functionality"].label)}</strong><small>{t("price.custom")}</small>
                </Choice>}
              </>
            )}

          </div>
          <div className="quote__feedback" role="alert">{attempted && (protection || validationError) && t(`errors.${stepError}`)}</div>

          <div className="quote__actions">
            <button className="quote__back back__icon" type="button" onClick={() => goTo(steps[position - 1])}>
              <Svg variant="ArrowClassic" />
              {t("actions.back")}
            </button>

            <button className="quote__back" type="button" onClick={restart}>
              <Svg variant="Reload" />
              {t("actions.restart")}</button>

            <button className="quote__action" type="button" onClick={advance}>
              {t(steps[position + 1] === "result" ? "actions.result" : "actions.next")}
              <Svg variant="ArrowClassic" />
            </button>

        </div>

        </div>
        <div className="col__right quote__aside">
          <div className="quote__summary-container">
            <QuoteSummary quote={quote} selectedCategories={draft.categories} />
            <RelatedProjects projects={related} compact />
          </div>
        </div>

      </div>
    </section>
  );
}
