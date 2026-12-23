import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createTranslator } from "use-intl/core";
import { catalogVersion } from "../marker-knowledge/catalog";
import { getQuoteDeliveryConfig } from "./deliveryConfig";
import { getQuotePrivacyPath, getQuotePrivacyUrl } from "./quotePrivacy";
import { createProposalDelivery, type IssuedProposal } from "./proposalDelivery";
import { buildProposalMail } from "./proposalMail";
import { proposalRequestSchema, type ProposalRequest } from "./submission";
import { getWebTotals, webStructureSchema, type WebStructure } from "./webStructure";

const base: WebStructure = { pages: ["home", "about", "contact"], otherPages: 0, catalogs: [], otherCatalogs: 0 };

for (const [options, pages, catalogs] of [
  [{}, 3, 0], [{ otherPages: 2 }, 5, 0], [{ catalogs: ["services", "blog"], otherCatalogs: 3 }, 3, 5],
] satisfies [Partial<WebStructure>, number, number][]) {
  test(`derives ${pages} pages and ${catalogs} catalogs from selections`, () => {
    assert.deepEqual(getWebTotals({ ...base, ...options }), { pages, catalogs });
  });
}

const request = (overrides: Partial<ProposalRequest> = {}): ProposalRequest => ({
  requestKey: randomUUID(),
  locale: "es",
  configuration: { catalogVersion, web: { service: "ecommerce", structure: { ...base, pages: ["home"], catalogs: ["products"] }, features: [] } },
  contact: { email: "prospect@example.test", marketingConsent: false },
  ...overrides,
});

test("isolated detail, duplicates, incompatible structures and forged prices are rejected", () => {
  assert(!webStructureSchema.safeParse({ ...base, pages: ["serviceDetail"] }).success);
  assert(!webStructureSchema.safeParse({ ...base, pages: ["home", "home"] }).success);
  assert(!proposalRequestSchema.safeParse({ ...request(), amount: 1 }).success);
  assert(!proposalRequestSchema.safeParse({ ...request(), structures: base }).success);
  const configuration = { catalogVersion, web: { service: "corporate-website" as const, structure: base } };
  assert(proposalRequestSchema.safeParse(request({ configuration })).success);
  assert(!proposalRequestSchema.safeParse({ ...request({ configuration }), configuration: { ...configuration, web: { ...configuration.web, catalogs: 1 } } }).success);
});

test("email, field bounds, optional consent and spam trap", () => {
  const valid = request();
  assert(proposalRequestSchema.safeParse(valid).success);
  for (const contact of [
    { ...valid.contact, email: "invalid" },
    { ...valid.contact, website: "bot" },
    { ...valid.contact, notes: "x".repeat(2001) },
    { ...valid.contact, marketingConsent: undefined },
  ]) assert(!proposalRequestSchema.safeParse({ ...valid, contact }).success);
});

function setup(accept: (channel: string, attempt: number) => boolean = () => true) {
  const calls: { channel: string; key: string; proposal: IssuedProposal }[] = [];
  const mail = { subject: "Mock", text: "Mock", html: "<p>Mock</p>" };
  const deliver = createProposalDelivery({
    now: () => new Date("2026-12-17T02:00:00Z"),
    noticeUrl: () => "https://example.test/privacy",
    prepare: async () => ({ internal: mail, prospect: mail }),
    async send(channel, _, proposal, key) {
      calls.push({ channel, key, proposal });
      return accept(channel, calls.filter((call) => call.channel === channel).length);
    },
  });
  return { calls, deliver };
}

function renderMail(proposal: IssuedProposal) {
  return {
    prospect: render(proposal, "prospect"),
    internal: render(proposal, "internal"),
  };
}

function translations(locale: ProposalRequest["locale"]) {
  const messages = JSON.parse(readFileSync(`src/messages/${locale}.json`, "utf8"));
  const config = { locale, messages, onError: (error: unknown) => { throw error; } };
  return {
    t: createTranslator({ ...config, namespace: "MarkerQuotation" }),
    knowledge: createTranslator(config),
  };
}

function render(proposal: IssuedProposal, audience: "prospect" | "internal") {
  const { t, knowledge } = translations(audience === "internal" ? "es" : proposal.request.locale);
  return buildProposalMail(proposal, audience, t, knowledge);
}

test("recalculates, emits Merida calendar dates, and records consent without changing investment", async () => {
  const { calls, deliver } = setup();
  const data = request({ contact: { email: "prospect@example.test", marketingConsent: true, budget: "phased", notes: "<script>alert(1)</script>" } });
  const result = await deliver(data, "test");
  assert.equal(result.status, 200);
  assert.equal(calls.length, 2);
  const { proposal } = calls[0];
  assert.equal(proposal.quote.amounts?.subtotalMinor, 4_800_000);
  assert.equal(proposal.issueDate, "2026-12-16");
  assert.equal(proposal.validThrough, "2027-01-15");
  assert.match(JSON.stringify(proposal), /marker-commercial-communications/);
  const mail = renderMail(proposal);
  assert(mail.internal.html.includes("&lt;script&gt;"));
  assert(!mail.internal.html.includes("<script>"));
  assert(!mail.prospect.text.includes(data.contact.email));
  assert(mail.internal.text.includes(data.contact.email));
  assert(mail.prospect.text.includes(proposal.id));
  assert(mail.internal.text.includes(proposal.id));
});

