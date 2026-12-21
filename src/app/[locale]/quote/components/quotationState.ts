import { z } from "zod";
import { catalogVersion, categories } from "@/features/marker-knowledge/catalog";
import { brandingPolicy } from "@/features/marker-knowledge/policies";
import { calculateQuote } from "@/features/marker-quotation/calculateQuote";
import { businessStages, marketingGoalsSchema } from "@/features/marker-quotation/submission";
import type { QuoteConfiguration } from "@/features/marker-quotation/types";
import { commerceFeatureIds, requiredCommerceFeature, webCatalogIds, webStructurePolicy } from "@/features/marker-knowledge/webModel";
import { quantity, unique, webStructureSchema } from "@/features/marker-quotation/webStructure";

export const selectableWebCatalogs = webCatalogIds.filter((id) => id !== "properties");

export const webOptions = ["landing-page", "corporate-website", "ecommerce", "custom-platform"] as const;
const steps = ["intro", "context", "categories", "branding", "web", "structure", "commerce", "webExtras", "marketing", "result"] as const;
export type Step = typeof steps[number];

const addonSchema = z.strictObject({ additionalLanguages: quantity.optional(), specialFunctionality: z.boolean().optional() });
const draftSchema = z.strictObject({
  context: z.enum(businessStages).optional(),
  marketingGoals: marketingGoalsSchema.optional(),
  categories: z.array(z.enum(Object.keys(categories) as (keyof typeof categories)[])).refine((v) => new Set(v).size === v.length),
  branding: z.array(z.enum(brandingPolicy.stageOrder)).refine((v) => new Set(v).size === v.length),
  brochure: z.boolean(),
  extendedGuidelines: z.boolean(),
  additionalApplications: quantity.optional(),
  specialApplications: z.boolean(),
  web: z.enum(webOptions).optional(),
  structures: z.strictObject({ corporate: webStructureSchema, ecommerce: webStructureSchema }),
  features: z.array(z.enum(commerceFeatureIds)).max(commerceFeatureIds.length).refine(unique),
  webExtras: z.strictObject({
    "landing-page": addonSchema.optional(),
    "corporate-website": addonSchema.optional(),
    ecommerce: addonSchema.optional(),
  }),
});

const storedSchema = z.strictObject({
  schema: z.literal(2),
  catalogVersion: z.string().regex(/^\d+\.\d+\.\d+$/),
  step: z.enum(steps),
  draft: draftSchema.refine(({ structures, features }) =>
    structures.ecommerce.catalogs.includes(webStructurePolicy.requiredCommerceCatalog) &&
    features.every((id) => {
      const required = requiredCommerceFeature(id);
      return !required || features.includes(required);
    })),
  needsWebReview: z.boolean().optional(),
});

const legacySchema = z.object({
  schema: z.literal(1),
  step: z.string(),
  draft: z.object(draftSchema.shape).omit({ structures: true, features: true }),
});

export type Draft = z.infer<typeof draftSchema>;

export const initialDraft: Draft = {
  categories: [],
  branding: [],
  brochure: false,
  extendedGuidelines: false,
  specialApplications: false,
  structures: {
    corporate: { pages: ["home"], otherPages: 0, catalogs: [], otherCatalogs: 0 },
    ecommerce: { pages: ["home"], otherPages: 0, catalogs: [webStructurePolicy.requiredCommerceCatalog], otherCatalogs: 0 },
  },
  features: [],
  webExtras: {},
};

export const draftKey = "marker-quotation";

