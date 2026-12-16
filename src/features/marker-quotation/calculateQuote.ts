import { catalogVersion, complements, services } from "../marker-knowledge/catalog";
import { brandingPolicy, commercialPolicy } from "../marker-knowledge/policies";
import type { Price } from "../marker-knowledge/types";
import type { OfferingReference, PendingConcept, Quote, QuoteLine, QuoteResult, QuoteWarning } from "./types";
import { validateQuote } from "./validation";

const maximumAmount = BigInt(Number.MAX_SAFE_INTEGER);
const basisPointDivisor = BigInt(10_000);

export function calculateQuote(input: unknown): QuoteResult {
  const validated = validateQuote(input);
  if (!validated.ok) return validated;

  const configuration = validated.data;
  const { branding, web, digitalMarketing } = configuration;
  const brandingServices = brandingPolicy.stageOrder.filter((id) => branding?.services.includes(id));
  const selectedServices = web ? [...brandingServices, web.service] : brandingServices;
  const lines: QuoteLine[] = [];
  const pending: PendingConcept[] = [];
  const warnings: QuoteWarning[] = [];
  const timelines: Quote["timelines"] = [];
  let subtotal = BigInt(0);

  function add(reference: OfferingReference, price: Price, quantity = 1) {
    if (quantity === 0) return;
    if (price.kind === "custom") {
      pending.push({ reference, reason: "custom-pricing" });
      return;
    }

    const amount = BigInt(price.amountMinor) * BigInt(quantity);
    subtotal += amount;
    if (amount <= maximumAmount) {
      lines.push({
        reference,
        quantity,
        pricing: price.kind,
        unitAmountMinor: price.amountMinor,
        amountMinor: Number(amount),
      });
    }
  }

  for (const id of brandingServices) add({ kind: "service", id }, services[id].price);

  if (branding && brandingServices.length > 0) {
    const applications = complements["additional-graphic-application"];
    const brochure = complements["corporate-brochure"];
    const extended = complements["extended-brand-guidelines"];
    add({ kind: "complement", id: "additional-graphic-application" }, applications.price, branding.additionalApplications ?? 0);
    if (branding.specialApplications) {
      pending.push({
        reference: { kind: "complement", id: "additional-graphic-application" },
        reason: "special-applications",
      });
    }
    if (branding.brochure) {
      const scope = branding.brochure;
      const reference = { kind: "complement", id: "corporate-brochure" } as const;
      if (typeof scope === "object" && (scope.complex || (scope.pages ?? 0) > brochure.scopeLimits.maxPages)) {
        pending.push({ reference, reason: "brochure-scope" });
      } else {
        add(reference, brochure.price);
      }
    }
    if (branding.extendedGuidelines) {
      add({ kind: "complement", id: "extended-brand-guidelines" }, extended.price);
    }

    const combination = brandingPolicy.combinationDurations.find(({ services }) =>
      services.length === brandingServices.length && services.every((id) => brandingServices.some((selected) => selected === id)),
    );
    const estimate = combination?.duration ?? services[brandingServices[0]].duration;
    timelines.push({ category: "branding", estimate });
    if (branding.additionalApplications || branding.specialApplications || branding.brochure || branding.extendedGuidelines) {
      warnings.push({ code: "timeline-subject-to-scope", category: "branding" });
    }
  }

  if (web) {
    add({ kind: "service", id: web.service }, services[web.service].price);
    const corporate = services["corporate-website"];
    const estimate = web.service === "corporate-website" && web.catalogs > 0
      ? corporate.options["with-catalogs"].duration
      : services[web.service].duration;
    timelines.push({ category: "web-development", estimate });
    const firstExtraLine = lines.length;

    if (web.service === "corporate-website") {
      const catalog = complements["additional-catalog"];
      const view = complements["additional-view"];
      add({ kind: "complement", id: "additional-catalog" }, catalog.price,
        Math.max(0, web.catalogs - corporate.scopeLimits[catalog.appliesBeyond]));
      add({ kind: "complement", id: "additional-view" }, view.price,
        Math.max(0, web.customViews - corporate.scopeLimits[view.appliesBeyond]));
    }
    if (web.service === "custom-platform") {
      if (web.multilingual) {
        pending.push({ reference: { kind: "service", id: web.service }, reason: "multilingual-scope" });
      }
    } else {
      add({ kind: "complement", id: "additional-language" }, complements["additional-language"].price, web.additionalLanguages ?? 0);
    }
    if (web.specialFunctionality) {
      add({ kind: "complement", id: "special-functionality" }, complements["special-functionality"].price);
    }
    if (lines.length > firstExtraLine || web.specialFunctionality) {
      warnings.push({ code: "timeline-subject-to-scope", category: "web-development" });
    }
    if (brandingServices.length > 0) warnings.push({ code: "joint-schedule-to-confirm" });
  }

  if (digitalMarketing) {
    pending.push({ reference: { kind: "category", id: "digital-marketing" }, reason: "custom-pricing" });
  }

  const tax = (subtotal * BigInt(commercialPolicy.tax.rateBasisPoints) + basisPointDivisor / BigInt(2)) / basisPointDivisor;
  const total = subtotal + tax;
  if (total > maximumAmount) {
    return { ok: false, errors: [{ code: "amount-out-of-range", path: [] }] };
  }

  const details = {
    catalogVersion,
    currency: commercialPolicy.currency,
    configuration,
    selectedServices,
    lines,
    pending,
    warnings,
    timelines,
    payment: commercialPolicy.payment,
    validity: commercialPolicy.estimate.validity,
    preliminary: true,
  } as const;

  if (lines.length === 0) {
    return { ok: true, quote: { ...details, status: "custom-valuation", amounts: null, isMinimum: false } };
  }
  return {
    ok: true,
    quote: {
      ...details,
      status: pending.length ? "partial" : "complete",
      amounts: { subtotalMinor: Number(subtotal), taxMinor: Number(tax), totalMinor: Number(total) },
      isMinimum: lines.some(({ pricing }) => pricing === "minimum"),
    },
  };
}
