export type ServiceKey =
  | "branding"
  | "identity"
  | "web"
  | "ecommerce"
  | "marketing";

export const contactServices = [
  {
    key: "branding" as const,
    labelKey: "branding"
  },
  {
    key: "identity" as const,
    labelKey: "identity"
  },
  {
    key: "web" as const,
    labelKey: "web"
  },
  {
    key: "ecommerce" as const,
    labelKey: "ecommerce"
  },
  {
    key: "marketing" as const,
    labelKey: "marketing"
  }
];

export const budgetsByService: Record<
  ServiceKey,
  string[]
> = {
  branding: [
    "50k-75k",
    "75k-100k",
    "100k-150k",
    "150k+"
  ],

  identity: [
    "25k-40k",
    "40k-60k",
    "60k-80k",
    "80k+"
  ],

  web: [
    "40k-60k",
    "60k-80k",
    "80k-120k",
    "120k+"
  ],

  ecommerce: [
    "80k-120k",
    "120k-180k",
    "180k-250k",
    "250k+"
  ],

  marketing: [
    "15k-25k",
    "25k-40k",
    "40k-60k",
    "60k+"
  ]
};