export function readDraft(raw: string) {
  const input: unknown = JSON.parse(raw);
  const saved = storedSchema.safeParse(input);
  if (!saved.success) {
    const legacy = legacySchema.safeParse(input);
    if (!legacy.success) return undefined;
    const { draft: previous, step } = legacy.data;
    const needsWebReview = previous.web === "corporate-website" || previous.web === "ecommerce"
      || previous.categories.includes("web-development") && !previous.web;
    const draft = {
      ...initialDraft,
      ...previous,
      web: needsWebReview ? undefined : previous.web,
    };
    return {
      draft, updated: true, needsWebReview,
      step: step === "intro" ? "intro" : step === "context" || !draft.context ? "context" : "categories",
    } as const;
  }
  const { draft: previousDraft, step, catalogVersion: previousVersion } = saved.data;
  const { corporate, ecommerce } = previousDraft.structures;
  const draft = {
    ...previousDraft,
    structures: {
      corporate: { ...corporate, catalogs: corporate.catalogs.filter((id) => id !== "properties") },
      ecommerce: { ...ecommerce, catalogs: ecommerce.catalogs.filter((id) => id !== "properties") },
    },
  };
  const needsWebReview = saved.data.needsWebReview ?? false;
  const updated = needsWebReview || previousVersion !== catalogVersion;
  const active = getSteps(draft).includes(step);
  const configured = (!draft.categories.includes("branding") || draft.branding.length > 0)
    && (!draft.categories.includes("web-development") || Boolean(draft.web));
  const canRestoreResult = configured && calculateQuote(toConfiguration(draft)).ok;
  const restoredStep = step !== "intro" && !draft.context ? "context"
    : step === "result" && canRestoreResult && draft.categories.includes("digital-marketing") && !draft.marketingGoals?.length ? "marketing"
    : active && (step !== "result" || canRestoreResult) ? step
    : "categories";
  return { draft, updated, needsWebReview, step: restoredStep } as const;
}

export function serializeDraft(draft: Draft, step: Step, needsWebReview: boolean) {
  return JSON.stringify({ schema: 2, catalogVersion, step, draft, needsWebReview });
}

export function getSteps(draft: Draft): Step[] {
  const steps: Step[] = ["intro", "context", "categories"];
  if (draft.categories.includes("branding")) steps.push("branding");
  if (draft.categories.includes("web-development")) {
    steps.push("web");
    if (draft.web === "corporate-website" || draft.web === "ecommerce") steps.push("structure");
    if (draft.web === "ecommerce") steps.push("commerce");
    if (draft.web && draft.web !== "custom-platform") steps.push("webExtras");
  }
  if (draft.categories.includes("digital-marketing")) steps.push("marketing");
  return [...steps, "result"];
}

export function toConfiguration(draft: Draft): QuoteConfiguration {
  const configuration: QuoteConfiguration = { catalogVersion };
  if (draft.categories.includes("branding") && draft.branding.length > 0) {
    configuration.branding = { services: draft.branding };
    if (draft.branding.includes("visual-identity")) {
      Object.assign(configuration.branding, {
        brochure: draft.brochure,
        extendedGuidelines: draft.extendedGuidelines,
        additionalApplications: draft.additionalApplications,
        specialApplications: draft.specialApplications,
      });
    }
  }
  if (draft.categories.includes("web-development") && draft.web) {
    const service = draft.web;
    if (service === "custom-platform") configuration.web = { service };
    else if (service === "corporate-website") {
      configuration.web = { service, structure: draft.structures.corporate, ...draft.webExtras[service] };
    } else if (service === "ecommerce") {
      configuration.web = { service, structure: draft.structures.ecommerce, features: draft.features, additionalLanguages: draft.webExtras[service]?.additionalLanguages };
    } else configuration.web = { service, ...draft.webExtras[service] };
  }
  if (draft.categories.includes("digital-marketing")) configuration.digitalMarketing = true;
  return configuration;
}

export function getWebEntryPrice(service: typeof webOptions[number]) {
  const web: QuoteConfiguration["web"] = service === "corporate-website" ? { service, structure: initialDraft.structures.corporate }
    : service === "ecommerce" ? { service, structure: initialDraft.structures.ecommerce, features: [] }
    : { service };
  const result = calculateQuote({ catalogVersion, web });
  if (!result.ok || !result.quote.amounts) return undefined;
  return { kind: service === "landing-page" ? "fixed" : "minimum", amountMinor: result.quote.amounts.subtotalMinor } as const;
}
