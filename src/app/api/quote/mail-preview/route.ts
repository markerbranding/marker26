import { catalogVersion } from "@/features/marker-knowledge/catalog";
import { calculateQuote } from "@/features/marker-quotation/calculateQuote";
import { localizedProposalMail } from "@/features/marker-quotation/localizedProposalMail";
import { getQuotePrivacyUrl } from "@/features/marker-quotation/quotePrivacy";
import type { ProposalRequest } from "@/features/marker-quotation/submission";

const cases = ["branding", "corporate", "ecommerce", "combined", "custom"] as const;
const corporate = {
  service: "corporate-website",
  structure: { pages: ["home", "about", "contact"], catalogs: ["services", "blog"], otherPages: 0, otherCatalogs: 0 },
  additionalLanguages: 1,
} satisfies NonNullable<ProposalRequest["configuration"]["web"]>;
const branding = {
  services: ["brand-strategy", "visual-identity"], additionalApplications: 2, brochure: { pages: 14 },
} satisfies NonNullable<ProposalRequest["configuration"]["branding"]>;
const configurations = {
  branding: { catalogVersion, branding },
  corporate: { catalogVersion, web: corporate },
  ecommerce: {
    catalogVersion,
    web: {
      service: "ecommerce",
      structure: { pages: ["home", "contact"], catalogs: ["products", "blog"], otherPages: 1, otherCatalogs: 0 },
      features: ["user-accounts", "purchase-history", "shipping-integration"],
    },
  },
  combined: { catalogVersion, branding, digitalMarketing: true, web: corporate },
  custom: { catalogVersion, digitalMarketing: true },
} satisfies Record<typeof cases[number], ProposalRequest["configuration"]>;

const headers = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
};

export async function GET(request: Request) {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404, headers });
  const query = new URL(request.url).searchParams;
  const scenario = cases.find((key) => key === query.get("scenario"));
  const locale = query.get("locale") === "en" ? "en" : "es";
  const audience = query.get("audience") === "internal" ? "internal" : "prospect";
  if (!scenario) {
    const options = cases.map((key) => `<li>${key}: ${["es", "en"].map((lang) =>
      ["prospect", "internal"].map((channel) =>
        `<a href="?scenario=${key}&amp;locale=${lang}&amp;audience=${channel}">${lang} · ${channel}</a>`,
      ).join(" / "),
    ).join(" · ")}</li>`).join("");
    return new Response(`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Vistas previas de correo | Marker</title><h1>Vistas previas de correo de Marker</h1><p>Datos ficticios. Sin envíos.</p><ul>${options}</ul><p>Añade <code>&amp;format=text</code> para revisar la versión de texto plano.</p></html>`, {
      headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
    });
  }

  const configuration = configurations[scenario];
  const result = calculateQuote(configuration);
  if (!result.ok) throw new Error(`Invalid mail preview fixture: ${scenario}`);
  const issueDate = "2026-12-23";
  const issuedAt = `${issueDate}T18:00:00.000Z`;
  const expiration = new Date(`${issueDate}T00:00:00.000Z`);
  expiration.setUTCDate(expiration.getUTCDate() + result.quote.validity.calendarDays);
  const mail = await localizedProposalMail({
    id: "00000000-0000-4000-8000-000000000001",
    issueDate,
    issuedAt,
    validThrough: expiration.toISOString().slice(0, 10),
    quote: result.quote,
    request: {
      requestKey: "00000000-0000-4000-8000-000000000002",
      locale,
      configuration,
      context: "growing",
      marketingGoals: "digitalMarketing" in configuration ? ["leads", "organic"] : undefined,
      contact: {
        email: "prospecto@example.test",
        ...(scenario !== "custom" ? {
          name: "Ana & Martín", company: "Estudio Horizonte",
          notes: "Queremos presentar una nueva línea de servicios.\nCould we review the next steps together?",
          start: "nextMonth" as const, budget: "phased" as const,
        } : {}),
        marketingConsent: scenario === "combined",
      },
    },
    consentContext: {
      purpose: "marker-commercial-communications", noticeUrl: getQuotePrivacyUrl(locale), capturedAt: issuedAt,
    },
  }, audience, true);
  const plain = query.get("format") === "text";
  return new Response(plain ? `Subject: ${mail.subject}\n\n${mail.text}` : mail.html, {
    headers: { ...headers, "Content-Type": `text/${plain ? "plain" : "html"}; charset=utf-8` },
  });
}
