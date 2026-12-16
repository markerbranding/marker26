import { z } from "zod";
import { quoteConfigurationSchema } from "./validation";
import { getWebTotals, webStructureSchema } from "./webStructure";

export const businessStages = ["new", "growing", "established", "renewing"] as const;
export const startOptions = ["soon", "nextMonth", "twoThreeMonths", "exploring"] as const;
export const budgetOptions = ["expected", "phased", "higher", "evaluating"] as const;
const optionalText = (max: number) => z.string().trim().max(max).optional();

export const proposalRequestSchema = z.strictObject({
  requestKey: z.uuid(),
  locale: z.enum(["es", "en"]),
  configuration: quoteConfigurationSchema,
  structures: webStructureSchema.optional(),
  context: z.enum(businessStages).optional(),
  contact: z.strictObject({
    email: z.email().max(254),
    name: optionalText(100),
    company: optionalText(150),
    start: z.enum(startOptions).optional(),
    budget: z.enum(budgetOptions).optional(),
    notes: optionalText(2000),
    marketingConsent: z.boolean(),
    website: z.literal("").optional(),
  }),
}).refine(({ configuration, structures }) => {
  if (configuration.web?.service !== "corporate-website") return !structures;
  if (!structures || configuration.web.blog !== true) return false;
  const totals = getWebTotals(structures);
  return totals.catalogs === configuration.web.catalogs && totals.customViews === configuration.web.customViews;
}, { path: ["structures"] });

export type ProposalRequest = z.infer<typeof proposalRequestSchema>;
export type DeliveryStatus = { id: string; prospect: boolean; internal: boolean };
