import { categories, complements, services } from "../marker-knowledge/catalog";
import { commercialPolicy, webPolicy } from "../marker-knowledge/policies";
import type { MessageKey } from "../marker-knowledge/types";
import type { IssuedProposal, Mail } from "./proposalDelivery";
import { webModules } from "../marker-knowledge/webModel";
import { getOffering } from "./offering";
import { getWebTotals } from "./webStructure";
import type { OfferingReference } from "./types";

type Translate = (key: string, values?: Record<string, string | number>) => string;

const escape = (raw: string) => raw.replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char] ?? char);

function template(subject: string, heading: string, lines: string[], locale: string): Mail {
  return {
    subject,
    text: [heading, "", ...lines, "", "Marker Branding", "https://marker.com.mx", "info@marker.com.mx"].join("\n"),
    html: `<!doctype html><html lang="${locale}"><body style="margin:0;background:#f0f0f0;color:#161a1c;font-family:Arial,sans-serif">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td style="padding:16px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:auto;background:#fff">
<tr><td style="background:#161a1c;color:#fff;padding:24px;font-size:22px">Marker Branding</td></tr>
<tr><td style="padding:24px"><h1 style="margin:0 0 18px;font-size:26px">${escape(heading)}</h1>
${lines.map((line) => line ? `<p style="margin:0 0 8px;line-height:1.5">${escape(line).replace(/\r?\n/g, "<br>")}</p>` : "<br>").join("")}
<p><a href="https://marker.com.mx">marker.com.mx</a> · <a href="mailto:info@marker.com.mx">info@marker.com.mx</a></p>
</td></tr></table></td></tr></table></body></html>`,
  };
}

