import type { ServiceId } from "./catalog";
import type { Estimate, MessageKey } from "./types";

export const commercialPolicy = {
  currency: "MXN",
  minorUnitsPerMajor: 100,
  tax: {
    rateBasisPoints: 1600,
    includedInBaseRates: false
  },
  payment: {
    depositPercent: 50,
    completionPercent: 50,
    appliesPer: "contracted-stage-or-service"
  },
  automaticDiscounts: false,
  allowMixedCategories: true,
  estimate: {
    status: "preliminary",
    requiresScopeAndTermsConfirmation: true,
    validity: {
      calendarDays: 30
    }
  },
  notes: [
    "MarkerKnowledge.policies.general.estimate",
    "MarkerKnowledge.policies.general.payment",
    "MarkerKnowledge.policies.general.tax"
  ]
} as const;

export const brandingPolicy = {
  logoOfferedSeparately: false,
  combinedNamingAdditionalWeeks: 1,
  complementDuration: {
    kind: "scope-dependent"
  },
  stageOrder: [
    "brand-strategy",
    "naming",
    "visual-identity"
  ],
  combinationDurations: [
    {
      services: [
        "naming",
        "visual-identity"
      ],
      duration: {
        kind: "weeks",
        min: 4,
        max: 4,
        approximate: true
      }
    },
    {
      services: [
        "brand-strategy",
        "visual-identity"
      ],
      duration: {
        kind: "weeks",
        min: 7,
        max: 7,
        approximate: true
      }
    },
    {
      services: [
        "brand-strategy",
        "naming"
      ],
      duration: {
        kind: "weeks",
        min: 5,
        max: 5,
        approximate: true
      }
    },
    {
      services: [
        "brand-strategy",
        "naming",
        "visual-identity"
      ],
      duration: {
        kind: "weeks",
        min: 8,
        max: 8,
        approximate: true
      }
    }
  ],
  combinationPricing: "sum-selected-services",
  basicGuidelines: [
    "MarkerKnowledge.policies.branding.basicGuidelines.versions",
    "MarkerKnowledge.policies.branding.basicGuidelines.clearSpace",
    "MarkerKnowledge.policies.branding.basicGuidelines.minSizes",
    "MarkerKnowledge.policies.branding.basicGuidelines.misuse",
    "MarkerKnowledge.policies.branding.basicGuidelines.colors",
    "MarkerKnowledge.policies.branding.basicGuidelines.type",
    "MarkerKnowledge.policies.branding.basicGuidelines.applications"
  ]
} as const satisfies {
  readonly logoOfferedSeparately: boolean;
  readonly combinedNamingAdditionalWeeks: number;
  readonly complementDuration: Estimate;
  readonly stageOrder: readonly ServiceId[];
  readonly combinationDurations: readonly {
    readonly services: readonly ServiceId[];
    readonly duration: Estimate;
  }[];
  readonly combinationPricing: "sum-selected-services";
  readonly basicGuidelines: readonly MessageKey[];
};

export const webPolicy = {
  includedLanguages: 1,
  usesPredesignedTemplates: false,
  warranty: {
    months: 3,
    coverage: "original-development-defects"
  },
  hostingAndDomainPaidBy: "client",
  translationsSuppliedBy: "client",
  thirdPartyCostsIncludedByDefault: false,
  corporateViewCounting: {
    unit: "distinct-design-and-development-structure",
    customStructures: ["corporate-sections", "catalog-listings", "dynamic-detail-templates"],
    editorialStructures: ["blogListing", "articleDetail"],
    inferViewsFromCatalogCount: false,
    unusedEditorialStructuresTransfer: false
  },
  customPlatformMultilingual: "custom-valuation",
  technologies: {
    core: [
      "Next.js",
      "Sanity CMS"
    ],
    ecommercePayments: "Stripe"
  },
  standard: [
    "MarkerKnowledge.policies.web.standard.custom",
    "MarkerKnowledge.policies.web.standard.ux",
    "MarkerKnowledge.policies.web.standard.responsive",
    "MarkerKnowledge.policies.web.standard.performance",
    "MarkerKnowledge.policies.web.standard.seo",
    "MarkerKnowledge.policies.web.standard.geo",
    "MarkerKnowledge.policies.web.standard.gtm",
    "MarkerKnowledge.policies.web.standard.launch",
    "MarkerKnowledge.policies.web.standard.forms",
    "MarkerKnowledge.policies.web.standard.cms",
    "MarkerKnowledge.policies.web.standard.training"
  ],
  conditions: [
    "MarkerKnowledge.policies.web.conditions.warranty",
    "MarkerKnowledge.policies.web.conditions.hosting",
    "MarkerKnowledge.policies.web.conditions.content",
    "MarkerKnowledge.policies.web.conditions.translations",
    "MarkerKnowledge.policies.web.conditions.specialistContent",
    "MarkerKnowledge.policies.web.conditions.timeline",
    "MarkerKnowledge.policies.web.conditions.external"
  ],
  claimsNotGuaranteed: [
    "MarkerKnowledge.policies.web.claimsNotGuaranteed.rankings",
    "MarkerKnowledge.policies.web.claimsNotGuaranteed.business",
    "MarkerKnowledge.policies.web.claimsNotGuaranteed.security"
  ]
} as const;

export const marketingPolicy = {
  status: "being-redefined",
  summary: "MarkerKnowledge.policies.marketing.summary"
} as const;
