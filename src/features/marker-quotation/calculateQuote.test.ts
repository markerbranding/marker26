import assert from "node:assert/strict";
import { test } from "node:test";
import { catalogVersion } from "../marker-knowledge/catalog";
import { calculateQuote } from "./calculateQuote";
import type { WebStructure } from "./webStructure";
import type { CommerceFeatureId } from "../marker-knowledge/webModel";
import type { QuoteConfiguration, QuoteIssue } from "./types";

type Selection = Omit<QuoteConfiguration, "catalogVersion">;

const strategy = "brand-strategy";
const naming = "naming";
const identity = "visual-identity";
const home: WebStructure = { pages: ["home"], otherPages: 0, catalogs: [], otherCatalogs: 0 };
const basePages = ["home", "about", "contact"] satisfies WebStructure["pages"];
const company = (pages: WebStructure["pages"], catalogs: WebStructure["catalogs"] = [], otherPages = 0) =>
  ({ service: "corporate-website", structure: { pages, catalogs, otherPages, otherCatalogs: 0 } } as const);
const store = (pages: WebStructure["pages"] = ["home"], catalogs: WebStructure["catalogs"] = ["products"], features: CommerceFeatureId[] = []) =>
  ({ service: "ecommerce", structure: { pages, catalogs, otherPages: 0, otherCatalogs: 0 }, features } as const);
const corporate = company(basePages, ["projects", "blog"]);
const landing = { service: "landing-page" } as const;
const ecommerce = store();
const fullBranding = { services: [strategy, naming, identity] } satisfies NonNullable<Selection["branding"]>;

function quote(selection: Selection) {
  const result = calculateQuote({ catalogVersion, ...selection } satisfies QuoteConfiguration);
  assert(result.ok, JSON.stringify(result));
  return result.quote;
}

const commercialCases: readonly [
  string, Selection, number | null, boolean?, ("partial" | "custom-valuation")?,
][] = [
  ["strategy", { branding: { services: [strategy] } }, 35_000],
  ["naming", { branding: { services: [naming] } }, 10_000],
  ["identity", { branding: { services: [identity] } }, 25_000],
  ["naming and identity", { branding: { services: [naming, identity] } }, 35_000],
  ["strategy and identity", { branding: { services: [strategy, identity] } }, 60_000],
  ["full branding", { branding: fullBranding }, 70_000],
  ["extra applications", { branding: { services: [identity], additionalApplications: 2 } }, 29_000, true],
  ["brochure and manual", { branding: { services: [identity], brochure: true, extendedGuidelines: true } }, 40_000],
  ["landing", { web: landing }, 22_000],
  ["bilingual landing", { web: { ...landing, additionalLanguages: 1 } }, 27_000],
  ["corporate with one static page", { web: company(["home"]) }, 22_000],
  ["corporate home and blog", { web: company(["home"], ["blog"]) }, 27_500],
  ["corporate with three static pages", { web: company(basePages) }, 29_000],
  ["corporate with four static pages", { web: company(basePages, [], 1) }, 32_500],
  ["corporate with three pages and one catalog", { web: company(basePages, ["products"]) }, 34_500],
  ["corporate with three pages and two catalogs", { web: corporate }, 40_000],
  ["corporate with four pages and two catalogs", { web: company(basePages, ["projects", "blog"], 1) }, 43_500],
  ["corporate with two pages and three catalogs", { web: company(["home", "contact"], ["services", "products", "blog"]) }, 42_000],
  ["corporate with three pages and three catalogs", { web: company(basePages, ["services", "products", "blog"]) }, 45_500],
  ["corporate with three pages and four catalogs", { web: company(basePages, ["services", "products", "projects", "blog"]) }, 51_000],
  ["corporate with four pages and three catalogs", { web: company([...basePages, "faq"], ["services", "products", "blog"]) }, 49_000],
  ["corporate with three pages, two catalogs and language", { web: { ...corporate, additionalLanguages: 1 } }, 45_000],
  ["store with home and products", { web: ecommerce }, 48_000],
  ["store with three pages and products", { web: store(basePages) }, 55_000],
  ["store with four pages, products and blog", { web: store([...basePages, "faq"], ["products", "blog"]) }, 64_000],
  ["store with customer accounts", { web: store(basePages, ["products"], ["user-accounts"]) }, 63_000, true],
  ["store with accounts, history and discounts", { web: store(basePages, ["products"], ["user-accounts", "purchase-history", "discount-codes"]) }, 71_000, true],
  ["store with additional language", { web: { ...ecommerce, additionalLanguages: 1 } }, 53_000],
  ["full branding and corporate", { branding: fullBranding, web: corporate }, 110_000],
  ["full branding and four-page bilingual corporate", { branding: fullBranding, web: { ...company(basePages, ["projects", "blog"], 1), additionalLanguages: 1 } }, 118_500],
  ["full branding and minimum commerce", { branding: fullBranding, web: ecommerce }, 118_000],
  ["identity, corporate and marketing", { branding: { services: [identity] }, web: corporate, digitalMarketing: true }, 65_000, false, "partial"],
  ["store with pending feature", { web: store(["home"], ["products"], ["erp-integration"]) }, 48_000, false, "partial"],
  ["landing with special integration", { web: { ...landing, specialFunctionality: true } }, 22_000, false, "partial"],
  ["custom platform", { web: { service: "custom-platform" } }, null, false, "custom-valuation"],
  ["marketing only", { digitalMarketing: true }, null, false, "custom-valuation"],
];

