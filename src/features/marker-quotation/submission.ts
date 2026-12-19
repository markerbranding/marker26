import { z } from "zod";
import { quoteConfigurationSchema } from "./validation";
import { unique } from "./webStructure";

export const businessStages = ["new", "growing", "established", "renewing"] as const;
export const startOptions = ["soon", "nextMonth", "twoThreeMonths", "exploring"] as const;
export const budgetOptions = ["expected", "phased", "higher", "evaluating"] as const;
export const marketingGoalIds = ["leads", "ads", "organic", "content", "positioning", "measurement", "advice"] as const;
export const marketingGoalsSchema = z.array(z.enum(marketingGoalIds)).max(marketingGoalIds.length).refine(unique);
const optionalText = (max: number) => z.string().trim().max(max).optional();

export const proposalRequestSchema = z.strictObject({
  requestKey: z.uuid(),
  locale: z.enum(["es", "en"]),
  configuration: quoteConfigurationSchema,
  context: z.enum(businessStages).optional(),
  marketingGoals: marketingGoalsSchema.optional(),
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
}).refine(({ configuration, marketingGoals }) => !marketingGoals?.length || configuration.digitalMarketing === true, { path: ["marketingGoals"] });

export type ProposalRequest = z.infer<typeof proposalRequestSchema>;
export type DeliveryStatus = { id: string; prospect: boolean; internal: boolean };