test("stale catalogue and forged amount do not invoke mail", async () => {
  const { deliver, calls } = setup();
  const data = request();
  assert.equal((await deliver({ ...data, subtotal: 1 }, "test")).status, 400);
  assert.deepEqual(await deliver({ ...data, configuration: { ...data.configuration, catalogVersion: "1.0.0" } }, "test"),
    { status: 409, body: { code: "catalog_changed" } });
  assert.deepEqual(await deliver({
    ...data,
    configuration: { catalogVersion: "1.2.0", web: { service: "corporate-website", catalogs: 0, customViews: 3, blog: true } },
  }, "test"), { status: 409, body: { code: "catalog_changed" } });
  assert.equal(calls.length, 0);
});

for (const channel of ["prospect", "internal"] as const) {
  test(`retries only failed ${channel} and prevents duplicate requests`, async () => {
    const { calls, deliver } = setup((candidate, attempt) => candidate !== channel || attempt > 1);
    const data = request();
    const first = await deliver(data, "test");
    assert.equal(first.status, channel === "prospect" ? 502 : 200);
    assert("id" in first.body);
    assert.equal(first.body[channel], false);
    const second = await deliver(data, "test");
    assert.deepEqual(second.body, { id: first.body.id, prospect: true, internal: true });
    assert.deepEqual(await deliver(data, "test"), second);
    assert.deepEqual(await deliver({ ...data, requestKey: randomUUID() }, "test"), second);
    assert.equal(calls.length, 3);
    assert.equal(new Set(calls.filter((call) => call.channel === channel).map((call) => call.key)).size, 1);
    assert.equal((await deliver({ ...data, locale: "en" }, "test")).status, 409);
  });
}

test("concurrent retries and excessive new requests are limited", async () => {
  const { calls, deliver } = setup();
  const data = request();
  const outcomes = await Promise.all([deliver(data, "test"), deliver(data, "test")]);
  assert.deepEqual(outcomes.map(({ status }) => status).sort(), [200, 409]);
  assert.equal(calls.length, 2);
  for (const locale of ["en", "es"] as const) {
    const another = request({ locale, contact: { ...data.contact, name: locale } });
    assert.equal((await deliver(another, "test")).status, 200);
  }
  assert.equal((await deliver(request({ contact: { ...data.contact, name: "fourth" } }), "another-ip")).status, 429);
});

test("partial and custom quote emails omit unpriced amounts", async () => {
  const { calls, deliver } = setup();
  const onlyMarketing = request({ locale: "en", configuration: { catalogVersion, digitalMarketing: true } });
  assert.equal((await deliver(onlyMarketing, "test")).status, 200);
  assert.equal(calls[0].proposal.quote.amounts, null);
  const { prospect, internal } = renderMail(calls[0].proposal);
  assert(!prospect.text.includes(translations("en").t("summary.subtotal")));
  assert(!internal.text.includes(translations("es").t("summary.subtotal")));
  assert.match(internal.subject, /Valoración personalizada/);
  assert.match(internal.text, /Sin proporcionar/);
  const partial = request({ configuration: { catalogVersion, digitalMarketing: true, web: { service: "landing-page" } } });
  assert.equal((await deliver(partial, "test")).status, 200);
  assert.equal(calls[2].proposal.quote.status, "partial");
});

test("marketing goals are optional, unique and limited to active digital marketing", () => {
  const active = request({ configuration: { catalogVersion, digitalMarketing: true } });
  assert(proposalRequestSchema.safeParse(active).success);
  assert(proposalRequestSchema.safeParse({ ...active, marketingGoals: ["leads", "organic"] }).success);
  for (const goals of [["leads", "leads"], ["unknown"], ["<script>"]]) {
    assert(!proposalRequestSchema.safeParse({ ...active, marketingGoals: goals }).success);
  }
  assert(!proposalRequestSchema.safeParse({ ...request(), marketingGoals: ["leads"] }).success);
});

test("personalized assessment omits budget perception and keeps independent consent", async () => {
  const { calls, deliver } = setup();
  const data = request({ configuration: { catalogVersion, digitalMarketing: true }, marketingGoals: ["advice"] });
  assert.equal((await deliver({ ...data, contact: { ...data.contact, budget: "higher" } }, "test")).status, 400);
  assert.equal(calls.length, 0);
  assert.equal((await deliver(data, "test")).status, 200);
  assert.equal(calls[0].proposal.quote.amounts, null);
  assert.equal(calls[0].proposal.request.contact.marketingConsent, false);
  assert.deepEqual(calls[0].proposal.request.marketingGoals, ["advice"]);
});

