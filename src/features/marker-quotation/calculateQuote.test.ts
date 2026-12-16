import assert from "node:assert/strict";
import { test } from "node:test";
import { catalogVersion } from "../marker-knowledge/catalog";
import { calculateQuote } from "./calculateQuote";
import type { QuoteConfiguration, QuoteIssue } from "./types";

type Selection = Omit<QuoteConfiguration, "catalogVersion">;

const strategy = "brand-strategy";
const naming = "naming";
const identity = "visual-identity";
const corporate = { service: "corporate-website", catalogs: 0, customViews: 6 } as const;
const landing = { service: "landing-page" } as const;
const ecommerce = { service: "ecommerce" } as const;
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
  ["corporate without catalogs", { web: corporate }, 45_000],
  ["six custom views and blog", { web: { ...corporate, blog: true } }, 45_000],
  ["one catalog and blog", { web: { ...corporate, catalogs: 1, blog: true } }, 45_000],
  ["four custom views and blog", { web: { ...corporate, customViews: 4, blog: true } }, 45_000],
  ["one extra custom view", { web: { ...corporate, customViews: 7 } }, 48_000, true],
  ["two extra custom views", { web: { ...corporate, customViews: 8 } }, 51_000, true],
  ["one extra catalog", { web: { ...corporate, catalogs: 2 } }, 50_000, true],
  ["independent excesses", { web: { ...corporate, catalogs: 2, customViews: 8 } }, 56_000, true],
  ["bilingual corporate", { web: { ...corporate, additionalLanguages: 1 } }, 50_000],
  ["independent excesses and language", { web: { ...corporate, catalogs: 2, customViews: 8, additionalLanguages: 1 } }, 61_000, true],
  ["ecommerce", { web: ecommerce }, 60_000, true],
  ["bilingual ecommerce", { web: { ...ecommerce, additionalLanguages: 1 } }, 65_000, true],
  ["full branding and bilingual corporate", { branding: fullBranding, web: { ...corporate, additionalLanguages: 1 } }, 120_000],
  ["identity, corporate and marketing", { branding: { services: [identity] }, web: corporate, digitalMarketing: true }, 70_000, false, "partial"],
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
  ["missing catalogs", { web: { service: corporate.service, customViews: 8 } }, "invalid-input"],
  ["missing views", { web: { service: corporate.service, catalogs: 0 } }, "invalid-input"],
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
  assert.deepEqual(result.amounts, { subtotalMinor: 12_000_000, taxMinor: 1_920_000, totalMinor: 13_920_000 });
  assert.deepEqual(result.payment, { depositPercent: 50, completionPercent: 50, appliesPer: "contracted-stage-or-service" });
  assert.deepEqual(result.validity, { calendarDays: 30 });
  assert.deepEqual(result.timelines, [
    { category: "branding", estimate: { kind: "weeks", min: 8, max: 8, approximate: true } },
    { category: "web-development", estimate: { kind: "weeks", min: 4, max: 6 } },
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
  assert.deepEqual(quote({ web: { ...corporate, catalogs: 1 } }).timelines[0].estimate, { kind: "weeks", min: 5, max: 7 });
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
  const result = quote({ web: ecommerce, digitalMarketing: true });
  assert.equal(result.status, "partial");
  assert.equal(result.isMinimum, true);
});

test("editorial infrastructure does not change custom view allowance or lines", () => {
  const web = { ...corporate, customViews: 7 };
  const withBlog = quote({ web: { ...web, blog: true } });
  const withoutBlog = quote({ web: { ...web, blog: false } });
  assert.deepEqual(withBlog.lines, withoutBlog.lines);
  assert.equal(withBlog.lines.find(({ reference }) => reference.id === "additional-view")?.quantity, 1);
});
