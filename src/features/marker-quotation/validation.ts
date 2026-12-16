import { z } from "zod";
import { catalogVersion, complements } from "../marker-knowledge/catalog";
import { brandingPolicy } from "../marker-knowledge/policies";

import type { QuoteIssue } from "./types";

const quantity = z.number().int().nonnegative();
const brandingService = z.enum(brandingPolicy.stageOrder);
const branding = z.strictObject({
  services: z.array(brandingService),
  additionalApplications: quantity.optional(),
  brochure: z.union([
    z.boolean(),
    z.strictObject({ pages: quantity.optional(), complex: z.boolean().optional() }),
  ]).optional(),
  extendedGuidelines: z.boolean().optional(),
  specialApplications: z.boolean().optional(),
});

const webOptions = {
  additionalLanguages: quantity.optional(),
  specialFunctionality: z.boolean().optional(),
};

export const quoteConfigurationSchema = z.strictObject({
  catalogVersion: z.string(),
  branding: branding.optional(),
  web: z.discriminatedUnion("service", [
    z.strictObject({ service: z.literal("landing-page"), ...webOptions }),
    z.strictObject({
      service: z.literal("corporate-website"),
      ...webOptions,
      catalogs: quantity,
      customViews: quantity,
      blog: z.boolean().optional(),
    }),
    z.strictObject({ service: z.literal("ecommerce"), ...webOptions }),
    z.strictObject({
      service: z.literal("custom-platform"),
      multilingual: z.boolean().optional(),
      specialFunctionality: z.boolean().optional(),
    }),
  ]).optional(),
  digitalMarketing: z.boolean().optional(),
});

export function validateQuote(input: unknown) {
  const parsed = quoteConfigurationSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map(({ code, path }): QuoteIssue => ({
        code: "invalid-input",
        path: path.map((part) => typeof part === "number" ? part : String(part)),
        detail: code,
      })),
    } as const;
  }

  const data = parsed.data;
  const selected = data.branding?.services ?? [];
  const errors: QuoteIssue[] = [];
  if (data.catalogVersion !== catalogVersion) {
    errors.push({ code: "catalog-version-mismatch", path: ["catalogVersion"], expected: catalogVersion });
  }
  for (const [index, service] of selected.entries()) {
    if (selected.indexOf(service) !== index) {
      errors.push({ code: "duplicate-service", path: ["branding", "services", index] });
    }
  }

  const { additionalApplications, specialApplications, brochure, extendedGuidelines } = data.branding ?? {};
  const addOns = [
    ["additionalApplications", "additional-graphic-application", (additionalApplications ?? 0) > 0],
    ["specialApplications", "additional-graphic-application", specialApplications === true],
    ["brochure", "corporate-brochure", Boolean(brochure)],
    ["extendedGuidelines", "extended-brand-guidelines", extendedGuidelines === true],
  ] as const;

  for (const [field, id, enabled] of addOns) {
    const { service } = complements[id].selection;
    if (enabled && !selected.includes(service)) {
      errors.push({ code: "required-service", path: ["branding", field], requiredService: service });
    }
  }
  if (data.web) {
    const web = data.web;
    const options = [
      ["additionalLanguages", "additional-language", "additionalLanguages" in web && (web.additionalLanguages ?? 0) > 0],
      ["specialFunctionality", "special-functionality", web.specialFunctionality === true],
    ] as const;
    for (const [field, id, enabled] of options) {
      const { services } = complements[id].selection;
      if (enabled && !services.some((service) => service === web.service)) {
        errors.push({ code: "incompatible-complement", path: ["web", field] });
      }
    }
  }
  if (selected.length === 0 && !data.web && !data.digitalMarketing && errors.length === 0) {
    errors.push({ code: "empty-configuration", path: [] });
  }

  return errors.length ? { ok: false, errors } as const : { ok: true, data } as const;
}