export function buildProposalMail(proposal: IssuedProposal, t: Translate, knowledge: (key: MessageKey) => string) {
  const { quote, request, id, issueDate, validThrough, consentContext } = proposal;
  const money = new Intl.NumberFormat(request.locale === "es" ? "es-MX" : "en", { style: "currency", currency: quote.currency, currencyDisplay: "code" });
  const date = new Intl.DateTimeFormat(request.locale, { dateStyle: "long", timeZone: "UTC" });
  const amount = (value: number) => money.format(value / commercialPolicy.minorUnitsPerMajor);
  const showDate = (value: string) => date.format(new Date(`${value}T00:00:00Z`));
  const label = (reference: OfferingReference) => knowledge(getOffering(reference).label);
  const pair = (key: string, value: string) => `${t(key)} — ${value}`;
  const lines = [
    pair("mail.reference", id),
    pair("mail.issued", showDate(issueDate)),
    pair("mail.expires", showDate(validThrough)),
    "",
    t("result.investment"),
    ...quote.lines.map((line) => `${label(line.reference)} · ${line.quantity} × ${amount(line.unitAmountMinor)} · ${line.pricing === "minimum" ? t("price.minimum", { amount: amount(line.amountMinor) }) : amount(line.amountMinor)}`),
  ];
  if (quote.amounts) {
    const price = (value: number) => quote.isMinimum ? t("price.minimum", { amount: amount(value) }) : amount(value);
    lines.push(pair("summary.subtotal", price(quote.amounts.subtotalMinor)), pair("summary.tax", amount(quote.amounts.taxMinor)), pair("summary.total", price(quote.amounts.totalMinor)));
  } else lines.push(t("result.assessment"));
  if (quote.pending.length) {
    lines.push("", t("summary.pending"));
    for (const item of quote.pending) {
      const name = item.reason === "special-applications" ? t("branding.special")
        : item.reason === "multilingual-scope" ? t("mail.multilingual")
        : label(item.reference);
      lines.push(name);
    }
    if (quote.amounts) lines.push(t("summary.partialNote"));
  }

  const web = quote.configuration.web;
  const structure = web && "structure" in web ? web.structure : undefined;
  lines.push("", t("result.scope"));
  if (structure) {
    lines.push(
      ...structure.pages.map((key) => t(`webContent.pages.${key}`)),
      ...(structure.otherPages ? [pair("webContent.otherPages", String(structure.otherPages))] : []),
      ...structure.catalogs.map((key) => t(`webContent.catalogs.${key}`)),
      ...(structure.otherCatalogs ? [pair("webContent.otherCatalogs", String(structure.otherCatalogs))] : []),
    );
  }
  for (const { reference } of quote.lines) {
    if (reference.kind !== "web-module") continue;
    const webModule = webModules[reference.id];
    lines.push("", knowledge(webModule.label), ...webModule.includes.map(knowledge));
  }

  for (const serviceId of quote.selectedServices) {
    const item = services[serviceId];
    lines.push("", knowledge(item.label), knowledge(item.summary));
    if ("includes" in item) lines.push(...item.includes.map(knowledge));
    if ("excludes" in item) lines.push(t("result.excluded"), ...item.excludes.map(knowledge));
  }
  if (quote.configuration.digitalMarketing) {
    lines.push("", knowledge("MarkerKnowledge.categories.digital-marketing"), knowledge("MarkerKnowledge.policies.marketing.summary"));
    if (request.marketingGoals?.length) {
      lines.push(t("marketing.needs"), ...request.marketingGoals.map((goal) => t(`marketing.goals.${goal}`)));
    }
  }
  const brochure = quote.configuration.branding?.brochure;
  if (typeof brochure === "object") {
    if (brochure.pages !== undefined) lines.push(t("mail.brochurePages", { count: brochure.pages }));
    if (brochure.complex) lines.push(t("mail.brochureComplex"));
  }
  for (const { reference } of quote.lines) {
    if (reference.kind !== "complement") continue;
    const item = complements[reference.id];
    if ("includes" in item) lines.push("", knowledge(item.label), ...item.includes.map(knowledge));
    if ("excludes" in item) lines.push(t("result.excluded"), ...item.excludes.map(knowledge));
  }
  lines.push("", t("result.terms"));
  for (const { category, estimate } of quote.timelines) {
    const duration = estimate.kind === "scope-dependent" ? t("summary.scopeTime")
      : estimate.min !== estimate.max ? t("summary.rangeWeeks", { min: estimate.min, max: estimate.max })
      : t(estimate.approximate ? "summary.approxWeeks" : "summary.weeks", { count: estimate.min });
    lines.push(`${knowledge(categories[category].label)} — ${duration}`);
  }
  if (quote.warnings.some(({ code }) => code === "timeline-subject-to-scope")) lines.push(t("summary.extraTime"));
  if (quote.warnings.some(({ code }) => code === "joint-schedule-to-confirm")) lines.push(t("summary.joint"));
  lines.push(
    t("summary.payment", { deposit: quote.payment.depositPercent, completion: quote.payment.completionPercent }),
    t("summary.validity", { days: quote.validity.calendarDays }),
    t("summary.preliminary"),
  );
  if (web) lines.push(...webPolicy.conditions.map(knowledge));

  const contact = request.contact;
  const internal = [
    pair("mail.reference", id),
    pair("lead.email", contact.email),
    ...(contact.name ? [pair("lead.name", contact.name)] : []),
    ...(contact.company ? [pair("lead.company", contact.company)] : []),
    pair("mail.language", request.locale),
    pair("mail.version", quote.catalogVersion),
    ...(request.context ? [pair("steps.context", t(`context.${request.context}`))] : []),
    ...(contact.start ? [pair("lead.start", t(`lead.startOptions.${contact.start}`))] : []),
    ...(contact.budget ? [pair("lead.budget", t(`lead.budgetOptions.${contact.budget}`))] : []),
    ...(contact.notes ? [pair("lead.notes", contact.notes)] : []),
    pair("lead.consent", t(contact.marketingConsent ? "mail.yes" : "mail.no")),
    pair("mail.consentNotice", consentContext.noticeUrl),
    pair("mail.consentAt", consentContext.capturedAt),
    ...(structure ? [pair("webContent.pageGroup", String(getWebTotals(structure).pages)), pair("mail.internalCatalogs", String(getWebTotals(structure).catalogs))] : []),
    "",
    ...lines,
  ];
  return {
    prospect: template(`${t("mail.subject")} · ${id}`, t("mail.subject"), lines, request.locale),
    internal: template(`${t("mail.internalSubject")} · ${id}`, t("mail.internalSubject"), internal, request.locale),
  };
}
