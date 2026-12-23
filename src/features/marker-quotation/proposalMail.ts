import { categories, complements, services } from "../marker-knowledge/catalog";
import { commercialPolicy, webPolicy } from "../marker-knowledge/policies";
import type { MessageKey } from "../marker-knowledge/types";
import { commerceFeatures, webModules } from "../marker-knowledge/webModel";
import { getOffering } from "./offering";
import type { IssuedProposal, Mail } from "./proposalDelivery";
import { renderProposalMail, type MailRow, type MailSection } from "./proposalMailTemplate";
import { getQuotePrivacyUrl } from "./quotePrivacy";
import type { OfferingReference } from "./types";
import { getWebTotals } from "./webStructure";

type Translate = (key: string, values?: Record<string, string | number>) => string;
export type MailAudience = "prospect" | "internal";

export function buildProposalMail(
  proposal: IssuedProposal,
  audience: MailAudience,
  t: Translate,
  knowledge: (key: MessageKey) => string,
  preview = false,
): Mail {
  const { quote, request, id, issueDate, validThrough, consentContext } = proposal;
  const internal = audience === "internal";
  const locale = internal ? "es" : request.locale;
  const origin = new URL(getQuotePrivacyUrl(locale)).origin;
  const localizedUrl = (path: string) => `${origin}/${locale}${path}`;
  const money = new Intl.NumberFormat(locale === "es" ? "es-MX" : "en", {
    style: "currency", currency: quote.currency, currencyDisplay: "code", minimumFractionDigits: 0,
  });
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" });
  const amount = (value: number) => money.format(value / commercialPolicy.minorUnitsPerMajor);
  const showDate = (value: string) => date.format(new Date(`${value}T00:00:00Z`));
  const price = (value: number, minimum: boolean) => minimum ? t("price.minimum", { amount: amount(value) }) : amount(value);
  const label = (reference: OfferingReference) => knowledge(getOffering(reference).label);
  const category = (id: keyof typeof categories) => knowledge(categories[id].label);
  const row = (key: string, value: string): MailRow => ({ label: t(key), value });
  const notProvided = t("mail.notProvided");
  const metadata = [
    row("mail.reference", id),
    row(internal ? "mail.requestDate" : "mail.issued", showDate(issueDate)),
    row("mail.expires", showDate(validThrough)),
    ...(internal ? [row("mail.version", quote.catalogVersion)] : []),
  ];
  const pending = quote.pending.map((item) => item.reason === "special-applications" ? t("branding.special")
    : item.reason === "multilingual-scope" ? t("mail.multilingual") : label(item.reference));
  const highlight = quote.amounts ? row("summary.subtotal", price(quote.amounts.subtotalMinor, quote.isMinimum)) : undefined;
  const investment = {
    title: t("result.investment"),
    highlight,
    paragraphs: quote.amounts ? undefined : [t("price.custom"), t("result.assessment")],
    rows: [
      ...quote.lines.map((line) => ({
        label: label(line.reference),
        detail: `${line.quantity} × ${amount(line.unitAmountMinor)}`,
        value: price(line.amountMinor, line.pricing === "minimum"),
      })),
      ...(quote.amounts ? [
        row("summary.tax", amount(quote.amounts.taxMinor)),
        row("summary.total", price(quote.amounts.totalMinor, quote.isMinimum)),
      ] : []),
    ],
    groups: pending.length ? [{
      title: t("summary.pending"),
      paragraphs: [...new Set(pending), ...(quote.amounts ? [t("summary.partialNote")] : [])],
    }] : [],
  };

  const serviceSection = (id: keyof typeof services): MailSection => {
    const service = services[id];
    return {
      title: knowledge(service.label),
      paragraphs: [
        knowledge(service.summary),
        ...("includes" in service ? service.includes.map(knowledge) : []),
        ...("notes" in service ? service.notes.map(knowledge) : []),
      ],
      groups: "excludes" in service ? [{ title: t("result.excluded"), paragraphs: service.excludes.map(knowledge) }] : [],
    };
  };
  const complementSection = (line: typeof quote.lines[number]): MailSection[] => {
    if (line.reference.kind !== "complement") return [];
    const item = complements[line.reference.id];
    return [{
      title: knowledge(item.label),
      rows: [row("mail.quantity", String(line.quantity))],
      paragraphs: [
        ...("includes" in item ? item.includes.map(knowledge) : []),
        ...("notes" in item ? item.notes.map(knowledge) : []),
      ],
      groups: "excludes" in item ? [{ title: t("result.excluded"), paragraphs: item.excludes.map(knowledge) }] : [],
    }];
  };

  const selectedCategories: string[] = [];
  const scopeGroups: MailSection[] = [];
  const branding = quote.configuration.branding;
  if (branding?.services.length) {
    const title = category("branding");
    selectedCategories.push(title);
    const brochure = branding.brochure;
    const paragraphs = [
      ...(branding.specialApplications ? [t("branding.special")] : []),
      ...(typeof brochure === "object" && brochure.pages !== undefined ? [t("mail.brochurePages", { count: brochure.pages })] : []),
      ...(typeof brochure === "object" && brochure.complex ? [t("mail.brochureComplex")] : []),
    ];
    scopeGroups.push({
      title,
      paragraphs,
      groups: [
        ...branding.services.map(serviceSection),
        ...quote.lines.filter((line) => line.reference.kind === "complement" && complements[line.reference.id].category === "branding").flatMap(complementSection),
      ],
    });
  }

  const web = quote.configuration.web;
  const structure = web && "structure" in web ? web.structure : undefined;
  if (web) {
    const title = category("web-development");
    selectedCategories.push(title);
    const groups = [serviceSection(web.service)];
    if (structure) {
      const totals = getWebTotals(structure);
      if (totals.pages) groups.push({
        title: t("webContent.pageGroup"),
        paragraphs: structure.pages.map((key) => t(`webContent.pages.${key}`)),
        rows: structure.otherPages ? [row("webContent.otherPages", String(structure.otherPages))] : [],
      });
      if (totals.catalogs) groups.push({
        title: t("webContent.catalogGroup"),
        paragraphs: structure.catalogs.map((key) => t(`webContent.catalogs.${key}`)),
        rows: structure.otherCatalogs ? [row("webContent.otherCatalogs", String(structure.otherCatalogs))] : [],
      });
      if (internal) groups.push({
        title: t("mail.structureTotals"),
        rows: [row("webContent.pageGroup", String(totals.pages)), row("mail.internalCatalogs", String(totals.catalogs))],
      });
    }
    for (const { reference } of quote.lines) {
      if (reference.kind !== "web-module") continue;
      const webModule = webModules[reference.id];
      groups.push({ title: knowledge(webModule.label), paragraphs: webModule.includes.map(knowledge) });
    }
    groups.push(...quote.lines.filter((line) => line.reference.kind === "complement" && complements[line.reference.id].category === "web-development").flatMap(complementSection));
    if (web.service === "ecommerce" && web.features?.length) groups.push({
      title: t("mail.commerceFeatures"),
      paragraphs: web.features.map((id) => knowledge(commerceFeatures[id].label)),
    });
    const webPending = quote.pending.filter(({ reference }) => reference.kind === "complement" && complements[reference.id].category === "web-development");
    const paragraphs = webPending.map((item) => item.reason === "multilingual-scope" ? t("mail.multilingual") : label(item.reference));
    scopeGroups.push({ title, groups, paragraphs });
  }

  if (quote.configuration.digitalMarketing) {
    const title = category("digital-marketing");
    selectedCategories.push(title);
    scopeGroups.push({
      title,
      paragraphs: [knowledge("MarkerKnowledge.policies.marketing.summary"), t("price.custom")],
      groups: request.marketingGoals?.length ? [{
        title: t("marketing.needs"),
        paragraphs: request.marketingGoals.map((goal) => t(`marketing.goals.${goal}`)),
      }] : [],
    });
  }

  const terms: MailSection = {
    title: t("result.terms"),
    rows: quote.timelines.map(({ category: id, estimate }) => ({
      label: category(id),
      value: estimate.kind === "scope-dependent" ? t("summary.scopeTime")
        : estimate.min !== estimate.max ? t("summary.rangeWeeks", { min: estimate.min, max: estimate.max })
        : t(estimate.approximate ? "summary.approxWeeks" : "summary.weeks", { count: estimate.min }),
    })),
    paragraphs: [
      ...(quote.warnings.some(({ code }) => code === "timeline-subject-to-scope") ? [t("summary.extraTime")] : []),
      ...(quote.warnings.some(({ code }) => code === "joint-schedule-to-confirm") ? [t("summary.joint")] : []),
      t("summary.payment", { deposit: quote.payment.depositPercent, completion: quote.payment.completionPercent }),
      t("summary.validity", { days: quote.validity.calendarDays }),
      t("summary.preliminary"),
      ...(web ? webPolicy.conditions.map(knowledge) : []),
    ],
  };
  const { contact } = request;
  const sections: MailSection[] = [];
  if (internal) {
    sections.push({
      title: t("mail.contactDetails"),
      rows: [row("lead.name", contact.name || notProvided), row("lead.company", contact.company || notProvided),
        row("lead.email", contact.email), row("mail.language", t(`mail.languageName.${request.locale}`))],
    }, {
      title: t("mail.contextHeading"),
      rows: [
        row("steps.context", request.context ? t(`context.${request.context}`) : notProvided),
        row("marketing.needs", request.marketingGoals?.map((goal) => t(`marketing.goals.${goal}`)).join("\n") || notProvided),
        row("lead.start", contact.start ? t(`lead.startOptions.${contact.start}`) : notProvided),
        ...(quote.amounts ? [row("lead.budget", contact.budget ? t(`lead.budgetOptions.${contact.budget}`) : notProvided)] : []),
        row("lead.notes", contact.notes || notProvided),
        row("lead.consent", t(contact.marketingConsent ? "mail.yes" : "mail.no")),
        row("mail.consentNotice", consentContext.noticeUrl),
        row("mail.consentAt", consentContext.capturedAt),
      ],
    });
  }
  sections.push({ title: t("result.scope"), groups: scopeGroups }, terms);

  const subject = internal
    ? `${t("mail.internalSubject")} | ${selectedCategories.join(" + ")} | ${highlight ? t("price.plusTax", { amount: highlight.value }) : t("price.custom")}`
    : t("mail.subject");
  return renderProposalMail({
    locale, subject, metadata, investment, sections,
    heading: t(internal ? "mail.internalHeading" : "steps.result"),
    preheader: t(internal ? "mail.internalPreheader" : "mail.preheader"),
    introduction: internal ? [selectedCategories.join(" · ")] : [
      ...(contact.name ? [t("mail.greeting", { name: contact.name })] : []),
      t("mail.introduction"),
    ],
    action: internal ? undefined : {
      title: t("mail.closingTitle"),
      description: t("mail.closingDescription"),
      primary: { label: t("actions.contact"), url: localizedUrl("/contact") },
      secondary: { label: t("mail.portfolio"), url: localizedUrl("/projects") },
    },
    footer: {
      signature: Object.keys(categories).map((id) => category(id as keyof typeof categories)).join(" · "),
      site: { label: "marker.com.mx", url: localizedUrl("") },
      privacy: { label: t("mail.privacy"), url: getQuotePrivacyUrl(locale) },
      reason: internal ? undefined : t("mail.reason"),
    },
    logoUrl: preview ? "/email/marker-logo.png" : `${origin}/email/marker-logo.png`,
  });
}
