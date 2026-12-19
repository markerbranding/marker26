export type MessageKey = `MarkerKnowledge.${string}`;

export type Price =
  | { readonly kind: "fixed" | "minimum"; readonly amountMinor: number }
  | { readonly kind: "custom" };

export type Estimate =
  | {
      readonly kind: "weeks";
      readonly min: number;
      readonly max: number;
      readonly approximate?: true;
    }
  | { readonly kind: "scope-dependent" };

export type CategoryId = "branding" | "web-development" | "digital-marketing";

export type Category = {
  readonly label: MessageKey;
  readonly availability: "catalog" | "custom";
  readonly includeInMonetaryEstimate: boolean;
};

type CommercialOffering = {
  readonly category: CategoryId;
  readonly label: MessageKey;
  readonly price: Price;
  readonly summary?: MessageKey;
  readonly includes?: readonly MessageKey[];
  readonly excludes?: readonly MessageKey[];
  readonly examples?: readonly MessageKey[];
  readonly notes?: readonly MessageKey[];
};

export type Service = Omit<CommercialOffering, "price"> & {
  readonly price: Price | { readonly kind: "modular" };
  readonly code: `B0${number}` | `W0${number}`;
  readonly duration: Estimate;
  readonly standard?: "web";
  readonly scopeLimits?: Readonly<Record<string, number>>;
  readonly options?: Readonly<Record<string, {
    readonly label: MessageKey;
    readonly duration: Estimate;
  }>>;
};

export type Complement<ServiceId extends string> = CommercialOffering & {
  readonly selection:
    | { readonly kind: "requires-service"; readonly service: ServiceId }
    | { readonly kind: "compatible-services"; readonly services: readonly ServiceId[] }
    | { readonly kind: "standalone-inquiry" };
  readonly basis: "one-time" | "unit" | "intervention" | "scope";
  readonly quantity?: { readonly kind: "nonnegative-integer" };
  readonly scopeLimits?: Readonly<Record<string, number>>;
  readonly examplesByScope?: {
    readonly standard: readonly MessageKey[];
    readonly special: readonly MessageKey[];
    readonly specialPrice: { readonly kind: "custom" };
  };
};
