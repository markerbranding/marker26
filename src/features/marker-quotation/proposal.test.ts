import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { catalogVersion } from "../marker-knowledge/catalog";
import { calculateQuote } from "./calculateQuote";
import { createProposalDelivery, type IssuedProposal } from "./proposalDelivery";
import { buildProposalMail } from "./proposalMail";
import { proposalRequestSchema, type ProposalRequest } from "./submission";
import { getWebTotals, webStructureSchema, type WebStructure } from "./webStructure";

const base: WebStructure = { sections: ["home", "about", "contact"], informationCount: 0, services: "none", managed: [], managedCount: 0 };

for (const [name, options, views, catalogs, amount] of [
  ["corporate sections", {}, 3, 0, 45_000],
  ["general service overview", { services: "overview" }, 4, 0, 45_000],
  ["individual service pages", { services: "individual" }, 5, 1, 45_000],
  ["individual services and informational section", { services: "individual", informationCount: 1 }, 6, 1, 45_000],
  ["individual services and projects", { services: "individual", managed: ["projects"] }, 7, 2, 53_000],
  ["products and projects", { managed: ["products", "projects"] }, 7, 2, 53_000],
  ["other manageable content", { managedCount: 2 }, 7, 2, 53_000],
] satisfies [string, Partial<WebStructure>, number, number, number][]) {
  test(name, () => {
    const totals = getWebTotals({ ...base, ...options });
    assert.deepEqual(totals, { customViews: views, catalogs });
    for (const blog of [true, false]) {
      const result = calculateQuote({ catalogVersion, web: { service: "corporate-website", blog, ...totals } });
      assert(result.ok);
      assert.equal(result.quote.amounts?.subtotalMinor, amount * 100);
      assert.equal(result.quote.isMinimum, amount > 45_000);
    }
  });
}

const request = (overrides: Partial<ProposalRequest> = {}): ProposalRequest => ({
  requestKey: randomUUID(),
  locale: "es",
  configuration: { catalogVersion, web: { service: "ecommerce" } },
  contact: { email: "prospect@example.test", marketingConsent: false },
  ...overrides,
});

test("isolated detail, duplicates, incompatible structures and forged prices are rejected", () => {
  assert(!webStructureSchema.safeParse({ ...base, sections: ["serviceDetail"] }).success);
  assert(!webStructureSchema.safeParse({ ...base, sections: ["home", "home"] }).success);
  assert(!webStructureSchema.safeParse({ ...base, services: ["overview", "individual"] }).success);
  assert(!proposalRequestSchema.safeParse({ ...request(), amount: 1 }).success);
  assert(!proposalRequestSchema.safeParse(request({ structures: base })).success);
  const configuration = { catalogVersion, web: { service: "corporate-website" as const, ...getWebTotals(base), blog: true } };
  assert(proposalRequestSchema.safeParse(request({ structures: base, configuration })).success);
  assert(!proposalRequestSchema.safeParse(request({ structures: { ...base, managedCount: 1 }, configuration })).success);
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
    noticeUrl: "https://example.test/privacy",
    prepare: async () => ({ internal: mail, prospect: mail }),
    async send(channel, _, proposal, key) {
      calls.push({ channel, key, proposal });
      return accept(channel, calls.filter((call) => call.channel === channel).length);
    },
  });
  return { calls, deliver };
}

test("recalculates, emits Merida calendar dates, and records consent without changing investment", async () => {
  const { calls, deliver } = setup();
  const data = request({ contact: { email: "prospect@example.test", marketingConsent: true, budget: "phased", notes: "<script>alert(1)</script>" } });
  const result = await deliver(data, "test");
  assert.equal(result.status, 200);
  assert.equal(calls.length, 2);
  const { proposal } = calls[0];
  assert.equal(proposal.quote.amounts?.subtotalMinor, 6_000_000);
  assert.equal(proposal.issueDate, "2026-12-16");
  assert.equal(proposal.validThrough, "2027-01-15");
  assert.match(JSON.stringify(proposal), /marker-commercial-communications/);
  const mail = buildProposalMail(proposal, (key) => key, (key) => key);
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
  assert(!buildProposalMail(calls[0].proposal, (key) => key, (key) => key).prospect.text.includes("summary.subtotal"));
  const partial = request({ configuration: { catalogVersion, digitalMarketing: true, web: { service: "landing-page" } } });
  assert.equal((await deliver(partial, "test")).status, 200);
  assert.equal(calls[2].proposal.quote.status, "partial");
});
