import type { Category, CategoryId, Complement, Service } from "./types";

export const catalogVersion = "1.2.0";

export const categories = {
  branding: {
    label: "MarkerKnowledge.categories.branding",
    availability: "catalog",
    includeInMonetaryEstimate: true
  },
  "web-development": {
    label: "MarkerKnowledge.categories.web-development",
    availability: "catalog",
    includeInMonetaryEstimate: true
  },
  "digital-marketing": {
    label: "MarkerKnowledge.categories.digital-marketing",
    availability: "custom",
    includeInMonetaryEstimate: false
  }
} as const satisfies Record<CategoryId, Category>;

export const services = {
  "brand-strategy": {
    category: "branding",
    label: "MarkerKnowledge.services.brand-strategy.label",
    price: {
      kind: "fixed",
      amountMinor: 3500000
    },
    code: "B01",
    duration: {
      kind: "weeks",
      min: 4,
      max: 4
    },
    summary: "MarkerKnowledge.services.brand-strategy.summary",
    includes: [
      "MarkerKnowledge.services.brand-strategy.includes.research",
      "MarkerKnowledge.services.brand-strategy.includes.competition",
      "MarkerKnowledge.services.brand-strategy.includes.positioning",
      "MarkerKnowledge.services.brand-strategy.includes.audience",
      "MarkerKnowledge.services.brand-strategy.includes.personality",
      "MarkerKnowledge.services.brand-strategy.includes.document"
    ],
    excludes: [
      "MarkerKnowledge.services.brand-strategy.excludes.otherServices"
    ]
  },
  "visual-identity": {
    category: "branding",
    label: "MarkerKnowledge.services.visual-identity.label",
    price: {
      kind: "fixed",
      amountMinor: 2500000
    },
    code: "B02",
    duration: {
      kind: "weeks",
      min: 3,
      max: 3,
      approximate: true
    },
    scopeLimits: {
      logoProposals: 1,
      revisionRounds: 2,
      standardApplications: 5
    },
    summary: "MarkerKnowledge.services.visual-identity.summary",
    includes: [
      "MarkerKnowledge.services.visual-identity.includes.brief",
      "MarkerKnowledge.services.visual-identity.includes.concept",
      "MarkerKnowledge.services.visual-identity.includes.logo",
      "MarkerKnowledge.services.visual-identity.includes.revisions",
      "MarkerKnowledge.services.visual-identity.includes.colors",
      "MarkerKnowledge.services.visual-identity.includes.type",
      "MarkerKnowledge.services.visual-identity.includes.applications",
      "MarkerKnowledge.services.visual-identity.includes.manual",
      "MarkerKnowledge.services.visual-identity.includes.files"
    ],
    excludes: [
      "MarkerKnowledge.services.visual-identity.excludes.production"
    ]
  },
  naming: {
    category: "branding",
    label: "MarkerKnowledge.services.naming.label",
    price: {
      kind: "fixed",
      amountMinor: 1000000
    },
    code: "B03",
    duration: {
      kind: "weeks",
      min: 2,
      max: 2
    },
    scopeLimits: {
      proposalsPerRound: 5,
      maxRounds: 2
    },
    summary: "MarkerKnowledge.services.naming.summary",
    includes: [
      "MarkerKnowledge.services.naming.includes.brief",
      "MarkerKnowledge.services.naming.includes.exploration",
      "MarkerKnowledge.services.naming.includes.proposals",
      "MarkerKnowledge.services.naming.includes.rounds",
      "MarkerKnowledge.services.naming.includes.rationale",
      "MarkerKnowledge.services.naming.includes.impi",
      "MarkerKnowledge.services.naming.includes.domain"
    ],
    excludes: [
      "MarkerKnowledge.services.naming.excludes.registration"
    ]
  },
  "landing-page": {
    category: "web-development",
    label: "MarkerKnowledge.services.landing-page.label",
    summary: "MarkerKnowledge.services.landing-page.summary",
    price: {
      kind: "fixed",
      amountMinor: 2200000
    },
    code: "W01",
    duration: {
      kind: "weeks",
      min: 2,
      max: 3
    },
    standard: "web",
    scopeLimits: {
      pages: 1
    },
    includes: [
      "MarkerKnowledge.services.landing-page.includes.page",
      "MarkerKnowledge.services.landing-page.includes.design",
      "MarkerKnowledge.services.landing-page.includes.cms",
      "MarkerKnowledge.services.landing-page.includes.form",
      "MarkerKnowledge.services.landing-page.includes.whatsapp"
    ]
  },
  "corporate-website": {
    category: "web-development",
    label: "MarkerKnowledge.services.corporate-website.label",
    summary: "MarkerKnowledge.services.corporate-website.summary",
    price: {
      kind: "fixed",
      amountMinor: 4500000
    },
    code: "W02",
    duration: {
      kind: "weeks",
      min: 4,
      max: 6
    },
    standard: "web",
    scopeLimits: {
      maxCustomViews: 6,
      maxCatalogs: 1
    },
    options: {
      "with-catalogs": {
        label: "MarkerKnowledge.services.corporate-website.options.with-catalogs",
        duration: {
          kind: "weeks",
          min: 5,
          max: 7
        }
      }
    },
    includes: [
      "MarkerKnowledge.services.corporate-website.includes.views",
      "MarkerKnowledge.services.corporate-website.includes.catalogs",
      "MarkerKnowledge.services.corporate-website.includes.blog",
      "MarkerKnowledge.services.corporate-website.includes.editorialCms",
      "MarkerKnowledge.services.corporate-website.includes.editorialSeo",
      "MarkerKnowledge.services.corporate-website.includes.details",
      "MarkerKnowledge.services.corporate-website.includes.cms"
    ],
    excludes: ["MarkerKnowledge.services.corporate-website.excludes.organicServices"],
    notes: [
      "MarkerKnowledge.services.corporate-website.notes.catalogScope",
      "MarkerKnowledge.services.corporate-website.notes.dynamicPages",
      "MarkerKnowledge.services.corporate-website.notes.advanced"
    ]
  },
  ecommerce: {
    category: "web-development",
    label: "MarkerKnowledge.services.ecommerce.label",
    summary: "MarkerKnowledge.services.ecommerce.summary",
    price: {
      kind: "minimum",
      amountMinor: 6000000
    },
    code: "W03",
    duration: {
      kind: "weeks",
      min: 6,
      max: 8
    },
    includes: [
      "MarkerKnowledge.services.ecommerce.includes.ux",
      "MarkerKnowledge.services.ecommerce.includes.next",
      "MarkerKnowledge.services.ecommerce.includes.cms",
      "MarkerKnowledge.services.ecommerce.includes.catalog",
      "MarkerKnowledge.services.ecommerce.includes.cart",
      "MarkerKnowledge.services.ecommerce.includes.stripe",
      "MarkerKnowledge.services.ecommerce.includes.seo",
      "MarkerKnowledge.services.ecommerce.includes.measurement",
      "MarkerKnowledge.services.ecommerce.includes.launch"
    ],
    excludes: [
      "MarkerKnowledge.services.ecommerce.excludes.users",
      "MarkerKnowledge.services.ecommerce.excludes.loyalty",
      "MarkerKnowledge.services.ecommerce.excludes.erp",
      "MarkerKnowledge.services.ecommerce.excludes.logistics"
    ],
    notes: [
      "MarkerKnowledge.services.ecommerce.notes.details"
    ]
  },
  "custom-platform": {
    category: "web-development",
    label: "MarkerKnowledge.services.custom-platform.label",
    summary: "MarkerKnowledge.services.custom-platform.summary",
    price: {
      kind: "custom"
    },
    code: "W04",
    duration: {
      kind: "scope-dependent"
    },
    examples: [
      "MarkerKnowledge.services.custom-platform.examples.portals",
      "MarkerKnowledge.services.custom-platform.examples.memberships",
      "MarkerKnowledge.services.custom-platform.examples.bookings",
      "MarkerKnowledge.services.custom-platform.examples.quotes",
      "MarkerKnowledge.services.custom-platform.examples.integrations",
      "MarkerKnowledge.services.custom-platform.examples.ai",
      "MarkerKnowledge.services.custom-platform.examples.automation"
    ]
  }
} as const satisfies Record<string, Service>;

