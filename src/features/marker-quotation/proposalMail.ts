import { categories, complements, services } from "../marker-knowledge/catalog";
import { commercialPolicy, webPolicy } from "../marker-knowledge/policies";
import type { MessageKey } from "../marker-knowledge/types";
import type { IssuedProposal, Mail } from "./proposalDelivery";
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
  const label = (reference: OfferingReference) => reference.id === "additional-catalog" ? t("corporate.extraManagedLine") : knowledge((reference.kind === "service" ? services[reference.id] :
    reference.kind === "complement" ? complements[reference.id] : categories[reference.id]).label);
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
    for (const item of quote.pending) lines.push(item.reason === "special-applications" ? t("branding.special") : label(item.reference));
    if (quote.amounts) lines.push(t("summary.partialNote"));
  }

  const structure = request.structures;
  const web = quote.configuration.web;
  lines.push("", t("result.scope"));
  if (structure) {
    lines.push(
      ...structure.sections.map((key) => t(`corporate.options.${key}`)),
      ...(structure.informationCount ? [pair("corporate.informationCount", String(structure.informationCount))] : []),
      t(`corporate.modes.${structure.services}`),
      ...structure.managed.map((key) => t(`corporate.managed.${key}`)),
      ...(structure.managedCount ? [pair("corporate.managedCount", String(structure.managedCount))] : []),
      t("corporate.editorial", { count: webPolicy.corporateViewCounting.editorialStructures.length }),
      ...webPolicy.corporateViewCounting.editorialStructures.map((key) => t(`corporate.${key}`)),
    );
  }

  for (const serviceId of quote.selectedServices) {
    const item = services[serviceId];
    lines.push("", knowledge(item.label), knowledge(item.summary));
    if ("includes" in item) lines.push(...item.includes.map(knowledge));
    if ("excludes" in item) lines.push(t("result.excluded"), ...item.excludes.map(knowledge));
  }
  if (quote.configuration.digitalMarketing) lines.push(knowledge("MarkerKnowledge.policies.marketing.summary"));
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
    ...(web?.service === "corporate-website" ? [pair("corporate.views", String(web.customViews)), pair("mail.internalCatalogs", String(web.catalogs))] : []),
    "",
    ...lines,
  ];
  return {
    prospect: template(`${t("mail.subject")} · ${id}`, t("mail.subject"), lines, request.locale),
    internal: template(`${t("mail.internalSubject")} · ${id}`, t("mail.internalSubject"), internal, request.locale),
  };
}
