import type { z } from "zod";
import type { ComplementId, ServiceId } from "../marker-knowledge/catalog";
import type { CommerceFeatureId, WebModuleId } from "../marker-knowledge/webModel";
import type { commercialPolicy } from "../marker-knowledge/policies";
import type { CategoryId, Estimate } from "../marker-knowledge/types";
import type { quoteConfigurationSchema } from "./validation";

export type QuoteConfiguration = z.input<typeof quoteConfigurationSchema>;

export type QuoteIssue = { readonly path: readonly (string | number)[] } & (
  | { code: "invalid-input"; detail: string }
  | { code: "catalog-version-mismatch"; expected: string }
  | { code: "required-service"; requiredService: ServiceId }
  | { code: "required-feature"; requiredFeature: CommerceFeatureId }
  | { code: "content-required" | "page-required" | "products-required" }
  | { code: "incompatible-complement" | "duplicate-service" | "empty-configuration" | "amount-out-of-range" }
);

export type OfferingReference =
  | { kind: "service"; id: ServiceId }
  | { kind: "complement"; id: ComplementId }
  | { kind: "category"; id: CategoryId }
  | { kind: "web-module"; id: WebModuleId }
  | { kind: "commerce-feature"; id: CommerceFeatureId };

export type QuoteLine = {
  reference: OfferingReference;
  quantity: number;
  pricing: "fixed" | "minimum";
  unitAmountMinor: number;
  amountMinor: number;
};

export type PendingConcept = {
  reference: OfferingReference;
  reason: "custom-pricing" | "special-applications" | "brochure-scope" | "multilingual-scope";
};

export type QuoteWarning = {
  code: "timeline-subject-to-scope" | "joint-schedule-to-confirm";
  category?: CategoryId;
};

type QuoteAmounts = {
  subtotalMinor: number;
  taxMinor: number;
  totalMinor: number;
};

type EstimateState =
  | { status: "complete" | "partial"; amounts: QuoteAmounts; isMinimum: boolean }
  | { status: "custom-valuation"; amounts: null; isMinimum: false };

export type Quote = EstimateState & {
  catalogVersion: string;
  currency: typeof commercialPolicy.currency;
  configuration: QuoteConfiguration;
  selectedServices: ServiceId[];
  lines: QuoteLine[];
  pending: PendingConcept[];
  warnings: QuoteWarning[];
  timelines: { category: CategoryId; estimate: Estimate }[];
  payment: typeof commercialPolicy.payment;
  validity: typeof commercialPolicy.estimate.validity;
  preliminary: true;
};

export type QuoteResult =
  | { ok: true; quote: Quote }
  | { ok: false; errors: readonly QuoteIssue[] };