for (const [name, selection, mxn, isMinimum = false, status = "complete"] of commercialCases) {
  test(name, () => {
    const result = quote(selection);
    assert.equal(result.status, status);
    assert.equal(result.isMinimum, isMinimum);
    if (mxn === null) assert.equal(result.amounts, null);
    else assert.equal(result.amounts?.subtotalMinor, mxn * 100);
    assert.equal(result.pending.length, status === "complete" ? 0 : 1);
  });
}

const invalidCases: readonly [string, object, QuoteIssue["code"]][] = [
  ["brochure requires identity", { branding: { services: [strategy], brochure: true } }, "required-service"],
  ["manual requires identity", { branding: { services: [strategy], extendedGuidelines: true } }, "required-service"],
  ["extra applications require identity", { branding: { services: [strategy], additionalApplications: 1 } }, "required-service"],
  ["special applications require identity", { branding: { services: [strategy], specialApplications: true } }, "required-service"],
  ["negative quantity", { web: { ...landing, additionalLanguages: -1 } }, "invalid-input"],
  ["fractional quantity", { web: { ...landing, additionalLanguages: 0.5 } }, "invalid-input"],
  ["unsafe input number", { web: { ...landing, additionalLanguages: Number.MAX_SAFE_INTEGER + 1 } }, "invalid-input"],
  ["out-of-range line", { web: { ...landing, additionalLanguages: Number.MAX_SAFE_INTEGER } }, "amount-out-of-range"],
  ["out-of-range total after tax", { web: { ...landing, additionalLanguages: 16_000_000_000 } }, "amount-out-of-range"],
  ["unknown service", { branding: { services: ["unknown"] } }, "invalid-input"],
  ["duplicate service", { branding: { services: [identity, identity] } }, "duplicate-service"],
  ["empty configuration", {}, "empty-configuration"],
  ["two web services", { web: [corporate, landing] }, "invalid-input"],
  ["catalogs on landing", { web: { ...landing, catalogs: 1 } }, "invalid-input"],
  ["old corporate totals", { web: { service: corporate.service, customViews: 8, catalogs: 1 } }, "invalid-input"],
  ["empty corporate", { web: company([]) }, "content-required"],
  ["commerce without products", { web: store(["home"], ["blog"]) }, "products-required"],
  ["commerce without static pages", { web: store([]) }, "page-required"],
  ["purchase history dependency", { web: store(["home"], ["products"], ["purchase-history"]) }, "required-feature"],
  ["favorites dependency", { web: store(["home"], ["products"], ["favorites"]) }, "required-feature"],
  ["duplicate pages", { web: company(["home", "home"]) }, "invalid-input"],
  ["duplicate catalogs", { web: company(["home"], ["blog", "blog"]) }, "invalid-input"],
  ["duplicate features", { web: store(["home"], ["products"], ["user-accounts", "user-accounts"]) }, "invalid-input"],
  ["commerce features in corporate", { web: { ...corporate, features: ["user-accounts"] } }, "invalid-input"],
  ["duplicate special path in ecommerce", { web: { ...ecommerce, specialFunctionality: true } }, "invalid-input"],
  ["unreasonable counter", { web: { ...corporate, structure: { ...home, otherPages: 1001 } } }, "invalid-input"],
  ["paid languages on custom platform", { web: { service: "custom-platform", additionalLanguages: 1 } }, "invalid-input"],
  ["old catalog", { catalogVersion: "1.0.0", web: landing }, "catalog-version-mismatch"],
];