for (const locale of ["es", "en"] as const) {
  test(`both localized templates preserve modular selections and marketing goals (${locale})`, async () => {
    const { calls, deliver } = setup();
    const data = request({
      locale,
      configuration: { catalogVersion, digitalMarketing: true,
        web: { service: "ecommerce", structure: { ...base, catalogs: ["products", "blog"] },
          features: ["user-accounts", "recurring-payments"], additionalLanguages: 1 },
      },
      marketingGoals: ["ads", "organic"],
      contact: { email: "prospect@example.test", marketingConsent: false, notes: "<img src=x>", company: "Internal only" },
    });
    assert.equal((await deliver(data, "test")).status, 200);
    const { proposal } = calls[0];
    assert.equal(proposal.quote.amounts?.subtotalMinor, 7_350_000);
    assert.equal(proposal.quote.status, "partial");
    assert.equal(proposal.quote.isMinimum, true);
    const mail = renderMail(proposal);
    for (const channel of ["prospect", "internal"] as const) {
      const part = mail[channel];
      const language = channel === "internal" ? "es" : locale;
      const { t, knowledge } = translations(language);
      assert(part.text.includes(proposal.id));
      for (const key of ["webContent.pages.about", "webContent.catalogs.blog", "marketing.goals.ads", "marketing.goals.organic", "summary.partialNote"]) {
        assert(part.text.includes(t(key)), key);
      }
      assert(part.text.includes(knowledge("MarkerKnowledge.commerceFeatures.user-accounts")));
      assert(part.text.includes(knowledge("MarkerKnowledge.commerceFeatures.recurring-payments")));
      assert(part.text.includes(knowledge("MarkerKnowledge.complements.additional-language.label")));
      assert(part.html.includes(`lang="${language}"`));
      for (const [field, value] of [["subtotal", 73_500], ["tax", 11_760], ["total", 85_260]] as const) {
        const line = part.text.split("\n").find((text) => text.startsWith(t(`summary.${field}`) + ":"));
        assert(line?.includes(new Intl.NumberFormat(language === "es" ? "es-MX" : "en").format(value)), field);
      }
      assert.match(part.html, /src="https:\/\/marker\.com\.mx\/email\/marker-logo\.png"/);
      assert.match(part.html, new RegExp(`https://marker\\.com\\.mx/${language}/legal/privacy`));
    }
    assert(mail.internal.html.includes("&lt;img src=x&gt;"));
    assert(!mail.prospect.text.includes("Internal only"));
    assert(mail.internal.text.includes(translations("es").t("mail.consentAt")));
    assert(mail.internal.text.includes(translations("es").t(`mail.languageName.${locale}`)));
    assert.match(mail.internal.subject, /Nueva solicitud de cotización.*Marketing Digital.*73,500.*IVA/i);
    assert.equal(mail.prospect.subject, translations(locale).t("mail.subject"));
    assert(mail.prospect.html.includes(translations(locale).t("mail.preheader")));
    assert(mail.prospect.text.includes(`https://marker.com.mx/${locale}/contact`));
  });
}

test("mail escapes optional contact fields and preserves the prospect’s original comments", async () => {
  const { calls, deliver } = setup();
  const notes = '“Diseño & desarrollo” <img src="x">\n' + "x".repeat(1800);
  await deliver(request({
    locale: "en",
    contact: { email: "prospect@example.test", name: "Ana & <Equipo>", company: "O’Connor", notes, marketingConsent: true },
  }), "test");
  const { prospect, internal } = renderMail(calls[0].proposal);
  assert.match(prospect.html, /Hello, Ana &amp; &lt;Equipo&gt;/);
  assert(internal.text.includes(notes));
  assert(internal.html.includes("&lt;img src=&quot;x&quot;&gt;<br>"));
  assert(!prospect.text.includes(notes));
  assert(internal.text.includes("Autorizado"));
  assert(!internal.html.includes('<img src="x">'));
});

test("delivery requires explicit approval and uses the contact recipient only when no quote override exists", () => {
  const env = { RESEND_API_KEY: "test", RESEND_FROM_EMAIL: "sender@example.test", CONTACT_RECEIVER_EMAIL: "contact@example.test" };
  assert.equal(getQuoteDeliveryConfig({ ...env, NODE_ENV: "production" }), undefined);
  const approved = { ...env, QUOTE_PRIVACY_APPROVED: "true" };
  assert.deepEqual(getQuoteDeliveryConfig(approved)?.recipients, ["contact@example.test"]);
  assert.deepEqual(getQuoteDeliveryConfig({ ...approved, QUOTE_RECEIVER_EMAIL: "quote@example.test" })?.recipients, ["quote@example.test"]);
  assert.equal(getQuoteDeliveryConfig({ ...approved, QUOTE_RECEIVER_EMAIL: "bad" }), undefined);
  assert.equal(getQuoteDeliveryConfig({ ...approved, CONTACT_RECEIVER_EMAIL: "" }), undefined);
});

test("privacy uses internal localized paths and a canonical origin for the receipt", () => {
  assert.equal(getQuotePrivacyPath("es"), "/es/legal/privacy");
  assert.equal(getQuotePrivacyPath("en"), "/en/legal/privacy");
  assert.equal(getQuotePrivacyUrl("en"), "https://marker.com.mx/en/legal/privacy");
});
