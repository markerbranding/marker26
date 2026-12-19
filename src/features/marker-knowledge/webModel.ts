import type { MessageKey, Price } from "./types";

type WebOffering = { label: MessageKey; price: Price; includes?: readonly MessageKey[] };

export const webModules = {
  "web-infrastructure": {
    label: "MarkerKnowledge.webModules.web-infrastructure.label",
    price: { kind: "fixed", amountMinor: 1_850_000 },
    includes: [
      "MarkerKnowledge.webModules.web-infrastructure.design",
      "MarkerKnowledge.webModules.web-infrastructure.technologies",
      "MarkerKnowledge.webModules.web-infrastructure.shared",
      "MarkerKnowledge.webModules.web-infrastructure.foundations",
      "MarkerKnowledge.webModules.web-infrastructure.delivery",
    ],
  },
  "static-page": {
    label: "MarkerKnowledge.webModules.static-page.label",
    price: { kind: "fixed", amountMinor: 350_000 },
    includes: ["MarkerKnowledge.webModules.static-page.scope"],
  },
  "catalog-section": {
    label: "MarkerKnowledge.webModules.catalog-section.label",
    price: { kind: "fixed", amountMinor: 650_000 },
    includes: ["MarkerKnowledge.webModules.catalog-section.scope", "MarkerKnowledge.webModules.catalog-section.limits"],
  },
  "commerce-module": {
    label: "MarkerKnowledge.webModules.commerce-module.label",
    price: { kind: "fixed", amountMinor: 2_050_000 },
    includes: [
      "MarkerKnowledge.webModules.commerce-module.checkout",
      "MarkerKnowledge.webModules.commerce-module.orders",
      "MarkerKnowledge.webModules.commerce-module.fulfillment",
    ],
  },
} as const satisfies Record<string, WebOffering>;

export type WebModuleId = keyof typeof webModules;

export const commerceFeatureIds = [
  "user-accounts", "purchase-history", "discount-codes", "favorites", "product-reviews",
  "loyalty-program", "shipping-integration", "erp-integration", "recurring-payments", "other-features",
] as const;

export type CommerceFeatureId = typeof commerceFeatureIds[number];

export const commerceFeatures = {
  "user-accounts": { label: "MarkerKnowledge.commerceFeatures.user-accounts", price: { kind: "minimum", amountMinor: 800_000 } },
  "purchase-history": { label: "MarkerKnowledge.commerceFeatures.purchase-history", price: { kind: "minimum", amountMinor: 400_000 }, requires: "user-accounts" },
  "discount-codes": { label: "MarkerKnowledge.commerceFeatures.discount-codes", price: { kind: "minimum", amountMinor: 400_000 } },
  favorites: { label: "MarkerKnowledge.commerceFeatures.favorites", price: { kind: "minimum", amountMinor: 400_000 }, requires: "user-accounts" },
  "product-reviews": { label: "MarkerKnowledge.commerceFeatures.product-reviews", price: { kind: "minimum", amountMinor: 500_000 } },
  "loyalty-program": { label: "MarkerKnowledge.commerceFeatures.loyalty-program", price: { kind: "custom" } },
  "shipping-integration": { label: "MarkerKnowledge.commerceFeatures.shipping-integration", price: { kind: "custom" } },
  "erp-integration": { label: "MarkerKnowledge.commerceFeatures.erp-integration", price: { kind: "custom" } },
  "recurring-payments": { label: "MarkerKnowledge.commerceFeatures.recurring-payments", price: { kind: "custom" } },
  "other-features": { label: "MarkerKnowledge.commerceFeatures.other-features", price: { kind: "custom" } },
} as const satisfies Record<CommerceFeatureId, WebOffering & { requires?: CommerceFeatureId }>;

export function requiredCommerceFeature(id: CommerceFeatureId): CommerceFeatureId | undefined {
  const feature = commerceFeatures[id];
  return "requires" in feature ? feature.requires : undefined;
}

export const webPageIds = ["home", "about", "contact", "faq"] as const;
export const webCatalogIds = ["services", "products", "projects", "properties", "blog"] as const;

export const webStructurePolicy = {
  landingPages: 1,
  minimumCorporateUnits: 1,
  minimumCommercePages: 1,
  requiredCommerceCatalog: "products",
} as const;