for (const [name, selection, error] of invalidCases) {
  test(name, () => {
    const result = calculateQuote({ catalogVersion, ...selection });
    assert(!result.ok);
    assert(result.errors.some(({ code }) => code === error), JSON.stringify(result));
    assert(!("quote" in result));
  });
}

test("tax, payment terms, independent timelines and deterministic JSON", () => {
  const selection = { branding: fullBranding, web: { ...corporate, additionalLanguages: 1 } };
  const result = quote(selection);
  assert.deepEqual(result.amounts, { subtotalMinor: 11_500_000, taxMinor: 1_840_000, totalMinor: 13_340_000 });
  assert.deepEqual(result.payment, { depositPercent: 50, completionPercent: 50, appliesPer: "contracted-stage-or-service" });
  assert.deepEqual(result.validity, { calendarDays: 30 });
  assert.deepEqual(result.timelines, [
    { category: "branding", estimate: { kind: "weeks", min: 8, max: 8, approximate: true } },
    { category: "web-development", estimate: { kind: "weeks", min: 5, max: 7 } },
  ]);
  assert.equal(JSON.stringify(result), JSON.stringify(quote(selection)));
  assert.deepEqual(result, JSON.parse(JSON.stringify(result)));
});

test("other confirmed timeline configurations", () => {
  for (const [ids, weeks] of [
    [[naming, identity], 4], [[strategy, naming], 5], [[strategy, identity], 7], [[identity], 3],
  ] as const) {
    assert.deepEqual(quote({ branding: { services: [...ids] } }).timelines[0].estimate,
      { kind: "weeks", min: weeks, max: weeks, approximate: true });
  }
  assert.deepEqual(quote({ web: corporate }).timelines[0].estimate, { kind: "weeks", min: 5, max: 7 });
});

test("zero remains explicit and does not add a line", () => {
  const zero = quote({ web: { ...landing, additionalLanguages: 0 } });
  assert.deepEqual(zero.lines, quote({ web: landing }).lines);
  assert.deepEqual(zero.configuration.web, { ...landing, additionalLanguages: 0 });
  assert.deepEqual(quote({ web: landing }).configuration.web, landing);
});

test("special scopes are pending without creating a price", () => {
  const result = quote({
    branding: { services: [identity], brochure: { pages: 17 }, specialApplications: true },
    web: { service: "custom-platform", multilingual: true, specialFunctionality: true },
  });
  assert.equal(result.status, "partial");
  assert.deepEqual(result.pending.map(({ reason }) => reason).sort(), [
    "brochure-scope", "custom-pricing", "custom-pricing", "multilingual-scope", "special-applications",
  ]);
  assert.equal(result.amounts?.subtotalMinor, 2_500_000);
  assert.equal(quote({ branding: { services: [identity], brochure: { pages: 16 } } }).amounts?.subtotalMinor, 3_300_000);
});

test("partial estimate can also be a minimum", () => {
  const result = quote({ web: store(["home"], ["products"], ["user-accounts"]), digitalMarketing: true });
  assert.equal(result.status, "partial");
  assert.equal(result.isMinimum, true);
});

test("removing blog and home changes only selected units", () => {
  assert.equal(quote({ web: company(["home"], ["blog"]) }).amounts?.subtotalMinor, 2_750_000);
  assert.equal(quote({ web: company(["home"]) }).amounts?.subtotalMinor, 2_200_000);
  assert.equal(quote({ web: company([], ["blog"]) }).amounts?.subtotalMinor, 2_400_000);
  assert.equal(quote({ web: store(["faq"]) }).amounts?.subtotalMinor, 4_800_000);
});

test("each web mode charges infrastructure once and catalog views are never static pages", () => {
  for (const web of [landing, corporate, ecommerce]) {
    const { lines } = quote({ web });
    assert.equal(lines.filter(({ reference }) => reference.id === "web-infrastructure").length, 1);
    assert.equal(lines.find(({ reference }) => reference.id === "web-infrastructure")?.quantity, 1);
  }
  const { lines } = quote({ web: corporate });
  assert.equal(lines.find(({ reference }) => reference.id === "static-page")?.quantity, 3);
  assert.equal(lines.find(({ reference }) => reference.id === "catalog-section")?.quantity, 2);
  assert(!lines.some(({ reference }) => reference.id === "commerce-module"));
});
