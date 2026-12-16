import type { ComplementId, ServiceId } from "./catalog";
import type { CategoryId, MessageKey } from "./types";

type FaqEntry = {
  readonly question: MessageKey;
  readonly answer: MessageKey;
  readonly services?: readonly ServiceId[];
  readonly complements?: readonly ComplementId[];
  readonly categories?: readonly CategoryId[];
  readonly policies?: readonly ("general" | "branding" | "web" | "marketing")[];
};

export const faq = {
  "identity-price": {
    question: "MarkerKnowledge.faq.identity-price.question",
    answer: "MarkerKnowledge.faq.identity-price.answer",
    services: [
      "visual-identity"
    ],
    policies: [
      "branding"
    ]
  },
  "branding-separately": {
    question: "MarkerKnowledge.faq.branding-separately.question",
    answer: "MarkerKnowledge.faq.branding-separately.answer",
    services: [
      "brand-strategy",
      "naming",
      "visual-identity"
    ],
    policies: [
      "branding"
    ]
  },
  "identity-scope": {
    question: "MarkerKnowledge.faq.identity-scope.question",
    answer: "MarkerKnowledge.faq.identity-scope.answer",
    services: [
      "visual-identity"
    ]
  },
  guidelines: {
    question: "MarkerKnowledge.faq.guidelines.question",
    answer: "MarkerKnowledge.faq.guidelines.answer",
    services: [
      "visual-identity"
    ],
    complements: [
      "extended-brand-guidelines"
    ],
    policies: [
      "branding"
    ]
  },
  "naming-scope": {
    question: "MarkerKnowledge.faq.naming-scope.question",
    answer: "MarkerKnowledge.faq.naming-scope.answer",
    services: [
      "naming"
    ]
  },
  impi: {
    question: "MarkerKnowledge.faq.impi.question",
    answer: "MarkerKnowledge.faq.impi.answer",
    services: [
      "naming"
    ]
  },
  "branding-timeline": {
    question: "MarkerKnowledge.faq.branding-timeline.question",
    answer: "MarkerKnowledge.faq.branding-timeline.answer",
    services: [
      "brand-strategy",
      "naming",
      "visual-identity"
    ],
    policies: [
      "branding"
    ]
  },
  "web-types": {
    question: "MarkerKnowledge.faq.web-types.question",
    answer: "MarkerKnowledge.faq.web-types.answer",
    services: [
      "landing-page",
      "corporate-website",
      "ecommerce"
    ]
  },
  cms: {
    question: "MarkerKnowledge.faq.cms.question",
    answer: "MarkerKnowledge.faq.cms.answer",
    services: [
      "landing-page",
      "corporate-website",
      "ecommerce"
    ],
    policies: [
      "web"
    ]
  },
  technology: {
    question: "MarkerKnowledge.faq.technology.question",
    answer: "MarkerKnowledge.faq.technology.answer",
    policies: [
      "web"
    ]
  },
  "additional-languages": {
    question: "MarkerKnowledge.faq.additional-languages.question",
    answer: "MarkerKnowledge.faq.additional-languages.answer",
    complements: [
      "additional-language"
    ],
    policies: [
      "web"
    ]
  },
  "seo-geo": {
    question: "MarkerKnowledge.faq.seo-geo.question",
    answer: "MarkerKnowledge.faq.seo-geo.answer",
    policies: [
      "web"
    ]
  },
  "hosting-domain": {
    question: "MarkerKnowledge.faq.hosting-domain.question",
    answer: "MarkerKnowledge.faq.hosting-domain.answer",
    policies: [
      "web"
    ]
  },
  warranty: {
    question: "MarkerKnowledge.faq.warranty.question",
    answer: "MarkerKnowledge.faq.warranty.answer",
    policies: [
      "web"
    ]
  },
  maintenance: {
    question: "MarkerKnowledge.faq.maintenance.question",
    answer: "MarkerKnowledge.faq.maintenance.answer",
    complements: [
      "corrective-maintenance"
    ]
  },
  payment: {
    question: "MarkerKnowledge.faq.payment.question",
    answer: "MarkerKnowledge.faq.payment.answer",
    policies: [
      "general"
    ]
  },
  "branding-and-web": {
    question: "MarkerKnowledge.faq.branding-and-web.question",
    answer: "MarkerKnowledge.faq.branding-and-web.answer",
    categories: [
      "branding",
      "web-development"
    ],
    policies: [
      "general"
    ]
  },
  "digital-marketing-assessment": {
    question: "MarkerKnowledge.faq.digital-marketing-assessment.question",
    answer: "MarkerKnowledge.faq.digital-marketing-assessment.answer",
    categories: [
      "digital-marketing"
    ],
    policies: [
      "marketing"
    ]
  }
} as const satisfies Record<string, FaqEntry>;