export type ServiceId = keyof typeof services;

export const complements = {
  "additional-graphic-application": {
    category: "branding",
    label: "MarkerKnowledge.complements.additional-graphic-application.label",
    price: {
      kind: "minimum",
      amountMinor: 200000
    },
    selection: {
      kind: "requires-service",
      service: "visual-identity"
    },
    basis: "unit",
    quantity: {
      kind: "nonnegative-integer"
    },
    notes: [
      "MarkerKnowledge.complements.additional-graphic-application.notes.examples"
    ],
    examplesByScope: {
      standard: [
        "MarkerKnowledge.complements.additional-graphic-application.standard.card",
        "MarkerKnowledge.complements.additional-graphic-application.standard.letterhead",
        "MarkerKnowledge.complements.additional-graphic-application.standard.envelope",
        "MarkerKnowledge.complements.additional-graphic-application.standard.folder",
        "MarkerKnowledge.complements.additional-graphic-application.standard.signature",
        "MarkerKnowledge.complements.additional-graphic-application.standard.uniform",
        "MarkerKnowledge.complements.additional-graphic-application.standard.cap",
        "MarkerKnowledge.complements.additional-graphic-application.standard.bag",
        "MarkerKnowledge.complements.additional-graphic-application.standard.social",
        "MarkerKnowledge.complements.additional-graphic-application.standard.item"
      ],
      special: [
        "MarkerKnowledge.complements.additional-graphic-application.special.packaging",
        "MarkerKnowledge.complements.additional-graphic-application.special.labels",
        "MarkerKnowledge.complements.additional-graphic-application.special.vehicle",
        "MarkerKnowledge.complements.additional-graphic-application.special.signage",
        "MarkerKnowledge.complements.additional-graphic-application.special.facades",
        "MarkerKnowledge.complements.additional-graphic-application.special.catalogs",
        "MarkerKnowledge.complements.additional-graphic-application.special.presentations",
        "MarkerKnowledge.complements.additional-graphic-application.special.menus",
        "MarkerKnowledge.complements.additional-graphic-application.special.exhibits"
      ],
      specialPrice: {
        kind: "custom"
      }
    }
  },
  "corporate-brochure": {
    category: "branding",
    label: "MarkerKnowledge.complements.corporate-brochure.label",
    price: {
      kind: "fixed",
      amountMinor: 800000
    },
    selection: {
      kind: "requires-service",
      service: "visual-identity"
    },
    basis: "one-time",
    scopeLimits: {
      typicalMinPages: 12,
      maxPages: 16,
      revisionRounds: 2
    },
    includes: [
      "MarkerKnowledge.complements.corporate-brochure.includes.pages",
      "MarkerKnowledge.complements.corporate-brochure.includes.design",
      "MarkerKnowledge.complements.corporate-brochure.includes.content",
      "MarkerKnowledge.complements.corporate-brochure.includes.revisions",
      "MarkerKnowledge.complements.corporate-brochure.includes.delivery"
    ],
    excludes: [
      "MarkerKnowledge.complements.corporate-brochure.excludes.production"
    ],
    notes: ["MarkerKnowledge.complements.corporate-brochure.notes.customScope"]
  },
  "extended-brand-guidelines": {
    category: "branding",
    label: "MarkerKnowledge.complements.extended-brand-guidelines.label",
    price: {
      kind: "fixed",
      amountMinor: 700000
    },
    selection: {
      kind: "requires-service",
      service: "visual-identity"
    },
    basis: "one-time",
    includes: [
      "MarkerKnowledge.complements.extended-brand-guidelines.includes.concept",
      "MarkerKnowledge.complements.extended-brand-guidelines.includes.elements",
      "MarkerKnowledge.complements.extended-brand-guidelines.includes.composition",
      "MarkerKnowledge.complements.extended-brand-guidelines.includes.typography",
      "MarkerKnowledge.complements.extended-brand-guidelines.includes.photography",
      "MarkerKnowledge.complements.extended-brand-guidelines.includes.digital",
      "MarkerKnowledge.complements.extended-brand-guidelines.includes.implementation"
    ],
    excludes: [
      "MarkerKnowledge.complements.extended-brand-guidelines.excludes.unlimited"
    ]
  },
  "additional-language": {
    category: "web-development",
    label: "MarkerKnowledge.complements.additional-language.label",
    price: {
      kind: "fixed",
      amountMinor: 500000
    },
    selection: {
      kind: "compatible-services",
      services: ["landing-page", "corporate-website", "ecommerce"]
    },
    basis: "unit",
    quantity: {
      kind: "nonnegative-integer"
    },
    notes: [
      "MarkerKnowledge.complements.additional-language.notes.translations"
    ]
  },
  "additional-catalog": {
    category: "web-development",
    label: "MarkerKnowledge.complements.additional-catalog.label",
    price: {
      kind: "minimum",
      amountMinor: 500000
    },
    selection: {
      kind: "requires-service",
      service: "corporate-website"
    },
    basis: "unit",
    quantity: {
      kind: "nonnegative-integer"
    },
    appliesBeyond: "maxCatalogs",
    notes: [
      "MarkerKnowledge.complements.additional-catalog.notes.threshold"
    ]
  },
  "additional-view": {
    category: "web-development",
    label: "MarkerKnowledge.complements.additional-view.label",
    price: {
      kind: "minimum",
      amountMinor: 300000
    },
    selection: {
      kind: "requires-service",
      service: "corporate-website"
    },
    basis: "unit",
    quantity: {
      kind: "nonnegative-integer"
    },
    appliesBeyond: "maxCustomViews",
    notes: [
      "MarkerKnowledge.complements.additional-view.notes.threshold"
    ]
  },
  "special-functionality": {
    category: "web-development",
    label: "MarkerKnowledge.complements.special-functionality.label",
    price: {
      kind: "custom"
    },
    selection: {
      kind: "compatible-services",
      services: ["landing-page", "corporate-website", "ecommerce", "custom-platform"]
    },
    basis: "scope",
    examples: [
      "MarkerKnowledge.complements.special-functionality.examples.external",
      "MarkerKnowledge.complements.special-functionality.examples.animation",
      "MarkerKnowledge.complements.special-functionality.examples.configurator",
      "MarkerKnowledge.complements.special-functionality.examples.access"
    ]
  },
  "corrective-maintenance": {
    category: "web-development",
    label: "MarkerKnowledge.complements.corrective-maintenance.label",
    price: {
      kind: "minimum",
      amountMinor: 200000
    },
    selection: {
      kind: "standalone-inquiry"
    },
    basis: "intervention",
    notes: [
      "MarkerKnowledge.complements.corrective-maintenance.notes.diagnosis",
      "MarkerKnowledge.complements.corrective-maintenance.notes.limits"
    ]
  }
} as const satisfies Record<string, Complement<ServiceId>>;

export type ComplementId = keyof typeof complements;
