import { z } from "zod";
import { catalogVersion, categories } from "@/features/marker-knowledge/catalog";
import { brandingPolicy } from "@/features/marker-knowledge/policies";
import { calculateQuote } from "@/features/marker-quotation/calculateQuote";
import { businessStages } from "@/features/marker-quotation/submission";
import type { QuoteConfiguration } from "@/features/marker-quotation/types";
import { getWebTotals, quantity, webStructureSchema } from "@/features/marker-quotation/webStructure";

export const webOptions = ["landing-page", "corporate-website", "ecommerce", "custom-platform"] as const;
const steps = ["intro", "context", "categories", "branding", "web", "corporate", "webExtras", "result"] as const;
export type Step = typeof steps[number];

const addonSchema = z.strictObject({ additionalLanguages: quantity.optional(), specialFunctionality: z.boolean().optional() });
const draftSchema = z.strictObject({
  context: z.enum(businessStages).optional(),
  categories: z.array(z.enum(Object.keys(categories) as (keyof typeof categories)[])).refine((v) => new Set(v).size === v.length),
  branding: z.array(z.enum(brandingPolicy.stageOrder)).refine((v) => new Set(v).size === v.length),
  brochure: z.boolean(),
  extendedGuidelines: z.boolean(),
  additionalApplications: quantity.optional(),
  specialApplications: z.boolean(),
  web: z.enum(webOptions).optional(),
  structure: webStructureSchema,
  webExtras: z.strictObject({
    "landing-page": addonSchema.optional(),
    "corporate-website": addonSchema.optional(),
    ecommerce: addonSchema.optional(),
  }),
});

const storedSchema = z.strictObject({
  schema: z.literal(1),
  catalogVersion: z.string().regex(/^\d+\.\d+\.\d+$/),
  step: z.enum(steps),
  draft: draftSchema,
});

export type Draft = z.infer<typeof draftSchema>;

export const initialDraft: Draft = {
  categories: [],
  branding: [],
  brochure: false,
  extendedGuidelines: false,
  specialApplications: false,
  structure: { sections: ["home", "about", "contact"], informationCount: 0, services: "none", managed: [], managedCount: 0 },
  webExtras: {},
};

export const draftKey = "marker-quotation";

export function readDraft(raw: string) {
  const saved = storedSchema.safeParse(JSON.parse(raw));
  if (!saved.success) return undefined;
  const { draft, step, catalogVersion: previousVersion } = saved.data;
  const updated = previousVersion !== catalogVersion;
  const active = getSteps(draft).includes(step);
  const configured = (!draft.categories.includes("branding") || draft.branding.length > 0)
    && (!draft.categories.includes("web-development") || Boolean(draft.web));
  const canRestoreResult = configured && calculateQuote(toConfiguration(draft)).ok;
  return { draft, updated, step: active && (step !== "result" || canRestoreResult) ? step : "categories" } as const;
}

export function serializeDraft(draft: Draft, step: Step) {
  return JSON.stringify({ schema: 1, catalogVersion, step, draft });
}

export function getSteps(draft: Draft): Step[] {
  const steps: Step[] = ["intro", "context", "categories"];
  if (draft.categories.includes("branding")) steps.push("branding");
  if (draft.categories.includes("web-development")) {
    steps.push("web");
    if (draft.web === "corporate-website") steps.push("corporate");
    if (draft.web && draft.web !== "custom-platform") steps.push("webExtras");
  }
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
      configuration.web = { service, ...getWebTotals(draft.structure), blog: true, ...draft.webExtras[service] };
    } else configuration.web = { service, ...draft.webExtras[service] };
  }
  if (draft.categories.includes("digital-marketing")) configuration.digitalMarketing = true;
  return configuration;
}
